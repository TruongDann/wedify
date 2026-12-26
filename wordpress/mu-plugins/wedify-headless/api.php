<?php
/**
 * Dữ liệu blog cho Next.js, đã chuẩn hoá sẵn (chỉ máy chủ Next.js gọi được):
 *
 *   GET /wp-json/wedify/v1/posts?page=&per_page=&category=&exclude=   danh sách bài
 *   GET /wp-json/wedify/v1/posts/<slug>                               một bài, hoặc nơi bài đã chuyển tới
 *   GET /wp-json/wedify/v1/preview/<id>                               bản nháp / bản đang sửa
 *   GET /wp-json/wedify/v1/categories                                 chuyên mục có bài
 *   GET /wp-json/wedify/v1/sitemap                                    mọi bài đã đăng
 *
 * Tiêu đề, mô tả, schema của từng bài lấy từ endpoint `rankmath/v1/getHead` của Rank Math.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'rest_api_init',
	function () {
		$routes = array(
			'/posts'                         => 'wedify_rest_posts',
			'/posts/(?P<slug>[^/]+)'         => 'wedify_rest_post',
			'/preview/(?P<id>\d+)'           => 'wedify_rest_preview',
			'/categories'                    => 'wedify_rest_categories',
			'/sitemap'                       => 'wedify_rest_sitemap',
		);
		foreach ( $routes as $route => $callback ) {
			register_rest_route(
				'wedify/v1',
				$route,
				array(
					'methods'             => WP_REST_Server::READABLE,
					'permission_callback' => 'wedify_has_valid_key',
					'callback'            => $callback,
				)
			);
		}
	}
);

/** Bỏ thẻ HTML, mã hoá ký tự và khoảng trắng thừa. Thêm dấu cách ở thẻ khối để chữ hai đoạn không dính nhau. */
function wedify_text( $value ) {
	$spaced = preg_replace( '#</?(p|h[1-6]|li|td|th|tr|br|div|figcaption|blockquote)\b#i', ' $0', (string) $value );
	return trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( $spaced ), ENT_QUOTES, 'UTF-8' ) ) );
}

/** Bài có bị đặt noindex không (riêng bài, hoặc mặc định trong Rank Math → Titles & Meta → Posts). */
function wedify_is_noindex( $post_id ) {
	$robots = get_post_meta( $post_id, 'rank_math_robots', true );
	if ( empty( $robots ) ) {
		$titles = get_option( 'rank-math-options-titles', array() );
		$robots = isset( $titles['pt_post_custom_robots'], $titles['pt_post_robots'] ) && 'on' === $titles['pt_post_custom_robots']
			? $titles['pt_post_robots']
			: array();
	}
	return ! get_option( 'blog_public' ) || in_array( 'noindex', (array) $robots, true );
}

function wedify_image( $attachment_id ) {
	$src = $attachment_id ? wp_get_attachment_image_src( $attachment_id, 'full' ) : false;
	if ( ! $src ) {
		return null;
	}
	return array(
		'url'    => $src[0],
		'width'  => (int) $src[1],
		'height' => (int) $src[2],
		'alt'    => (string) get_post_meta( $attachment_id, '_wp_attachment_image_alt', true ),
	);
}

/** Chuyên mục mặc định "Chưa phân loại" không hiện trên website; đổi tên nó trong WordPress thì hiện như thường. */
function wedify_is_unsorted( $term ) {
	return (int) get_option( 'default_category' ) === (int) $term->term_id
		&& in_array( $term->name, array( 'Uncategorized', __( 'Uncategorized' ), 'Chưa phân loại' ), true );
}

/** Chuyên mục chính do Rank Math chọn, không có thì lấy chuyên mục đầu tiên. */
function wedify_primary_category( $post_id ) {
	$term = get_term( (int) get_post_meta( $post_id, 'rank_math_primary_category', true ), 'category' );
	if ( ! $term || is_wp_error( $term ) ) {
		$terms = get_the_terms( $post_id, 'category' );
		$term  = is_array( $terms ) && $terms ? $terms[0] : null;
	}
	return $term && ! wedify_is_unsorted( $term ) ? array(
		'name' => wedify_text( $term->name ),
		'slug' => $term->slug,
	) : null;
}

function wedify_summary( WP_Post $post ) {
	$text  = wedify_text( strip_shortcodes( $post->post_content ) );
	$words = '' === $text ? 0 : count( explode( ' ', $text ) );
	return array(
		'id'             => $post->ID,
		'slug'           => $post->post_name,
		'title'          => wedify_text( get_the_title( $post ) ),
		'excerpt'        => '' !== trim( $post->post_excerpt ) ? wedify_text( $post->post_excerpt ) : wp_trim_words( $text, 32, '…' ),
		'publishedAt'    => get_post_time( DATE_ATOM, true, $post ),
		'updatedAt'      => get_post_modified_time( DATE_ATOM, true, $post ),
		'author'         => get_the_author_meta( 'display_name', $post->post_author ),
		'category'       => wedify_primary_category( $post->ID ),
		'image'          => wedify_image( get_post_thumbnail_id( $post ) ),
		// Khoảng 200 từ mỗi phút với tiếng Việt
		'readingMinutes' => max( 1, (int) round( $words / 200 ) ),
		'noindex'        => wedify_is_noindex( $post->ID ),
	);
}

function wedify_full( WP_Post $post ) {
	$GLOBALS['post'] = $post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride
	setup_postdata( $post );
	$html = apply_filters( 'the_content', $post->post_content );
	wp_reset_postdata();
	return wedify_summary( $post ) + array(
		'html' => $html,
		'link' => get_permalink( $post ),
	);
}

function wedify_rest_posts( WP_REST_Request $request ) {
	$query = new WP_Query(
		array(
			'post_type'           => 'post',
			'post_status'         => 'publish',
			'paged'               => max( 1, (int) $request['page'] ),
			'posts_per_page'      => min( 50, max( 1, (int) ( $request['per_page'] ? $request['per_page'] : 12 ) ) ),
			'category_name'       => sanitize_title( (string) $request['category'] ),
			'post__not_in'        => array_filter( array_map( 'intval', explode( ',', (string) $request['exclude'] ) ) ), // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams
			'ignore_sticky_posts' => true,
		)
	);
	return array(
		'items' => array_map( 'wedify_summary', $query->posts ),
		'total' => (int) $query->found_posts,
		'pages' => (int) $query->max_num_pages,
	);
}

function wedify_rest_post( WP_REST_Request $request ) {
	$slug = sanitize_title( rawurldecode( $request['slug'] ) );
	$post = get_page_by_path( $slug, OBJECT, 'post' );
	if ( $post && 'publish' === $post->post_status ) {
		return array( 'post' => wedify_full( $post ) );
	}
	return array(
		'post'     => null,
		'redirect' => wedify_find_redirect( $slug ),
	);
}

/** Bài không còn ở đường dẫn này: xem chuyển hướng khai báo trong Rank Math, rồi tới đường dẫn cũ của bài. */
function wedify_find_redirect( $slug ) {
	global $wpdb;

	$table = $wpdb->prefix . 'rank_math_redirections';
	if ( class_exists( 'RankMath' ) && $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $table ) ) === $table ) {
		$rows = $wpdb->get_results( "SELECT sources, url_to FROM {$table} WHERE status = 'active' AND header_code < 400" ); // phpcs:ignore WordPress.DB.PreparedSQL
		foreach ( (array) $rows as $row ) {
			foreach ( (array) maybe_unserialize( $row->sources ) as $source ) {
				if ( isset( $source['pattern'], $source['comparison'] ) && 'exact' === $source['comparison'] && "blog/{$slug}" === trim( (string) wp_parse_url( $source['pattern'], PHP_URL_PATH ), '/' ) ) {
					return $row->url_to;
				}
			}
		}
	}

	$post_id = (int) $wpdb->get_var(
		$wpdb->prepare(
			"SELECT pm.post_id FROM {$wpdb->postmeta} pm INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id WHERE pm.meta_key = '_wp_old_slug' AND pm.meta_value = %s AND p.post_status = 'publish' AND p.post_type = 'post' ORDER BY pm.meta_id DESC LIMIT 1",
			$slug
		)
	);
	return $post_id ? get_permalink( $post_id ) : null;
}

function wedify_rest_preview( WP_REST_Request $request ) {
	$post = get_post( (int) $request['id'] );
	if ( ! $post || 'post' !== $post->post_type || 'trash' === $post->post_status ) {
		return new WP_Error( 'not_found', 'Không có bài này', array( 'status' => 404 ) );
	}
	// Đang sửa bài đã đăng: phần chưa lưu nằm ở bản tự lưu
	$autosave = wp_get_post_autosave( $post->ID );
	if ( $autosave && $autosave->post_modified_gmt > $post->post_modified_gmt ) {
		$post->post_title   = $autosave->post_title;
		$post->post_content = $autosave->post_content;
		$post->post_excerpt = $autosave->post_excerpt;
	}
	return array( 'post' => wedify_full( $post ) );
}

function wedify_rest_categories() {
	$terms = get_terms(
		array(
			'taxonomy'   => 'category',
			'hide_empty' => true,
			'orderby'    => 'count',
			'order'      => 'DESC',
		)
	);
	$terms = is_array( $terms ) ? array_filter( $terms, fn( $term ) => ! wedify_is_unsorted( $term ) ) : array();
	return array_map(
		function ( $term ) {
			return array(
				'name'        => wedify_text( $term->name ),
				'slug'        => $term->slug,
				'description' => wedify_text( $term->description ),
				'count'       => (int) $term->count,
				'link'        => get_term_link( $term ),
			);
		},
		array_values( $terms )
	);
}

function wedify_rest_sitemap() {
	$posts = get_posts(
		array(
			'post_type'   => 'post',
			'post_status' => 'publish',
			'numberposts' => 5000,
		)
	);
	$out   = array();
	foreach ( $posts as $post ) {
		if ( wedify_is_noindex( $post->ID ) ) {
			continue;
		}
		$image = wedify_image( get_post_thumbnail_id( $post ) );
		$out[] = array(
			'slug'      => $post->post_name,
			'updatedAt' => get_post_modified_time( DATE_ATOM, true, $post ),
			'image'     => $image ? $image['url'] : null,
		);
	}
	return $out;
}
