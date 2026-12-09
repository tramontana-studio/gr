<?php
/**
 * Legal & data privacy page (/legal-data-privacy/): text copied verbatim from the old site.
 * Template: templates/page-legal-data-privacy.html. Styles: assets/legal.css (this page only).
 */

add_action( 'wp_enqueue_scripts', function () {
	if ( ! is_page( 'legal-data-privacy' ) ) {
		return;
	}
	$file = __DIR__ . '/../assets/legal.css';
	wp_enqueue_style( 'giampiero-legal', get_theme_file_uri( 'assets/legal.css' ), array( 'giampiero' ), filemtime( $file ) );
} );
