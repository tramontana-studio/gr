<?php
/**
 * Homepage slider thumbnails.
 *
 * In templates/front-page.html each tile's media block carries a class like "gr-img-handelsblatt".
 * This filter turns that block into the project thumbnail (an <img>, cover-cropped to the 4:5 tile by CSS),
 * with a 600px and a 1200px version where both exist. Files live in assets/images/work/.
 * A block with no matching image keeps its grey placeholder.
 */
function giampiero_tile_alts() {
	return array(
		'handelsblatt'      => 'Handelsblatt AI trend reports',
		'babor'             => 'Babor Online Shop',
		'rolf-benz-web'     => 'ROLF BENZ Website',
		'dm-online-shop'    => 'dm Drogeriemarkt online shop',
		'4711'              => '4711 online shop',
		'brainhouse247'     => 'Brainhouse247',
		'husqvarna'         => 'Husqvarna product pages optimization',
		'ich-lebe-freistil' => 'Ich lebe freistil',
		'hautstark'         => '#hautstark Content Hub',
		'freistil-brand'    => 'freistil brand development and social media',
		'rolf-benz-outdoor' => 'ROLF BENZ Outdoor',
		'onebrain'          => 'onebrain',
		'ulla-popken'       => 'Ulla Popken Autumn Campaign',
		'zeit-wert-geben'   => 'dm Zeit Wert Geben',
	);
}

add_filter( 'render_block_core/group', function ( $html, $block ) {
	$classes = $block['attrs']['className'] ?? '';
	if ( false === strpos( $classes, 'gr-tile__media' ) || ! preg_match( '/gr-img-([a-z0-9-]+)/', $classes, $m ) ) {
		return $html;
	}
	$slug = $m[1];
	$layered = 'giampiero_tile_' . str_replace( '-', '_', $slug );
	if ( function_exists( $layered ) ) {   // layered, animated tile (inc/tile-<slug>.php)
		$html = preg_replace( '/\s+role="img"|\s+aria-label="[^"]*"/', '', $html, 2 );
		return preg_replace( '/<\/div>\s*$/', $layered() . '</div>', $html, 1 );
	}
	// The other slides stay plain grey for now (the media block's own placeholder colour). Flip this filter to true to bring the photos back.
	if ( ! apply_filters( 'giampiero_tile_photos', false ) ) {
		return $html;
	}
	$alts = giampiero_tile_alts();
	$file = get_theme_file_path( "assets/images/work/{$slug}.jpg" );
	if ( ! isset( $alts[ $slug ] ) || ! file_exists( $file ) ) {
		return $html;
	}
	$url    = get_theme_file_uri( "assets/images/work/{$slug}.jpg" );
	$small  = file_exists( get_theme_file_path( "assets/images/work/{$slug}-600.jpg" ) ) ? get_theme_file_uri( "assets/images/work/{$slug}-600.jpg" ) : '';
	$size   = getimagesize( $file );
	$width  = $size ? (int) $size[0] : 1200;
	$height = $size ? (int) $size[1] : 800;
	$srcset = $small ? ' srcset="' . esc_url( $small ) . ' 600w, ' . esc_url( $url ) . ' ' . $width . 'w" sizes="(min-width: 1025px) 30vw, (min-width: 768px) 60vw, 75vw"' : '';
	$img    = '<img src="' . esc_url( $url ) . '"' . $srcset . ' alt="' . esc_attr( $alts[ $slug ] ) . '" width="' . $width . '" height="' . $height . '" loading="lazy" decoding="async" draggable="false">';
	// Put the image inside the block's div, and drop the placeholder's role/aria-label.
	$html = preg_replace( '/\s+role="img"|\s+aria-label="[^"]*"/', '', $html, 2 );
	return preg_replace( '/<\/div>\s*$/', $img . '</div>', $html, 1 );
}, 10, 2 );
