<?php
/**
 * Google Analytics (Site Kit tag GT-TW5CC564, same as the old site at /site).
 *
 * - Printed on the live host only (giampieroriggio.com), never on localhost / Studio / staging.
 * - Consent Mode v2: all storage defaults to "denied", so no analytics cookies are set and Google only
 *   receives cookieless pings until consent is granted. The old site used the CookieYes banner for
 *   this; this site has no banner yet. When one is added, call window.grAnalyticsConsent( true ) on accept.
 * - Nothing visible changes.
 */
function gr_analytics_is_live_host() {
	$host = strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
	$host = preg_replace( '/^www\./', '', $host );
	return 'giampieroriggio.com' === $host;
}

add_action( 'wp_head', function () {
	if ( ! gr_analytics_is_live_host() || is_user_logged_in() || is_admin() || is_customize_preview() ) {
		return;
	}
	$id = 'GT-TW5CC564';
	?>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
window.grAnalyticsConsent = function ( on ) { gtag( 'consent', 'update', { analytics_storage: on ? 'granted' : 'denied' } ); };
gtag('js', new Date());
gtag('config', '<?php echo esc_js( $id ); ?>');
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=<?php echo esc_attr( $id ); ?>"></script>
	<?php
}, 3 );
