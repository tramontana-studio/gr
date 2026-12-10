<?php
/**
 * Brainhouse247 slider tile (CSS in assets/site.css, ".gr-bh"; sizing and the smooth leave in assets/site.js).
 * At rest it is the supplied key visual: the iPhone on the concrete steps (assets/images/work/brainhouse247-photo.webp, a 4:5 crop of BH247_iPhone.jpg, about 10% wider than the full height, the top and bottom few percent continued along the photo's own edges).
 * On hover (fine pointer) or when it is the live tile on a phone the view slowly pushes in towards the phone while the long Brainhouse247 mobile page
 * (brainhouse247-page.webp, 368 x 8000) scrolls inside the screen in three thumb flicks: a quick push, a long ease-out, a pause to read.
 * After the third flick a 30% black overlay fades in and the white Brainhouse247 logo (traced from the supplied PNG) draws its outline and fills, like the other tiles.
 *
 * The screen is an HTML layer in the screen's own pixels (368 x 793, the page's width), laid onto the photo with one matrix3d that was solved from the
 * mockup itself (feature matching between the long page and the mockup), so at rest it sits exactly on the photo's screen and the page continues from the
 * same spot (page y 3141). The layer lives in a 1000 x 1250 design box that site.js scales to cover the tile (--k).
 * On the screen layer: the page, the shadow that falls across the bottom-left of the phone (brainhouse247-shadow.png, measured from the mockup) and the Dynamic Island.
 */
function giampiero_tile_brainhouse247() {
	$photo = esc_url( get_theme_file_uri( 'assets/images/work/brainhouse247-photo.webp' ) );
	$page  = esc_url( get_theme_file_uri( 'assets/images/work/brainhouse247-page.webp' ) );
	$logo  = 'M458 147.5L458 273.0L535 273.5L535 243.5L492.5 243.0L493 222.5L533 222.5L533 194.5L493 194.5L492.5 177.0L535 176.5L535 147.5ZM248.5 147.5L248.5 235.0L252 251.0L257 260.0L263.5 266.5L270 270.5L280 274.0L294 276.0L304.5 276.0L316.5 274.5L325.5 272.0L336 266.5L344 259.0L348 253.0L353.5 236.5L354.5 227.5L354.5 147.5L320.5 147.5L320 233.0L318.5 238.5L316 242.5L312 245.5L306.5 247.0L297 247.0L290.5 245.0L286.5 241.5L283.5 235.0L283 147.5ZM0 147.5L0 273.0L34.5 273.5L34.5 224.0L69 223.5L69.5 273.5L103.5 273.5L104 147.5L69.5 147.5L69 193.5L34.5 193.0L34.5 147.5ZM440 146.0L425.5 144.0L409 144.0L395 146.5L388 149.0L380 153.5L370 164.0L366 173.0L364.5 181.5L365 193.0L369 204.5L371 207.5L380 215.5L389 220.0L403 225.0L408 228.0L411 231.5L412 236.0L411 239.5L407.5 243.0L402 245.0L386 244.5L371 240.5L369 272.0L384 274.5L403 274.5L416 272.0L424 269.0L431 265.0L438 259.0L443 252.5L447.5 242.0L449 232.5L448 221.5L444.5 212.5L436.5 203.5L427.5 198.0L406.5 189.0L402.5 185.0L401.5 182.5L402.5 177.5L405.5 174.5L410.5 172.5L423.5 172.5L438 175.5ZM191.5 144.5L181.5 143.5L166.5 144.5L155.5 147.5L143.5 153.5L134.5 160.5L126 170.5L120 181.5L117 190.0L114.5 204.0L114.5 219.5L116.5 233.0L120.5 245.0L126 254.5L134 263.0L140.5 267.5L151 272.0L163 274.5L177.5 275.0L192 272.5L203.5 268.0L213.5 261.5L223 252.0L229.5 242.0L234.5 229.5L237 217.0L237.5 202.0L235.5 186.5L230 171.0L224 162.0L214 153.0L203 147.5ZM178.5 175.0L188.5 178.0L196.5 186.5L200.5 200.5L200.5 216.5L197.5 228.0L193.5 234.5L189.5 238.5L184.5 241.5L174.5 243.5L164 241.0L160.5 238.5L156 233.0L152 222.0L151 204.0L154 190.5L158.5 183.0L167.5 176.5L173.5 175.0ZM702.5 42.0L675.5 85.5L702.5 85.0ZM555.5 1.0L555.5 273.5L832.5 273.5L832.5 1.0ZM575 177.0L812.5 176.5L813 196.5L575.5 197.0ZM739.5 20.5L813 21.0L813 39.0L794.5 78.0L776 127.5L753 127.5L752.5 125.5L771 77.0L788 41.0L739.5 41.5ZM694.5 20.5L723 21.0L723 85.0L738 85.5L738 104.0L723 104.5L722.5 127.5L702 127.0L702 104.5L656.5 104.5L655.5 103.5L654 86.5ZM576 26.5L583.5 23.0L596 19.5L614.5 19.0L621.5 20.5L628.5 23.5L633.5 27.0L638.5 32.5L641.5 38.0L643.5 45.5L643.5 56.0L641 65.5L637 73.0L630.5 81.5L604.5 107.0L647 107.0L647 127.5L575 127.0L575 110.0L611.5 73.0L617.5 64.5L620 58.0L620 50.5L618 45.5L615 42.0L609 39.0L595 39.0L588.5 41.0L580 45.5L575.5 27.5ZM425 1.0L425 127.0L458 127.0L458 57.0L466.5 77.0L491 127.0L535 127.0L535 1.0L502 1.0L502.5 70.0L469 1.0ZM370.5 1.0L370.5 127.0L405 127.0L405 1.0ZM278 1.0L234 127.0L268 127.0L275 106.5L316.5 106.5L323 127.0L360.5 127.0L313 1.5ZM295.5 42.0L307.5 79.5L283 79.0ZM118.5 1.0L118.5 127.0L153 127.0L153.5 81.0L157 81.0L158.5 82.5L184 127.0L226 127.0L194.5 74.5L203 69.5L207.5 65.5L212 59.5L216 50.0L217.5 41.0L216.5 29.0L214 21.0L210 14.5L205 9.5L199.5 6.0L192 3.0L183 1.0L173 0.0ZM153 29.0L170 28.5L176 31.0L179 34.0L181 39.0L181 45.0L178 51.5L174.5 54.5L169 56.5L153.5 56.5ZM91.5 10.0L80 3.5L66.5 0.5L37 0.0L0 1.5L0 127.0L54.5 127.5L71 125.0L82.5 120.5L90.5 115.0L96 109.0L99.5 103.0L102 95.0L102 79.5L100.5 75.0L96 67.5L92 63.5L84.5 59.5L90.5 55.0L95.5 49.5L99 43.0L100.5 37.5L101 31.5L100 24.0L97.5 17.5ZM34.5 76.0L54 75.5L60 77.5L63 80.0L65 83.5L65.5 89.0L64 93.0L61.5 96.0L55 99.0L35 99.0ZM34.5 28.5L55 28.0L60 30.0L63 33.0L64 35.5L64 41.0L63 43.5L60 47.0L55 49.5L35 50.0Z';
	$shade = esc_url( get_theme_file_uri( 'assets/images/work/brainhouse247-shadow.png' ) );
	return '<div class="gr-bh" role="img" aria-label="' . esc_attr( 'Brainhouse247' ) . '">'
		. '<div class="gr-bh__zoom">'
		. '<svg class="gr-bh__photo" viewBox="0 0 1000 1250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><image data-gr-src="' . $photo . '" x="0" y="0" width="1000" height="1250" preserveAspectRatio="none"/></svg>'
		. '<div class="gr-bh__design"><div class="gr-bh__screen">'
		. '<svg class="gr-bh__page" width="368" height="8000" viewBox="0 0 368 8000" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><image data-gr-src="' . $page . '" x="0" y="0" width="368" height="8000" preserveAspectRatio="none"/></svg>'
		. '<div class="gr-bh__shadow" style="background-image:url(' . $shade . ')"></div>'
		. '<div class="gr-bh__island"></div>'
		. '</div></div>'
		. '</div>'
		. '<div class="gr-bh__dim"></div>'
		. '<svg class="gr-bh__logo" viewBox="0 0 1000 1250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><g transform="translate(300 558.7) scale(0.4802)">'
		. '<path class="gr-bh__logo-fill" fill="#fff" fill-rule="evenodd" d="' . $logo . '"/><path class="gr-bh__logo-line" pathLength="1" fill="none" stroke="#fff" stroke-width="2.9" stroke-linejoin="round" d="' . $logo . '"/></g></svg>'
		. '</div>';
}
