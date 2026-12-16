/* Ink bleed TEST (user, 2026-12-12) — see ink.css.
   Like the reference (bassbcn.com): text near the top and bottom edges of the screen looks like thick
   ink that has spread into blobs, and sharpens as it moves towards the middle, following the scroll.
   Each text block gets its own SVG "gooey" filter (blur + sharp alpha edge) whose strength depends on
   where the block sits in the viewport; in the middle band the filter is removed (perfectly crisp). */
( function () {
	if ( window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) return;
	var STRENGTH = 0.18;   // ink spread at the very edge, as a share of the font size
	var SOFT = 0.035;      // extra soft blur on the ink edges at the very edge (like the reference)
	var ZONE = 0.28;       // share of the screen height, at the top and at the bottom, where the ink shows
	var EDGE = 0.25;       // alpha where the ink edge sits at full strength (< .5 = letters swell)
	var TARGETS = '[data-gr-split], .gr-section-label, .gr-acc summary, .gr-acc__desc, .gr-acc__list li, ' +
		'.gr-inline-list li, .gr-m-awards__label, .gr-tile__title';
	var NS = 'http://www.w3.org/2000/svg';
	document.documentElement.classList.add( 'gr-ink' );
	window.grInk = function () {};   // motion.js asks for it on accordion content; the scroll loop below handles it
	var svg = document.createElementNS( NS, 'svg' );
	svg.setAttribute( 'class', 'gr-ink-defs' );
	svg.setAttribute( 'aria-hidden', 'true' );
	var defs = document.createElementNS( NS, 'defs' );
	svg.appendChild( defs );
	document.body.appendChild( svg );
	var LEVELS = 16, filters = {};
	// Shared filters, one per font size and strength step: words on the same line share one.
	function filterFor( fs, lv ) {
		var key = Math.round( fs ) + '-' + lv;
		if ( filters[ key ] ) return filters[ key ];
		var a = lv / LEVELS;
		var f = document.createElementNS( NS, 'filter' );
		f.id = 'gr-ink-' + key;
		f.setAttribute( 'x', '-15%' ); f.setAttribute( 'y', '-40%' );
		f.setAttribute( 'width', '130%' ); f.setAttribute( 'height', '180%' );
		f.setAttribute( 'color-interpolation-filters', 'sRGB' );
		var b = document.createElementNS( NS, 'feGaussianBlur' );
		b.setAttribute( 'stdDeviation', ( Math.round( fs ) * STRENGTH * a ).toFixed( 2 ) );
		var m = document.createElementNS( NS, 'feColorMatrix' );
		var s = Math.min( 1, a * 2.5 );   // the hard ink edge comes in quickly, the blur grows with a
		m.setAttribute( 'type', 'matrix' );
		m.setAttribute( 'values', '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ' + ( 1 + 9 * s ).toFixed( 2 ) + ' ' + ( s * ( 0.5 - 10 * EDGE ) ).toFixed( 2 ) );
		var sb = document.createElementNS( NS, 'feGaussianBlur' );   // softens the hard ink edge a little
		sb.setAttribute( 'stdDeviation', ( Math.round( fs ) * SOFT * a ).toFixed( 2 ) );
		f.appendChild( b ); f.appendChild( m ); f.appendChild( sb );
		defs.appendChild( f );
		return ( filters[ key ] = 'url(#' + f.id + ')' );
	}

	// Units: each word of the word-split texts (so every line inks on its own, like the reference),
	// and the other text blocks as a whole.
	var units = [];
	function collect() {
		units = [];
		Array.prototype.forEach.call( document.querySelectorAll( TARGETS ), function ( el ) {
			if ( el.parentElement.closest( '[data-gr-split]' ) || el.closest( '.gr-clone' ) ) return;
			var w = el.hasAttribute( 'data-gr-split' ) ? el.querySelectorAll( '.gr-w' ) : null;
			if ( w && w.length ) Array.prototype.push.apply( units, w ); else units.push( el );
		} );
		units.forEach( function ( u ) { u.__fs = parseFloat( getComputedStyle( u ).fontSize ) || 16; } );
	}

	function update() {
		var vh = window.innerHeight;
		for ( var i = 0; i < units.length; i++ ) {
			var el = units[ i ], r = el.getBoundingClientRect(), lv = 0;
			if ( r.height && r.bottom > 0 && r.top < vh ) {
				var c = ( r.top + r.bottom ) / 2 / vh;   // the line's middle, 0 = top edge, 1 = bottom edge
				var a = c < ZONE ? ( ZONE - c ) / ZONE : c > 1 - ZONE ? ( c - ( 1 - ZONE ) ) / ZONE : 0;
				a = Math.min( a, 1 );
				lv = Math.round( a * a * LEVELS );   // soft start
			}
			if ( el.__lv === lv ) continue;
			if ( el.__lv === undefined && ! lv ) { el.__lv = 0; continue; }
			el.__lv = lv;
			el.style.filter = lv ? filterFor( el.__fs, lv ) : '';
		}
	}

	collect();
	var lastY = -1, lastH = -1, n = 0;
	( function loop() {
		// Work only when the page moved; every ~0.5s anyway, for layout changes (accordion, slider, fonts).
		var y = window.scrollY, h = document.documentElement.scrollHeight;
		if ( y !== lastY || h !== lastH || ++n % 30 === 0 ) { lastY = y; lastH = h; update(); }
		requestAnimationFrame( loop );
	} )();
	window.addEventListener( 'resize', function () { collect(); update(); } );
} )();
