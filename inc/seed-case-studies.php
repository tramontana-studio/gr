<?php
/**
 * One-off: creates the Work parent page and the case studies from the modules.
 * Run with: studio wp eval-file wp-content/themes/giampiero/inc/seed-case-studies.php
 * Safe to re-run: existing pages with the same slug are updated, not duplicated.
 * Only one page: add its slug, e.g. … seed-case-studies.php handelsblatt-ai-trend-reports
 * Images are looked up in the media library by title (the file name without extension);
 * a missing image leaves a grey placeholder.
 */

if ( ! function_exists( 'gr_m_intro' ) ) {
	return;
}

$parent = get_page_by_path( 'work' );
$parent_id = $parent ? $parent->ID : wp_insert_post( array(
	'post_type'   => 'page',
	'post_title'  => 'Work',
	'post_name'   => 'work',
	'post_status' => 'publish',
	'post_content' => '',
) );

/** Attachment ID for a media library title, 0 if missing. */
$img = function ( $title ) {
	$found = get_posts( array( 'post_type' => 'attachment', 'post_status' => 'inherit', 'title' => $title, 'numberposts' => 1, 'fields' => 'ids' ) );
	return $found ? (int) $found[0] : 0;
};

$case_studies = array();
// freistil-hero-campaign, husqvarna-product-pages-optimization and zeit-wert-geben moved to seed-remaining-cases.php (2026-12-09).

$case_studies[] = array(
	'slug'  => 'handelsblatt-ai-trend-reports',
	'title' => 'Handelsblatt digital trend reports, backed by AI',
	'body'  => gr_m_intro(
		'In a world where digital content grows more complex and fragmented by the day, finding accurate information has become harder than ever. Navigating this overwhelming flood of data demands new solutions. So we asked ourselves: What if interfaces become intelligent? The result: A smart, interactive platform that is built and constantly grows through the seamless collaboration between humans and AI.',
		array( 'Client' => 'Handelsblatt Research Institute', 'Year' => '2024', 'Agency' => 'WongDoody, Infosys', 'Type' => 'Creative direction, UX/UI, Team lead' )
	)
	. gr_m_media_full( array( '', $img( 'Handelsblatt_hero_d' ) ), array( 'square', $img( 'Handelsblatt_hero_m' ) ) )
	. gr_m_awards( array(
		array( 'logo' => $img( 'TLA' ), 'lines' => array( 'Bronze. Website & Mobile Site Craft-Best Use of AI & Machine Learning' ) ),
		array( 'logo' => $img( 'w3-Awards-Black-Logo' ), 'lines' => array( 'Gold. Marketing Features-Best Use of Emerging Technology.', 'Gold. Emerging Tech Features-Best Interactive Design.', 'Silver. General Websites-Innovative or Experimental Website Features-Best Editorial Experience' ) ),
		array( 'logo' => $img( 'Deutscher Digital Award' ), 'lines' => array( 'Silver. Digital Products & Platforms' ) ),
	) )
	. gr_m_screens( '#0e1636', array(
		array( 'phone', $img( 'Handelsblatt_Screen_3' ) ),
		array( 'phone', $img( 'Handelsblatt_Screen_2' ) ),
		array( 'phone', $img( 'Handelsblatt_Screen_1' ) ),
		array( 'phone', $img( 'HB_Chat_video' ) ),   // looping chat video (poster = its featured image)
	) )
	. gr_m_text( array(
		'In our collaboration with Handelsblatt, a respected German financial publication, we created the first-ever AI-powered trend report. This innovative resource delivers continuously updated insights and autonomously adapts to user behavior, helping business leaders like CEOs and CMOs stay informed in real-time.',
		'The challenge was to transform traditional static reports, typically offered in PDF format, into an intelligent, dynamic experience that could engage a global, executive audience. The solution integrates AI to personalize content, filtering it based on user preferences such as topic, timing, and language, while features like text-to-speech enhance accessibility. This approach ensures that content is not only relevant but also more efficient, allowing users to access the information they need in the most effective way possible.',
		'By combining AI, UX, and content strategy, we’ve built a solution that’s adaptable, scalable, and future-ready and continues to grow with its users’ needs.',
	) )
	. gr_m_mosaic( array(
		array( '', $img( 'Handelsblatt_mood-3' ) ),
		array( 'wide', $img( 'HB_Mood-6' ), 'gr-desktop-only' ),   // phones: only the four squares, like the live site
		array( '', $img( 'Handelsblatt_mood-1' ) ),
		array( '', $img( 'Handelsblatt_mood-4' ) ),
		array( '', $img( 'HB_Mood-7' ), 'gr-desktop-only' ),
		array( '', $img( 'HB_IMG_2' ), 'gr-desktop-only' ),
		array( '', $img( 'Handelsblatt_mood-2' ) ),
	) )
	. gr_m_device( '#0e1636', array( array( '', $img( 'Handelsblatt_ipad' ) ) ) ),
);

$case_studies[] = array(
	'slug'  => 'babor-online-shop',
	'title' => 'BABOR — Website & online shop',
	'body'  => gr_m_intro(
		'Babor, a luxury cosmetics brand known for its high-quality skincare, partnered with us to redefine its online presence. The focus was on redesigning the international website and improving its e-commerce platform with the goal to boost conversion rates and create a seamless, engaging experience across all touchpoints. This project marked a key step in Babor’s digital transformation, aligning their luxury brand values with modern digital expectations.',
		array( 'Client' => 'Babor', 'Year' => '2021', 'Agency' => 'Oddity', 'Type' => 'UX/UI, E-Commerce, Team lead' )
	)
	. gr_m_media_full( array( '', $img( 'Babor_hero_d' ) ) )   // phones keep the same 12:5 hero, like the live site
	. gr_m_screens( '#f5d1c1', array(
		array( 'phone', $img( 'Babor_iphone_1' ) ),
		array( 'phone', $img( 'Babor_iphone_2' ) ),
		array( 'phone', $img( 'Babor_iphone_3' ) ),
		array( 'phone', $img( 'Babor_iphone_4' ) ),
	) )
	// Text module built by hand: the last paragraph is bold on the live page.
	. gr_group( 'gr-m gr-m-text',
		gr_p( gr_t( 'The redesign transformed Babor’s online shop into a modular, user-centric platform optimized for premium skincare discovery and conversion. Launched in 2021 amid post-pandemic e-commerce acceleration, it shifted from traditional institute-focused distribution to a multichannel experience blending inspiration, personalization, and seamless checkout.' ) )
		. gr_p( gr_t( 'Key goals included magazine-like engagement, intuitive navigation for skin routine building, and scalability for future digital tools like AI advisors.' ) )
		. gr_p( '<strong>' . gr_t( 'The redesign contributed to an impressive growth boost across portfolio and channels, simplifying navigation amid decades of organic expansion' ) . '</strong>' ),
		'section' )
	. gr_m_mosaic( array(   // two rows of square, wide, square / wide, square, square; phones stack all six
		array( '', $img( 'Babor_mood-review' ) ),
		array( 'wide', $img( 'Babor_mood-texture' ) ),
		array( '', $img( 'Babor_mood-ampoules' ) ),
		array( 'wide', $img( 'Babor_mood-face' ) ),
		array( '', $img( 'Babor_mood-hyaluron' ) ),
		array( '', $img( 'Babor_mood-faces' ) ),
	) )
	. gr_m_device( '#f5d1c1', array(   // gr-natural: the screens keep their own proportions
		array( '', $img( 'Babor_ipad_2' ), 'gr-natural' ),
		array( '', $img( 'Babor_ipad_1' ), 'gr-natural' ),
	) )
	. gr_m_device( '', array( array( '', $img( 'Babor_prod' ), 'gr-natural' ) ) ),
);

$case_studies[] = array(
	'slug'  => 'rolf-benz-website',
	'title' => 'Rolf Benz — Website redesign',
	'order' => 0,   // keeps Order 0 like the other pages added after the first five
	'body'  => gr_m_intro(
		'Rolf Benz is more than an interior design brand. It is the source for inspiration, evoking the desire for creating a unique lifestyle. A premium customer experience ist essential. We created an inspiring Rolf Benz world for everyone who is passionate about these values, offering identification through a contemporary and human-centered style and attitude, conveyed by meaningful and bold content.',
		array( 'Client' => 'Rolf Benz', 'Year' => '2022', 'Agency' => 'WongDoody', 'Type' => 'UX/UI, Team lead' )
	)
	. gr_m_media_full( array( '', $img( 'RolfBenz-Web_hero_d' ) ) )   // the live page has no separate mobile hero
	. gr_m_screens( '#1a1a1a', array(
		array( 'phone', $img( 'RB-Web_iphone_1' ) ),
		array( 'phone', $img( 'RB-Web_iphone_2' ) ),
		array( 'phone', $img( 'RB-Web_iphone_3' ) ),
		array( 'phone', $img( 'RB-Web_iphone_4' ) ),
	) )
	. gr_m_mosaic( array(   // like the live page: big square, portrait, two stacked tiles; phones stack them
		array( '', $img( 'RB-web_Mood-1' ) ),
		array( '', $img( 'RB-web_Mood-5' ) ),
		array( '', $img( 'RB-web_Mood-2' ) ),
		array( '', $img( 'RB-web_Mood-3' ) ),
	), 'feature' )
	. gr_group( 'gr-m gr-m-device gr-m-band', gr_phs( array( array( '', $img( 'RolfBenz-Web_ipad' ) ) ) ) . gr_scrollshot( 'rolf-benz-pdp-scroll.webp', 'Rolf Benz product detail page scrolling in a tablet' ), 'section', '#1a1a1a' )   // second tablet: the PDP scrolls (case.js)
	. gr_m_quote(
		'“Rolf Benz is a strong brand that has shaped German cultural history and is now on the threshold of a new era. In WongDoody, we have found the right partner for the further development of our brand and digital strategy and for the development of a holistic brand and service experience for our customers.”',
		"Vanessa Herzog\nMarketing Director. Rolf Benz AG & Co. KG",
		'#1a1a1a', '#ffffff', 'center'
	),
);

$case_studies[] = array(
	'slug'  => 'dm-drogeriemarkt-online-shop',
	'title' => 'dm Drogeriemarkt — Online shop',
	'order' => 0,   // keeps Order 0 like the other pages added after the first five
	'body'  => gr_m_intro(
		'In today’s competitive e-commerce landscape, providing a seamless and exceptional omnichannel shopping experience is crucial. We designed dm Drogeriemarkt’s first online shop, which quickly become one of Germany’s biggest online retailer',
		array( 'Client' => 'dm Drogeriemarkt', 'Year' => '2013 — 15', 'Agency' => 'Oddity', 'Type' => 'UX/UI' )
	)
	// Hero with the photo credit from the live page underneath (small grey line on the page margin).
	. gr_group( 'gr-m gr-m-media is-full',
		gr_ph( '', $img( 'dm_hero_d' ) )   // the live page has no separate mobile hero
		. gr_p( gr_t( 'Photo www.dm.de' ), 'gr-m-media__credit' ),
		'section' )
	. gr_m_device( '', array( array( '', $img( 'dm_ipad_2' ), 'gr-natural' ) ) )
	. gr_m_text( array(
		'dm Drogerie Markt launched its first online shop in Germany in mid-2015, a major milestone for the leading drugstore chain. This debut marked their shift to multichannel retail.',
		'In 2015, dm reported over €7 billion in Germany revenue, 3,200+ stores, and 55,000 employees—highlighting the scale of this digital expansion. By later years, the site expanded to 18,000+ items, serving up to 2 million daily in-store customers digitally.',
	) )
	. gr_m_device( '', array( array( '', $img( 'dm_wireframes' ), 'gr-natural' ) ) )
	// Style guide: two sheets side by side (columns 3–6 and 7–10), stacked on phones; then the iPad below.
	. gr_group( 'gr-m gr-m-device gr-m-device--pair', gr_phs( array(
		array( '', $img( 'dm_style_1' ), 'gr-natural' ),
		array( '', $img( 'dm_style_2' ), 'gr-natural' ),
	) ), 'section' )
	. gr_m_device( '', array( array( '', $img( 'dm_ipad_1' ), 'gr-natural' ) ) )
	// Icon set: narrower, columns 4–9, like the live page.
	. gr_group( 'gr-m gr-m-device gr-m-device--narrow', gr_ph( array( '', $img( 'Icons_Standard' ), 'gr-natural' ) ), 'section' ),
);

$only = isset( $args[0] ) ? $args[0] : '';
foreach ( $case_studies as $order => $cs ) {
	if ( $only && $only !== $cs['slug'] ) {
		continue;
	}
	$existing = get_page_by_path( 'work/' . $cs['slug'] );
	$data = array(
		'post_type'    => 'page',
		'post_title'   => $cs['title'],
		'post_name'    => $cs['slug'],
		'post_parent'  => $parent_id,
		'post_status'  => 'publish',
		'menu_order'   => isset( $cs['order'] ) ? $cs['order'] : $order + 1,
		'post_content' => $cs['body'],
	);
	if ( $existing ) {
		$data['ID'] = $existing->ID;
	}
	$id = wp_insert_post( wp_slash( $data ), true );
	echo is_wp_error( $id ) ? 'ERROR ' . $id->get_error_message() . "\n" : get_permalink( $id ) . "\n";
}
