<?php
/**
 * Case studies are normal Pages under the "Work" parent page (URL /work/<name>/).
 * This file adds their media formats, the pattern library, the automatic "Case study"
 * template for pages under Work, and the "Next project" link.
 */

/** The parent page that holds all case studies. */
function gr_work_parent_id() {
	$p = get_page_by_path( 'work' );
	return $p ? (int) $p->ID : 0;
}

/** Is this page a case study (a child of Work)? */
function gr_is_case_study( $post = null ) {
	$post   = get_post( $post );
	$parent = gr_work_parent_id();
	return $post && 'page' === $post->post_type && $parent && (int) $post->post_parent === $parent;
}

add_action( 'init', function () {
	/* Media formats: block styles on the Cover block (pick one in the sidebar, under Styles). */
	$formats = array(
		'square'    => 'Square 1:1',
		'wide'      => 'Wide 2:1',
		'landscape' => 'Landscape 3:2',
		'video'     => 'Video 16:9',
		'panorama'  => 'Panorama 12:5',
		'portrait'  => 'Portrait 3:4',
		'tall'      => 'Tall 9:16',
		'phone'     => 'Phone',
		'long'      => 'Long page 1:3',
		'logo'      => 'Logo 3:1',
	);
	foreach ( $formats as $name => $label ) {
		register_block_style( 'core/cover', array( 'name' => $name, 'label' => $label ) );
	}

	register_block_pattern_category( 'gr-modules', array(
		'label'       => 'Case study modules',
		'description' => 'Building blocks for case study pages, on the 12-column grid.',
	) );
} );

/* Pages under Work use the "Case study" template automatically (unless another one is picked). */
add_filter( 'page_template_hierarchy', function ( $templates ) {
	$post = get_queried_object();
	if ( $post instanceof WP_Post && gr_is_case_study( $post ) && ! get_page_template_slug( $post ) ) {
		array_unshift( $templates, 'case-study.php' );
	}
	return $templates;
} );

/**
 * Case study IDs in the order of the homepage slider (the single source of truth).
 * Reads the tile links (/work/<slug>/) from the Home page's content (Pages > Home), so reordering
 * tiles there reorders "Next project" too, and keeps the published case pages they point to.
 * Without a Home page it falls back to the default homepage content (inc/home-content.html).
 * Published case pages that have no slider tile yet follow at the end (by page Order, then title), so none is unreachable.
 */
function gr_work_order_ids() {
	static $ids = null;
	if ( null !== $ids ) {
		return $ids;
	}
	$parent = gr_work_parent_id();
	$ids    = array();
	if ( ! $parent ) {
		return $ids;
	}

	$home = function_exists( 'gr_home_page_id' ) ? gr_home_page_id() : 0;
	$html = $home ? (string) get_post_field( 'post_content', $home ) : '';
	if ( '' === $html && function_exists( 'gr_home_default_content' ) ) {
		$html = gr_home_default_content();
	}

	if ( $html && preg_match_all( '#class="[^"]*\bgr-tile__title\b[^"]*"[^>]*>\s*(?:<(?!a\b)[a-z]+[^>]*>\s*)*<a\b[^>]*?href="[^"]*?/work/([a-z0-9-]+)/?"#i', $html, $m ) ) {
		foreach ( $m[1] as $slug ) {
			$page = get_page_by_path( 'work/' . $slug );
			if ( $page && 'publish' === $page->post_status && (int) $page->post_parent === $parent && ! in_array( (int) $page->ID, $ids, true ) ) {
				$ids[] = (int) $page->ID;
			}
		}
	}

	$rest = get_posts( array(
		'post_type'      => 'page',
		'post_status'    => 'publish',
		'post_parent'    => $parent,
		'posts_per_page' => -1,
		'orderby'        => array( 'menu_order' => 'ASC', 'title' => 'ASC' ),
		'fields'         => 'ids',
	) );
	foreach ( $rest as $id ) {
		if ( ! in_array( (int) $id, $ids, true ) ) {
			$ids[] = (int) $id;
		}
	}
	return $ids;
}

/**
 * [gr_next_work]: link to the next case study in the homepage slider's order, wrapping from the last to the first.
 * Used in the Case study template.
 */
add_shortcode( 'gr_next_work', function () {
	if ( ! gr_work_parent_id() || ! is_page() ) {
		return '';
	}
	$ids = gr_work_order_ids();
	if ( count( $ids ) < 2 ) {
		return '';
	}
	$i    = array_search( (int) get_the_ID(), $ids, true );
	$next = $ids[ ( false === $i ? 0 : $i + 1 ) % count( $ids ) ];
	/* After Contact, above the legal footer. case.js pushes the page up into it (click, or scrolling on at the bottom). */
	return '<section class="gr-next">'
		. '<div class="gr-section-label has-divider"><p class="gr-label">Next project</p></div>'
		. '<p class="gr-next__link"><a href="' . esc_url( get_permalink( $next ) ) . '"><span class="gr-next__title">' . esc_html( get_the_title( $next ) ) . '</span><span class="gr-next__arrow" aria-hidden="true"></span></a></p>'
		. '</section>';
} );

/* Animated GIFs: no srcset, since WordPress's resized copies keep only the first frame. */
add_filter( 'wp_calculate_image_srcset', function ( $sources, $size, $src ) {
	return preg_match( '/\.gif(\?|$)/i', $src ) ? false : $sources;
}, 10, 3 );
