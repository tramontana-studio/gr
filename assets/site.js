/* Slide photos load lazily: the first slide ships in the page, the others (<image data-gr-src>) are fetched
   when their tile is about to scroll into view, or a couple of seconds after the page has loaded. */
( function () {
	var imgs = [].slice.call( document.querySelectorAll( 'image[data-gr-src]' ) );
	if ( ! imgs.length ) return;
	function load( im ) {
		var src = im.getAttribute( 'data-gr-src' );
		if ( ! src ) return;
		im.removeAttribute( 'data-gr-src' );
		im.setAttribute( 'href', src );
	}
	function all() { imgs.forEach( load ); }
	if ( ! ( 'IntersectionObserver' in window ) ) { all(); return; }
	var io = new IntersectionObserver( function ( entries ) {
		entries.forEach( function ( en ) {
			if ( ! en.isIntersecting ) return;
			io.unobserve( en.target );
			en.target.querySelectorAll( 'image[data-gr-src]' ).forEach( load );
		} );
	}, { rootMargin: '0px 60% 0px 60%' } );
	imgs.forEach( function ( im ) { var t = im.closest( '.gr-tile' ); if ( t ) io.observe( t ); else load( im ); } );
	function later() { setTimeout( all, 2500 ); }
	if ( document.readyState === 'complete' ) later(); else window.addEventListener( 'load', later, { once: true } );
}() );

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
			/* ---------- Trackpad / horizontal wheel: follow smoothly, no snapping ---------- */
			var settle = 0;
			slider.addEventListener( 'wheel', function ( e ) {
				if ( e.ctrlKey || Math.abs( e.deltaX ) <= Math.abs( e.deltaY ) ) return;   // vertical stays with the page
				e.preventDefault();
				var d = e.deltaX * ( e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? slider.clientWidth : 1 );
				var to = clamp( base() + d );
				glide( to, TAU_WHEEL );   // no settle afterwards: the slider stays where the user leaves it (user 2026-12-10)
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
				glide( projected, TAU_RELEASE );   // inertia only, no snap to a tile (user 2026-12-10)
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
			/* .is-live starts a tile's animation: centred, the slider on screen, and the swipe settled. It drops as soon as another tile takes the centre. */
			if ( best !== live ) live = null;
			if ( ! live && phone.matches && seen && still ) live = best;
			if ( ! phone.matches || ! seen ) live = null;
			tiles.forEach( function ( t ) { t.classList.toggle( 'is-live', t === live ); } );
		}
		function queue() { if ( ! cRaf ) cRaf = requestAnimationFrame( centre ); }
		var live = null, seen = ! ( 'IntersectionObserver' in window ), still = true, sTimer = 0, touching = false;
		function swipeDone() { clearTimeout( sTimer ); if ( touching ) return; still = true; queue(); }
		function wait() { still = false; clearTimeout( sTimer ); sTimer = setTimeout( swipeDone, 160 ); queue(); }
		slider.addEventListener( 'scroll', wait, { passive: true } );
		slider.addEventListener( 'scrollend', swipeDone );
		slider.addEventListener( 'touchstart', function () { touching = true; }, { passive: true } );
		[ 'touchend', 'touchcancel' ].forEach( function ( n ) { slider.addEventListener( n, function () { touching = false; if ( ! still ) wait(); }, { passive: true } ); } );
		if ( ! seen ) new IntersectionObserver( function ( es ) {
			var r = es[ es.length - 1 ].intersectionRatio;
			seen = r >= .6 ? true : r < .3 ? false : seen;   /* a little hysteresis so it doesn't flicker at the edge */
			queue();
		}, { threshold: [ 0, .3, .6, 1 ] } ).observe( slider );
		window.addEventListener( 'resize', queue );
		window.addEventListener( 'load', queue );
		queue();

		/* ---------- A click on a tile's picture opens its case, like the title link (a drag never counts: the slider swallows that click) ---------- */
		slider.addEventListener( 'click', function ( e ) {
			if ( e.defaultPrevented || ! e.target.closest || e.target.closest( 'a, button' ) ) return;
			var m = e.target.closest( '.gr-tile__media' ), a = m && m.closest( '.gr-tile' ).querySelector( '.gr-tile__title a' );
			if ( a && a.getAttribute( 'href' ) && a.getAttribute( 'href' ) !== '#' ) window.location.href = a.href;
		} );

		/* ---------- ROLF BENZ tile: the spec card types out fast (all lines in parallel) at the start of the sequence ----------
		   Per-character <tspan>s are hidden through their fill (works in every browser) and shown by timers. */
		( function () {
			var svg = slider.querySelector( '.gr-rb' );
			if ( ! svg ) return;
			var tile = svg.closest( '.gr-tile' ), rows = svg.querySelectorAll( '.gr-rb__row' ), active = false, STEP = 14, START = 150, timers = [];
			function stop() { timers.forEach( clearTimeout ); timers = []; svg.classList.remove( 'is-typing' ); svg.querySelectorAll( '.gr-rb__ch.on' ).forEach( function ( c ) { c.classList.remove( 'on' ); } ); }
			function start() {
				stop();
				svg.classList.add( 'is-typing' );
				rows.forEach( function ( r ) {
					r.querySelectorAll( '.gr-rb__ch' ).forEach( function ( c, i ) { timers.push( setTimeout( function () { c.classList.add( 'on' ); }, START + i * STEP ) ); } );
				} );
			}
			function sync() {
				var on = tile.classList.contains( 'is-center' ) && phone.matches || ( tile.matches( ':hover' ) && window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches );
				if ( on && ! active ) { active = true; start(); } else if ( ! on && active ) { active = false; stop(); }
			}
			tile.addEventListener( 'mouseenter', sync );
			tile.addEventListener( 'mouseleave', function () { setTimeout( sync, 0 ); } );
			new MutationObserver( sync ).observe( tile, { attributes: true, attributeFilter: [ 'class' ] } );
		}() );

		/* ---------- Animated tiles (Handelsblatt, Babor, dm, Husqvarna, Ich lebe freistil, 4711) ----------
		   .is-active on the tile runs its CSS animations (hover with a fine pointer, or centred on a phone).
		   On leave it just stops and returns to rest, like the Rolf Benz tile. */
		( function () {
			var fine = window.matchMedia( '(hover: hover) and (pointer: fine)' ), calm = window.matchMedia( '(prefers-reduced-motion: reduce)' );
			function ease( t ) { return t < .5 ? 4 * t * t * t : 1 - Math.pow( -2 * t + 2, 3 ) / 2; }
			function lerp( a, b, t ) { return a + ( b - a ) * t; }

			/* Babor: the heart's circle grows into the product card (rect + heart tweened through attributes). */
			function morph( svg ) {
				var rect = svg.querySelector( '.gr-bb__morph' ), heart = svg.querySelector( '.gr-bb__hearticon' ), raf = 0, timer = 0, DELAY = 250, DUR = 900;
				var F = { x: 442, y: 567, w: 116, h: 116, rx: 58, hx: 500, hy: 625, hs: .53 }, T = { x: 275.8, y: 226, w: 448.4, h: 798, rx: 4, hx: 639.9, hy: 299.7, hs: .38 };
				function set( k ) {
					rect.setAttribute( 'x', lerp( F.x, T.x, k ) ); rect.setAttribute( 'y', lerp( F.y, T.y, k ) );
					rect.setAttribute( 'width', lerp( F.w, T.w, k ) ); rect.setAttribute( 'height', lerp( F.h, T.h, k ) ); rect.setAttribute( 'rx', lerp( F.rx, T.rx, k ) );
					heart.setAttribute( 'transform', 'translate(' + lerp( F.hx, T.hx, k ) + ' ' + lerp( F.hy, T.hy, k ) + ') scale(' + lerp( F.hs, T.hs, k ) + ')' );
				}
				function stop() { clearTimeout( timer ); cancelAnimationFrame( raf ); }
				return {
					forward: function () {
						stop();
						timer = setTimeout( function () {
							var t0 = performance.now();
							( function step( now ) {
								var k = Math.min( 1, ( now - t0 ) / DUR );
								set( ease( k ) );
								if ( k < 1 ) raf = requestAnimationFrame( step );
							}( t0 ) );
						}, DELAY );
					},
					freeze: stop,
					reset: function () { stop(); set( 0 ); }
				};
			}

			/* Ich lebe freistil: the clip loads when the tile comes near, plays once from the start on enter, and the words start (.is-run) when it is really playing.
			   On leave it stops and goes back to its first frame. */
			function clip( root ) {
				var v = root.querySelector( '.gr-fs__video' ), timer = 0, on = false, waiting = false;
				v.muted = true; v.defaultMuted = true; v.playsInline = true;   /* as properties too: iOS only autoplays inline when it sees them */
				function load() { if ( ! v.getAttribute( 'src' ) ) { v.preload = 'auto'; v.src = v.getAttribute( 'data-gr-video' ); } }
				if ( 'IntersectionObserver' in window ) {
					var io = new IntersectionObserver( function ( es ) { if ( es.some( function ( e ) { return e.isIntersecting; } ) ) { load(); io.disconnect(); } }, { rootMargin: '0px 60% 0px 60%' } );
					io.observe( root.closest( '.gr-tile' ) || root );
				} else load();
				function run() { clearTimeout( timer ); if ( on ) root.classList.add( 'is-run' ); }
				function moved() { if ( on && v.currentTime > 0 && ! v.paused ) root.classList.add( 'is-playing' ); }
				/* Autoplay can be refused (iOS Low Power Mode, data saver): the words still play over the photo, and the next touch, which counts as a gesture, starts the clip. */
				function again() { waiting = false; if ( on && v.paused ) play(); }
				function play() {
					var p = v.play();
					if ( p && p.catch ) p.catch( function () {
						run();
						if ( ! waiting ) { waiting = true; document.addEventListener( 'touchend', again, { once: true, passive: true } ); document.addEventListener( 'click', again, { once: true } ); }
					} );
				}
				v.addEventListener( 'playing', run );
				v.addEventListener( 'timeupdate', moved );
				return {
					forward: function () {
						if ( calm.matches ) return;
						on = true; load(); v.muted = true;
						try { v.currentTime = 0; } catch ( e ) {}
						play();
						timer = setTimeout( run, 700 );   /* a slow network never holds the words back for long */
					},
					reset: function () {
						on = false; clearTimeout( timer );
						root.classList.remove( 'is-run', 'is-playing' );
						v.pause();
						try { if ( v.readyState ) v.currentTime = 0; } catch ( e ) {}
					}
				};
			}

			/* Brainhouse247: the design box is scaled to cover the tile (--k). On leave the page, the overlay and the logo ease back from wherever
			   they are (hold() pins the current values before the animation is dropped, reset() lets them transition home); on enter they start clean. */
			function screen( root ) {
				var parts = [ [ '.gr-bh__page', [ 'transform' ], 'transform .9s cubic-bezier(.4, 0, .2, 1)' ], [ '.gr-bh__dim', [ 'opacity' ], 'opacity .5s ease' ], [ '.gr-bh__logo-fill', [ 'opacity' ], 'opacity .4s ease' ], [ '.gr-bh__logo-line', [ 'opacity', 'stroke-dashoffset' ], 'opacity .4s ease' ] ].map( function ( p ) { return [ root.querySelector( p[ 0 ] ), p[ 1 ], p[ 2 ] ]; } ), held = false, timer = 0;
				function size() {
					var w = root.clientWidth, h = root.clientHeight;
					if ( ! w || ! h ) return;
					root.style.setProperty( '--k', Math.max( w / 1000, h / 1250 ) );
					root.classList.add( 'is-sized' );
				}
				size();
				if ( 'ResizeObserver' in window ) new ResizeObserver( size ).observe( root ); else window.addEventListener( 'resize', size );
				function clear() { clearTimeout( timer ); parts.forEach( function ( p ) { p[ 1 ].forEach( function ( k ) { p[ 0 ].style.removeProperty( k ); } ); p[ 0 ].style.removeProperty( 'transition' ); } ); }
				return {
					hold: function () {
						parts.forEach( function ( p ) { var cs = getComputedStyle( p[ 0 ] ); p[ 0 ].style.transition = 'none'; p[ 1 ].forEach( function ( k ) { p[ 0 ].style.setProperty( k, cs.getPropertyValue( k ) ); } ); } );
						held = true;
					},
					forward: clear,
					reset: function () {
						if ( ! held ) { clear(); return; }
						held = false;
						void root.getBoundingClientRect();
						parts.forEach( function ( p ) { p[ 0 ].style.transition = p[ 2 ]; p[ 1 ].forEach( function ( k ) { p[ 0 ].style.removeProperty( k ); } ); } );
						clearTimeout( timer ); timer = setTimeout( clear, 1000 );
					}
				};
			}

			slider.querySelectorAll( '.gr-hb, .gr-bb, .gr-dm, .gr-hq, .gr-fs, .gr-47, .gr-bh' ).forEach( function ( svg ) {
				var tile = svg.closest( '.gr-tile' ), anims = [], active = false, extra = svg.classList.contains( 'gr-bb' ) ? morph( svg ) : svg.classList.contains( 'gr-fs' ) ? clip( svg ) : svg.classList.contains( 'gr-bh' ) ? screen( svg ) : null, OUT = 300, IN = 400;
				function want() { return tile.classList.contains( 'is-live' ) || ( tile.matches( ':hover' ) && fine.matches ); }
				function cancel() { anims.forEach( function ( a ) { a.onfinish = null; a.cancel(); } ); anims = []; svg.style.removeProperty( 'filter' ); svg.querySelectorAll( '.gr-bb__photo, .gr-hb__photo' ).forEach( function ( p ) { p.style.removeProperty( 'transition' ); } ); }
				function reset() {   /* back to the resting artwork, instantly (nothing transitions while this class is on) */
					tile.classList.remove( 'is-active' );
					if ( extra ) extra.reset();
					svg.classList.add( 'gr-reset' );
					void svg.getBoundingClientRect();
					svg.classList.remove( 'gr-reset' );
				}
				function enter() {
					cancel(); reset();
					tile.classList.add( 'is-active' );
					if ( extra ) extra.forward();
				}
				/* Leave works like the Rolf Benz tile: the animation simply stops and the tile is back at rest (the CSS transitions ease the photo and zoom back). */
				function leave() { cancel(); if ( extra && extra.hold ) extra.hold(); tile.classList.remove( 'is-active' ); if ( extra ) extra.reset(); }
				function sync() {
					var on = want();
					if ( on && ! active ) { active = true; enter(); } else if ( ! on && active ) { active = false; leave(); }
				}
				tile.addEventListener( 'mouseenter', sync );
				tile.addEventListener( 'mouseleave', function () { setTimeout( sync, 0 ); } );
				new MutationObserver( sync ).observe( tile, { attributes: true, attributeFilter: [ 'class' ] } );
			} );
		}() );
	} );
} )();
