<?php
/**
 * One-shot performance rules for the live host: compression and long browser caching for static files.
 *
 * Writes a marked block ("GR performance") into the WordPress folder's .htaccess, once, on the live host only
 * (never on localhost / Studio / staging). The original file is saved first (.htaccess.bak-gr-perf). After writing,
 * the homepage and the theme stylesheet are requested; if either answers with a server error, the original is
 * restored at once. Everything is wrapped in <IfModule> so a host without the modules ignores the rules.
 * Nothing visible changes. To remove: delete the block between "# BEGIN GR performance" and "# END GR performance".
 */
function gr_perf_htaccess_rules() {
	return array(
		'<IfModule mod_deflate.c>',
		'AddOutputFilterByType DEFLATE text/css application/javascript text/javascript application/json image/svg+xml font/ttf',
		'</IfModule>',
		'<IfModule mod_expires.c>',
		'ExpiresActive On',
		'ExpiresByType font/woff2 "access plus 1 year"',
		'ExpiresByType image/webp "access plus 1 year"',
		'ExpiresByType image/jpeg "access plus 1 year"',
		'ExpiresByType image/png "access plus 1 year"',
		'ExpiresByType video/mp4 "access plus 1 year"',
		'ExpiresByType text/css "access plus 1 year"',
		'ExpiresByType application/javascript "access plus 1 year"',
		'ExpiresByType text/javascript "access plus 1 year"',
		'</IfModule>',
	);
}

add_action( 'wp_loaded', function () {
	if ( get_option( 'gr_perf_htaccess_done' ) || ! function_exists( 'gr_analytics_is_live_host' ) || ! gr_analytics_is_live_host() ) {
		return;
	}
	if ( wp_doing_ajax() || wp_doing_cron() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		return;
	}
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/misc.php';
	$file   = ABSPATH . '.htaccess';
	$backup = ABSPATH . '.htaccess.bak-gr-perf';
	$existed = file_exists( $file );
	if ( $existed ? ! is_writable( $file ) : ! is_writable( ABSPATH ) ) {
		update_option( 'gr_perf_htaccess_done', 'not-writable' );
		return;
	}
	update_option( 'gr_perf_htaccess_done', 'running' );   // never run twice, even if the checks below fatal
	if ( $existed && ! file_exists( $backup ) && ! copy( $file, $backup ) ) {
		update_option( 'gr_perf_htaccess_done', 'backup-failed' );
		return;
	}
	if ( ! insert_with_markers( $file, 'GR performance', gr_perf_htaccess_rules() ) ) {
		update_option( 'gr_perf_htaccess_done', 'write-failed' );
		return;
	}
	// Self-check: the site must still answer.
	$ok = true;
	foreach ( array( home_url( '/' ), get_theme_file_uri( 'assets/site.css' ) ) as $url ) {
		$r = wp_remote_get( $url, array( 'timeout' => 15, 'sslverify' => false, 'headers' => array( 'Cache-Control' => 'no-cache' ) ) );
		if ( is_wp_error( $r ) || (int) wp_remote_retrieve_response_code( $r ) >= 500 || (int) wp_remote_retrieve_response_code( $r ) === 0 ) {
			$ok = false;
		}
	}
	if ( $ok ) {
		update_option( 'gr_perf_htaccess_done', 'applied ' . gmdate( 'c' ) );
		return;
	}
	if ( $existed ) {
		copy( $backup, $file );
	} else {
		@unlink( $file );
	}
	update_option( 'gr_perf_htaccess_done', 'rolled-back ' . gmdate( 'c' ) );
}, 20 );
