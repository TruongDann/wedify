<?php
/**
 * Plugin Name: Wedify Headless
 * Description: WordPress chỉ dùng để viết bài và làm SEO; người đọc xem bài trên website Wedify (Next.js) ở /blog.
 * Version:     1.0.0
 * Requires PHP: 7.4
 *
 * Cài đặt: chép file này VÀ thư mục `wedify-headless/` vào wp-content/mu-plugins/, rồi khai báo trong wp-config.php:
 *
 *   define( 'WEDIFY_URL', 'https://wedify.vn' );   // địa chỉ website, không có "/" cuối
 *   define( 'WEDIFY_SECRET', '...' );              // giống WORDPRESS_SECRET của Next.js, từ 32 ký tự
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! defined( 'WEDIFY_URL' ) || ! defined( 'WEDIFY_SECRET' ) || strlen( WEDIFY_SECRET ) < 32 ) {
	add_action(
		'admin_notices',
		function () {
			echo '<div class="notice notice-error"><p>Wedify Headless chưa chạy: khai báo <code>WEDIFY_URL</code> và <code>WEDIFY_SECRET</code> (từ 32 ký tự) trong wp-config.php.</p></div>';
		}
	);
	return;
}

foreach ( array( 'access', 'api', 'frontend', 'publish' ) as $wedify_module ) {
	require __DIR__ . '/wedify-headless/' . $wedify_module . '.php';
}
unset( $wedify_module );
