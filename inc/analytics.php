<?php
/**
 * Google Analytics (Site Kit tag GT-TW5CC564, same as the old site at /site).
 *
 * - Printed on the live host only (giampieroriggio.com), never on localhost / Studio / staging.
 * - Consent Mode v2: all storage defaults to "denied", so no analytics cookies are set and Google only
 *   receives cookieless pings until consent is granted. The old site used the CookieYes banner for
 *   this; this site now uses the same CookieYes banner; the script below forwards its choice (events + cookie) to grAnalyticsConsent().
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
// CookieYes (plugin cookie-law-info) -> Consent Mode. Reads an earlier choice from the cookie, then follows later clicks.
( function () {
	var m = document.cookie.match( /(?:^|; )cookieyes-consent=([^;]*)/ );
	if ( m && /(?:^|,)analytics:yes(?:,|$)/.test( decodeURIComponent( m[1] ) ) ) { window.grAnalyticsConsent( true ); }
	function onChoice( e ) {
		var a = e && e.detail && e.detail.accepted;
		if ( a ) { window.grAnalyticsConsent( a.indexOf( 'analytics' ) !== -1 ); }
	}
	document.addEventListener( 'cookieyes_consent_update', onChoice );
	document.addEventListener( 'cookieyes_preferences_update', onChoice );
} )();
gtag('js', new Date());
gtag('config', '<?php echo esc_js( $id ); ?>');
gtag('config', 'G-PZ70W8954C'); // GA4 stream "GR", sent directly in case the Google tag's destination routing is missing
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=<?php echo esc_attr( $id ); ?>"></script>
	<?php
}, 3 );
