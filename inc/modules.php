<?php
/**
 * Case study modules.
 *
 * Every module is plain core-block markup (groups, paragraphs, covers) with a "gr-m-*" class,
 * so it can be inserted from the pattern library and edited visually without code.
 * The functions below are the single source for that markup: the patterns in /patterns
 * and the seeding script for the example case studies both call them.
 *
 * Media are Cover blocks with the class "gr-ph": a grey placeholder until an image or
 * video is added. Their format comes from the cover's block style (Square, Wide, Portrait …).
 */

/** Escape text for use inside block markup. */
function gr_t( $text ) {
	return esc_html( $text );
}

/** Paragraph block. $html is trusted markup (may contain <a>, <br>, <strong>). */
function gr_p( $html, $class = '' ) {
	$attr = $class ? ' {"className":"' . $class . '"}' : '';
	$cls  = $class ? ' class="' . $class . '"' : '';
	return "<!-- wp:paragraph$attr -->\n<p$cls>$html</p>\n<!-- /wp:paragraph -->\n";
}

/**
 * Group block.
 *
 * @param string $class   CSS classes.
 * @param string $inner   Inner block markup.
 * @param string $tag     HTML tag (div or section).
 * @param string $bg      Optional background colour (hex), editable in the sidebar.
 * @param string $fg      Optional text colour (hex), e.g. white on a dark band.
 */
function gr_group( $class, $inner, $tag = 'div', $bg = '', $fg = '' ) {
	$attrs = array();
	if ( 'div' !== $tag ) {
		$attrs['tagName'] = $tag;
	}
	$color = array_filter( array( 'background' => $bg, 'text' => $fg ) );
	if ( $color ) {
		$attrs['style'] = array( 'color' => $color );
	}
	$attrs['className'] = $class;
	$attrs['layout']    = array( 'type' => 'default' );
	$cls   = 'wp-block-group ' . $class . ( $fg ? ' has-text-color' : '' ) . ( $bg ? ' has-background' : '' );
	$css   = ( $fg ? 'color:' . $fg . ';' : '' ) . ( $bg ? 'background-color:' . $bg : '' );
	$style = $css ? ' style="' . rtrim( $css, ';' ) . '"' : '';
	return '<!-- wp:group ' . wp_json_encode( $attrs, JSON_UNESCAPED_SLASHES ) . " -->\n<$tag class=\"$cls\"$style>$inner</$tag>\n<!-- /wp:group -->\n";
}

/**
 * Media slot: a Cover block. Empty, it is a grey placeholder (pick an image or video for it in
 * the editor); with an attachment ID it shows that image. Its format follows the block style.
 *
 * Extra classes: "gr-desktop-only" hides the slot on phones, "gr-mobile-only" shows it only there,
 * "gr-natural" shows a filled image at its own proportions instead of cropping it to the format.
 *
 * @param string|array $style Block style name, or array( style, attachment ID, extra classes ).
 * @param int          $img   Attachment ID (optional).
 * @param string       $extra Extra classes (optional).
 */
function gr_ph( $style = '', $img = 0, $extra = '' ) {
	if ( is_array( $style ) ) {
		$extra = isset( $style[2] ) ? $style[2] : '';
		$img   = isset( $style[1] ) ? $style[1] : 0;
		$style = isset( $style[0] ) ? $style[0] : '';
	}
	$class = 'gr-ph' . ( $style ? ' is-style-' . $style : '' ) . ( $extra ? ' ' . $extra : '' );
	$url   = $img ? wp_get_attachment_url( $img ) : '';
	$attrs = array();
	$media = '';
	if ( $url && 0 === strpos( (string) get_post_mime_type( $img ), 'video/' ) ) {
		// Video: muted, looping, autoplaying background (poster added on render, see gr_cover_video_poster).
		$attrs = array( 'url' => $url, 'id' => (int) $img, 'backgroundType' => 'video' );
		$media = '<video class="wp-block-cover__video-background intrinsic-ignore" autoplay muted loop playsinline src="' . esc_url( $url ) . '" data-object-fit="cover"></video>';
	} elseif ( $url ) {
		$attrs = array( 'url' => $url, 'id' => (int) $img );
		$alt   = get_post_meta( $img, '_wp_attachment_image_alt', true );
		$media = '<img class="wp-block-cover__image-background wp-image-' . (int) $img . '" alt="' . esc_attr( $alt ) . '" src="' . esc_url( $url ) . '" data-object-fit="cover"/>';
	}
	$attrs += array( 'dimRatio' => 0, 'isDark' => false, 'className' => $class );
	return '<!-- wp:cover ' . wp_json_encode( $attrs, JSON_UNESCAPED_SLASHES ) . ' -->' . "\n"
		. '<div class="wp-block-cover is-light ' . $class . '"><span aria-hidden="true" class="wp-block-cover__background has-background-dim-0 has-background-dim"></span>' . $media . '<div class="wp-block-cover__inner-container"></div></div>' . "\n"
		. "<!-- /wp:cover -->\n";
}

/** Several media slots, one per item: a style name, or array( style, attachment ID ). */
function gr_phs( array $styles ) {
	return implode( '', array_map( 'gr_ph', $styles ) );
}

/* ------------------------------------------------------------------
   Modules
------------------------------------------------------------------ */

/** Intro: page title, intro text and a row of facts (Client, Year …). */
function gr_m_intro( $text, array $facts ) {
	$f = '';
	foreach ( $facts as $label => $value ) {
		$f .= gr_group( 'gr-m-fact', gr_p( gr_t( $label ), 'gr-m-fact__label' ) . gr_p( gr_t( $value ), 'gr-m-fact__value' ) );
	}
	$inner = "<!-- wp:post-title {\"level\":1,\"className\":\"gr-m-intro__title\"} /-->\n"
		. gr_p( gr_t( $text ), 'gr-m-intro__text' )
		. gr_group( 'gr-m-facts', $f );
	return gr_group( 'gr-m gr-m-intro', $inner, 'section' );
}

/**
 * Media, full bleed: edge to edge, panorama format by default.
 * Optional $mobile: a second slot shown on phones instead (e.g. array( 'square', ID )).
 */
function gr_m_media_full( $style = '', $mobile = null ) {
	if ( null === $mobile ) {
		return gr_group( 'gr-m gr-m-media is-full', gr_ph( $style ), 'section' );
	}
	$d = is_array( $style ) ? $style : array( $style );
	$m = is_array( $mobile ) ? $mobile : array( $mobile );
	$d = array( isset( $d[0] ) ? $d[0] : '', isset( $d[1] ) ? $d[1] : 0, 'gr-desktop-only' );
	$m = array( isset( $m[0] ) ? $m[0] : 'square', isset( $m[1] ) ? $m[1] : 0, 'gr-mobile-only' );
	return gr_group( 'gr-m gr-m-media is-full', gr_ph( $d ) . gr_ph( $m ), 'section' );
}

/** Media on the grid: inside the page margins, 16:9 by default. */
function gr_m_media( $style = '' ) {
	return gr_group( 'gr-m gr-m-media', gr_ph( $style ), 'section' );
}

/** Text: paragraphs in the centred column (columns 4–9). */
function gr_m_text( array $paras ) {
	return gr_group( 'gr-m gr-m-text', implode( '', array_map( function ( $p ) { return gr_p( gr_t( $p ) ); }, $paras ) ), 'section' );
}

/** Text, two columns: a heading on the left, paragraphs on the right. */
function gr_m_split( $title, array $paras ) {
	$body = implode( '', array_map( function ( $p ) { return gr_p( gr_t( $p ) ); }, $paras ) );
	return gr_group( 'gr-m gr-m-split', gr_p( gr_t( $title ), 'gr-m-split__title' ) . gr_group( 'gr-m-split__body', $body ), 'section' );
}

/**
 * Statement: a large serif sentence with an optional source line.
 * Optional colour band: $bg (hex) and its text colour $fg. A cite line break is written as "\n".
 * $variant 'center': serif statement centred in columns 3–10.
 */
function gr_m_quote( $text, $cite = '', $bg = '', $fg = '', $variant = '' ) {
	$cite  = $cite ? implode( '<br>', array_map( 'gr_t', explode( "\n", $cite ) ) ) : '';
	$inner = gr_p( gr_t( $text ), 'gr-m-quote__text' ) . ( $cite ? gr_p( $cite, 'gr-m-quote__cite' ) : '' );
	$class = 'gr-m gr-m-quote' . ( $variant ? ' gr-m-quote--' . $variant : '' ) . ( $bg ? ' gr-m-band' : '' );
	return gr_group( $class, $inner, 'section', $bg, $fg );
}

/** Screens on a colour band: phones (or other formats) side by side, centred. */
function gr_m_screens( $bg, array $styles ) {
	return gr_group( 'gr-m gr-m-band gr-m-screens', gr_group( 'gr-m-screens__row', gr_phs( $styles ) ), 'section', $bg );
}

/**
 * Device: one or more large centred media (columns 3–10), optionally on a colour band.
 * $variant 'pair': two media side by side in columns 3–6 and 7–10, at their own proportions (add gr-natural),
 *   with the page margin around them; stacked on phones.
 * $variant 'narrow': a smaller centred media, columns 4–9 (e.g. an icon set).
 *
 * Two images side by side, which one?
 * - Device pair (gr_m_device( …, 'pair' )): framed screens or sheets of any proportion, inside the margins,
 *   with space around them, optionally on a band (dm style guide, Husqvarna iPads).
 * - Mosaic pair (gr_m_mosaic( …, 'pair' )): photos or slides cut to 16:9, edge to edge, touching, no gap (4711).
 */
function gr_m_device( $bg, array $styles, $variant = '' ) {
	$class = 'gr-m gr-m-device' . ( $variant ? ' gr-m-device--' . $variant : '' ) . ( $bg ? ' gr-m-band' : '' );
	return gr_group( $class, gr_phs( $styles ), 'section', $bg );
}

/**
 * Scrolling screen (2026-12-15, Rolf Benz): a tall page screenshot in a 4:3 tablet screen that scrolls down to the end
 * and back (case.js, ".gr-scrollshot"). A shortcode so the image URL follows the site address; $file is in assets/images/work.
 */
add_shortcode( 'gr_scrollshot', function ( $atts ) {
	$atts = shortcode_atts( array( 'file' => '', 'alt' => '' ), $atts );
	$url  = get_theme_file_uri( 'assets/images/work/' . sanitize_file_name( $atts['file'] ) );
	return '<div class="gr-scrollshot"><img src="' . esc_url( $url ) . '" alt="' . esc_attr( $atts['alt'] ) . '" loading="lazy" decoding="async"></div>';
} );
function gr_scrollshot( $file, $alt = '' ) {
	return "<!-- wp:shortcode -->\n[gr_scrollshot file=\"" . $file . "\" alt=\"" . $alt . "\"]\n<!-- /wp:shortcode -->\n";
}

/**
 * Mosaic: squares (3 columns) and wides (6 columns) on the grid.
 * $variant 'feature': four images as one big square, a portrait and two stacked tiles (desktop).
 * $variant 'pair': 16:9 images two per row, edge to edge (see gr_m_device for device pair vs mosaic pair).
 * $variant 'six' (2026-12-09, freistil): six tiles per row (two per row on phones); squares, or Portrait at 4:5.
 * $variant 'three' (2026-12-09, freistil): 16:9 images three per row, edge to edge; stacked on phones.
 * Extra class 'gr-big' on a square (2026-12-09, Ulla Popken): a big square, 6 columns by two rows.
 */
function gr_m_mosaic( array $styles, $variant = '' ) {
	return gr_group( 'gr-m gr-m-mosaic' . ( $variant ? ' gr-m-mosaic--' . $variant : '' ), gr_phs( $styles ), 'section' );
}

/**
 * Masonry: three columns of mixed formats.
 * $variant 'collage' (2026-12-09, freistil): up to nine photos scattered over the full width in two loose
 * columns, positions fixed in case.css by order; the layout scales down as is on phones (like the live site).
 */
function gr_m_masonry( array $styles, $variant = '' ) {
	return gr_group( 'gr-m gr-m-masonry' . ( $variant ? ' gr-m-masonry--' . $variant : '' ), gr_phs( $styles ), 'section' );
}

/**
 * Embedded player (YouTube, Vimeo) as a media slot: a Custom HTML block with an iframe in a box of the
 * given format (block style name: video, portrait …). Edit the URL in the block's HTML.
 * $extra: extra classes, e.g. gr-embed--45 for a 4:5 box.
 */
function gr_embed( $url, $style = 'video', $extra = '', $title = 'Video' ) {
	$class = 'gr-ph gr-embed' . ( $style ? ' is-style-' . $style : '' ) . ( $extra ? ' ' . $extra : '' );
	return "<!-- wp:html -->\n<div class=\"$class\"><iframe src=\"" . esc_url( $url ) . '" title="' . esc_attr( $title ) . '" loading="lazy" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe></div>' . "\n<!-- /wp:html -->\n";
}

/**
 * Film: a 16:9 media with a title and caption below.
 * Optional $embed: a YouTube/Vimeo embed URL, shown as a player instead of the media slot.
 */
function gr_m_film( $title, $text, $embed = '' ) {
	$cap   = gr_p( gr_t( $title ), 'gr-m-film__title' ) . gr_p( gr_t( $text ) );
	$media = $embed ? gr_embed( $embed, 'video', '', $title ) : gr_ph( 'video' );
	return gr_group( 'gr-m gr-m-film', $media . gr_group( 'gr-m-film__caption', $cap ), 'section' );
}

/**
 * Awards: a label, then one row per award (logo + lines).
 * A row is a list of lines, or array( 'logo' => attachment ID, 'lines' => array( … ) ).
 */
function gr_m_awards( array $rows, $label = 'Awards' ) {
	$inner = gr_p( gr_t( $label ), 'gr-label gr-m-awards__label' );
	foreach ( $rows as $row ) {
		$logo   = isset( $row['logo'] ) ? $row['logo'] : 0;
		$lines  = isset( $row['lines'] ) ? $row['lines'] : $row;
		$text   = implode( '', array_map( function ( $l ) { return gr_p( gr_t( $l ) ); }, $lines ) );
		$inner .= gr_group( 'gr-m-awards__row', gr_ph( 'logo', $logo ) . gr_group( 'gr-m-awards__text', $text ) );
	}
	return gr_group( 'gr-m gr-m-awards', $inner, 'section' );
}

/**
 * Slider: landscape images in a horizontal slider with arrows (same behaviour as the homepage).
 * Optional $images: attachment IDs (or array( style, ID ) items), one tile each; $count is then ignored.
 * $variant 'full' (2026-12-09, Ulla Popken): one full-bleed panorama slide at a time, arrows below on the margin.
 */
function gr_m_slider( $count = 6, $label = 'Gallery', array $images = array(), $variant = '' ) {
	$nav   = "<!-- wp:html -->\n<div class=\"gr-slider-nav\" aria-label=\"Slider controls\"><button type=\"button\" class=\"gr-slider-btn\" data-dir=\"-1\" aria-label=\"Previous images\"></button><button type=\"button\" class=\"gr-slider-btn\" data-dir=\"1\" aria-label=\"Next images\"></button></div>\n<!-- /wp:html -->\n";
	$head  = '<!-- wp:group {"className":"gr-section-label","layout":{"type":"flex","justifyContent":"space-between","flexWrap":"nowrap"}} -->' . "\n"
		. '<div class="wp-block-group gr-section-label">' . gr_p( gr_t( $label ), 'gr-label' ) . $nav . "</div>\n<!-- /wp:group -->\n";
	$style = 'full' === $variant ? 'panorama' : 'landscape';
	$items = $images ? $images : array_fill( 0, $count, 0 );
	$tiles = '';
	foreach ( $items as $item ) {
		$tiles .= gr_group( 'gr-tile', gr_ph( is_array( $item ) ? $item : array( $style, (int) $item ) ) );
	}
	$class = 'gr-m gr-works gr-m-slider' . ( $variant ? ' gr-m-slider--' . $variant : '' );
	return gr_group( $class, $head . gr_group( 'gr-slider', $tiles ), 'section' );
}

/** Staggered: tall media alternating left and right on a colour band; paragraphs become captions. */
function gr_m_stagger( $bg, $inner ) {
	return gr_group( 'gr-m gr-m-band gr-m-stagger', $inner, 'section', $bg );
}

/** A starter page: what a new Work entry opens with. */
function gr_m_starter() {
	return gr_m_intro( 'One or two sentences about the project: the challenge, the idea and the result.', array( 'Client' => 'Client name', 'Year' => '2025', 'Agency' => 'Agency', 'Type' => 'UX/UI' ) )
		. gr_m_media_full()
		. gr_m_text( array( 'Tell the story of the project here. Add more paragraphs with Enter, or insert other modules from the pattern library (the + button, then Patterns › Case study modules).' ) )
		. gr_m_mosaic( array( '', 'wide', '', '', '', '', '' ) );
}

/**
 * Cover blocks with a video background: add the video's poster frame (the featured image of the
 * video attachment) and preload, so the slot shows a still before the video starts.
 */
function gr_cover_video_poster( $html, $block ) {
	if ( empty( $block['attrs']['backgroundType'] ) || 'video' !== $block['attrs']['backgroundType'] || empty( $block['attrs']['id'] ) ) {
		return $html;
	}
	$poster = get_the_post_thumbnail_url( (int) $block['attrs']['id'], 'full' );
	if ( ! $poster || false !== strpos( $html, ' poster=' ) ) {
		return $html;
	}
	return preg_replace( '/<video class="wp-block-cover__video-background/', '<video poster="' . esc_url( $poster ) . '" preload="auto" class="wp-block-cover__video-background', $html, 1 );
}
add_filter( 'render_block_core/cover', 'gr_cover_video_poster', 10, 2 );
