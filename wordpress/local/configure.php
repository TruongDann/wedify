<?php
/**
 * Thiết lập WordPress khớp với website: đường dẫn /blog/<bài>, Rank Math bật "Headless CMS Support".
 * setup.php gọi file này; trên máy chủ thật chạy bằng WP-CLI: wp eval-file configure.php
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once ABSPATH . 'wp-admin/includes/plugin.php';

update_option( 'timezone_string', 'Asia/Ho_Chi_Minh' );
update_option( 'date_format', 'd/m/Y' );
update_option( 'default_comment_status', 'closed' );
update_option( 'default_ping_status', 'closed' );
update_option( 'permalink_structure', '/blog/%postname%' );
update_option( 'category_base', 'blog/category' );
update_option( 'tag_base', 'blog/tag' );
delete_option( 'rewrite_rules' );

if ( ! is_plugin_active( 'seo-by-rank-math/rank-math.php' ) ) {
	$result = activate_plugin( 'seo-by-rank-math/rank-math.php' );
	if ( is_wp_error( $result ) ) {
		echo 'Chưa bật được Rank Math: ' . $result->get_error_message() . "\n";
	}
}

// Bỏ qua trình cài đặt lần đầu của Rank Math: chưa xong bước đó thì plugin không xuất dữ liệu SEO
update_option( 'rank_math_wizard_completed', true );
update_option( 'rank_math_registration_skip', true );
update_option( 'rank_math_is_configured', true );

$general = (array) get_option( 'rank-math-options-general', array() );
update_option( 'rank-math-options-general', array( 'headless_support' => 'on', 'breadcrumbs' => 'off' ) + $general );

$titles = (array) get_option( 'rank-math-options-titles', array() );
update_option(
	'rank-math-options-titles',
	array(
		'title_separator'         => '–',
		'knowledgegraph_type'     => 'company',
		'knowledgegraph_name'     => 'Wedify',
		'website_name'            => 'Wedify',
		'disable_author_archives' => 'on',
		'disable_date_archives'   => 'on',
		'pt_post_default_rich_snippet' => 'article',
		'pt_post_default_article_type' => 'BlogPosting',
	) + $titles
);

// Sitemap do website dựng (/sitemap.xml)
$modules = (array) get_option( 'rank_math_modules', array() );
update_option( 'rank_math_modules', array_values( array_unique( array_merge( array_diff( $modules, array( 'sitemap' ) ), array( 'redirections', 'rich-snippet', 'seo-analysis' ) ) ) ) );
if ( class_exists( 'RankMath\\Installer' ) ) {
	RankMath\Installer::create_tables( array( 'redirections' ) );
}
