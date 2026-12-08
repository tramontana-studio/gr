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

		/* ---------- ROLF BENZ tile: type the spec card out character by character (all lines in parallel) ----------
		   Per-character <tspan>s are hidden through their fill (works in every browser, unlike animating tspan opacity) and shown by timers. */
		( function () {
			var tile = null, timers = [];
			slider.querySelectorAll( '.gr-rb' ).forEach( function ( svg ) { tile = svg.closest( '.gr-tile' ); } );
			if ( ! tile ) return;
			var svg = tile.querySelector( '.gr-rb' ), rows = svg.querySelectorAll( 'text' ), active = false, STEP = 50, START = 400;
			function stop() { timers.forEach( clearTimeout ); timers = []; svg.classList.remove( 'is-typing' ); rows.forEach( function ( r ) { r.querySelectorAll( '.gr-rb__ch' ).forEach( function ( c ) { c.classList.remove( 'on' ); } ); } ); }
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

		/* ---------- Animated tiles (Handelsblatt, Babor) ----------
		   .is-active on the tile runs its CSS animations (hover with a fine pointer, or centred on a phone).
		   On leave the animation is frozen where it is and the resting state (a pristine copy of the artwork) fades in on top of it, then everything underneath is reset. */
		( function () {
			var fine = window.matchMedia( '(hover: hover) and (pointer: fine)' ), calm = window.matchMedia( '(prefers-reduced-motion: reduce)' );
			function ease( t ) { return t < .5 ? 4 * t * t * t : 1 - Math.pow( -2 * t + 2, 3 ) / 2; }
			function lerp( a, b, t ) { return a + ( b - a ) * t; }

			/* Babor: the heart's circle grows into the product card (rect + heart tweened through attributes). */
			function morph( svg ) {
				var rect = svg.querySelector( '.gr-bb__morph' ), heart = svg.querySelector( '.gr-bb__hearticon' ), raf = 0, timer = 0, DELAY = 250, DUR = 900;
				var F = { x: 442, y: 567, w: 116, h: 116, rx: 58, hx: 500, hy: 625, hs: .53 }, T = { x: 293.5, y: 257.5, w: 413, h: 735, rx: 4, hx: 628.8, hy: 325.4, hs: .35 };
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

			slider.querySelectorAll( '.gr-hb, .gr-bb' ).forEach( function ( svg ) {
				var tile = svg.closest( '.gr-tile' ), pristine = svg.cloneNode( true ), frozen = [], copy = null, fade = null, active = false;
				var extra = svg.classList.contains( 'gr-bb' ) ? morph( svg ) : null;
				function want() { return tile.classList.contains( 'is-live' ) || ( tile.matches( ':hover' ) && fine.matches ); }
				function cleanup() {   /* drop the frozen frame and the fading copy; the live artwork is back at rest */
					if ( fade ) { fade.cancel(); fade = null; }
					if ( copy ) { copy.remove(); copy = null; }
					if ( svg.style.transform ) {   /* drop the held zoom instantly (the copy is already at rest), keep the colour -> grey transition */
						svg.style.removeProperty( 'transform' ); svg.style.transition = 'filter var(--gr-slow) var(--gr-ease)';
						setTimeout( function () { svg.style.removeProperty( 'transition' ); }, 50 );
					}
					svg.style.removeProperty( 'filter' );   /* colour -> grey settles with the normal CSS transition once the crossfade is over */
					frozen.forEach( function ( c ) { c.cancel(); } ); frozen = [];
					if ( extra ) extra.reset();
				}
				function enter() {
					cleanup();
					tile.classList.add( 'is-active' );
					if ( extra ) extra.forward();
				}
				function leave() {
					if ( extra ) extra.freeze();
					if ( calm.matches || ! svg.getAnimations || ! svg.animate ) { tile.classList.remove( 'is-active' ); cleanup(); return; }
					svg.getAnimations( { subtree: true } ).forEach( function ( a ) {   /* hold the current frame */
						if ( a.animationName === undefined ) return;
						var t = a.effect.getTiming();
						if ( t.iterations === Infinity ) return;
						var c = a.effect.target.animate( a.effect.getKeyframes(), t );
						c.currentTime = a.currentTime; c.pause();
						frozen.push( c );
					} );
					var tf = getComputedStyle( svg ).transform;
					svg.style.transition = 'none'; svg.style.filter = 'none'; svg.style.transform = tf;   /* hold the hover look (colour + zoom) under the crossfade */
					tile.classList.remove( 'is-active' );
					copy = pristine.cloneNode( true );
					copy.setAttribute( 'aria-hidden', 'true' );
					var sr = svg.getBoundingClientRect();   /* overlay the live artwork exactly */
					copy.style.cssText = 'filter:none;transition:none;';   /* before insertion, so it never starts out grey */
					svg.parentNode.insertBefore( copy, svg.nextSibling );
					var op = copy.offsetParent || svg.parentNode, pr = op.getBoundingClientRect();
					copy.style.cssText = 'filter:none;transition:none;position:absolute;pointer-events:none;left:' + ( sr.left - pr.left - op.clientLeft ) + 'px;top:' + ( sr.top - pr.top - op.clientTop ) + 'px;width:' + sr.width + 'px;height:' + sr.height + 'px;';
					var mine = copy;
					fade = copy.animate( [ { opacity: 0, transform: tf === 'none' ? 'scale(1.015)' : tf }, { opacity: 1, transform: 'none' } ], { duration: 450, easing: 'cubic-bezier(.22, .9, .3, 1)', fill: 'both' } );
					fade.onfinish = function () { if ( copy === mine ) { fade = null; cleanup(); } };
				}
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
