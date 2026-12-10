<?php
/**
 * #hautstark Content Hub slider tile (CSS in assets/site.css, ".gr-hs"; started by the animated-tiles block in assets/site.js).
 * At rest: the supplied campaign photo (HS.jpg), cropped 4:5 to the hand smoothing cream onto the neck, below the chin so no face shows
 * (assets/images/work/hautstark-photo.webp, original pixels 1200-3792 x 2760-6000).
 * On hover (fine pointer) or when it is the live tile on a phone the photo zooms in first, the photo turns greyscale while the campaign's blue fades in over it, and the white #hautstark
 * logo is written on stroke by stroke, like a brush pen: each stroke of the mask below follows one pen movement of the supplied logo
 * (hautstark-logo.webp, the brush lettering of hs_logo.png) and draws in order, so the real brush texture shows through.
 * Then the supplied tagline (hautstark-tagline.webp, cut from the same PNG) fades up.
 * Mask paths are in the PNG's own pixels (1775 x 524); each carries its start and length, a steady pen speed with short lifts between strokes.
 */
function giampiero_tile_hautstark() {
	$photo = esc_url( get_theme_file_uri( 'assets/images/work/hautstark-photo.webp' ) );
	$logo  = esc_url( get_theme_file_uri( 'assets/images/work/hautstark-logo.webp' ) );
	$tag   = esc_url( get_theme_file_uri( 'assets/images/work/hautstark-tagline.webp' ) );
	return '<svg class="gr-hs" viewBox="0 0 1000 1250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' . esc_attr( '#hautstark – Gemeinsam stark bei Neurodermitis.' ) . '" focusable="false" xmlns="http://www.w3.org/2000/svg">'
		. '<defs><mask id="gr-hs-pen" maskUnits="userSpaceOnUse" x="-60" y="-60" width="1900" height="660"><g class="gr-hs__pen" fill="none" stroke="#fff" stroke-width="70" stroke-linecap="round" stroke-linejoin="round">'
		. '<path pathLength="1" d="M162 226 C152 248 124 311 105 355 C86 399 55 468 45 490" style="animation-delay:1.00s;animation-duration:0.11s"/>'   // hashA
		. '<path pathLength="1" d="M262 226 C252 250 221 322 200 370 C179 418 148 490 137 514" style="animation-delay:1.08s;animation-duration:0.11s"/>'   // hashB
		. '<path pathLength="1" d="M20 338 C47 334 127 320 180 312 C233 304 313 292 340 288" style="animation-delay:1.16s;animation-duration:0.11s"/>'   // hashC
		. '<path pathLength="1" d="M36 408 C58 405 122 397 165 392 C208 387 271 380 292 378" style="animation-delay:1.24s;animation-duration:0.11s"/>'   // hashD
		. '<path pathLength="1" d="M338 462 C344 445 360 397 372 360 C384 323 394 282 410 240 C426 198 448 140 470 105 C492 70 519 46 540 32 C561 18 586 16 598 20 C610 24 614 38 612 55 C610 72 600 97 585 120 C570 143 544 167 520 192 C496 217 460 249 440 270 C420 291 405 303 400 320 C395 337 412 368 410 370 C408 372 382 340 385 330 C388 320 412 317 430 312 C448 307 482 295 495 300 C508 305 510 322 508 340 C506 358 488 391 485 410 C482 429 483 443 488 452 C493 461 510 460 515 462" style="animation-delay:1.32s;animation-duration:0.22s"/>'   // h
		. '<path pathLength="1" d="M688 292 C680 291 657 284 640 288 C623 292 603 302 588 316 C573 330 553 353 548 372 C543 391 551 424 560 432 C569 440 587 433 602 420 C617 407 637 373 650 352 C663 331 678 294 680 296 C682 298 669 339 662 362 C655 385 632 431 638 432 C644 433 680 391 700 370 C720 349 744 317 760 304 C776 291 794 282 795 292 C796 302 776 337 768 362 C760 387 740 439 745 440 C750 441 781 393 800 370 C819 347 843 314 858 302 C873 290 886 286 890 296 C894 306 883 340 880 362 C877 384 869 417 873 425 C877 433 900 414 906 412" style="animation-delay:1.48s;animation-duration:0.22s"/>'   // au
		. '<path pathLength="1" d="M1066 114 C1055 137 1020 212 1000 250 C980 288 960 306 948 345 C936 384 929 462 925 486" style="animation-delay:1.63s;animation-duration:0.12s"/>'   // t1
		. '<path pathLength="1" d="M1095 292 C1087 290 1058 275 1045 280 C1032 285 1016 307 1018 322 C1020 337 1048 357 1060 372 C1072 387 1088 399 1088 412 C1088 425 1073 446 1058 452 C1043 458 1010 447 1000 446" style="animation-delay:1.72s;animation-duration:0.11s"/>'   // s
		. '<path pathLength="1" d="M1306 114 C1295 139 1260 218 1240 262 C1220 306 1200 342 1188 380 C1176 418 1169 473 1165 492" style="animation-delay:1.80s;animation-duration:0.12s"/>'   // t2
		. '<path pathLength="1" d="M1352 292 C1343 293 1317 290 1300 300 C1283 310 1263 330 1252 350 C1241 370 1233 406 1236 420 C1239 434 1259 439 1272 432 C1285 425 1299 402 1312 380 C1325 358 1346 303 1350 300 C1354 297 1342 337 1338 360 C1334 383 1324 427 1328 440 C1332 453 1352 450 1365 440 C1378 430 1392 407 1405 380 C1418 353 1429 301 1440 280 C1451 259 1459 249 1470 252 C1481 255 1507 300 1505 300 C1503 300 1470 244 1458 252 C1446 260 1439 316 1430 350 C1421 384 1409 438 1405 455" style="animation-delay:1.89s;animation-duration:0.20s"/>'   // ar
		. '<path pathLength="1" d="M1525 462 C1531 440 1544 377 1560 330 C1576 283 1598 226 1620 180 C1642 134 1670 79 1690 52 C1710 25 1728 18 1740 16 C1752 14 1765 23 1762 40 C1759 57 1742 92 1722 120 C1702 148 1665 183 1642 210 C1619 237 1589 262 1582 282 C1575 302 1589 327 1602 332 C1615 337 1648 312 1660 312 C1672 312 1678 324 1672 332 C1666 340 1639 354 1622 362 C1605 370 1576 372 1572 382 C1568 392 1585 417 1600 422 C1615 427 1636 420 1660 412 C1684 404 1731 381 1745 375" style="animation-delay:2.03s;animation-duration:0.22s"/>'   // k
		. '<path pathLength="1" d="M782 202 C818 201 930 197 1000 196 C1070 195 1131 195 1200 198 C1269 201 1377 213 1412 216" style="animation-delay:2.19s;animation-duration:0.15s"/>'   // bar
		. '</g></mask><filter id="gr-hs-mono" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/></filter></defs>'
		. '<g class="gr-hs__zoom"><image data-gr-src="' . $photo . '" x="0" y="0" width="1000" height="1250" preserveAspectRatio="none"/>'
		. '<image class="gr-hs__grey" data-gr-src="' . $photo . '" x="0" y="0" width="1000" height="1250" preserveAspectRatio="none" filter="url(#gr-hs-mono)"/></g>'   // the same photo in greyscale, fades in with the blue
		. '<rect class="gr-hs__dim" x="0" y="0" width="1000" height="1250"/>'
		. '<g transform="translate(180 518) scale(.36056)">'
		. '<image class="gr-hs__ink" data-gr-src="' . $logo . '" x="0" y="0" width="1775" height="524" preserveAspectRatio="none" mask="url(#gr-hs-pen)"/>'
		. '<image class="gr-hs__logo" data-gr-src="' . $logo . '" x="0" y="0" width="1775" height="524" preserveAspectRatio="none"/>'
		. '<image class="gr-hs__tag" data-gr-src="' . $tag . '" x="270" y="540" width="1450" height="71" preserveAspectRatio="none"/>'
		. '</g></svg>';
}
