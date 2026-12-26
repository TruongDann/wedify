<?php
/**
 * Dựng WordPress chạy trên máy cho Wedify (SQLite, không cần MySQL hay Docker) trong wordpress/local/site.
 *
 *   php wordpress/local/setup.php <thư mục WordPress có sẵn> [địa chỉ website] [cổng]
 *
 * Thư mục nguồn cần có mã WordPress, plugin `sqlite-database-integration` và `seo-by-rank-math`; script chỉ đọc,
 * không chép bài viết, ảnh, tài khoản hay cấu hình của nguồn. Chạy lại thì cập nhật cấu hình, giữ nguyên bài viết.
 */

if ( PHP_SAPI !== 'cli' ) {
	exit( 1 );
}

$source  = rtrim( str_replace( '\\', '/', $argv[1] ?? '' ), '/' );
$website = rtrim( $argv[2] ?? 'http://localhost:3000', '/' );
$port    = (int) ( $argv[3] ?? 18190 );
$root    = str_replace( '\\', '/', dirname( __DIR__, 2 ) );
$site    = "$root/wordpress/local/site";
$plugins = array( 'sqlite-database-integration', 'seo-by-rank-math' );

function copy_tree( $from, $to, array $skip = array() ) {
	if ( ! is_dir( $to ) ) {
		mkdir( $to, 0777, true );
	}
	foreach ( array_diff( scandir( $from ), array( '.', '..' ), $skip ) as $name ) {
		is_dir( "$from/$name" ) ? copy_tree( "$from/$name", "$to/$name" ) : copy( "$from/$name", "$to/$name" );
	}
}

// 1) Mã WordPress, một giao diện, gói tiếng Việt và hai plugin
if ( ! file_exists( "$site/wp-load.php" ) ) {
	foreach ( array( 'wp-load.php', 'wp-content/plugins/' . $plugins[0], 'wp-content/plugins/' . $plugins[1] ) as $need ) {
		if ( ! file_exists( "$source/$need" ) ) {
			exit( "Không thấy $need trong thư mục nguồn.\n" );
		}
	}
	echo "Chép WordPress từ $source\n";
	copy_tree( $source, $site, array( 'wp-content', 'wp-config.php', 'nextjs-config.php', '.htaccess' ) );
	foreach ( $plugins as $plugin ) {
		copy_tree( "$source/wp-content/plugins/$plugin", "$site/wp-content/plugins/$plugin" );
	}
	copy_tree( "$source/wp-content/themes/twentytwentyfive", "$site/wp-content/themes/twentytwentyfive" );
	if ( is_dir( "$source/wp-content/languages" ) ) {
		copy_tree( "$source/wp-content/languages", "$site/wp-content/languages" );
	}
	mkdir( "$site/wp-content/database" );
	mkdir( "$site/wp-content/uploads" );
}

$sqlite = "$site/wp-content/plugins/sqlite-database-integration";
file_put_contents(
	"$site/wp-content/db.php",
	str_replace(
		array( '{SQLITE_IMPLEMENTATION_FOLDER_PATH}', '{SQLITE_PLUGIN}' ),
		array( $sqlite, 'sqlite-database-integration/load.php' ),
		file_get_contents( "$sqlite/db.copy" )
	)
);

// 2) Khoá dùng chung với Next.js, ghi vào .env.local nếu chưa có
$env_file = "$root/.env.local";
$env      = file_exists( $env_file ) ? file_get_contents( $env_file ) : '';
$secret   = preg_match( '/^WORDPRESS_SECRET=(\S+)/m', $env, $m ) ? $m[1] : bin2hex( random_bytes( 32 ) );
$added    = '';
foreach ( array(
	'WORDPRESS_URL'            => "http://localhost:$port",
	'WORDPRESS_SECRET'         => $secret,
	'NEXT_PUBLIC_BLOG_ENABLED' => 'true',
) as $key => $value ) {
	if ( ! preg_match( "/^$key=/m", $env ) ) {
		$added .= "$key=$value\n";
	}
}
if ( $added ) {
	file_put_contents( $env_file, ( '' === $env ? '' : rtrim( $env ) . "\n\n" ) . "# WordPress (blog)\n$added" );
	echo "Đã thêm cấu hình blog vào .env.local\n";
}

// 3) wp-config.php
$old   = file_exists( "$site/wp-config.php" ) ? file_get_contents( "$site/wp-config.php" ) : '';
$salts = '';
foreach ( array( 'AUTH_KEY', 'SECURE_AUTH_KEY', 'LOGGED_IN_KEY', 'NONCE_KEY', 'AUTH_SALT', 'SECURE_AUTH_SALT', 'LOGGED_IN_SALT', 'NONCE_SALT' ) as $key ) {
	$salt   = preg_match( "/'$key', '([^']+)'/", $old, $m ) ? $m[1] : bin2hex( random_bytes( 32 ) );
	$salts .= "define( '$key', '$salt' );\n";
}
file_put_contents(
	"$site/wp-config.php",
	<<<PHP
<?php
define( 'DB_NAME', 'wordpress' );
define( 'DB_USER', '' );
define( 'DB_PASSWORD', '' );
define( 'DB_HOST', '' );
define( 'DB_CHARSET', 'utf8mb4' );
define( 'DB_COLLATE', '' );
define( 'DB_DIR', __DIR__ . '/wp-content/database/' );
define( 'DB_FILE', '.ht.sqlite' );
$salts
\$table_prefix = 'wp_';
define( 'WP_HOME', 'http://localhost:$port' );
define( 'WP_SITEURL', 'http://localhost:$port' );
define( 'WPLANG', 'vi' );
define( 'WP_ENVIRONMENT_TYPE', 'local' );
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
define( 'WEDIFY_URL', '$website' );
define( 'WEDIFY_SECRET', '$secret' );
// Dùng thẳng plugin trong repo, sửa là chạy ngay
define( 'WPMU_PLUGIN_DIR', '$root/wordpress/mu-plugins' );
if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}
require_once ABSPATH . 'wp-settings.php';

PHP
);

// 4) Cài đặt và thiết lập
$_SERVER['HTTP_HOST']   = "localhost:$port";
$_SERVER['REQUEST_URI'] = '/';
define( 'WP_INSTALLING', true );
require "$site/wp-load.php";
require_once ABSPATH . 'wp-admin/includes/admin.php';
require_once ABSPATH . 'wp-admin/includes/upgrade.php';

if ( ! is_blog_installed() ) {
	$password = bin2hex( random_bytes( 9 ) );
	wp_install( 'Wedify', 'wedify', 'blog@wedify.test', true, '', $password, 'vi' );
	file_put_contents( __DIR__ . '/dang-nhap.txt', "http://localhost:$port/wp-admin/\nTên đăng nhập: wedify\nMật khẩu: $password\n" );
	wp_update_user( array( 'ID' => 1, 'display_name' => 'Wedify', 'nickname' => 'Wedify' ) );
	// Bài, trang và bình luận mẫu của WordPress
	foreach ( get_posts( array( 'post_type' => array( 'post', 'page' ), 'post_status' => 'any', 'numberposts' => -1 ) ) as $sample ) {
		wp_delete_post( $sample->ID, true );
	}
	echo "Đã cài WordPress. Đăng nhập: xem wordpress/local/dang-nhap.txt\n";
}

require __DIR__ . '/configure.php';
echo "Xong. Chạy: npm run wordpress\n";
