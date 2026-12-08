/* Page transition: a white circle grows from the click (or tap) point; the next page
   loads under white, and the page fades in. Internal links only.
   The head script in functions.php reads the stored point and keeps the new page covered until this runs. */
( function () {
	var d = document.documentElement;
	if ( window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches || ! Element.prototype.animate ) return;
	var GROW = 650, FADE = 700, EASE_IN = 'cubic-bezier(.45, 0, .15, 1)', EASE_OUT = 'cubic-bezier(.4, 0, .1, 1)';   // soft start, long soft landing
	var leaving = null;

	function radius( x, y ) { return Math.ceil( Math.hypot( Math.max( x, innerWidth - x ), Math.max( y, innerHeight - y ) ) ) + 2; }
	function circle( r, x, y ) { return 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'; }
	function layer( white ) { var el = document.createElement( 'div' ); el.className = 'gr-wipe' + ( white ? ' gr-wipe--white' : '' ); el.setAttribute( 'aria-hidden', 'true' ); document.body.appendChild( el ); return el; }

	// Reveal: the page fades in out of the white (no shrinking circle).
	function reveal( x, y, done ) {
		var el = layer( true );
		d.classList.remove( 'gr-arriving' );
		var an = el.animate( [ { opacity: 1 }, { opacity: 0 } ], { duration: FADE, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' } );
		an.onfinish = function () { el.remove(); if ( done ) done(); };
	}

	/* Arriving: wait until the fonts are in (page shown), then fade the page in. */
	var a = window.__grArrive;
	if ( a ) {
		var go = function () {
			var x = Math.min( Math.max( a.x, 0 ), innerWidth ), y = Math.min( Math.max( a.y, 0 ), innerHeight );
			reveal( x, y, function () { if ( window.__grFireReady ) window.__grFireReady(); } );
		};
		if ( window.__grShown ) go(); else window.addEventListener( 'gr:shown', go, { once: true } );
	}

	/* Leaving: internal links grow the circle from the pointer, then navigate. */
	document.addEventListener( 'click', function ( e ) {
		if ( e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ) return;
		var link = e.target.closest && e.target.closest( 'a[href]' );
		if ( ! link || link.hasAttribute( 'download' ) || ( link.target && link.target !== '_self' ) ) return;
		var url = new URL( link.href, location.href );
		if ( url.origin !== location.origin || /\/wp-(admin|login)/.test( url.pathname ) ) return;
		if ( url.pathname === location.pathname && url.search === location.search ) return;   // same page, e.g. #contact
		e.preventDefault();
		if ( leaving ) return;
		var x = e.clientX, y = e.clientY;
		if ( ! e.detail ) { var b = link.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; }   // keyboard
		leaving = { x: x, y: y };
		try { sessionStorage.setItem( 'gr-wipe', JSON.stringify( { x: x, y: y, t: Date.now() } ) ); } catch ( err ) {}
		var r = radius( x, y ), grow = [ { clipPath: circle( 0, x, y ) }, { clipPath: circle( r, x, y ) } ];
		var an = layer( true ).animate( grow, { duration: GROW, easing: EASE_IN, fill: 'forwards' } );   // one white circle
		an.onfinish = function () { location.href = url.href; };
	} );

	/* Back/forward cache: the old page comes back still covered, so open it up again from where we left. */
	window.addEventListener( 'pageshow', function ( e ) {
		if ( ! e.persisted ) return;
		try { sessionStorage.removeItem( 'gr-wipe' ); } catch ( err ) {}
		document.querySelectorAll( '.gr-wipe' ).forEach( function ( el ) { el.remove(); } );
		if ( leaving ) { var p = leaving; leaving = null; reveal( p.x, p.y ); }
	} );
} )();
