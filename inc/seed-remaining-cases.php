<?php
/**
 * One-off: fills the remaining eight case studies from the modules, rebuilt from the old live pages
 * (giampieroriggio.com/site/work/<slug>/): same text, order and images.
 * Run with: studio wp eval-file wp-content/themes/giampiero/inc/seed-remaining-cases.php
 * Only one page: add its slug, e.g. … seed-remaining-cases.php onebrain
 * Safe to re-run: finds the page by slug under Work and overwrites its title and content; new pages get
 * Order 0, existing pages keep their Order.
 * Images are looked up in the media library by title (the file name without extension);
 * a missing image leaves a grey placeholder.
 * Kept apart from seed-case-studies.php (which no longer holds these slugs) so neither overwrites the other.
 */

if ( ! function_exists( 'gr_m_intro' ) ) {
	return;
}

$parent = get_page_by_path( 'work' );
if ( ! $parent ) {
	echo "ERROR page work not found\n";
	return;
}

/** Attachment ID for a media library title, 0 if missing. */
$img = function ( $title ) {
	$found = get_posts( array( 'post_type' => 'attachment', 'post_status' => 'inherit', 'title' => $title, 'numberposts' => 1, 'fields' => 'ids' ) );
	return $found ? (int) $found[0] : 0;
};

/** Phone screens: array( 'phone', ID ) for each title. */
$phones = function ( array $titles ) use ( $img ) {
	return array_map( function ( $t ) use ( $img ) { return array( 'phone', $img( $t ) ); }, $titles );
};

$cases = array();

/* ---------- Brainhouse247 ---------- */
$cases[] = array(
	'slug'  => 'brainhouse247',
	'title' => 'Brainhouse247',
	'body'  => gr_m_intro(
		'The main challenge was to create a scalable web eco-system to advertise Brainhouse247’s new workspace concepts, values and services while delivering an intuitive, deeply engaging and widely informative user experience. Together with digital strategists, experience and brand designers, we have activated a cross-department task force to deliver the best multi-channel experience.',
		array( 'Client' => 'Brainhouse247', 'Year' => '2022', 'Agency' => 'WongDoody, Dau Heckert', 'Type' => 'UX/UI, Team lead' )
	)
	// Phones get the square BH247_hero_m (in the live uploads; the live page shows the 12:5 hero on phones too).
	. gr_m_media_full( array( '', $img( 'BH247_hero_d' ) ), array( 'square', $img( 'BH247_hero_m' ) ) )
	. gr_m_screens( '#191919', $phones( array( 'BH247_iphone_1', 'BH247_iphone_2', 'BH247_iphone_3', 'BH247_iphone_4' ) ) )
	. gr_m_mosaic( array(   // wide, square, square / square, square, wide, like the live page
		array( 'wide', $img( 'BH247_Mood-1' ) ),
		array( '', $img( 'BH247_Mood-7' ) ),
		array( '', $img( 'BH247_Mood-3' ) ),
		array( '', $img( 'BH247_Mood-8' ) ),
		array( '', $img( 'BH247_Mood-6' ) ),
		array( 'wide', $img( 'BH247_Mood-2' ) ),
	) )
	. gr_m_device( '#191919', array( array( '', $img( 'BH247_ipad_1' ), 'gr-natural' ) ) ),
);

/* ---------- Ich lebe freistil ---------- */
$cases[] = array(
	'slug'  => 'freistil-hero-campaign',
	'title' => 'Ich lebe freistil',
	'body'  => gr_m_intro(
		'The campaign “Ich lebe freistil” (“I live freistil/freestyle”) showcases a series of hero films featuring various protagonists, offering a glimpse into their lives. Through their unique character traits and personal stories, we create a visual connection between the individuals and the qualities of a freistil sofa. The protagonists are portrayed in their everyday environments, sharing their experiences in their own words. The emphasis is on the character of the hero characters, with the freistil sofa serving as a charming supporting element.',
		array( 'Client' => 'freistil Rolf Benz', 'Year' => '2020 — 21', 'Agency' => 'Oddity', 'Type' => 'Art direction' )
	)
	// The three hero films stay YouTube embeds, as on the live page.
	. gr_m_film( 'freistil 134: Dexter', 'Dexter’s world revolves around two things: as a young father, life at home is always lively, although his artistic work is somewhat calmer. Dexter often finds a balance between music and family life when he relaxes on the freistil134. Here he can just do what he likes – gaming, romping around with the children or listening to music.', 'https://www.youtube.com/embed/t2jzLfzn73I' )
	. gr_m_film( 'freistil 134: Anahita Sadighi', 'Near Eastern Art and Berlin Flair: The freistil 131 and the gallery owner Anahita effortlessly bring seemingly opposing elements into harmony', 'https://www.youtube.com/embed/crXw2bDrJ-Y' )
	. gr_m_film( 'freistil 184: Julia Schaunberg-Kacem', 'Julia and Walid bring North African carpet-making artistry to Germany—and a lot of freedom in their home. On the freistil185, there is a lot of space for family time with their three sons every day. Stay in balance with the freistil185.', 'https://www.youtube.com/embed/uGokFbZd9lk' )
	// Credits: a film caption without a film.
	. gr_group( 'gr-m gr-m-film gr-m-film--credits', gr_group( 'gr-m-film__caption',
		gr_p( 'Executive creative director: Dennis Dünnwald<br>Senior art director: Giampiero Riggio<br>Producer: Alina Biermann<br>DOP: Kai Axmacher<br>Photographer: Yotam Schwarz' )
	), 'section' )
	// Collage: the live page's scattered layout (positions in case.css, by order).
	. gr_m_masonry( array(
		array( '', $img( 'MG_5646' ) ),
		array( '', $img( 'freistil131_Product_6' ) ),
		array( '', $img( 'freistil185_Portrait_13' ) ),
		array( '', $img( 'MG_4747' ) ),
		array( '', $img( 'freistil131_Portrait_5' ) ),
		array( '', $img( 'MG_4877' ) ),
		array( '', $img( 'freistil185_Portrait_8' ) ),
		array( '', $img( 'freistil131_Portrait_6' ) ),
		array( '', $img( 'freistil185_Portrait_9' ) ),
	), 'collage' ),
);

/* ---------- freistil — Brand development & Social Media ---------- */
$cases[] = array(
	'slug'  => 'freistil-social-media',
	'title' => 'freistil — Brand development & Social Media',
	'body'  => gr_m_intro(
		'Freistil Rolf Benz is a premium German furniture brand known for modern, elegant designs that blend comfort with craftsmanship. The brand offers versatile, contemporary seating and living solutions using high-quality materials and timeless aesthetics. We help them refresh their online and offline presence by creating digital guidelines and rethinking their social media content strategy',
		array( 'Client' => 'freistil Rolf Benz', 'Year' => '2020—21', 'Agency' => 'Oddity', 'Type' => 'Art Direction, Branding' )
	)
	// Animated posts (GIFs, served as the originals) six per row, then the stories at 4:5.
	. gr_m_mosaic( array(
		array( '', $img( 'freistil_gif_5' ) ),
		array( '', $img( 'freistil_gif_2' ) ),
		array( '', $img( 'freistil_gif_3-1' ) ),
		array( '', $img( 'freistil_gif_1' ) ),
		array( '', $img( 'freistil_gif_4' ) ),
		array( '', $img( 'freistil_gif_6' ) ),
		array( 'portrait', $img( 'freistil_some_2' ) ),
		array( 'portrait', $img( 'freistil_some_1' ) ),
		array( 'portrait', $img( 'freistil_some_3' ) ),
		array( 'portrait', $img( 'freistil_some_4' ) ),
		array( 'portrait', $img( 'freistil_some_6' ) ),
		array( 'portrait', $img( 'freistil_some_5' ) ),
	), 'six' )
	// Three looping Vimeo films on a light band (kept as embeds, as on the live page).
	. gr_group( 'gr-m gr-m-band gr-m-screens', gr_group( 'gr-m-screens__row',
		gr_embed( 'https://player.vimeo.com/video/610598267?title=0&byline=0&portrait=0&background=1&autoplay=1&muted=1&loop=1', '', 'gr-embed--45', 'freistil social film 1' )
		. gr_embed( 'https://player.vimeo.com/video/610617874?title=0&byline=0&portrait=0&background=1&autoplay=1&muted=1&loop=1', '', 'gr-embed--45', 'freistil social film 2' )
		. gr_embed( 'https://player.vimeo.com/video/610652212?title=0&byline=0&portrait=0&background=1&autoplay=1&muted=1&loop=1', '', 'gr-embed--45', 'freistil social film 3' )
	), 'section', '#f4f5f5' )
	. gr_m_mosaic( array(
		array( 'video', $img( 'freistil_Guidelines_2' ) ),
		array( 'video', $img( 'freistil_Guidelines_3' ) ),
		array( 'video', $img( 'freistil_Guidelines_4' ) ),
	), 'three' )
	. gr_m_mosaic( array(
		array( 'video', $img( 'freistil_Guidelines_5' ) ),
		array( 'video', $img( 'freistil_Guidelines_6' ) ),
	), 'pair' ),
);

/* ---------- #hautstark Content Hub ---------- */
$cases[] = array(
	'slug'  => 'hautstark-content-hub',
	'title' => '#hautstark Content Hub',
	'body'  => gr_m_intro(
		'The #hautstark campaign aimed to raise awareness about neurodermatitis, a condition affecting over 4 million people in Germany who often face stigma. The online platform, developed in collaboration with Pierre Fabre, is more than just a product hub. It serves as a resource for anyone interested in neurodermatitis, whether directly affected or supporting loved ones. The platform offers insights, practical advice, and product access, creating an inclusive space to eliminate stigma and provide valuable information.',
		// Client: the live page says "Pierre Farbre" (typo); corrected here.
		array( 'Client' => 'Pierre Fabre', 'Year' => '2021', 'Agency' => 'Oddity, Second Elements, Die Jäger', 'Type' => 'UX/UI, Art direction' )
	)
	. gr_m_media_full( array( '', $img( 'hautstark_hero_d' ) ), array( 'square', $img( 'hautstark_hero_m' ) ) )
	. gr_m_screens( '#2a71dc', $phones( array( 'hautstark_iphone_1-1', 'hautstark_iphone_2-1', 'hautstark_iphone_4', 'hautstark_iphone_3-1' ) ) )
	. gr_m_mosaic( array(   // square, square, wide / four squares, like the live page
		array( '', $img( 'hautstark_img_5' ) ),
		array( '', $img( 'hautstark_img_1' ) ),
		array( 'wide', $img( 'hautstark_img_8' ) ),
		array( '', $img( 'hautstark_img_3' ) ),
		array( '', $img( 'hautstark_img_7' ) ),
		array( '', $img( 'hautstark_img_6' ) ),
		array( '', $img( 'hautstark_img_4' ) ),
	) ),
);

/* ---------- Husqvarna ---------- */
$cases[] = array(
	'slug'  => 'husqvarna-product-pages-optimization',
	'title' => 'Husqvarna — Product pages optimization',
	'body'  => gr_m_intro(
		'Husqvarna excels in the automower segment, capitalizing on the digital shift with reduced offline store traffic and increased online consumer journeys. Amidst intense competition, differentiation is crucial. Consumers demand more premium products & experiences. Adapting to change and competitors is crucial. Our journey to effective product page communication involved research, data consolidation, and consumer-centric strategies dealer PDPs.',
		array( 'Client' => 'Husqvarna', 'Year' => '2023', 'Agency' => 'WongDoody', 'Type' => 'UX/UI, Team lead' )
	)
	. gr_m_media_full( array( '', $img( 'Husqvarna_hero_d' ) ) )   // no mobile hero exists for this page
	// Two portrait iPads side by side on the navy band (device pair, own proportions).
	. gr_m_device( '#1f2743', array(
		array( '', $img( 'HSQ_ipad_1' ), 'gr-natural' ),
		array( '', $img( 'HSQ_ipad_2' ), 'gr-natural' ),
	), 'pair' )
	// Four 2:1 images, two per row, edge to edge (gr-natural keeps their 2:1).
	. gr_m_mosaic( array(
		array( 'wide', $img( 'HSQ_mood-1' ), 'gr-natural' ),
		array( 'wide', $img( 'HSQ_mood-2' ), 'gr-natural' ),
		array( 'wide', $img( 'HSQ_mood-4' ), 'gr-natural' ),
		array( 'wide', $img( 'HSQ_mood-3' ), 'gr-natural' ),
	) ),
);

/* ---------- onebrain ---------- */
$cases[] = array(
	'slug'  => 'onebrain',
	'title' => 'onebrain',
	'body'  => gr_m_intro(
		'onebrain (now unouno) is a young artist management from Berlin, focusing on young and upcoming talents. I helped them create their visual identity, by focusing on a simple system to allow easy management of their social media channels.',
		array( 'Client' => 'onebrain', 'Year' => '2022', 'Agency' => '–', 'Type' => 'Art Direction, Branding' )
	)
	. gr_m_media_full( array( '', $img( 'onebrain_hero_d' ) ), array( 'square', $img( 'onebrain_hero_m' ) ) )
	. gr_m_screens( '#191919', $phones( array( 'onebrain_Mockup-1', 'onebrain_Mockup-2', 'onebrain_Mockup-3' ) ) )
	. gr_m_mosaic( array(   // style guide slides, two per row, edge to edge
		array( 'video', $img( 'onebrain_Styleguide_3' ) ),
		array( 'video', $img( 'onebrain_Styleguide_4' ) ),
		array( 'video', $img( 'onebrain_Styleguide_8' ) ),
		array( 'video', $img( 'onebrain_Styleguide_9' ) ),
		array( 'video', $img( 'onebrain_Styleguide_12' ) ),
		array( 'video', $img( 'onebrain_Styleguide_14' ) ),
	), 'pair' )
	. gr_m_media_full( array( 'video', $img( '1BRN_stationery' ) ) ),
);

/* ---------- Ulla Popken ---------- */
$cases[] = array(
	'slug'  => 'ulla-popken-autumn-campaign',
	'title' => 'Ulla Popken — Autumn Campaign',
	'body'  => gr_m_intro(
		'Since the 1980s, Ulla Popken has championed young women who embrace their bodies without conforming to the thinness fashion ideal. We developed the rebranding and campaign under the motto “I am just right the way I am.” Unlike previous relaunches, Popken placed digital communication at the core of its brand, moving away from traditional TV spots in favor of agile, dynamic branding driven by digital channels.',
		array( 'Client' => 'Ulla Popken', 'Year' => '2019', 'Agency' => 'Oddity', 'Type' => 'Art direction' )
	)
	// Full-bleed hero slider with the three campaign visuals (the live page has a carousel here).
	. gr_m_slider( 0, '', array( $img( 'up_intro_1-1' ), $img( 'up_intro_2' ), $img( 'up_intro_3' ) ), 'full' )
	. gr_m_mosaic( array(   // two big squares, the small ones around them, like the live page
		array( '', $img( 'ulla_txt_2' ) ),
		array( '', $img( 'ulla_txt_6' ) ),
		array( '', $img( 'ulla_6' ), 'gr-big' ),
		array( '', $img( 'ulla_txt_5' ) ),
		array( '', $img( 'ulla_txt_1' ) ),
		array( '', $img( 'ulla_8' ), 'gr-big' ),
		array( '', $img( 'ulla_7' ) ),
		array( '', $img( 'ulla_3' ) ),
		array( '', $img( 'ulla_txt_4' ) ),
		array( '', $img( 'ulla_txt_3' ) ),
	) ),
);

/* ---------- dm — Zeit Wert Geben ---------- */
$cases[] = array(
	'slug'  => 'zeit-wert-geben',
	'title' => 'dm — Zeit Wert Geben',
	'body'  => gr_m_intro(
		'Digital community platform for the inspirational award-winning book “Zeit Wert geben”, a project that gives thanks for 4 decades of dm Drogeriemarkt.',
		array( 'Client' => 'dm Drogeriemarkt', 'Year' => '2013', 'Agency' => 'Oddity', 'Type' => 'UX/UI' )
	)
	. gr_m_slider( 0, '', array(
		$img( 'dm-drogerie-markt-zeit-wert-geben-bild-516' ),
		$img( 'dm-drogerie-markt-zeit-wert-geben-bild-517' ),
		$img( 'dm-drogerie-markt-zeit-wert-geben-bild-524' ),
		$img( 'dm-drogerie-markt-zeit-wert-geben-bild-521' ),
		$img( 'dm-drogerie-markt-zeit-wert-geben-bild-520' ),
	) )
	// Text module built by hand: the middle paragraph is bold on the live page.
	. gr_group( 'gr-m gr-m-text',
		gr_p( gr_t( 'In cooperation with the Projekt Triangle design studio, cultural capital producer Jan Teunen and author Christoph Quarch, Weitclick developed 40 great ideas which were described and visualised in book form.' ) )
		. gr_p( '<strong>' . gr_t( 'Using an interactive platform, readers can enrich the discussion by sharing their own ideas about the content.' ) . '</strong>' )
		. gr_p( gr_t( 'On the occasion of dm’s 40th anniversary, the book was given as a gift to partners, employees and regular customers, as well as sold online.' ) ),
		'section' )
	// Long screenshots at their own proportions, alternating left and right, then the video (YouTube embed).
	. gr_m_stagger( '#f2f2f2',
		gr_phs( array(
			array( '', $img( '131001_dm_40jahre_Buch_digitalebegleitung_Startseite_1_1' ), 'gr-natural' ),
			array( '', $img( '131016_dm_40jahre_Buch_digitalebegleitung_Buch' ), 'gr-natural' ),
			array( '', $img( '130911_dm_40jahre_Buch_digitalebegleitung_Themen_1_2' ), 'gr-natural' ),
		) )
		. gr_p( 'Video by <strong>Weitclick + Neue Bewegung</strong>' )
		. gr_embed( 'https://www.youtube.com/embed/0HPRkiZf0ek?autoplay=1&mute=1&loop=1&playlist=0HPRkiZf0ek', 'video', '', 'Zeit Wert geben video' )
	),
);

$only = isset( $args[0] ) ? $args[0] : '';
foreach ( $cases as $cs ) {
	if ( $only && $only !== $cs['slug'] ) {
		continue;
	}
	$existing = get_page_by_path( 'work/' . $cs['slug'] );
	$data = array(
		'post_type'    => 'page',
		'post_title'   => $cs['title'],
		'post_name'    => $cs['slug'],
		'post_parent'  => $parent->ID,
		'post_status'  => 'publish',
		'post_content' => $cs['body'],
	);
	if ( $existing ) {
		$data['ID'] = $existing->ID;
		$id = wp_update_post( wp_slash( $data ), true );   // merges with the stored page, so its Order stays
	} else {
		$data['menu_order'] = 0;
		$id = wp_insert_post( wp_slash( $data ), true );
	}
	echo is_wp_error( $id ) ? 'ERROR ' . $id->get_error_message() . "\n" : get_permalink( $id ) . "\n";
}
