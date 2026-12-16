/* Endless slider ("hero" variant, Zeit Wert geben): like the live site's looping carousel.
   Loaded BEFORE site.js so the slider logic (arrows, drag, wheel) sees the copies as normal tiles.
   Copies of the slides sit before and after the originals; the first original starts centred, so the last
   slide shows on its left. When a move has settled, the track jumps by exactly one set, which looks identical,
   so it never runs out. Only the sliders inside .gr-m-slider--hero are touched. */
( function () {
	document.querySelectorAll( '.gr-m-slider--hero .gr-slider' ).forEach( function ( sl ) {
		var items = Array.prototype.slice.call( sl.querySelectorAll( ':scope > .gr-tile' ) );
		var n = items.length;
		if ( n < 2 ) return;

		function copy( el ) {
			var c = el.cloneNode( true );
			c.classList.add( 'gr-loop-copy', 'is-in' );
			c.removeAttribute( 'data-reveal' );
			c.setAttribute( 'aria-hidden', 'true' );
			c.querySelectorAll( 'a, button' ).forEach( function ( a ) { a.tabIndex = -1; } );
			return c;
		}
		var before = document.createDocumentFragment(), after = document.createDocumentFragment();
		items.forEach( function ( el ) { before.appendChild( copy( el ) ); after.appendChild( copy( el ) ); } );
		sl.insertBefore( before, sl.firstChild );
		sl.appendChild( after );

		function step() {
			var a = sl.children[ 0 ].getBoundingClientRect(), b = sl.children[ 1 ].getBoundingClientRect();
			return b.left - a.left;
		}
		function jump( i ) { sl.scrollTo( { left: i * step(), behavior: 'instant' } ); }
		function recentre() {
			var s = step(), i = Math.round( sl.scrollLeft / s ), off = sl.scrollLeft - i * s;
			if ( i < n || i >= 2 * n ) {
				var j = ( ( i % n ) + n ) % n + n;
				sl.scrollTo( { left: j * s + off, behavior: 'instant' } );
			}
		}
		jump( n );
		window.addEventListener( 'load', function () { jump( n ); }, { once: true } );

		var t = 0;
		function settle() {
			clearTimeout( t );
			t = setTimeout( function () {
				if ( sl.classList.contains( 'is-dragging' ) ) return settle();   // not while a drag is going on
				recentre();
			}, 140 );
		}
		sl.addEventListener( 'scroll', settle, { passive: true } );
		window.addEventListener( 'resize', function () { recentre(); } );

		/* A click on the left half of the slider goes back, on the right half forward (the cursor shows the matching arrow,
		   see motion.js). A drag is not a click; on touch screens a tap does nothing (swipe instead). It also keeps the
		   case-intro circle from opening on these slides. */
		var downX = null;
		sl.addEventListener( 'pointerdown', function ( e ) { downX = e.clientX; }, true );
		sl.addEventListener( 'click', function ( e ) {
			e.preventDefault(); e.stopPropagation();
			if ( e.target.closest( 'a, button' ) ) return;
			if ( downX !== null && Math.abs( e.clientX - downX ) > 5 ) return;
			if ( ! window.matchMedia( '(pointer: fine)' ).matches ) return;
			var r = sl.getBoundingClientRect();
			var btn = sl.closest( '.gr-works' ).querySelector( '[data-dir="' + ( e.clientX < r.left + r.width / 2 ? -1 : 1 ) + '"]' );
			if ( btn ) btn.click();
		}, true );
	} );
} )();
