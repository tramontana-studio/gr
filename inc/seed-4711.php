<?php
/**
 * One-off: fills the 4711 case study (page work/maurerwirtz-4711) from the modules.
 * Run with: studio wp eval-file wp-content/themes/giampiero/inc/seed-4711.php
 * Safe to re-run: overwrites the page content only (title, parent and Order stay).
 * Images are looked up in the media library by title (the file name without extension);
 * a missing image leaves a grey placeholder.
 * Kept apart from seed-case-studies.php so it can be run on its own.
 */

if ( ! function_exists( 'gr_m_intro' ) ) {
	return;
}

/** Attachment ID for a media library title, 0 if missing. */
$img = function ( $title ) {
	$found = get_posts( array( 'post_type' => 'attachment', 'post_status' => 'inherit', 'title' => $title, 'numberposts' => 1, 'fields' => 'ids' ) );
	return $found ? (int) $found[0] : 0;
};

$body = gr_m_intro(
	'We worked with a leading European fragrance brand to digitally refresh its iconic 4711 label. Our goal was to connect with younger audiences while preserving the brand’s heritage. We focused on redesigning the 4711 website to enhance its e-commerce presence and create a more personalized customer journey. The art direction and brand development ensured a seamless visual identity across digital touchpoints. Product shots were carefully curated to enrich the essence of the brand.',
	array( 'Client' => 'Mäurer & Wirtz', 'Year' => '2020 — 2021', 'Agency' => 'Oddity', 'Type' => 'UX/UI, E-Commerce, Team lead' )
)
// 12:5 hero; phones get the square 4711_hero_m (it exists in the live uploads, though the live page itself doesn't use it).
. gr_m_media_full( array( '', $img( '4711_hero_d' ) ), array( 'square', $img( '4711_hero_m' ) ) )
. gr_m_screens( '#f4e4cb', array(
	array( 'phone', $img( '4711_iphone_1-1' ) ),
	array( 'phone', $img( '4711_iphone_3' ) ),   // animated GIF, served as the original (no srcset)
	array( 'phone', $img( '4711_iphone_6' ) ),
	array( 'phone', $img( '4711_iphone_2' ) ),
) )
// Two 16:9 images side by side, edge to edge; phones stack them, still 16:9.
. gr_m_mosaic( array(
	array( 'video', $img( 'Artboard-Copy-12' ) ),
	array( 'video', $img( 'Artboard-Copy-16' ) ),
), 'pair' )
. gr_m_device( '', array( array( '', $img( '4711_products' ), 'gr-natural' ) ) );

$page = get_page_by_path( 'work/maurerwirtz-4711' );
if ( ! $page ) {
	echo "ERROR page work/maurerwirtz-4711 not found\n";
	return;
}
$id = wp_update_post( wp_slash( array(
	'ID'           => $page->ID,
	'post_content' => $body,
	'post_status'  => 'publish',
	'menu_order'   => 0,
) ), true );
echo is_wp_error( $id ) ? 'ERROR ' . $id->get_error_message() . "\n" : get_permalink( $id ) . "\n";
