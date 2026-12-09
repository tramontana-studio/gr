<?php
/**
 * Live heat effect (purely visual, nothing is recorded or sent anywhere).
 * Where the visitor stays, a small dot appears with a blurred halo that darkens the longer they stay;
 * each new spot is joined to the previous one by a line. See assets/heatmap.js.
 */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! is_front_page() ) return;   // homepage only
	$dir = get_theme_file_path( 'assets/' );
	wp_enqueue_style( 'giampiero-heatmap', get_theme_file_uri( 'assets/heatmap.css' ), array(), (string) filemtime( $dir . 'heatmap.css' ) );
	wp_enqueue_script( 'giampiero-heatmap', get_theme_file_uri( 'assets/heatmap.js' ), array(), (string) filemtime( $dir . 'heatmap.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
} );
