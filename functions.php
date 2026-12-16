<?php
/**
 * Giampiero Riggio theme.
 */

require_once __DIR__ . '/inc/modules.php';
require_once __DIR__ . '/inc/work.php';
require_once __DIR__ . '/inc/tile-handelsblatt.php';
require_once __DIR__ . '/inc/tile-babor.php';
require_once __DIR__ . '/inc/tile-rolf-benz-web.php';
require_once __DIR__ . '/inc/tile-dm-online-shop.php';
require_once __DIR__ . '/inc/tile-husqvarna.php';
require_once __DIR__ . '/inc/tile-ich-lebe-freistil.php';
require_once __DIR__ . '/inc/tile-4711.php';
require_once __DIR__ . '/inc/tile-brainhouse247.php';
require_once __DIR__ . '/inc/tile-hautstark.php';
require_once __DIR__ . '/inc/tile-freistil-brand.php';
require_once __DIR__ . '/inc/tile-onebrain.php';
require_once __DIR__ . '/inc/tile-ulla-popken.php';
require_once __DIR__ . '/inc/tile-zeit-wert-geben.php';
require_once __DIR__ . '/inc/tile-images.php';
require_once __DIR__ . '/inc/home-page.php';
require_once __DIR__ . '/inc/project-order.php';
require_once __DIR__ . '/inc/heatmap.php';
require_once __DIR__ . '/inc/legal.php';
require_once __DIR__ . '/inc/analytics.php';
require_once __DIR__ . '/inc/social-meta.php';
require_once __DIR__ . '/inc/htaccess-performance.php';

add_action( 'wp_enqueue_scripts', function () {
	$ver = wp_get_theme()->get( 'Version' ) . '.' . filemtime( __DIR__ . '/assets/site.css' );
	wp_enqueue_style( 'giampiero', get_theme_file_uri( 'assets/site.css' ), array(), $ver );
	wp_enqueue_script( 'giampiero-loop', get_theme_file_uri( 'assets/loop.js' ), array(), $ver . '.' . filemtime( __DIR__ . '/assets/loop.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );   // endless hero slider: must run before the slider logic
	wp_enqueue_script( 'giampiero-motion', get_theme_file_uri( 'assets/motion.js' ), array(), $ver . '.' . filemtime( __DIR__ . '/assets/motion.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
	wp_enqueue_script( 'giampiero-scramble', get_theme_file_uri( 'assets/scramble.js' ), array(), $ver . '.' . filemtime( __DIR__ . '/assets/scramble.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
	wp_enqueue_script( 'giampiero', get_theme_file_uri( 'assets/site.js' ), array(), $ver . '.' . filemtime( __DIR__ . '/assets/site.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
	wp_enqueue_script( 'giampiero-transition', get_theme_file_uri( 'assets/transition.js' ), array(), $ver . '.' . filemtime( __DIR__ . '/assets/transition.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
	// Case study modules: styles on every page (the modules can be used anywhere), reveals script too.
	// The homepage uses none of the module styles (the few shared rules it needs live at the end of site.css),
	// so it skips this render-blocking 29 KB file. If modules are ever added to the homepage, remove the condition.
	if ( ! is_front_page() ) {
		wp_enqueue_style( 'giampiero-case', get_theme_file_uri( 'assets/case.css' ), array( 'giampiero' ), $ver . '.' . filemtime( __DIR__ . '/assets/case.css' ) );
	}
	wp_enqueue_script( 'giampiero-case', get_theme_file_uri( 'assets/case.js' ), array(), $ver . '.' . filemtime( __DIR__ . '/assets/case.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
	// Side-by-side Vimeo films: start together when scrolled into view.
	wp_enqueue_script( 'giampiero-vimeo-sync', get_theme_file_uri( 'assets/vimeo-sync.js' ), array(), $ver . '.' . filemtime( __DIR__ . '/assets/vimeo-sync.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
} );

/**
 * Favicon: the ✺ icon from the old site (giampieroriggio.com/site), shipped with the theme
 * so the static export carries it too. Skipped if a Site Icon is set in the Customizer.
 */
add_action( 'wp_head', function () {
	if ( has_site_icon() ) {
		return;
	}
	$icon = function ( $size ) {
		return esc_url( get_theme_file_uri( "assets/icons/favicon-$size.png" ) );
	};
	echo '<link rel="icon" href="' . $icon( 32 ) . '" sizes="32x32">' . "\n";
	echo '<link rel="icon" href="' . $icon( 192 ) . '" sizes="192x192">' . "\n";
	echo '<link rel="apple-touch-icon" href="' . $icon( 180 ) . '">' . "\n";
	echo '<meta name="msapplication-TileImage" content="' . $icon( 270 ) . '">' . "\n";
}, 2 );

add_action( 'after_setup_theme', function () {
	add_theme_support( 'editor-styles' );
	add_editor_style( array( 'assets/site.css', 'assets/case.css' ) );
} );

/**
 * Fonts first, then the page: preload the self-hosted fonts (no third-party font host),
 * hide the page until the faces are loaded (2s safety), then fade it in.
 * Without JavaScript the class below is never added, so the page is simply visible.
 */
add_action( 'wp_head', function () {
	$u = 'get_theme_file_uri';
	// Everything the first paint needs comes from this origin: no Google Fonts stylesheet, no third-party connection.
	echo '<link rel="preload" href="' . esc_url( $u( 'assets/fonts/Switzer-Variable.woff2' ) ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	echo '<link rel="preload" href="' . esc_url( $u( 'assets/fonts/stix-two-text-400-latin.woff2' ) ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	echo '<link rel="preload" href="' . esc_url( $u( 'assets/fonts/geist-mono-500-latin.woff2' ) ) . '" as="font" type="font/woff2" crossorigin>' . "\n";   // the font gate below waits for it too
	if ( is_front_page() ) {   // the first slide's photo (the others load as the slider scrolls)
		echo '<link rel="preload" as="image" href="' . esc_url( $u( 'assets/images/work/handelsblatt-photo.webp' ) ) . '" fetchpriority="high">' . "\n";
	}
	// Geist Mono (labels) and STIX Two Text (serif), latin + latin-ext, self-hosted (same faces Google served).
	$faces = array(
		array( 'Geist Mono', 500, 'geist-mono-500-latin-ext.woff2', 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' ),
		array( 'Geist Mono', 500, 'geist-mono-500-latin.woff2', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' ),
		array( 'STIX Two Text', 400, 'stix-two-text-400-latin-ext.woff2', 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' ),
		array( 'STIX Two Text', 400, 'stix-two-text-400-latin.woff2', 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' )
	);
	$css = '';
	foreach ( $faces as $f ) {
		$css .= sprintf( '@font-face{font-family:"%1$s";font-style:normal;font-weight:%2$d;font-display:swap;src:url(%3$s) format("woff2");unicode-range:%4$s}', $f[0], $f[1], esc_url( $u( 'assets/fonts/' . $f[2] ) ), $f[3] );
	}
	echo '<style id="giampiero-fonts-local">' . $css . '</style>' . "\n";
}, 1 );

add_action( 'wp_head', function () {
	?>
<script>
( function () {
	var d = document.documentElement, done = false;
	var reduce = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	window.__grReady = false;
	setTimeout( function () { d.classList.add( 'gr-header-in' ); }, 5000 );   // safety, if motion.js never runs
	// Next-case push (case.js): the page arrives with its title already in place, so it is shown at once:
	// no font gate (the fonts are cached from the page before) and no wipe.
	var pushed = null;
	try {
		pushed = JSON.parse( sessionStorage.getItem( 'gr-push' ) || 'null' );
		sessionStorage.removeItem( 'gr-push' );
		if ( ! pushed || Date.now() - pushed.t > 8000 || pushed.path !== location.pathname ) pushed = null;
	} catch ( e ) { pushed = null; }
	// Logo and Contact hidden from the first paint; motion.js fades them in (gr-header-in). Not when arriving through the
	// next-case push: the header was already showing on the page before, so it just stays.
	if ( ! pushed ) d.classList.add( 'gr-head-wait' );
	if ( pushed ) {
		// Hold the page until case.js has set up the reveals, and the title until its fonts are in (no fallback
		// font flashing in and swapping): the browser keeps the old page, with the title in the same place, on screen meanwhile.
		d.classList.add( 'gr-pushed', 'gr-push-hold', 'gr-push-fonts' );
		setTimeout( function () { d.classList.remove( 'gr-push-hold' ); }, 2000 );   // safety
	}
	else d.classList.add( 'gr-fonts-pending' );
	// Page transition: if we arrive through the circle wipe, keep the screen covered until transition.js reveals it.
	var arrive = null;
	try {
		arrive = JSON.parse( sessionStorage.getItem( 'gr-wipe' ) || 'null' );
		sessionStorage.removeItem( 'gr-wipe' );
		if ( ! arrive || reduce || Date.now() - arrive.t > 6000 ) arrive = null;
	} catch ( e ) { arrive = null; }
	window.__grArrive = arrive;
	if ( arrive ) d.classList.add( 'gr-arriving' );
	function ready() {
		if ( window.__grReady ) return;
		window.__grReady = true;
		window.dispatchEvent( new Event( 'gr:ready' ) );
	}
	window.__grFireReady = ready;
	function show() {
		if ( done ) return;
		done = true;
		if ( window.performance && performance.mark ) performance.mark( 'gr-fonts-shown' );
		d.classList.remove( 'gr-fonts-pending', 'gr-push-fonts' );
		window.__grShown = true;
		window.dispatchEvent( new Event( 'gr:shown' ) );
		if ( arrive ) {
			// transition.js shrinks the circle, then fires ready; this is only a safety net.
			setTimeout( function () { d.classList.remove( 'gr-arriving' ); ready(); }, 2500 );
		} else {
			// Scroll reveals start once the fade-in has finished.
			setTimeout( ready, reduce || pushed ? 0 : 700 );
		}
	}
	setTimeout( show, pushed ? 600 : 2000 );   // safety: never leave the page hidden
	if ( ! document.fonts || ! document.fonts.load ) { show(); return; }
	var faces = [
		[ '500 1em Switzer', 'Aa' ],
		[ '600 1em Switzer', 'Aa' ],
		[ '400 1em "STIX Two Text"', 'Aa\u2019' ],
		[ '500 1em "Geist Mono"', 'Aa' ]
	];
	Promise.all( faces.map( function ( f ) { return document.fonts.load( f[ 0 ], f[ 1 ] ).catch( function () {} ); } ) )
		.then( function () { return document.fonts.ready; } )
		.then( show, show );
} )();
</script>
	<?php
}, 99 );

/**
 * Subfolder installs (e.g. giampieroriggio.com/new): the templates link to root paths
 * like /work/<slug>/. Prefix them with the site's path so they stay inside the install.
 * At the domain root (local Studio, static export) the path is empty and nothing changes.
 */
add_filter( 'render_block', function ( $html ) {
	static $base = null;
	if ( null === $base ) {
		$base = untrailingslashit( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ) );
	}
	if ( '' === $base || false === strpos( $html, 'href="/' ) ) {
		return $html;
	}
	return preg_replace( '#href="/(?!/)(?!' . preg_quote( ltrim( $base, '/' ), '#' ) . '/)#', 'href="' . $base . '/', $html );
} );
