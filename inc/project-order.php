<?php
/**
 * Project order: a screen in wp-admin (sidebar > "Project order") that lists the homepage slider tiles.
 * Drag them into a new order and press Save.
 *
 * Single source of truth: the order lives in the Home page's content (Pages > Home), as it always has.
 * Saving here rewrites the order of the tile blocks inside the slider and saves the Home page
 * (with a revision, so it can be undone from Pages > Home > Revisions). The homepage slider and
 * "Next project" (inc/work.php) both read that content, so they follow automatically, and dragging
 * tiles in the Home page editor keeps working too.
 */

/** The Home page's blocks and the path to its slider block, or null. */
function gr_project_order_slider( $content ) {
	$blocks = parse_blocks( $content );
	$find   = function ( $list, $path ) use ( &$find ) {
		foreach ( $list as $i => $b ) {
			$classes = ' ' . ( $b['attrs']['className'] ?? '' ) . ' ';
			if ( 'core/group' === $b['blockName'] && false !== strpos( $classes, ' gr-slider ' ) ) {
				return array_merge( $path, array( $i ) );
			}
			if ( ! empty( $b['innerBlocks'] ) ) {
				$found = $find( $b['innerBlocks'], array_merge( $path, array( $i ) ) );
				if ( $found ) {
					return $found;
				}
			}
		}
		return null;
	};
	$path = $find( $blocks, array() );
	return $path ? array( $blocks, $path ) : null;
}

/** Is this block a slider tile? */
function gr_project_order_is_tile( $b ) {
	return 'core/group' === ( $b['blockName'] ?? '' ) && false !== strpos( ' ' . ( $b['attrs']['className'] ?? '' ) . ' ', ' gr-tile ' );
}

/** Title and link of a tile, read from its title paragraph. */
function gr_project_order_tile_info( $tile ) {
	$info = array( 'title' => '', 'href' => '' );
	$walk = function ( $list ) use ( &$walk, &$info ) {
		foreach ( $list as $b ) {
			if ( false !== strpos( $b['attrs']['className'] ?? '', 'gr-tile__title' ) ) {
				$info['title'] = trim( html_entity_decode( wp_strip_all_tags( $b['innerHTML'] ) ) );
				if ( preg_match( '/href="([^"]*)"/', $b['innerHTML'], $m ) ) {
					$info['href'] = $m[1];
				}
				return;
			}
			if ( ! empty( $b['innerBlocks'] ) ) {
				$walk( $b['innerBlocks'] );
			}
		}
	};
	$walk( $tile['innerBlocks'] ?? array() );
	return $info;
}

/** The slider tiles in their current order: index (among the slider's inner blocks), title, link, case page. */
function gr_project_order_tiles( $content ) {
	$found = gr_project_order_slider( $content );
	if ( ! $found ) {
		return null;
	}
	list( $blocks, $path ) = $found;
	$slider = $blocks[ array_shift( $path ) ];
	foreach ( $path as $i ) {
		$slider = $slider['innerBlocks'][ $i ];
	}
	$tiles = array();
	foreach ( $slider['innerBlocks'] as $i => $b ) {
		if ( ! gr_project_order_is_tile( $b ) ) {
			continue;
		}
		$info = gr_project_order_tile_info( $b );
		$page = null;
		if ( preg_match( '#/work/([a-z0-9-]+)/?#i', $info['href'], $m ) ) {
			$page = get_page_by_path( 'work/' . $m[1] );
		}
		$tiles[] = array(
			'index' => $i,
			'title' => $info['title'] ? $info['title'] : '(untitled tile)',
			'href'  => $info['href'],
			'page'  => $page,
		);
	}
	return $tiles;
}

/**
 * The Home page content with the slider tiles in a new order. $order lists the tiles' current indexes
 * (among the slider's inner blocks) in the new order; anything else in the slider stays where it is.
 * Null if there is no slider or $order is not exactly the current tiles.
 */
function gr_project_order_apply( $content, $order ) {
	$found = gr_project_order_slider( $content );
	if ( ! $found ) {
		return null;
	}
	list( $blocks, $path ) = $found;
	$slider = &$blocks[ array_shift( $path ) ];
	foreach ( $path as $i ) {
		$slider = &$slider['innerBlocks'][ $i ];
	}
	$slots = array();
	foreach ( $slider['innerBlocks'] as $i => $b ) {
		if ( gr_project_order_is_tile( $b ) ) {
			$slots[] = $i;
		}
	}
	$order = array_values( array_map( 'intval', (array) $order ) );
	$check = $order;
	sort( $check );
	if ( $check !== $slots ) {
		return null;
	}
	$inner = $slider['innerBlocks'];
	foreach ( $slots as $n => $slot ) {
		$slider['innerBlocks'][ $slot ] = $inner[ $order[ $n ] ];
	}
	unset( $slider );
	return serialize_blocks( $blocks );
}

add_action( 'admin_menu', function () {
	add_menu_page( 'Project order', 'Project order', 'edit_pages', 'gr-project-order', 'gr_project_order_screen', 'none', 20.5 );
} );

/* Admin standard (mu-plugin, when installed): this screen belongs in the top group, after Pages and Posts. */
add_filter( 'admin_standard_top_menu', function ( $slugs ) {
	return array_merge( (array) $slugs, array( 'gr-project-order' ) );
} );

add_action( 'admin_enqueue_scripts', function ( $hook ) {
	if ( 'toplevel_page_gr-project-order' === $hook ) {
		wp_enqueue_script( 'jquery-ui-sortable' );
	}
} );

function gr_project_order_screen() {
	$home = function_exists( 'gr_home_page_id' ) ? gr_home_page_id() : 0;
	echo '<div class="wrap gr-po"><h1>Project order</h1>';

	if ( isset( $_GET['gr-saved'] ) ) {
		echo '<div class="notice notice-success is-dismissible"><p>Order saved. The homepage slider and "Next project" now follow it.</p></div>';
	}
	if ( isset( $_GET['gr-error'] ) ) {
		$msg = 'stale' === $_GET['gr-error']
			? 'The Home page changed while this screen was open, so nothing was saved. Here is the current order: please arrange it again.'
			: 'The order could not be saved.';
		echo '<div class="notice notice-error"><p>' . esc_html( $msg ) . '</p></div>';
	}

	if ( ! $home || ! current_user_can( 'edit_post', $home ) ) {
		echo '<p>No Home page is set as the front page (Settings &gt; Reading), so there is nothing to order.</p></div>';
		return;
	}
	$content = (string) get_post_field( 'post_content', $home );
	$tiles   = gr_project_order_tiles( $content );
	if ( ! $tiles ) {
		echo '<p>No slider tiles were found on the Home page.</p></div>';
		return;
	}
	?>
	<p class="gr-po__intro">Drag the projects into the order you want, then press Save. This is the order of the homepage slider and of the &ldquo;Next project&rdquo; link at the end of each case study.</p>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="gr_project_order">
		<input type="hidden" name="gr_hash" value="<?php echo esc_attr( md5( $content ) ); ?>">
		<?php wp_nonce_field( 'gr_project_order' ); ?>
		<ol class="gr-po__list" id="gr-po-list">
			<?php foreach ( $tiles as $t ) : ?>
				<li class="gr-po__item">
					<input type="hidden" name="gr_order[]" value="<?php echo (int) $t['index']; ?>">
					<span class="gr-po__handle" aria-hidden="true"></span>
					<span class="gr-po__num"></span>
					<span class="gr-po__title"><?php echo esc_html( $t['title'] ); ?></span>
					<span class="gr-po__meta">
						<?php if ( $t['page'] && 'publish' === $t['page']->post_status ) : ?>
							<a href="<?php echo esc_url( get_edit_post_link( $t['page']->ID ) ); ?>">Edit page</a>
						<?php elseif ( $t['page'] ) : ?>
							<span class="gr-po__warn">Page not published, skipped by Next project</span>
						<?php else : ?>
							<span class="gr-po__warn">No case page at this link, skipped by Next project</span>
						<?php endif; ?>
					</span>
					<span class="gr-po__move">
						<button type="button" class="button-link" data-dir="-1">Up<span class="screen-reader-text"> <?php echo esc_html( $t['title'] ); ?></span></button>
						<button type="button" class="button-link" data-dir="1">Down<span class="screen-reader-text"> <?php echo esc_html( $t['title'] ); ?></span></button>
					</span>
				</li>
			<?php endforeach; ?>
		</ol>
		<?php
		/* Published case pages without a tile: they still come last in Next project (inc/work.php). */
		$in   = array_filter( array_map( function ( $t ) { return $t['page'] ? (int) $t['page']->ID : 0; }, $tiles ) );
		$rest = function_exists( 'gr_work_parent_id' ) && gr_work_parent_id() ? get_posts( array(
			'post_type'      => 'page',
			'post_status'    => 'publish',
			'post_parent'    => gr_work_parent_id(),
			'posts_per_page' => -1,
			'orderby'        => array( 'menu_order' => 'ASC', 'title' => 'ASC' ),
			'exclude'        => $in,
		) ) : array();
		if ( $rest ) {
			echo '<p class="description">Published case studies without a homepage tile (they come last in Next project): '
				. esc_html( implode( ', ', wp_list_pluck( $rest, 'post_title' ) ) ) . '.</p>';
		}
		?>
		<p class="submit">
			<?php submit_button( 'Save order', 'primary', 'submit', false ); ?>
			<a class="gr-po__home" href="<?php echo esc_url( get_edit_post_link( $home ) ); ?>">Open the Home page</a>
		</p>
	</form>
	<style>
		.gr-po__intro { max-width: 640px; }
		.gr-po__list { max-width: 720px; margin: 16px 0 0; padding: 0; list-style: none; counter-reset: gr-po; }
		.gr-po__item { display: flex; align-items: center; gap: 12px; margin: 0 0 -1px; padding: 12px 14px; background: #fff; border: 1px solid #dcdcde; cursor: move; counter-increment: gr-po; }
		.gr-po__item:hover { background: #f6f7f7; }
		.gr-po__item.ui-sortable-helper { box-shadow: 0 4px 12px rgba(0,0,0,.12); }
		.gr-po__placeholder { height: 46px; margin: 0 0 -1px; border: 1px dashed #8c8f94; background: #f0f0f1; }
		.gr-po__handle { width: 10px; height: 14px; flex: none; background: radial-gradient(circle, #8c8f94 1.2px, transparent 1.5px) 0 0 / 5px 5px; }
		.gr-po__num::before { content: counter(gr-po); display: inline-block; min-width: 1.5em; color: #646970; font-variant-numeric: tabular-nums; }
		.gr-po__title { flex: 1; font-weight: 600; }
		.gr-po__meta { color: #646970; }
		.gr-po__warn { color: #b32d2e; }
		.gr-po__move .button-link { margin-left: 8px; text-decoration: none; }
		.gr-po__item:first-child [data-dir="-1"], .gr-po__item:last-child [data-dir="1"] { visibility: hidden; }
		.gr-po__home { margin-left: 12px; line-height: 30px; }
	</style>
	<script>
	jQuery( function ( $ ) {
		var $list = $( '#gr-po-list' );
		$list.sortable( { axis: 'y', placeholder: 'gr-po__placeholder', cancel: 'a, button' } );
		$list.on( 'click', '[data-dir]', function () {
			var $item = $( this ).closest( 'li' ), up = '-1' === $( this ).attr( 'data-dir' );
			if ( up ) $item.prev().before( $item ); else $item.next().after( $item );
			$( this ).trigger( 'focus' );
		} );
	} );
	</script>
	</div>
	<?php
}

add_action( 'admin_post_gr_project_order', function () {
	check_admin_referer( 'gr_project_order' );
	$back = admin_url( 'admin.php?page=gr-project-order' );
	$home = function_exists( 'gr_home_page_id' ) ? gr_home_page_id() : 0;
	if ( ! $home || ! current_user_can( 'edit_post', $home ) ) {
		wp_die( 'You are not allowed to change the project order.' );
	}

	$content = (string) get_post_field( 'post_content', $home );
	if ( md5( $content ) !== ( $_POST['gr_hash'] ?? '' ) ) {
		wp_safe_redirect( add_query_arg( 'gr-error', 'stale', $back ) );
		exit;
	}
	$order = array_map( 'intval', (array) ( $_POST['gr_order'] ?? array() ) );
	$new = gr_project_order_apply( $content, $order );
	if ( null === $new ) {   // the posted list must be exactly the current tiles
		wp_safe_redirect( add_query_arg( 'gr-error', 'stale', $back ) );
		exit;
	}
	if ( $new !== $content ) {
		// Saved as is, like the Home page's setup in inc/home-page.php: the markup must not be filtered.
		$kses = has_filter( 'content_save_pre', 'wp_filter_post_kses' );
		if ( $kses ) {
			kses_remove_filters();
		}
		$r = wp_update_post( wp_slash( array( 'ID' => $home, 'post_content' => $new ) ), true );
		if ( $kses ) {
			kses_init_filters();
		}
		if ( is_wp_error( $r ) ) {
			wp_safe_redirect( add_query_arg( 'gr-error', '1', $back ) );
			exit;
		}
	}
	wp_safe_redirect( add_query_arg( 'gr-saved', '1', $back ) );
	exit;
} );
