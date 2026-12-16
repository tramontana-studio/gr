<?php
/**
 * dm Zeit Wert Geben slider tile (CSS in assets/site.css, ".gr-zw"; started by the animated-tiles block in assets/site.js).
 * At rest: the supplied photo (zwg.jpeg), cropped 4:5 (assets/images/work/zeit-wert-geben-photo.webp).
 * On hover (fine pointer) or when it is the live tile on a phone, the four supplied spreads (dm-drogerie-markt-zeit-wert-geben-bild-517, 519, 521, 524)
 * fade in one after the other and stop on the last one (no loop). On leave the tile is back at the photo.
 * The spreads are 3:2, so each is cropped to the book and set on its own background tone, extended to fill the 4:5 tile (zeit-wert-geben-1..4.webp, 1000 x 1250).
 */
function giampiero_tile_zeit_wert_geben() {
	$base = 'assets/images/work/zeit-wert-geben-';
	$svg  = '<svg class="gr-zw" viewBox="0 0 1000 1250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' . esc_attr( 'dm Zeit Wert Geben' ) . '" focusable="false" xmlns="http://www.w3.org/2000/svg">'
		. '<image data-gr-src="' . esc_url( get_theme_file_uri( $base . 'photo.webp' ) ) . '" x="0" y="0" width="1000" height="1250" preserveAspectRatio="none"/>';
	foreach ( array( 1, 2, 3, 4 ) as $i ) {
		$svg .= '<image class="gr-zw__f" data-gr-src="' . esc_url( get_theme_file_uri( $base . $i . '.webp' ) ) . '" x="0" y="0" width="1000" height="1250" preserveAspectRatio="none" style="animation-delay:' . ( ( $i - 1 ) * 0.9 ) . 's"/>';
	}
	return $svg . '</svg>';
}
