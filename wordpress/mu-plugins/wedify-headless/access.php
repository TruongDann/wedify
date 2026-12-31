<?php
/**
 * REST API chỉ trả lời người đã đăng nhập (trình soạn thảo) và máy chủ Next.js (header `X-Wedify-Key`).
 * XML-RPC tắt hẳn: website không dùng và hay bị dò mật khẩu.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function wedify_has_valid_key() {
	$key = isset( $_SERVER['HTTP_X_WEDIFY_KEY'] ) ? (string) wp_unslash( $_SERVER['HTTP_X_WEDIFY_KEY'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	return '' !== $key && hash_equals( WEDIFY_SECRET, $key );
}

// Chạy sau khi WordPress đã xác thực. Vài request của trình soạn thảo không kèm nonce nên bị coi là ẩn danh:
// có cookie đăng nhập hợp lệ thì vẫn cho qua, dữ liệu trả về chỉ ở mức công khai.
add_filter(
	'rest_pre_dispatch',
	function ( $result ) {
		if ( null !== $result || is_user_logged_in() || wedify_has_valid_key() || wp_validate_auth_cookie( '', 'logged_in' ) ) {
			return $result;
		}
		return new WP_Error( 'wedify_api_private', 'API của website này không công khai.', array( 'status' => 401 ) );
	},
	1
);

add_filter( 'xmlrpc_enabled', '__return_false' );
add_filter( 'xmlrpc_methods', '__return_empty_array' );
remove_action( 'wp_head', 'rsd_link' );
remove_action( 'wp_head', 'rest_output_link_wp_head', 10 );
remove_action( 'template_redirect', 'rest_output_link_header', 11 );
