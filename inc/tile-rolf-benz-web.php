<?php
/**
 * ROLF BENZ web slider tile, built as layers (CSS in assets/site.css, ".gr-rb").
 * One 1000 x 1250 SVG (the 4:5 tile): the clean photo and, on hover, a product-category slider (SOFAS, SESSEL, BEISTELLTISCHE, SESSEL)
 * that fades in at once and scrolls sideways like a carousel; it then leaves and the ROLF BENZ logo (traced from the supplied PNG)
 * draws its outline and fills. The titles are live text, the products are photo crops.
 */
function giampiero_tile_rolf_benz_web() {
	$logo  = 'M100.8 0.0L110.0 -0.4L117.0 0.6L123.0 2.6L130.0 6.7L135.5 12.0L139.1 17.0L142.4 24.0L144.3 31.0L145.2 39.0L145.2 48.0L143.3 59.0L140.2 67.0L136.3 73.0L130.0 79.2L123.0 83.3L116.0 85.4L106.0 86.3L97.0 85.3L91.0 83.4L85.0 80.2L80.0 75.9L75.8 71.0L71.6 63.0L69.6 56.0L68.5 48.0L68.8 35.0L70.6 26.0L74.6 17.0L80.0 10.0L85.0 5.7L93.0 1.7ZM1.6 3.0L2.0 2.2L3.0 2.1L32.0 2.1L44.0 2.7L49.0 3.6L54.0 5.6L57.0 7.7L59.1 10.0L62.3 16.0L63.2 20.0L63.3 27.0L62.3 32.0L60.4 36.0L58.0 39.1L55.0 41.3L51.3 43.0L54.0 43.8L57.0 45.5L59.4 48.0L60.3 50.0L61.4 56.0L61.7 74.0L62.6 79.0L64.6 83.0L64.0 83.7L44.0 83.4L42.7 79.0L42.4 60.0L41.5 56.0L40.3 54.0L39.0 52.8L36.0 51.7L32.0 51.5L19.0 51.5L18.2 52.0L18.0 83.3L17.0 83.7L2.0 83.6L1.6 83.0ZM151.9 3.0L153.0 2.1L171.0 2.1L171.7 3.0L171.7 66.0L172.0 66.7L173.0 67.0L208.0 67.0L209.0 68.0L209.0 83.0L208.0 83.7L153.0 83.7L152.0 83.2ZM213.3 3.0L214.0 2.1L270.0 2.1L271.0 2.3L271.4 3.0L271.4 18.0L271.0 18.6L232.6 19.0L232.3 20.0L232.3 32.0L233.0 33.2L266.0 33.2L266.8 34.0L266.8 49.0L266.0 49.9L232.8 50.0L232.3 51.0L232.3 83.0L231.0 83.7L214.0 83.7L213.3 83.0ZM101.6 17.0L106.0 16.3L111.0 16.6L115.0 17.9L118.6 20.0L121.0 22.2L123.4 26.0L125.3 31.0L126.3 36.0L126.6 43.0L126.3 50.0L125.2 55.0L123.2 60.0L121.3 63.0L119.0 65.3L113.0 68.3L109.0 69.1L105.0 69.2L101.0 68.3L97.0 66.5L94.0 64.1L91.6 61.0L89.8 57.0L87.8 48.0L87.8 38.0L88.7 32.0L90.8 26.0L92.6 23.0L95.5 20.0L99.0 17.9ZM18.2 19.0L19.0 18.1L34.0 18.1L40.0 18.7L42.0 19.5L44.0 21.2L45.4 24.0L45.4 30.0L44.3 33.0L42.0 35.1L38.0 36.4L19.0 36.5L18.2 36.0ZM-0.3 97.0L1.0 96.3L42.0 96.7L47.0 97.7L50.0 98.8L53.0 100.7L55.3 103.0L57.3 106.0L59.2 111.0L59.7 117.0L59.3 122.0L57.2 127.0L55.0 129.8L52.0 132.4L48.5 134.0L54.0 135.8L56.0 136.8L60.4 141.0L62.3 144.0L63.4 147.0L64.3 153.0L63.4 161.0L62.4 164.0L60.2 168.0L56.0 172.4L53.0 174.4L48.0 176.4L45.0 177.2L39.0 177.9L1.0 178.1L0.0 177.6ZM71.3 97.0L72.0 96.3L128.0 96.3L129.0 96.4L129.5 97.0L129.5 112.0L129.0 113.1L91.0 113.1L90.4 114.0L90.4 126.0L91.0 127.4L123.0 127.4L123.7 128.0L123.7 143.0L123.0 144.2L91.0 144.2L90.4 145.0L90.6 161.0L91.0 161.3L129.0 161.3L129.6 162.0L129.6 177.0L129.0 178.1L71.8 178.0L71.3 177.0ZM136.3 97.0L137.0 96.3L155.0 96.4L183.0 147.7L183.5 146.0L183.5 97.0L184.0 96.3L202.0 96.5L202.4 97.0L202.4 177.0L202.0 177.9L182.9 178.0L156.4 126.0L155.0 125.0L154.9 177.0L154.0 178.1L136.8 178.0L136.3 177.0ZM209.3 97.0L210.0 96.3L271.0 96.3L271.8 97.0L271.6 110.0L230.7 161.0L232.0 161.3L271.0 161.3L271.8 162.0L271.8 177.0L271.2 178.0L208.0 177.9L207.6 177.0L207.6 161.0L208.0 160.0L246.9 114.0L246.0 113.1L210.0 113.1L209.3 112.0ZM19.0 113.0L34.0 112.8L40.0 113.8L42.0 115.4L43.1 117.0L43.6 120.0L43.3 123.0L42.3 125.0L41.0 126.3L38.0 127.5L19.0 127.6L18.6 127.0L18.6 114.0ZM18.9 142.0L36.0 141.7L40.0 142.5L42.4 144.0L44.3 147.0L44.7 151.0L44.0 155.0L43.0 156.6L41.0 158.4L38.0 159.3L19.0 159.3L18.6 158.0Z';
	$photo = esc_url( get_theme_file_uri( 'assets/images/work/rolf-benz-web-photo.webp' ) );
	$sofa  = esc_url( get_theme_file_uri( 'assets/images/work/rolf-benz-cat-sofa.jpg' ) );
	$chair = esc_url( get_theme_file_uri( 'assets/images/work/rolf-benz-cat-chair.jpg' ) );
	// Spec card (LIV 001 / Bezug / Füße): a 301 x 122 box drawn at 1.993 units per px, centred; the lines draw, then the text types out fast.
	// [ text, x, baseline y, width (textLength), weight, start delay (s), seconds per character ]
	$rows = array(
		array( 'LIV', 1, 20, 28, 700, 0.15, 0.014 ),
		array( '001', 252, 20, 28, 700, 0.15, 0.014 ),
		array( 'Bezug: 17.100 / 18.100 / 18.101 /', 1, 70, 296, 400, 0.15, 0.014 ),
		array( '18.102 / 24.990 / 22.100', 1, 96, 215, 400, 0.15, 0.014 ),
		array( 'Füße: Verkehrsschwarz', 1, 121, 205, 400, 0.15, 0.014 ),
	);
	$g = '<rect class="gr-rb__line gr-rb__line--rule" x="0" y="37" width="301" height="1" fill="#fff"/>'
		. '<rect class="gr-rb__line gr-rb__line--divider" x="232" y="0" width="1" height="37" fill="#fff"/>';
	foreach ( $rows as $r ) {
		$chars = preg_split( '//u', $r[0], -1, PREG_SPLIT_NO_EMPTY );
		$t     = '';
		foreach ( $chars as $i => $c ) {
			$t .= '<tspan class="gr-rb__ch">' . ( ' ' === $c ? '&#160;' : esc_html( $c ) ) . '</tspan>';
		}
		$g .= '<text class="gr-rb__row" x="' . $r[1] . '" y="' . $r[2] . '" textLength="' . $r[3] . '" lengthAdjust="spacingAndGlyphs" font-weight="' . $r[4] . '">' . $t . '</text>';
	}
	// Four 316 x 432 cards on a 336 pitch, scaled .95. The track slides left by one pitch.
	$cards = array(
		array( 'SOFAS', $sofa, 12, 168, 292, 112 ),
		array( 'SESSEL', $chair, 64, 120, 220, 210 ),
		array( 'BEISTELLTISCHE', $chair, 64, 120, 220, 210 ),
		array( 'SESSEL', $chair, 64, 120, 220, 210 ),
	);
	$track = '';
	foreach ( $cards as $i => $c ) {
		$track .= '<g transform="translate(' . ( $i * 336 ) . ' 0)"><g class="gr-rb__c"><rect width="316" height="432" fill="#f6f2ef"/>'
			. '<text x="20" y="40" font-size="26">' . esc_html( $c[0] ) . '</text>'
			. '<image href="' . $c[1] . '" x="' . $c[2] . '" y="' . $c[3] . '" width="' . $c[4] . '" height="' . $c[5] . '"/></g></g>';
	}
	return '<svg class="gr-rb" viewBox="0 0 1000 1250" role="img" aria-label="' . esc_attr( 'ROLF BENZ Website' ) . '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'
		. '<g class="gr-rb__photo"><image data-gr-src="' . $photo . '" x="0" y="0" width="1200" height="1250" preserveAspectRatio="xMidYMid slice"/><rect width="1200" height="1250" fill="#000" opacity=".10"/></g>'
		. '<g class="gr-rb__card" transform="translate(239 519) scale(1.734)"><g class="gr-rb__cardin">' . $g . '</g></g>'
		. '<g class="gr-rb__slider"><g transform="translate(100 420) scale(.95)"><g class="gr-rb__track">' . $track . '</g></g></g>'
		. '<g class="gr-rb__logo" transform="translate(342.9 522) scale(1.15)"><path class="gr-rb__logo-fill" fill="#fff" fill-rule="evenodd" d="' . $logo . '"/><path class="gr-rb__logo-line" pathLength="1" fill="none" stroke="#fff" stroke-width="1.4" stroke-linejoin="round" d="' . $logo . '"/></g>'
		. '</svg>';
}
