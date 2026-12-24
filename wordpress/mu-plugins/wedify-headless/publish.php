<?php
/**
 * Bài, chuyên mục hoặc thiết lập SEO thay đổi → báo website làm mới; nút "Xem trước" mở bài trên website.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Đánh dấu có thay đổi. Lời báo gửi một lần khi request kết thúc, lúc mọi dữ liệu đã lưu xong. */
function wedify_content_changed() {
	static $queued = false;
	if ( $queued ) {
		return;
	}
	$queued = true;
	add_action(
		'shutdown',
		function () {
			wp_remote_post(
				untrailingslashit( WEDIFY_URL ) . '/api/blog/revalidate',
				array(
					'blocking' => false,
					'timeout'  => 5,
					'headers'  => array( 'X-Wedify-Key' => WEDIFY_SECRET ),
				)
			);
		}
	);
}

// Đăng, sửa bài đã đăng, gỡ bài, bài hẹn giờ tới hạn
add_action(
	'transition_post_status',
	function ( $new_status, $old_status, $post ) {
		if ( 'post' === $post->post_type && in_array( 'publish', array( $new_status, $old_status ), true ) ) {
			wedify_content_changed();
		}
	},
	10,
	3
);

add_action(
	'before_delete_post',
	function ( $post_id, $post ) {
		if ( 'post' === $post->post_type && 'publish' === $post->post_status ) {
			wedify_content_changed();
		}
	},
	10,
	2
);

// Rank Math lưu ô SEO bằng một request riêng, sau khi bài đã lưu
foreach ( array( 'added_post_meta', 'updated_post_meta', 'deleted_post_meta' ) as $wedify_hook ) {
	add_action(
		$wedify_hook,
		function ( $meta_id, $post_id, $meta_key ) {
			$watched = 0 === strpos( $meta_key, 'rank_math_' ) || in_array( $meta_key, array( '_thumbnail_id', '_wp_attachment_image_alt' ), true );
			if ( $watched && 'rank_math_internal_links_processed' !== $meta_key ) {
				wedify_content_changed();
			}
		},
		10,
		3
	);
}

foreach ( array(
	'created_term',
	'edited_term',
	'delete_term',
	'profile_update',
	'permalink_structure_changed',
	'update_option_blog_public',
	'update_option_category_base',
	'update_option_rank-math-options-general',
	'update_option_rank-math-options-titles',
	'rank_math/redirection/saved',
) as $wedify_hook ) {
	add_action( $wedify_hook, 'wedify_content_changed', 10, 0 );
}
unset( $wedify_hook );

/**
 * Link xem trước có chữ ký, dùng được 12 giờ: mở được bản nháp trên website mà không cần đăng nhập ở đó.
 * Next.js kiểm tra chữ ký ở src/features/blog/preview.ts.
 */
add_filter(
	'preview_post_link',
	function ( $link, $post ) {
		if ( 'post' !== $post->post_type ) {
			return $link;
		}
		$expires = time() + 12 * HOUR_IN_SECONDS;
		return add_query_arg(
			array(
				'expires' => $expires,
				'sig'     => hash_hmac( 'sha256', "{$post->ID}.{$expires}", WEDIFY_SECRET ),
			),
			untrailingslashit( WEDIFY_URL ) . '/blog/preview/' . $post->ID
		);
	},
	10,
	2
);

// Pingback mở lại từng link trong bài sau khi đăng. Website không nhận pingback, việc này chỉ làm WordPress chậm đi.
remove_action( 'do_pings', 'do_all_pings', 10 );
