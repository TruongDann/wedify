<?php
/**
 * Giao diện của WordPress không dành cho người đọc: mọi trang công khai chuyển sang website Wedify,
 * để công cụ tìm kiếm không thấy hai bản của cùng một bài. Giữ nguyên wp-admin, REST API, cron và file tĩnh.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Rank Math chỉ xuất <title> khi theme khai báo title-tag
add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
	},
	99
);

function wedify_request_path() {
	return isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH ) : '/'; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
}

function wedify_is_file( $path ) {
	return (bool) preg_match( '#\.[a-z0-9]{2,5}$#i', $path );
}

function wedify_go( $path ) {
	wp_redirect( untrailingslashit( WEDIFY_URL ) . $path, 301, 'Wedify' ); // phpcs:ignore WordPress.Security.SafeRedirect
	exit;
}

// Sitemap của plugin SEO được xử lý trước template_redirect nên phải chặn sớm
add_action(
	'init',
	function () {
		if ( preg_match( '#/([a-z_-]+-)?sitemap(_index|\d*)?\.x[ms]l$#', wedify_request_path() ) ) {
			wedify_go( '/sitemap.xml' );
		}
	},
	0
);

add_action(
	'template_redirect',
	function () {
		$path = wedify_request_path();
		// Link xem trước của WordPress (?p=12&preview=true) → link xem trước có chữ ký trên website
		if ( is_preview() && current_user_can( 'edit_post', get_queried_object_id() ) ) {
			nocache_headers();
			wp_redirect( get_preview_post_link( get_queried_object_id() ), 302, 'Wedify' ); // phpcs:ignore WordPress.Security.SafeRedirect
			exit;
		}
		if ( is_feed() ) {
			wedify_go( '/blog/feed.xml' );
		}
		// File không tồn tại thì để WordPress trả 404: Next.js lấy ảnh từ đây, chuyển ngược lại sẽ thành vòng lặp
		if ( wedify_is_file( $path ) ) {
			return;
		}
		wedify_go( untrailingslashit( $path ) );
	},
	0
);

add_filter(
	'redirect_canonical',
	function ( $redirect_url ) {
		return wedify_is_file( wedify_request_path() ) ? false : $redirect_url;
	}
);
