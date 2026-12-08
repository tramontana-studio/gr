/* Works slider: eased arrows, wheel, drag and snapping. Touch keeps native scrolling. */
( function () {
	var fine = window.matchMedia( '(pointer: fine)' ).matches;
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	document.querySelectorAll( '.gr-works' ).forEach( function ( section ) {
		var slider = section.querySelector( '.gr-slider' );
		if ( ! slider ) return;
		var tiles = slider.querySelectorAll( '.gr-tile' );
		var prev = section.querySelector( '[data-dir="-1"]' );
		var next = section.querySelector( '[data-dir="1"]' );

		// Time constants in ms for the exponential easing (lower = snappier).
		var TAU_BUTTON = 130, TAU_WHEEL = 90, TAU_SNAP = 140, TAU_RELEASE = 160;

		function step() {
			return tiles.length > 1
				? tiles[ 1 ].getBoundingClientRect().left - tiles[ 0 ].getBoundingClientRect().left
				: slider.clientWidth;
		}
		function maxX() { return Math.max( 0, slider.scrollWidth - slider.clientWidth ); }
		function clamp( x ) { return Math.max( 0, Math.min( maxX(), x ) ); }
		function snapTo( x ) {
			var s = step();
			var i = Math.max( 0, Math.min( tiles.length - 1, Math.round( x / s ) ) );
			return Math.min( i * s, maxX() );
		}

		/* ---------- One eased animator, time-based so it feels the same at any refresh rate ---------- */
		var raf = 0, target = 0, current = 0, tau = TAU_BUTTON, last = 0;
		function frame( now ) {
			var dt = Math.min( 50, last ? now - last : 16.7 );
			last = now;
			current += ( target - current ) * ( 1 - Math.exp( -dt / tau ) );
			if ( Math.abs( target - current ) < 0.3 ) {
				slider.scrollLeft = target;
				stop( true );
				return;
			}
			slider.scrollLeft = current;
			raf = requestAnimationFrame( frame );
		}
		function stop() {
			if ( raf ) cancelAnimationFrame( raf );
			raf = 0; last = 0;
			slider.classList.remove( 'is-gliding' );
		}
		function glide( to, t ) {
			to = clamp( to );
			if ( reduce ) { stop(); slider.scrollLeft = to; return; }
			target = to; tau = t;
			if ( ! raf ) {
				current = slider.scrollLeft;
				slider.classList.add( 'is-gliding' );   // suspends CSS snapping while we drive the scroll
				last = 0;
				raf = requestAnimationFrame( frame );
			}
		}
		function base() { return raf ? target : slider.scrollLeft; }

		/* ---------- Arrows and keyboard ---------- */
		function go( dir ) {
			var s = step();
			var perView = Math.max( 1, Math.floor( slider.clientWidth / s ) );
			var i = Math.round( base() / s ) + dir * perView;
			glide( snapTo( i * s ), TAU_BUTTON );
		}
		[ prev, next ].forEach( function ( btn ) {
			if ( btn ) btn.addEventListener( 'click', function () { go( Number( btn.dataset.dir ) ); } );
		} );
		slider.addEventListener( 'keydown', function ( e ) {
			if ( e.key === 'ArrowRight' ) { e.preventDefault(); go( 1 ); }
			if ( e.key === 'ArrowLeft' ) { e.preventDefault(); go( -1 ); }
		} );

		if ( fine ) {
			/* ---------- Trackpad / horizontal wheel: follow smoothly, then settle on a tile ---------- */
			var settle = 0;
			slider.addEventListener( 'wheel', function ( e ) {
				if ( e.ctrlKey || Math.abs( e.deltaX ) <= Math.abs( e.deltaY ) ) return;   // vertical stays with the page
				e.preventDefault();
				var d = e.deltaX * ( e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? slider.clientWidth : 1 );
				var to = clamp( base() + d );
				glide( to, TAU_WHEEL );
				clearTimeout( settle );
				settle = setTimeout( function () { glide( snapTo( to ), TAU_SNAP ); }, 140 );
			}, { passive: false } );

			/* ---------- Mouse drag with release inertia ---------- */
			var down = false, moved = false, startX = 0, startLeft = 0, samples = [];
			slider.addEventListener( 'pointerdown', function ( e ) {
				if ( e.pointerType !== 'mouse' || e.button !== 0 ) return;
				down = true; moved = false; startX = e.clientX; startLeft = slider.scrollLeft;
				samples = [ [ performance.now(), e.clientX ] ];
				clearTimeout( settle ); stop();
			} );
			window.addEventListener( 'pointermove', function ( e ) {
				if ( ! down ) return;
				var dx = e.clientX - startX;
				if ( ! moved && Math.abs( dx ) > 5 ) { moved = true; slider.classList.add( 'is-dragging' ); }
				if ( ! moved ) return;
				slider.scrollLeft = startLeft - dx;
				var now = performance.now();
				samples.push( [ now, e.clientX ] );
				while ( samples.length > 2 && now - samples[ 0 ][ 0 ] > 100 ) samples.shift();
			} );
			window.addEventListener( 'pointerup', function () {
				if ( ! down ) return;
				down = false;
				if ( ! moved ) return;
				slider.classList.remove( 'is-dragging' );
				var a = samples[ 0 ], b = samples[ samples.length - 1 ];
				var v = b[ 0 ] > a[ 0 ] ? ( a[ 1 ] - b[ 1 ] ) / ( b[ 0 ] - a[ 0 ] ) : 0;   // scroll px per ms
				var projected = slider.scrollLeft + Math.max( -2, Math.min( 2, v ) ) * 220;
				glide( snapTo( projected ), TAU_RELEASE );
			} );
			slider.addEventListener( 'click', function ( e ) { if ( moved ) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true );
			slider.addEventListener( 'dragstart', function ( e ) { e.preventDefault(); } );
		}

		/* ---------- Button state ---------- */
		function update() {
			var m = maxX() - 2;
			if ( prev ) prev.disabled = slider.scrollLeft <= 2;
			if ( next ) next.disabled = slider.scrollLeft >= m;
		}
		slider.addEventListener( 'scroll', update, { passive: true } );
		window.addEventListener( 'resize', update );
		update();

		/* ---------- Phones: the tile nearest the middle is the active one (colour); the others stay grey ---------- */
		var phone = window.matchMedia( '(max-width: 767px)' );
		var cRaf = 0;
		function centre() {
			cRaf = 0;
			var mid = slider.getBoundingClientRect().left + slider.clientWidth / 2, best = null, bd = 1e9;
			tiles.forEach( function ( t ) {
				var r = t.getBoundingClientRect(), d = Math.abs( r.left + r.width / 2 - mid );
				if ( d < bd ) { bd = d; best = t; }
			} );
			tiles.forEach( function ( t ) { t.classList.toggle( 'is-center', phone.matches && t === best ); } );
		}
		function queue() { if ( ! cRaf ) cRaf = requestAnimationFrame( centre ); }
		slider.addEventListener( 'scroll', queue, { passive: true } );
		window.addEventListener( 'resize', queue );
		window.addEventListener( 'load', queue );
		queue();
	} );
} )();
