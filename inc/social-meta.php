<?php
/**
 * Site title and social/link-preview meta (iMessage, WhatsApp, LinkedIn, Slack, X ...).
 *
 * - Home page title is "GIAMPIERO RIGGIO — Freelance Design Director" (same in og:title / twitter:title / og:site_name),
 *   set here so it doesn't depend on the Site Title / Tagline settings in the database.
 * - Absolute URLs on the root domain (https://giampieroriggio.com/), never /new.
 * - Printed in the head only; nothing visible changes.
 */
const GR_SEO_TITLE       = 'GIAMPIERO RIGGIO — Freelance Design Director';
// og:title is worded exactly like the old /site's first og:title, where iMessage showed the name. A "Name — Tagline"
// title makes Apple's link preview drop the name (it treats it as the site-name prefix); a full stop doesn't.
const GR_SEO_OG_TITLE    = 'GIAMPIERO RIGGIO. Freelance Design Director. Berlin';
const GR_SEO_SITE_NAME   = 'GIAMPIERO RIGGIO';
const GR_SEO_ROOT        = 'https://giampieroriggio.com/';
const GR_SEO_DESCRIPTION = 'Berlin-based Design Director with 15+ years’ experience in shaping digital products and brands.';
const GR_SEO_VIDEO       = 'https://giampieroriggio.com/new/wp-content/uploads/2026/12/GiampieroRiggio_preview-1.mp4'; // Media Library upload
const GR_SEO_IMAGE       = 'assets/images/og-image.jpg'; // theme-relative; skipped while the file doesn't exist

add_filter( 'pre_get_document_title', function ( $title ) {
	return is_front_page() ? GR_SEO_TITLE : $title;
}, 20 );

add_action( 'wp_head', function () {
	if ( ! is_front_page() ) {
		return;
	}
	// Same tags and order as the old /site head (og:title, description, url, type, image, video first).
	$tags = array(
		array( 'name', 'description', GR_SEO_DESCRIPTION ),
		array( 'property', 'og:title', GR_SEO_OG_TITLE ),
		array( 'property', 'og:description', GR_SEO_DESCRIPTION ),
		array( 'property', 'og:url', GR_SEO_ROOT ),
		array( 'property', 'og:type', 'article' ),
	);
	$img = get_theme_file_path( GR_SEO_IMAGE );
	if ( file_exists( $img ) ) {
		$url    = get_theme_file_uri( GR_SEO_IMAGE ); // absolute; follows the site when it moves to the root
		$tags[] = array( 'property', 'og:image', $url );
		$tags[] = array( 'property', 'og:image:width', '2400' );
		$tags[] = array( 'property', 'og:image:height', '1260' );
	}
	$tags[] = array( 'property', 'og:video', GR_SEO_VIDEO );
	$tags[] = array( 'property', 'og:video:type', 'video/mp4' );
	$tags[] = array( 'property', 'og:locale', 'en_US' );
	$tags[] = array( 'property', 'og:site_name', GR_SEO_SITE_NAME );
	$tags[] = array( 'name', 'twitter:card', file_exists( $img ) ? 'summary_large_image' : 'summary' );
	$tags[] = array( 'name', 'twitter:title', GR_SEO_TITLE );
	$tags[] = array( 'name', 'twitter:description', GR_SEO_DESCRIPTION );
	if ( file_exists( $img ) ) {
		$tags[] = array( 'name', 'twitter:image', $url );
	}
	foreach ( $tags as $t ) {
		printf( "<meta %s=\"%s\" content=\"%s\">\n", $t[0], esc_attr( $t[1] ), esc_attr( $t[2] ) );
	}
}, 2 );

// Structured data (carried over from the old site's Yoast graph, on the root URL).
add_action( 'wp_head', function () {
	if ( ! is_front_page() ) {
		return;
	}
	$graph = array(
		'@context' => 'https://schema.org',
		'@graph'   => array(
			array( '@type' => 'WebSite', '@id' => GR_SEO_ROOT . '#website', 'url' => GR_SEO_ROOT, 'name' => GR_SEO_SITE_NAME, 'description' => 'Freelance Design Director, Berlin', 'inLanguage' => 'en-US' ),
			array( '@type' => 'WebPage', '@id' => GR_SEO_ROOT, 'url' => GR_SEO_ROOT, 'name' => GR_SEO_TITLE, 'description' => GR_SEO_DESCRIPTION, 'isPartOf' => array( '@id' => GR_SEO_ROOT . '#website' ), 'inLanguage' => 'en-US' ),
		),
	);
	echo '<script type="application/ld+json">' . wp_json_encode( $graph, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "</script>\n";
}, 2 );
