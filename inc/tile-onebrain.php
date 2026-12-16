<?php
/**
 * onebrain slider tile (CSS in assets/site.css, ".gr-ob"; started by the animated-tiles block in assets/site.js).
 * At rest: the supplied portrait (onebrain.jpg; assets/images/work/onebrain-photo.webp), cropped close on the face like the brand composite (CSS zoom 1.7).
 * On hover (fine pointer) or when it is the live tile on a phone: the photo zooms in slightly, the white ONEBRAIN outline wordmark
 * draws itself letter by letter (the supplied ob.png, onebrain-wordmark.webp, revealed through a mask of its own traced outlines),
 * the yellow circular logo (logo.png, onebrain-logo.webp) fades in where it sits in the brand composite and rotates,
 * turns once and comes to rest: the end frame matches the composite.
 * Mask paths are in the wordmark webp's own pixels (1600 x 227), traced from its outline rings, sorted left to right; each carries its delay and length.
 */
function giampiero_tile_onebrain() {
	$photo = esc_url( get_theme_file_uri( 'assets/images/work/onebrain-photo.webp' ) . '?v=' . filemtime( get_theme_file_path( 'assets/images/work/onebrain-photo.webp' ) ) );
	$word  = esc_url( get_theme_file_uri( 'assets/images/work/onebrain-wordmark.webp' ) );
	$logo  = esc_url( get_theme_file_uri( 'assets/images/work/onebrain-logo.webp' ) );
	return '<svg class="gr-ob" viewBox="0 0 1000 1250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' . esc_attr( 'onebrain' ) . '" focusable="false" xmlns="http://www.w3.org/2000/svg">'
		. '<defs><mask id="gr-ob-pen" maskUnits="userSpaceOnUse" x="-40" y="-40" width="1680" height="310"><g class="gr-ob__pen" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">'
		. '<path pathLength="1" d="M9 82 L7 98 L6 99 L6 127 L10 147 L20 170 L30 184 L40 194 L48 200 L66 210 L88 217 L93 217 L100 219 L110 219 L111 220 L138 219 L158 215 L172 210 L184 204 L197 195 L213 178 L223 161 L230 140 L231 130 L232 129 L232 115 L233 114 L232 97 L229 81 L225 69 L218 55 L207 40 L195 29 L185 22 L160 11 L134 6 L104 6 L103 7 L96 7 L86 9 L67 15 L50 24 L42 30 L27 45 L15 65 Z" style="animation-delay:0.30s;animation-duration:0.40s"/>'
		. '<path pathLength="1" d="M70 88 L66 102 L66 123 L69 135 L74 145 L86 158 L94 163 L105 167 L128 168 L142 164 L148 161 L157 154 L163 147 L168 138 L172 125 L172 117 L173 116 L172 101 L169 90 L164 80 L153 68 L147 64 L135 59 L125 57 L113 57 L103 59 L93 63 L84 69 L75 79 Z" style="animation-delay:0.33s;animation-duration:0.32s"/>'
		. '<path pathLength="1" d="M238 12 L238 213 L302 213 L302 105 L303 104 L307 104 L310 107 L376 213 L450 213 L450 12 L387 12 L386 13 L386 120 L385 121 L380 121 L372 107 L313 12 Z" style="animation-delay:0.41s;animation-duration:0.49s"/>'
		. '<path pathLength="1" d="M459 13 L459 212 L460 213 L640 213 L640 161 L639 160 L526 160 L525 159 L525 135 L526 134 L635 134 L635 91 L526 91 L525 90 L525 66 L526 65 L640 65 L640 13 L639 12 L460 12 Z" style="animation-delay:0.52s;animation-duration:0.50s"/>'
		. '<path pathLength="1" d="M649 12 L649 213 L783 213 L784 212 L793 212 L813 208 L824 204 L837 196 L844 189 L852 175 L854 167 L854 146 L851 136 L845 126 L837 118 L823 109 L823 107 L826 104 L838 96 L843 90 L847 82 L849 74 L848 52 L842 38 L834 29 L817 19 L804 15 L792 14 L791 13 L776 13 L775 12 Z" style="animation-delay:0.60s;animation-duration:0.41s"/>'
		. '<path pathLength="1" d="M709 62 L709 94 L714 99 L768 99 L769 98 L775 98 L784 94 L789 89 L791 85 L792 76 L790 69 L784 62 L775 58 L768 58 L767 57 L714 57 Z" style="animation-delay:0.63s;animation-duration:0.30s"/>'
		. '<path pathLength="1" d="M709 128 L709 164 L713 168 L773 168 L780 166 L785 163 L790 158 L793 151 L793 140 L791 135 L786 129 L778 125 L774 124 L712 124 Z" style="animation-delay:0.63s;animation-duration:0.30s"/>'
		. '<path pathLength="1" d="M861 13 L861 213 L927 213 L927 162 L928 161 L977 161 L1004 213 L1132 213 L1139 190 L1142 186 L1226 186 L1228 189 L1236 213 L1303 213 L1284 159 L1275 137 L1273 129 L1264 107 L1262 99 L1253 77 L1251 69 L1235 28 L1233 20 L1229 12 L1138 12 L1137 13 L1066 206 L1063 203 L1034 149 L1034 147 L1047 135 L1055 123 L1060 110 L1062 100 L1062 76 L1057 55 L1054 48 L1048 39 L1038 29 L1020 19 L994 13 L979 13 L978 12 L862 12 Z" style="animation-delay:0.70s;animation-duration:0.60s"/>'
		. '<path pathLength="1" d="M921 68 L921 111 L923 116 L925 117 L979 117 L992 112 L999 104 L1002 95 L1002 84 L999 75 L992 67 L979 62 L925 62 L923 63 Z" style="animation-delay:0.73s;animation-duration:0.30s"/>'
		. '<path pathLength="1" d="M1172 73 L1151 137 L1152 140 L1155 143 L1212 143 L1214 142 L1216 139 L1216 136 L1194 71 L1191 69 L1176 69 L1174 70 Z" style="animation-delay:0.84s;animation-duration:0.30s"/>'
		. '<path pathLength="1" d="M1305 13 L1305 213 L1371 213 L1371 13 L1370 12 L1306 12 Z" style="animation-delay:0.91s;animation-duration:0.36s"/>'
		. '<path pathLength="1" d="M1380 12 L1380 213 L1444 213 L1444 105 L1445 104 L1449 104 L1452 107 L1518 213 L1592 213 L1592 12 L1529 12 L1528 13 L1528 120 L1527 121 L1522 121 L1455 12 Z" style="animation-delay:0.95s;animation-duration:0.49s"/>'
		. '</g></mask>'
		. '<mask id="gr-ob-ring" maskUnits="userSpaceOnUse" x="480" y="400" width="330" height="330"><path class="gr-ob__ring" pathLength="1" fill="none" stroke="#fff" stroke-width="110" d="M644 483 a74 74 0 1 1 0 148 a74 74 0 1 1 0 -148"/></mask></defs>'
		. '<g class="gr-ob__zoom"><image data-gr-src="' . $photo . '" x="0" y="0" width="1000" height="1250" preserveAspectRatio="none"/></g>'
		. '<g class="gr-ob__word"><g transform="translate(120 571) scale(.475)"><image class="gr-ob__wordfull" data-gr-src="' . $word . '" x="0" y="0" width="1600" height="227" preserveAspectRatio="none"/><image data-gr-src="' . $word . '" x="0" y="0" width="1600" height="227" preserveAspectRatio="none" mask="url(#gr-ob-pen)"/></g></g>'
		. '<g class="gr-ob__spin" mask="url(#gr-ob-ring)"><image class="gr-ob__logo" data-gr-src="' . $logo . '" x="546" y="459" width="196" height="196" preserveAspectRatio="none"/></g>'   // centre 644 557, as in the composite
		. '</svg>';
}
