<?php
/**
 * The homepage is a normal Page ("Home", Pages > Home in wp-admin), set as the static front page
 * under Settings > Reading. templates/front-page.html only adds the header, the Contact section
 * and the footer around the page's content.
 *
 * Tiles: each slider tile is a Group block (class "gr-tile") holding a media Group with a class like
 * "gr-img-handelsblatt" (inc/tile-images.php turns it into the animation or image) and a title
 * paragraph linking to /work/<slug>/. Drag tiles to reorder them; the "Next project" order follows
 * (inc/work.php). The order can also be set under "Project order" in wp-admin (inc/project-order.php). New tiles: inserter > Patterns > "Homepage tiles".
 */

/** The default homepage content (what the page is created with). */
function gr_home_default_content() {
	$file = __DIR__ . '/home-content.html';
	return is_readable( $file ) ? (string) file_get_contents( $file ) : '';
}

/** The Home page ID (the static front page), 0 if none. */
function gr_home_page_id() {
	if ( 'page' !== get_option( 'show_on_front' ) ) {
		return 0;
	}
	$id = (int) get_option( 'page_on_front' );
	return ( $id && get_post( $id ) ) ? $id : 0;
}

/**
 * One-time setup (runs on the first request after the theme update, locally and on any other install):
 * create the "Home" page from the default content and make it the static front page.
 * Skipped if a static front page is already set, so it never overrides a choice made in Settings > Reading.
 */
add_action( 'init', function () {
	if ( get_option( 'gr_home_page_setup' ) ) {
		return;
	}
	if ( gr_home_page_id() ) {
		update_option( 'gr_home_page_setup', 'existing' );
		return;
	}
	$content = gr_home_default_content();
	if ( '' === $content ) {
		return;
	}
	$page = get_page_by_path( 'home' );
	if ( ! $page ) {
		// Saved as is: the markup (tabindex, buttons, aria) must not go through the content filter of a logged-out request.
		$kses = has_filter( 'content_save_pre', 'wp_filter_post_kses' );
		if ( $kses ) {
			kses_remove_filters();
		}
		$id = wp_insert_post( wp_slash( array(
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_title'   => 'Home',
			'post_name'    => 'home',
			'post_content' => $content,
			'menu_order'   => -1,
		) ), true );
		if ( $kses ) {
			kses_init_filters();
		}
		if ( is_wp_error( $id ) || ! $id ) {
			return;
		}
	} else {
		$id = $page->ID;
	}
	update_option( 'page_on_front', (int) $id );
	update_option( 'show_on_front', 'page' );
	update_option( 'gr_home_page_setup', gmdate( 'c' ) );
}, 20 );

/**
 * The page content goes straight into <main>, without the Post Content block's wrapper div,
 * so the homepage HTML stays exactly as it was when the content lived in the template.
 * If no static front page is set, the default content is shown instead.
 */
add_filter( 'render_block_core/post-content', function ( $html, $block ) {
	if ( false === strpos( $block['attrs']['className'] ?? '', 'gr-home-content' ) ) {
		return $html;
	}
	if ( ! gr_home_page_id() || ! is_front_page() ) {
		return do_shortcode( do_blocks( gr_home_default_content() ) );
	}
	$html = preg_replace( '/^\s*<div\b[^>]*>/', '', $html, 1 );
	return preg_replace( '/<\/div>\s*$/', '', $html, 1 );
}, 10, 2 );

/** Inserter patterns: one per homepage tile, so a removed tile can be added back (Patterns > Homepage tiles). */
add_action( 'init', function () {
	register_block_pattern_category( 'gr-home', array( 'label' => 'Homepage tiles' ) );
	$links = array();
	if ( preg_match_all( '#gr-img-([a-z0-9-]+).*?class="gr-tile__title"><a href="([^"]+)">#s', gr_home_default_content(), $m, PREG_SET_ORDER ) ) {
		foreach ( $m as $row ) {
			$links[ $row[1] ] = $row[2];
		}
	}
	foreach ( giampiero_tile_alts() as $slug => $label ) {
		$href  = $links[ $slug ] ?? '/work/' . $slug . '/';
		$label = esc_html( $label );
		register_block_pattern( 'giampiero/tile-' . $slug, array(
			'title'      => 'Tile: ' . $label,
			'categories' => array( 'gr-home' ),
			'blockTypes' => array( 'core/group' ),
			'content'    => '<!-- wp:group {"className":"gr-tile","layout":{"type":"default"}} -->'
				. '<div class="wp-block-group gr-tile"><!-- wp:group {"className":"gr-tile__media gr-img-' . $slug . '","layout":{"type":"default"}} -->'
				. '<div class="wp-block-group gr-tile__media gr-img-' . $slug . '"></div>'
				. '<!-- /wp:group --><!-- wp:paragraph {"className":"gr-tile__title"} -->'
				. '<p class="gr-tile__title"><a href="' . esc_url( $href ) . '">' . $label . '</a></p>'
				. '<!-- /wp:paragraph --></div><!-- /wp:group -->',
		) );
	}
}, 30 );

/**
 * Accessibility attributes the Group block cannot store (role, aria-label, tabindex). They are kept out of the
 * page content so every block stays valid in the editor, and added here when the page is rendered.
 */
function gr_home_group_attrs( $classes ) {
	if ( preg_match( '/(?:^|\s)gr-slider(?:\s|$)/', $classes ) ) {
		return array( 'tabindex' => '0', 'aria-label' => 'Selected works' );
	}
	if ( preg_match( '/(?:^|\s)gr-about__panel(?:\s|$)/', $classes ) ) {
		return array( 'role' => 'img', 'aria-label' => 'Portrait of Giampiero Riggio' );
	}
	if ( false !== strpos( $classes, 'gr-tile__media' ) && preg_match( '/gr-img-([a-z0-9-]+)/', $classes, $m ) ) {
		$names = array(
			'dm-online-shop'  => 'dm Drogeriemarkt — Online shop',
			'4711'            => '4711 — Online shop',
			'husqvarna'       => 'Husqvarna — Product pages optimization',
			'freistil-brand'  => 'freistil — Brand developement & Social Media',
			'ulla-popken'     => 'Ulla Popken — Autumn Campaign',
			'zeit-wert-geben' => 'dm — Zeit Wert Geben',
		);
		$alts = giampiero_tile_alts();
		$name = $names[ $m[1] ] ?? ( $alts[ $m[1] ] ?? $m[1] );
		return array( 'role' => 'img', 'aria-label' => 'Image placeholder for ' . $name );
	}
	return array();
}

add_filter( 'render_block_core/group', function ( $html, $block ) {
	$attrs = gr_home_group_attrs( $block['attrs']['className'] ?? '' );
	if ( ! $attrs || ! preg_match( '/^\s*<[a-z]+\b[^>]*>/', $html, $tag ) ) {
		return $html;
	}
	$add = '';
	foreach ( $attrs as $name => $value ) {
		if ( ! preg_match( '/\s' . $name . '=/', $tag[0] ) ) {
			$add .= ' ' . $name . '="' . esc_attr( $value ) . '"';
		}
	}
	return $add ? substr_replace( $html, substr( $tag[0], 0, -1 ) . $add . '>', 0, strlen( $tag[0] ) ) : $html;
}, 5, 2 );

/**
 * A slide is hidden while its case page isn't published (draft, pending, private, trashed or deleted).
 * The case is found from the /work/<slug>/ link in the slide's title, so it works for the page content stored
 * in the database as well as for the default content. Only the public front end is affected; tiles without
 * a /work/ link are left alone. "Next project" already skips unpublished cases (inc/work.php).
 */
add_filter( 'render_block_core/group', function ( $html, $block ) {
	if ( is_admin() || ! preg_match( '/(?:^|\s)gr-tile(?:\s|$)/', $block['attrs']['className'] ?? '' ) ) {
		return $html;
	}
	if ( ! preg_match( '#class="[^"]*\bgr-tile__title\b[^"]*"[^>]*>\s*(?:<(?!a\b)[a-z]+[^>]*>\s*)*<a\b[^>]*?href="[^"]*?/work/([a-z0-9-]+)/?"#i', $html, $m ) ) {
		return $html;
	}
	$page = get_page_by_path( 'work/' . $m[1] );   // any status: checked below
	return ( $page && 'publish' === $page->post_status ) ? $html : '';
}, 4, 2 );

/**
 * Slider tiles link to their case page again (user, 2026-12-15): the title keeps its link and a click anywhere on the
 * slide follows it (motion.js). The "case intro on click" (2026-12) is switched off; flip GR_TILE_INTRO to bring it back.
 */
defined( 'GR_TILE_INTRO' ) || define( 'GR_TILE_INTRO', false );
add_filter( 'render_block_core/paragraph', function ( $html, $block ) {
	if ( ! GR_TILE_INTRO || false === strpos( ' ' . ( $block['attrs']['className'] ?? '' ) . ' ', ' gr-tile__title ' ) ) {
		return $html;
	}
	// Click on a slide: its case intro shows on a light grey circle (motion.js). The text is read from the case page itself.
	if ( preg_match( '#<a\b[^>]*href="([^"]+)"#', $html, $m ) ) {
		$case = gr_tile_case_intro( $m[1] );
		if ( '' !== $case['text'] ) {
			$attr = ' data-intro="' . esc_attr( $case['text'] ) . '"';
			if ( $case['facts'] ) {
				$attr .= ' data-facts="' . esc_attr( wp_json_encode( $case['facts'] ) ) . '"';
			}
			$html = preg_replace( '#^(\s*<p\b)#', '$1' . $attr, $html, 1 );
		}
	}
	return preg_replace( '#<a\b[^>]*>(.*?)</a>#s', '<span class="gr-tile__name">$1</span>', $html );   // the span keeps the hover underline
}, 10, 2 );

/** The intro paragraph (plain text) and the facts (label/value pairs) of the case page a slide links to. */
function gr_tile_case_intro( $href ) {
	$out  = array( 'text' => '', 'facts' => array() );
	$path = trim( (string) wp_parse_url( $href, PHP_URL_PATH ), '/' );
	$home = trim( (string) wp_parse_url( home_url(), PHP_URL_PATH ), '/' );
	if ( '' !== $home && 0 === strpos( $path, $home . '/' ) ) {
		$path = substr( $path, strlen( $home ) + 1 );
	}
	$page = $path ? get_page_by_path( $path ) : null;
	if ( ! $page ) {
		return $out;
	}
	$plain = function ( $html ) {
		return trim( html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' ) );
	};
	if ( preg_match( '#<p\b[^>]*class="[^"]*\bgr-m-intro__text\b[^"]*"[^>]*>(.*?)</p>#s', $page->post_content, $m ) ) {
		$out['text'] = $plain( $m[1] );
	}
	if ( preg_match_all( '#<p\b[^>]*class="[^"]*\bgr-m-fact__label\b[^"]*"[^>]*>(.*?)</p>\s*(?:<!--[^>]*-->\s*)*<p\b[^>]*class="[^"]*\bgr-m-fact__value\b[^"]*"[^>]*>(.*?)</p>#s', $page->post_content, $f, PREG_SET_ORDER ) ) {
		foreach ( $f as $pair ) {
			$label = $plain( $pair[1] );
			$value = $plain( $pair[2] );
			if ( '' !== $label && '' !== $value ) {
				$out['facts'][] = array( $label, $value );
			}
		}
	}
	return $out;
}
