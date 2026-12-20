/* Smooth scrolling, accordion animation and scroll reveals. */
( function () {
	var root = document.documentElement;
	root.classList.add( 'gr-js' );
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	/* Header logo and Contact: fade up and un-blur like the words, once the page has faded in (gr:ready) (user, 2026-12-12).
	   Done here and not with the body fade, because the header's blend mode only shows properly once the body is opaque. */
	function headerIn() { root.classList.add( 'gr-header-in' ); }
	if ( window.__grReady ) headerIn(); else window.addEventListener( 'gr:ready', headerIn );
	setTimeout( headerIn, 4000 );   // safety

	/* ---------- Smooth (inertial) wheel scrolling ---------- */
	var scroller = { to: function ( y ) { window.scrollTo( { top: y, behavior: reduce ? 'auto' : 'smooth' } ); } };
	var finePointer = window.matchMedia( '(pointer: fine)' ).matches;
	if ( ! reduce && finePointer ) {
		root.classList.add( 'gr-smooth' );
		var current = window.scrollY, target = current, running = false;
		// Glide as a time constant in ms: higher = longer, softer glide. WHEEL_GAIN scales how far a flick travels.
		var WHEEL_TAU = 150, ANCHOR_TAU = 230, WHEEL_GAIN = 0.6, tau = WHEEL_TAU;   // longer glide, shorter travel per flick
		var dpr = window.devicePixelRatio || 1;
		var max = 0;
		var measure = function () { max = Math.max( 0, root.scrollHeight - window.innerHeight ); };
		var clamp = function ( v ) { return Math.max( 0, Math.min( max, v ) ); };
		var last = 0;
		var tick = function ( now ) {
			// Time-based damping: same feel at 60, 120 or 144 Hz and when frames are late.
			var dt = Math.min( 50, last ? now - last : 16.7 );
			last = now;
			current += ( target - current ) * ( 1 - Math.exp( -dt / tau ) );
			if ( Math.abs( target - current ) < 0.05 ) { current = target; running = false; last = 0; }
			// Snap to device pixels so the page never rests between pixels.
			window.scrollTo( 0, Math.round( current * dpr ) / dpr );
			if ( running ) requestAnimationFrame( tick );
		};
		var start = function () { if ( ! running ) { running = true; last = 0; requestAnimationFrame( tick ); } };
		var canScrollInside = function ( el, dy ) {
			for ( ; el && el.nodeType === 1 && el !== document.body; el = el.parentElement ) {
				var s = getComputedStyle( el ).overflowY;
				if ( ( s === 'auto' || s === 'scroll' ) && el.scrollHeight > el.clientHeight ) {
					if ( ( dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight ) || ( dy < 0 && el.scrollTop > 0 ) ) return true;
				}
			}
			return false;
		};
		window.addEventListener( 'wheel', function ( e ) {
			if ( e.ctrlKey || e.defaultPrevented ) return;              // pinch-zoom
			if ( Math.abs( e.deltaX ) > Math.abs( e.deltaY ) ) return; // horizontal: let the slider handle it
			if ( canScrollInside( e.target, e.deltaY ) ) return;
			e.preventDefault();
			var d = e.deltaY * ( e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1 );
			if ( ! running ) { current = window.scrollY; measure(); }
			target = clamp( target + d * WHEEL_GAIN );
			tau = WHEEL_TAU;
			start();
			shield( true );
		}, { passive: false } );
		/* Embedded films (YouTube/Vimeo iframes) swallow wheel events, so a glide that carries a film under
		   the pointer would stall and fight the browser's own scrolling. While the wheel is in use the films
		   let the pointer through; they take it back as soon as the mouse moves, so they stay clickable. */
		var shielded = false, lastWheel = 0;
		function shield( on ) {
			if ( on ) lastWheel = Date.now();
			if ( on === shielded ) return;
			shielded = on;
			document.querySelectorAll( 'iframe' ).forEach( function ( f ) { f.style.pointerEvents = on ? 'none' : ''; } );
		}
		window.addEventListener( 'mousemove', function () {
			if ( shielded && ! running && Date.now() - lastWheel > 200 ) shield( false );
		}, { passive: true } );
		// Keep in sync with keyboard, scrollbar and other native scrolling.
		window.addEventListener( 'scroll', function () { if ( ! running ) { current = target = window.scrollY; } }, { passive: true } );
		scroller.to = function ( y ) { current = window.scrollY; measure(); target = clamp( y ); tau = ANCHOR_TAU; start(); };
		window.addEventListener( 'resize', measure );
		measure();
	}

	// Anchor links (e.g. Contact) glide to their section.
	document.addEventListener( 'click', function ( e ) {
		var a = e.target.closest && e.target.closest( 'a[href^="#"]' );
		if ( ! a || a.getAttribute( 'href' ).length < 2 ) return;
		var el = document.getElementById( a.getAttribute( 'href' ).slice( 1 ) );
		if ( ! el ) return;
		e.preventDefault();
		scroller.to( el.getBoundingClientRect().top + window.scrollY );
		history.replaceState( null, '', a.getAttribute( 'href' ) );
	} );

	/* ---------- Homepage snap: intro -> Selected works -> What I can help you with (user, 2026-12-12) ----------
	   Three stations: the top (intro), the works slider centred in the viewport, and the services accordion
	   centred too (each lines up under the header instead when it is taller than the screen). Between the top and the accordion a scroll gesture (wheel, trackpad, swipe,
	   arrow/space/page keys) glides to the next station in its direction; below the accordion scrolling is free,
	   and scrolling up past it snaps back to the slider. The intro fades out as the page moves to the slider.
	   Sideways gestures are left to the slider. */
	( function () {
		var intro = document.querySelector( '.gr-intro' );
		var works = intro && document.querySelector( '.gr-intro + .gr-works' );
		var servicesSec = works && document.querySelector( '.gr-works + .gr-services' );   // the accordion section
		var services = servicesSec && ( servicesSec.querySelector( '.gr-section-label' ) || servicesSec );
		if ( ! services ) return;
		var header = document.querySelector( '.gr-header' );
		var phone = window.matchMedia( '(max-width: 767px)' );
		var EPS = 12, DURATION = 800, QUIET = 180;   // EPS: px from a station that still counts as on it (the glide eases in the last few px)
		var yWorks = 0, yServ = 0;
		// Layout positions (offsetTop), so the scroll-reveal transforms on the labels and tiles don't shift the stations.
		function pageTop( el ) { var t = 0; for ( ; el; el = el.offsetParent ) t += el.offsetTop; return t; }
		function measure() {
			var vh = window.innerHeight, top = header ? header.offsetHeight : 0;
			var wt = pageTop( works ), wh = works.offsetHeight;
			// Centred in the viewport; when the block is taller than the room under the header, line it up under the header.
			yWorks = wh <= vh - 2 * top ? wt + wh / 2 - vh / 2 : wt - top;
			yWorks = Math.max( 0, Math.round( yWorks ) );
			// The accordion block (label to last item) is centred the same way (user, 2026-12-12).
			var st = pageTop( services ), sh = pageTop( servicesSec ) + servicesSec.offsetHeight - st;
			// Phones (up to 767px): the accordion lines up under the header instead (user, 2026-12-12).
			yServ = sh <= vh - 2 * top && ! phone.matches ? st + sh / 2 - vh / 2 : st - top;
			yServ = Math.max( yWorks + 1, Math.round( yServ ) );
		}
		function stations() {
			measure();
			var s = yWorks > EPS ? [ 0, yWorks ] : [ 0 ];
			if ( ! servicesSec.querySelector( 'details[open]' ) ) s.push( yServ );   // an open accordion item: no snap to the accordion, free scrolling below the slider (user, 2026-12-12)
			return s;
		}
		// Where a gesture in direction dir (1 down, -1 up) should go from here, or null for free scrolling.
		function targetFor( dir ) {
			var s = stations(), y = window.scrollY, last = s[ s.length - 1 ], i;
			if ( dir > 0 ) {
				if ( y >= last - EPS ) return null;   // at or below the accordion: free
				for ( i = 0; i < s.length; i++ ) if ( s[ i ] > y + EPS ) return s[ i ];
			} else {
				if ( y > last + EPS || y <= EPS ) return null;   // below the accordion, or already at the top
				for ( i = s.length - 1; i >= 0; i-- ) if ( s[ i ] < y - EPS ) return s[ i ];
			}
			return null;
		}

		var gliding = false, goal = 0, t0 = 0, lastEvt = 0, lastMag = 0, held = false;
		function done() { return Math.abs( window.scrollY - goal ) < 6 || performance.now() - t0 > DURATION + 200; }
		function watch() { if ( gliding && done() ) gliding = false; if ( gliding ) requestAnimationFrame( watch ); }
		function glide( y ) {
			goal = y; t0 = performance.now(); gliding = held = true;
			if ( root.classList.contains( 'gr-smooth' ) || reduce ) {
				scroller.to( y );   // desktop: the inertial scroller's eased glide (about 0.8 s); reduced motion: a jump
				requestAnimationFrame( watch );
			} else {
				// Touch: a time-based ease-in-out, independent of the browser's own smooth scrolling.
				var from = window.scrollY;
				root.style.scrollBehavior = 'auto';
				( function step( now ) {
					var p = Math.min( 1, ( now - t0 ) / DURATION ), e = p < .5 ? 4 * p * p * p : 1 - Math.pow( -2 * p + 2, 3 ) / 2;
					window.scrollTo( 0, from + ( goal - from ) * e );
					if ( p < 1 ) requestAnimationFrame( step ); else { root.style.scrollBehavior = ''; gliding = false; }
				} )( t0 );
			}
		}
		// Glides swallow the rest of the gesture (trackpad inertia, held keys) until it stops or a new one starts.
		function busy( mag ) {
			var now = performance.now(), quiet = now - lastEvt > QUIET, fresh = mag > lastMag * 1.6 && mag > 12;
			lastEvt = now; lastMag = mag;
			if ( gliding ) return true;
			if ( held && ! quiet && ! fresh ) return true;
			held = false;
			return false;
		}

		window.addEventListener( 'wheel', function ( e ) {
			if ( e.ctrlKey || Math.abs( e.deltaX ) > Math.abs( e.deltaY ) || ! e.deltaY ) return;
			if ( busy( Math.abs( e.deltaY ) ) ) { e.preventDefault(); return; }
			var y = targetFor( e.deltaY > 0 ? 1 : -1 );
			if ( y === null ) return;
			e.preventDefault();   // the inertial scroller skips prevented events
			glide( y );
		}, { passive: false, capture: true } );

		window.addEventListener( 'keydown', function ( e ) {
			if ( e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ) return;
			var t = e.target;
			if ( t && ( t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test( t.tagName ) ) && e.key === ' ' ) return;
			if ( t && ( t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test( t.tagName ) ) ) return;
			var dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[ e.key ];
			if ( ! dir ) return;
			if ( gliding ) { e.preventDefault(); return; }
			var y = targetFor( dir );
			if ( y === null ) return;
			e.preventDefault();
			glide( y );
		} );

		// Touch: the axis and direction are read from the first move; a vertical move in the snap zone
		// takes over the whole gesture (no native scroll), a sideways one stays with the slider.
		var tx = 0, ty = 0, mode = '';
		window.addEventListener( 'touchstart', function ( e ) {
			mode = e.touches.length > 1 ? 'free' : gliding ? 'snap' : '';
			tx = e.touches[ 0 ].clientX; ty = e.touches[ 0 ].clientY;
		}, { passive: true } );
		window.addEventListener( 'touchmove', function ( e ) {
			if ( mode === 'free' ) return;
			if ( mode === 'snap' ) { if ( e.cancelable ) e.preventDefault(); return; }
			if ( e.touches.length > 1 ) { mode = 'free'; return; }
			var dx = e.touches[ 0 ].clientX - tx, dy = e.touches[ 0 ].clientY - ty;
			if ( ! dx && ! dy ) return;
			if ( Math.abs( dx ) > Math.abs( dy ) ) { mode = 'free'; return; }
			var y = targetFor( dy < 0 ? 1 : -1 );   // finger up = page down
			if ( y === null || ! e.cancelable ) { mode = 'free'; return; }
			mode = 'snap';
			e.preventDefault();
			glide( y );
		}, { passive: false } );

		// The intro fades out on the way to the slider (and back in on the way up).
		var fadeRaf = 0;
		function fade() {
			fadeRaf = 0;
			var o = yWorks > EPS ? Math.max( 0, Math.min( 1, 1 - window.scrollY / ( yWorks * 0.85 ) ) ) : 1;
			intro.style.opacity = o < 1 ? o.toFixed( 3 ) : '';
			intro.style.visibility = o <= 0 ? 'hidden' : '';
		}
		function queueFade() { if ( ! fadeRaf ) fadeRaf = requestAnimationFrame( fade ); }
		window.addEventListener( 'scroll', queueFade, { passive: true } );
		window.addEventListener( 'resize', function () { measure(); queueFade(); } );
		window.addEventListener( 'load', function () { measure(); queueFade(); } );
		measure(); fade();
	} )();

	/* ---------- About photo: parallax on scroll (user, 2026-12-15) ----------
	   While the panel crosses the viewport the photo starts lower in its frame and slides up into place (faster than the page). It is
	   held slightly zoomed in so the slide never shows an edge. Only two CSS variables change (read by `scale` and `translate` on the photo layer, so
	   they stack with the reveal's own `transform`); nothing runs while the panel is off screen or with reduced motion. */
	( function () {
		var panel = document.querySelector( '.gr-about__panel' );
		if ( ! panel || reduce ) return;
		var DRIFT = 10;   // the photo starts 10% of the panel height lower and slides up into place; it is held at a fixed, just-enough zoom (1 + 2 x drift) so no edge shows, there is no zoom animation
		var raf = 0, on = false;
		function update() {
			raf = 0;
			var r = panel.getBoundingClientRect(), vh = window.innerHeight;
			var span = vh + r.height;
			var topAtEnd = r.top + window.scrollY - Math.max( 0, document.documentElement.scrollHeight - vh );   // where the panel sits once the page is scrolled to the bottom
			var pEnd = Math.min( 1, Math.max( 0.3, ( vh - topAtEnd ) / span ) );   // the panel is near the page end, so the pass finishes there, not when it would leave the screen
			var p = Math.max( 0, Math.min( 1, ( vh - r.top ) / span / pEnd ) );   // 0: panel just below the fold, 1: scrolled as far as it goes
			panel.style.setProperty( '--gr-about-s', ( 1 + 2 * DRIFT / 100 ).toFixed( 4 ) );   // fixed zoom, just enough to cover the slide
			panel.style.setProperty( '--gr-about-y', ( ( 1 - p ) * DRIFT ).toFixed( 3 ) + '%' );
		}
		function queue() { if ( on && ! raf ) raf = requestAnimationFrame( update ); }
		if ( 'IntersectionObserver' in window ) {
			new IntersectionObserver( function ( en ) { on = en[ 0 ].isIntersecting; queue(); }, { rootMargin: '10% 0px' } ).observe( panel );
		} else {
			on = true;
		}
		window.addEventListener( 'scroll', queue, { passive: true } );
		window.addEventListener( 'resize', queue );
		update();
	} )();

	/* ---------- Accordion: animate height open and closed ---------- */
	var OPEN = { duration: reduce ? 0 : 850, easing: 'cubic-bezier(.45, 0, .15, 1)' };   // soft start, long soft landing
	var CLOSE = { duration: reduce ? 0 : 650, easing: 'cubic-bezier(.45, 0, .15, 1)' };
	document.querySelectorAll( 'details.gr-acc' ).forEach( function ( d ) {
		var summary = d.querySelector( 'summary' );
		var body = document.createElement( 'div' );
		body.className = 'gr-acc__body';
		while ( summary.nextSibling ) body.appendChild( summary.nextSibling );
		d.appendChild( body );
		var anim = null;

		function run( from, to, opts, done ) {
			if ( anim ) anim.cancel();
			// fill: forwards keeps the end height until the state is committed, so
			// nothing snaps back to the natural height for a frame at the end.
			anim = body.animate( { height: [ from + 'px', to + 'px' ] }, Object.assign( { fill: 'forwards' }, opts ) );
			var a = anim;
			a.onfinish = function () {
				done && done();
				a.cancel();
				if ( anim === a ) anim = null;
			};
		}
		function naturalHeight() {
			if ( anim ) anim.cancel();
			anim = null;
			body.style.height = '';
			return body.getBoundingClientRect().height;   // fractional, unlike scrollHeight
		}
		// Content: paragraph first, then each list row, replayed on every open.
		var contentAnims = [];
		function items() { return Array.prototype.slice.call( body.querySelectorAll( '.gr-acc__desc, .gr-acc__list li' ) ); }
		function clearContent() { contentAnims.forEach( function ( a ) { a.cancel(); } ); contentAnims = []; }
		function revealContent() {
			clearContent();
			if ( reduce ) return;
			items().forEach( function ( el, i ) {
				contentAnims.push( el.animate(
					// a bit exaggerated (user, 2026-12-09): longer rise, slower, slight blur like the scroll reveals
					[ { opacity: 0, transform: 'translateY(32px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' } ],
					{ duration: 1000, delay: 180 + i * 110, easing: 'cubic-bezier(.33, 0, .15, 1)', fill: 'backwards' }
				) );
			} );
		}
		function hideContent() {
			clearContent();
			if ( reduce ) return;
			items().forEach( function ( el ) {
				contentAnims.push( el.animate(
					[ { opacity: 1 }, { opacity: 0 } ],
					{ duration: 180, easing: 'ease-out', fill: 'forwards' }
				) );
			} );
		}

		function close() {
			if ( ! d.open || d.classList.contains( 'is-closing' ) ) return;
			var h = body.getBoundingClientRect().height;
			d.classList.add( 'is-closing' );
			hideContent();
			run( h, 0, CLOSE, function () { d.open = false; d.classList.remove( 'is-closing' ); clearContent(); } );
		}
		function open() {
			d.classList.remove( 'is-closing' );
			var wasOpen = d.open, h = wasOpen ? body.getBoundingClientRect().height : 0;
			d.open = true;
			run( h, naturalHeight(), OPEN );
			revealContent();
		}
		d._grClose = close;
		// Mouse: a click anywhere on an open item closes it (links inside keep working, text selection is left alone).
		if ( window.matchMedia( '(pointer: fine)' ).matches ) {
			body.addEventListener( 'click', function ( e ) {
				if ( e.target.closest( 'a, button' ) ) return;
				var sel = window.getSelection && String( window.getSelection() );
				if ( sel ) return;
				close();
			} );
		}
		summary.addEventListener( 'click', function ( e ) {
			e.preventDefault();
			if ( d.open && ! d.classList.contains( 'is-closing' ) ) {
				close();
			} else {
				// Only one item open at a time.
				document.querySelectorAll( 'details.gr-acc' ).forEach( function ( other ) {
					if ( other !== d && other._grClose ) other._grClose();
				} );
				open();
			}
		} );
	} );

	/* ---------- Text split into words, so they can animate in one by one ----------
	   The content stays plain text in the templates and the editor: the words are wrapped in
	   <span class="gr-w"> here, at runtime, just before they animate. Screen readers get each
	   original text run once (.gr-sr, visually hidden) and skip the word spans (aria-hidden).
	   Shared with case.js through window.grSplitWords. */
	function splitWords( root, start ) {
		var n = start;
		if ( root.hasAttribute( 'data-gr-split' ) ) return n + root.querySelectorAll( '.gr-w' ).length;
		root.setAttribute( 'data-gr-split', '' );
		( function walk( node ) {
			Array.prototype.slice.call( node.childNodes ).forEach( function ( child ) {
				if ( child.nodeType === 3 ) {
					if ( ! /\S/.test( child.textContent ) ) return;
					var frag = document.createDocumentFragment();
					var sr = document.createElement( 'span' );
					sr.className = 'gr-sr';
					sr.textContent = child.textContent;
					frag.appendChild( sr );
					var words = document.createElement( 'span' );
					words.className = 'gr-words';
					words.setAttribute( 'aria-hidden', 'true' );
					child.textContent.split( /(\s+)/ ).forEach( function ( part ) {
						if ( ! part ) return;
						if ( /^\s+$/.test( part ) ) { words.appendChild( document.createTextNode( ' ' ) ); return; }
						var w = document.createElement( 'span' );
						w.className = 'gr-w';
						w.style.setProperty( '--i', n++ );
						w.textContent = part;
						words.appendChild( w );
					} );
					frag.appendChild( words );
					node.replaceChild( frag, child );
				} else if ( child.nodeType === 1 && child.tagName !== 'BR' ) {
					walk( child );
				}
			} );
		} )( root );
		return n;
	}
	window.grSplitWords = splitWords;
	var wordTriggers = [];
	// Each link's underline waits for its own last word to finish un-blurring.
	function tagLinks( el ) {
		el.querySelectorAll( 'a' ).forEach( function ( a ) {
			var w = a.querySelectorAll( '.gr-w' );
			if ( w.length ) a.style.setProperty( '--gr-ul', w[ w.length - 1 ].style.getPropertyValue( '--i' ) );
		} );
	}
	if ( ! reduce ) {
		// About text: revealed together with its panel.
		document.querySelectorAll( '.gr-about__text' ).forEach( function ( p ) { splitWords( p, 0 ); } );
		// Contact: headline, then paragraph, then links, one continuous stagger.
		document.querySelectorAll( '.gr-intro__text' ).forEach( function ( el ) {
			splitWords( el, 0 );
			el.setAttribute( 'data-words', '' );
			tagLinks( el );
			wordTriggers.push( el );
		} );
		var idx = 0, idxLinks = 0;
		document.querySelectorAll( '.gr-contact__lead, .gr-contact__note, .gr-contact__links' ).forEach( function ( el ) {
			// Both columns start together: the links have their own stagger, not queued behind the left text.
			if ( el.classList.contains( 'gr-contact__links' ) ) idxLinks = splitWords( el, idxLinks );
			else splitWords( el, 0 );   // lead, then note: the note waits for the lead (paragraph sequencing below)
			el.setAttribute( 'data-words', '' );
			tagLinks( el );
			wordTriggers.push( el );
		} );
	}

	/* ---------- Paragraphs of one block write one after another (user, 2026-12-09) ----------
	   Global for every word-animated text (homepage, Contact, case pages): when a paragraph starts its
	   word reveal while the paragraph before it (same parent, also word-animated) is still writing,
	   it waits (--gr-base) until that one has written its last word. Works with any script that
	   toggles .is-in, since it watches the class. */
	var SEQ_GAP = 0.25;   // s between the previous paragraph's last word and the next paragraph's first
	function writeTime( el ) {
		var n = el.querySelectorAll( '.gr-w' ).length;
		return n ? 0.1 + Math.min( n - 1, 70 ) * 0.018 + SEQ_GAP : 0;   // matches the .gr-w delays in site.css
	}
	if ( 'MutationObserver' in window ) {
		new MutationObserver( function ( muts ) {
			var now = performance.now() / 1000;
			muts.forEach( function ( m ) {
				var el = m.target;
				if ( ! el.hasAttribute || ! el.hasAttribute( 'data-words' ) ) return;
				var on = el.classList.contains( 'is-in' );
				if ( on === !! el.__grOn ) return;
				el.__grOn = on;
				if ( ! on ) { el.style.removeProperty( '--gr-base' ); el.__grEnd = 0; return; }
				var prev = el.previousElementSibling, base = 0;
				if ( el.tagName === 'P' && prev && prev.tagName === 'P' && prev.__grOn && prev.__grEnd ) {
					base = Math.max( 0, prev.__grEnd - now );
				}
				el.style.setProperty( '--gr-base', base.toFixed( 3 ) + 's' );
				el.__grEnd = now + base + writeTime( el );
			} );
		} ).observe( document.documentElement, { subtree: true, attributes: true, attributeFilter: [ 'class' ] } );
	}

	/* ---------- Reveal on scroll ---------- */
	var groups = [
		[ '.gr-section-label', 0 ],
		[ '.gr-tile', 0.05 ],
		[ '.gr-acc', 0.045 ],
		[ '.gr-inline-list li', 0.02 ],
		[ '.gr-about__panel', 0 ]
	];
	var items = [];
	groups.forEach( function ( g ) {
		document.querySelectorAll( g[ 0 ] ).forEach( function ( el, i ) {
			el.setAttribute( 'data-reveal', '' );
			el.style.setProperty( '--gr-delay', Math.min( i * g[ 1 ], 0.4 ) + 's' );
			items.push( el );
		} );
	} );
	wordTriggers.forEach( function ( el ) { items.push( el ); } );
	if ( ! ( 'IntersectionObserver' in window ) || reduce ) {
		items.forEach( function ( el ) { el.classList.add( 'is-in' ); } );
		return;
	}
	var io = new IntersectionObserver( function ( entries ) {
		entries.forEach( function ( en ) {
			// Slider tiles reveal together, driven by the vertical scroll only: a tile that is swiped in from the
			// side is already revealed, so it never rises (28px) into place while the finger is on it.
			var tiles = en.target.classList.contains( 'gr-tile' ) ? en.target.parentNode.querySelectorAll( '.gr-tile' ) : [ en.target ];
			if ( en.isIntersecting ) { tiles.forEach( function ( t ) { t.classList.add( 'is-in' ); } ); return; }
			// Reset only when the element leaves through the bottom (user scrolled up past it),
			// so scrolling down again replays it. Elements above the viewport, or scrolled
			// out sideways in the slider, stay revealed: scrolling up never replays.
			var below = en.rootBounds && en.boundingClientRect.top >= en.rootBounds.bottom;
			if ( below ) tiles.forEach( function ( t ) { t.classList.remove( 'is-in' ); } );
		} );
	}, { rootMargin: '0px 0px -8% 0px', threshold: 0 } );
	// Start observing only once the page has faded in, so the first reveals don't play behind it.
	function begin() {
		items.forEach( function ( el ) { io.observe( el ); } );
		// iPhone Safari can miss or delay the observer's first report for the slider (it sits in a horizontal scroller and the
		// address bar changes the viewport on load), so the tiles only appeared after a scroll. Check the slider by hand too:
		// on load, after the layout settles, and on viewport changes. Only reveals, never hides (the observer still resets).
		var vv = window.visualViewport;
		function sliderCheck() {
			var h = ( vv && vv.height ) || window.innerHeight;
			document.querySelectorAll( '.gr-slider' ).forEach( function ( sl ) {
				var r = sl.getBoundingClientRect();
				if ( r.height > 0 && r.top < h * 0.92 && r.bottom > 0 ) sl.querySelectorAll( '.gr-tile' ).forEach( function ( t ) { t.classList.add( 'is-in' ); } );
			} );
		}
		sliderCheck();
		[ 150, 500, 1200, 2500 ].forEach( function ( ms ) { setTimeout( sliderCheck, ms ); } );
		window.addEventListener( 'load', sliderCheck );
		window.addEventListener( 'pageshow', sliderCheck );
		window.addEventListener( 'resize', sliderCheck );
		if ( vv ) vv.addEventListener( 'resize', sliderCheck );
	}
	if ( window.__grReady === false ) {
		window.addEventListener( 'gr:ready', begin, { once: true } );   // set to false by the inline script in the head
	} else {
		begin();
	}

	/* ---------- Grid overlay: press G to show or hide ---------- */
	var overlay = null;
	function drawGrid() {
		var cols = parseInt( getComputedStyle( root ).getPropertyValue( '--grid-cols' ), 10 ) || 12;
		overlay.innerHTML = '';
		for ( var i = 0; i < cols; i++ ) overlay.appendChild( document.createElement( 'span' ) );
	}
	window.addEventListener( 'keydown', function ( e ) {
		if ( e.key.toLowerCase() !== 'g' || e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test( ( e.target.tagName || '' ) ) ) return;
		if ( overlay ) { overlay.remove(); overlay = null; return; }
		overlay = document.createElement( 'div' );
		overlay.className = 'gr-grid-overlay';
		overlay.setAttribute( 'aria-hidden', 'true' );
		document.body.appendChild( overlay );
		drawGrid();
	} );
	window.addEventListener( 'resize', function () { if ( overlay ) drawGrid(); } );
	/* ---------- Custom cursors (mouse only) ----------
	   One loop and one source of truth: on every mouse move and every scroll frame we look at the element
	   under the pointer and decide which cursor shows. The dot is the fallback, so one cursor is always visible
	   while the pointer is in the window, and the native cursor is hidden only while a custom one is shown. */
	if ( window.matchMedia( '(pointer: fine)' ).matches ) {
		var panel = document.querySelector( '.gr-about__panel' );
		var slider = document.querySelector( '.gr-slider' );
		function makeCursor( cls, svg ) {
			var c = document.createElement( 'div' );
			c.className = 'gr-cursor ' + cls;
			c.setAttribute( 'aria-hidden', 'true' );
			c.innerHTML = svg;
			document.body.appendChild( c );
			return c;
		}
		var R = 62, C = 2 * Math.PI * R;
		var badge = panel ? makeCursor( 'gr-cursor--badge',
			'<svg viewBox="0 0 200 200"><defs><path id="gr-cur-path" d="M100,100 m-' + R + ',0 a' + R + ',' + R + ' 0 1,1 ' + ( 2 * R ) + ',0 a' + R + ',' + R + ' 0 1,1 -' + ( 2 * R ) + ',0"/></defs>' +
			'<g class="gr-cursor__spin"><text><textPath href="#gr-cur-path" textLength="' + C.toFixed( 1 ) + '" lengthAdjust="spacing">open for work · open for work · open for work · </textPath></text></g></svg>' ) : null;
		// Slider: filled white disc, difference blend; the plus is drawn black so it is "cut out" (44px like the arrow buttons).
		var plus = slider ? makeCursor( 'gr-cursor--slider',
			'<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#fff"/><g class="gr-cursor__plus"><path d="M12 22h20M22 12v20" stroke="#000" stroke-width="1.2"/></g><g class="gr-cursor__arrow"><path d="M11 22h22M25 14l8 8-8 8" fill="none" stroke="#000" stroke-width="1.2"/></g></svg>' ) : null;
		// Default: 14px white dot, difference blend; grows on links and buttons.
		var dot = makeCursor( 'gr-cursor--dot', '<span></span>' );
		root.classList.add( 'gr-cursors' );   // CSS drops the accordion's own +/- icon on desktop when this is set
		var spin = badge && badge.querySelector( '.gr-cursor__spin' );

		var mx = 0, my = 0, x = 0, y = 0, inside = false, mode = '', raf = 0, lt = 0, rot = 0, lastY = window.scrollY, settle = 0;
		function pick() {
			if ( ! inside ) return '';
			var t = document.elementFromPoint( mx, my );   // cursors have pointer-events: none, so this is the page element
			if ( ! t ) return 'dot';
			if ( panel && panel.contains( t ) ) return 'badge';
			if ( t.closest( '.gr-m-slider--hero .gr-tile' ) ) return 'plus';   // endless hero slider: the plus shows a left/right arrow (see minus())
			if ( slider && t.closest( '.gr-slider .gr-tile' ) ) return 'plus';   // over a slide: + (x once its intro is open)
			if ( t.closest( '.gr-acc summary' ) ) return 'plus';
			var acc = t.closest( 'details.gr-acc' );
			if ( acc && acc.open && ! acc.classList.contains( 'is-closing' ) && ! t.closest( 'a, button' ) ) return 'plus';   // the whole open item closes on click
			return t.closest( 'a, button, summary, [role="button"], label' ) ? 'link' : 'dot';
		}
		// Over an open accordion title the plus turns into an x.
		function minus() {
			var t = inside && document.elementFromPoint( mx, my );
			var d = t && t.closest( 'details.gr-acc' ), tile = t && t.closest( '.gr-slider .gr-tile' );
			// Over the endless hero slider the cursor is an arrow: left half back, right half forward (clicks do the same, loop.js).
			var hero = t && t.closest && t.closest( '.gr-m-slider--hero .gr-slider' );
			if ( plus ) {
				plus.classList.toggle( 'is-arrow', !! hero );
				if ( hero ) { var hr = hero.getBoundingClientRect(); plus.classList.toggle( 'is-left', mx < hr.left + hr.width / 2 ); }
			}
			if ( plus ) plus.classList.toggle( 'is-minus', !! ( d && d.open && ! d.classList.contains( 'is-closing' ) ) || !! ( tile && tile.classList.contains( 'is-open' ) ) );
		}
		function apply( next ) {
			minus();
			if ( next === mode ) return;
			if ( badge ) badge.classList.toggle( 'is-on', next === 'badge' );
			if ( plus ) plus.classList.toggle( 'is-on', next === 'plus' );
			dot.classList.toggle( 'is-on', next === 'dot' || next === 'link' );
			dot.classList.toggle( 'is-link', next === 'link' );
			root.classList.toggle( 'gr-has-cursor', !! next );   // native cursor hidden only while ours shows
			mode = next;
		}
		function frame( now ) {
			var dt = Math.min( 50, now - ( lt || now ) ); lt = now;
			var k = 1 - Math.exp( -dt / 45 );
			x += ( mx - x ) * k; y += ( my - y ) * k;
			var tr = 'translate3d(' + x.toFixed( 1 ) + 'px,' + y.toFixed( 1 ) + 'px,0)';
			dot.style.transform = tr;
			if ( badge ) badge.style.transform = tr;
			if ( plus ) plus.style.transform = tr;
			var sy = window.scrollY;
			if ( sy !== lastY ) { settle = now; apply( pick() ); }   // the page moved under a still pointer
			if ( spin ) { rot += ( sy - lastY ) * 0.35; spin.style.transform = 'rotate(' + rot.toFixed( 1 ) + 'deg)'; }
			lastY = sy;
			var moving = Math.abs( mx - x ) > .1 || Math.abs( my - y ) > .1 || now - settle < 300;
			raf = ( inside && moving ) ? requestAnimationFrame( frame ) : 0;
			if ( ! raf ) lt = 0;
		}
		function wake() { if ( ! raf ) raf = requestAnimationFrame( frame ); }
		window.addEventListener( 'mousemove', function ( e ) {
			mx = e.clientX; my = e.clientY;
			if ( ! inside ) { inside = true; x = mx; y = my; }
			apply( pick() );
			wake();
		}, { passive: true } );
		window.addEventListener( 'scroll', function () { if ( inside ) { settle = performance.now(); wake(); } }, { passive: true } );
		document.addEventListener( 'mouseout', function ( e ) { if ( ! e.relatedTarget ) { inside = false; apply( '' ); } } );   // left the window
		window.addEventListener( 'blur', function () { inside = false; apply( '' ); } );
		document.addEventListener( 'gr:tile', function () { apply( pick() ); minus(); } );   // a slide opened or closed under the pointer
		document.addEventListener( 'click', function ( e ) { if ( e.target.closest && e.target.closest( 'details.gr-acc' ) ) { setTimeout( minus, 0 ); setTimeout( function () { apply( pick() ); }, 950 ); } } );   // the layout shifts under a still pointer while it opens or closes
		// Touch on a hybrid device: hand back to the native behaviour.
		window.addEventListener( 'pointerdown', function ( e ) { if ( e.pointerType && e.pointerType !== 'mouse' ) { inside = false; apply( '' ); } }, { passive: true } );
	}
	/* ---------- Slides: a click (or tap) grows a light grey circle over the image, from the click point, and the
	   case intro fades in on it. Click again to close; moving the slide out of view closes it too. One open at a time. ---------- */
	( function () {
		var sl = document.querySelector( '.gr-slider' );
		if ( ! sl ) return;
		var GROW = 550, EASE = 'cubic-bezier(.45, 0, .15, 1)', open = null;
		var animate = !! Element.prototype.animate && ! reduce;
		function fire() { document.dispatchEvent( new CustomEvent( 'gr:tile' ) ); }
		function circle( r, x, y ) { return 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'; }
		function radius( w, h, x, y ) { return Math.ceil( Math.hypot( Math.max( x, w - x ), Math.max( y, h - y ) ) ) + 2; }
		/* The colour is a disc that scales up from the click point (transform only, on its own layer the whole time), clipped
		   by the tile. Nothing swaps or re-rasterises when it lands: the earlier clip-path circle switched layers at the end,
		   which made the slide flicker now and then. */
		function close( tile ) {
			var o = tile.__grIntro;
			if ( ! o ) return;
			tile.__grIntro = null;
			tile.classList.remove( 'is-open', 'is-covered' );
			if ( open === tile ) open = null;
			fire();
			if ( o.an ) o.an.cancel();
			if ( ! animate ) { o.el.remove(); return; }
			o.el.classList.remove( 'is-on' );
			var an = o.disc.animate( [ { transform: 'scale(1)' }, { transform: 'scale(0)' } ], { duration: GROW, easing: EASE, delay: 120, fill: 'both' } );
			an.onfinish = function () { o.el.remove(); };
		}
		function show( tile, cx, cy ) {
			var media = tile.querySelector( '.gr-tile__media' ), title = tile.querySelector( '[data-intro]' );
			if ( ! media || ! title ) return;
			if ( open ) close( open );
			var b = media.getBoundingClientRect();
			var x = cx == null ? b.width / 2 : Math.min( Math.max( cx - b.left, 0 ), b.width );
			var y = cy == null ? b.height / 2 : Math.min( Math.max( cy - b.top, 0 ), b.height );
			var r = radius( b.width, b.height, x, y );
			var el = document.createElement( 'div' );
			el.className = 'gr-tile__intro';
			el.innerHTML = '<span class="gr-tile__disc" aria-hidden="true"></span><p></p>';
			var disc = el.firstChild;
			disc.style.cssText = 'left:' + ( x - r ) + 'px;top:' + ( y - r ) + 'px;width:' + ( 2 * r ) + 'px;height:' + ( 2 * r ) + 'px';
			el.querySelector( 'p' ).textContent = title.getAttribute( 'data-intro' );
			var facts = []; try { facts = JSON.parse( title.getAttribute( 'data-facts' ) || '[]' ); } catch ( err ) {}
			if ( facts.length ) {
				var dl = document.createElement( 'dl' );
				facts.forEach( function ( f ) {
					var dt = document.createElement( 'dt' ), dd = document.createElement( 'dd' );
					dt.textContent = f[ 0 ]; dd.textContent = f[ 1 ];
					dl.appendChild( dt ); dl.appendChild( dd );
				} );
				el.appendChild( dl );
			}
			media.appendChild( el );
			var o = { el: el, disc: disc, an: null };
			tile.__grIntro = o;
			tile.classList.add( 'is-open' );
			open = tile;
			fire();
			if ( ! animate ) { tile.classList.add( 'is-covered' ); el.classList.add( 'is-on' ); return; }
			o.an = disc.animate( [ { transform: 'scale(0)' }, { transform: 'scale(1)' } ], { duration: GROW, easing: EASE, fill: 'both' } );
			o.an.onfinish = function () {
				if ( tile.__grIntro !== o ) return;
				o.an = null;
				tile.classList.add( 'is-covered' );   // the slide's own picture, animation or video stops painting under the colour
				el.classList.add( 'is-on' );
			};
		}
		sl.addEventListener( 'click', function ( e ) {
			var tile = e.target.closest( '.gr-tile' );
			if ( ! tile || e.target.closest( 'a, button' ) ) return;
			if ( ! tile.querySelector( '[data-intro]' ) ) {   // intro switched off (home-page.php): the slide opens its case page
				var link = tile.querySelector( '.gr-tile__title a[href]' );
				if ( ! link ) return;
				if ( e.metaKey || e.ctrlKey || e.shiftKey ) { window.open( link.href, '_blank' ); return; }
				link.dispatchEvent( new MouseEvent( 'click', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, view: window } ) );   // through the link, so the page transition grows from the click point
				return;
			}
			if ( tile.classList.contains( 'is-open' ) ) close( tile );
			else show( tile, e.detail ? e.clientX : null, e.detail ? e.clientY : null );
		} );
		// Moved to another slide: the open one closes once less than half of it is still in the slider.
		sl.addEventListener( 'scroll', function () {
			if ( ! open ) return;
			var s = sl.getBoundingClientRect(), r = open.getBoundingClientRect();
			var seen = Math.min( r.right, s.right ) - Math.max( r.left, s.left );
			if ( seen < r.width / 2 ) close( open );
		}, { passive: true } );
	} )();

	/* ---------- Slider pointer movement ----------
	   'edge':   the closer the pointer is to the left or right edge, the faster the slider scrolls that way; the middle rests.
	             Speed ramps up with an ease curve to a cap, and starts and stops are smoothed. Stops where it is when the pointer leaves.
	   'scroll': the pointer position across the slider maps to the scroll position (left edge = first tile, right edge = last).
	   'drift':  the tiles only lean a little (up to DRIFT px) on top of the real scroll, and ease back when the pointer leaves.
	   Change POINTER_MODE to switch, or set it to '' to turn both off. */
	( function () {
		var POINTER_MODE = 'edge', DRIFT = 48, EDGE = .14;   // EDGE: dead zone at each side, so the first and last tile are easy to reach
		var DEAD = .2, EDGE_VMAX = 1100, EDGE_TAU = .4, ACC_FROM = .45, ACC_TO = 2, ACC_TIME = 3.5;   // dwell acceleration: speed factor goes from ACC_FROM to ACC_TO over ACC_TIME seconds spent on one side
		var STIFF = 3.2, VMAX = 1400;   // scroll mode: spring stiffness (rad/s, lower = slower catch-up) and top speed (px/s)
		var sl = document.querySelector( '.gr-slider' );
		if ( ! POINTER_MODE || ! sl || reduce || ! window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches ) return;

		if ( POINTER_MODE === 'drift' ) {
			var target = 0, cur = 0, raf = 0, lt = 0;
			var frame = function ( now ) {
				var dt = Math.min( 50, now - ( lt || now ) ); lt = now;
				cur += ( target - cur ) * ( 1 - Math.exp( -dt / 260 ) );
				sl.style.setProperty( '--gr-drift', cur.toFixed( 2 ) + 'px' );
				if ( ! target && Math.abs( cur ) < .3 ) cur = 0;
				if ( Math.abs( target - cur ) > .05 ) raf = requestAnimationFrame( frame );
				else { raf = 0; lt = 0; if ( ! target ) sl.style.removeProperty( '--gr-drift' ); }
			};
			var go = function () { if ( ! raf ) raf = requestAnimationFrame( frame ); };
			sl.addEventListener( 'pointermove', function ( e ) {
				if ( e.pointerType !== 'mouse' || sl.classList.contains( 'is-dragging' ) ) { target = 0; go(); return; }
				var r = sl.getBoundingClientRect();
				target = -( ( e.clientX - r.left ) / r.width - .5 ) * 2 * DRIFT;
				go();
			} );
			sl.addEventListener( 'pointerleave', function () { target = 0; go(); } );
			return;
		}

		if ( POINTER_MODE === 'edge' ) {
			var px = 0, inside = false, run = false, v = 0, rafE = 0, ltE = 0, lx = -1, dwell = 0, dir = 0;
			var frameE = function ( now ) {
				var dt = Math.min( .05, ( now - ( ltE || now ) ) / 1000 ); ltE = now;
				var max = sl.scrollWidth - sl.clientWidth, goalV = 0;
				if ( inside && run ) {
					var off = px - .5, a = Math.abs( off ), s = Math.min( 1, Math.max( 0, ( a - DEAD ) / ( .5 - DEAD ) ) );
					if ( Math.sign( off ) !== dir ) { dir = Math.sign( off ); dwell = 0; }
					var q = Math.min( 1, dwell / ACC_TIME ); dwell += dt;
					goalV = Math.sign( off ) * EDGE_VMAX * ( ACC_FROM + ( ACC_TO - ACC_FROM ) * q * q * ( 3 - 2 * q ) ) * s * s * ( 3 - 2 * s );   // smoothstep ease: gentle near the dead zone, full at the edge
				}
				if ( ! goalV ) { dwell = 0; dir = 0; }   // left the side (or back in the middle): start slow again
				v += ( goalV - v ) * ( 1 - Math.exp( -dt / EDGE_TAU ) );   // smoothed speed: gentle starts and stops
				var pos = sl.scrollLeft, next = pos + v * dt;
				var room = v > 0 ? max - pos : pos, soft = Math.min( 1, room / 180 );   // slow down into the ends, no jolt
				if ( v ) next = pos + v * dt * Math.max( .05, soft * soft );
				next = Math.min( max, Math.max( 0, next ) );
				sl.scrollLeft = next;
				if ( ( next <= 0 && v < 0 ) || ( next >= max && v > 0 ) ) v = 0;
				if ( inside && run || Math.abs( v ) > 3 ) rafE = requestAnimationFrame( frameE );
				else { rafE = 0; ltE = 0; v = 0; }
			};
			var kick = function () { if ( ! rafE ) rafE = requestAnimationFrame( frameE ); };
			sl.addEventListener( 'pointerenter', function ( e ) { if ( e.pointerType === 'mouse' ) { inside = true; lx = e.clientX; run = false; } } );
			sl.addEventListener( 'pointermove', function ( e ) {
				if ( e.pointerType !== 'mouse' ) return;
				var r = sl.getBoundingClientRect();
				px = ( e.clientX - r.left ) / r.width;
				inside = true;
				if ( e.buttons || sl.classList.contains( 'is-dragging' ) || sl.classList.contains( 'is-gliding' ) ) { run = false; return; }
				if ( ! run && Math.abs( e.clientX - lx ) < 4 ) return;   // wheel/buttons/keys paused it: resume only on a real pointer movement
				run = true; lx = e.clientX;
				kick();
			} );
			sl.addEventListener( 'pointerleave', function () { inside = false; kick(); } );
			[ 'wheel', 'pointerdown', 'keydown', 'touchstart' ].forEach( function ( ev ) { sl.addEventListener( ev, function () { run = false; v = 0; }, { passive: true } ); } );
			document.querySelectorAll( '.gr-slider-btn' ).forEach( function ( b ) { b.addEventListener( 'click', function () { run = false; v = 0; } ); } );
			return;
		}

		// 'scroll': a critically damped spring toward the pointer's target, with a speed cap. Time-based, so it
		// feels the same at any refresh rate: it eases in, never whips across, and eases out into the stop.
		var goal = 0, pos = 0, vel = 0, raf2 = 0, lt2 = 0, active = false, lastX = -1;
		function frame2( now ) {
			var dt = Math.min( .05, ( now - ( lt2 || now ) ) / 1000 ); lt2 = now;
			if ( ! active ) { raf2 = 0; lt2 = 0; vel = 0; return; }
			var max = sl.scrollWidth - sl.clientWidth, g = Math.min( goal, max );
			pos = sl.scrollLeft;
			var steps = Math.max( 1, Math.ceil( dt / .008 ) ), h = dt / steps;
			for ( var k = 0; k < steps; k++ ) {
				vel += ( STIFF * STIFF * ( g - pos ) - 2 * STIFF * vel ) * h;
				vel = Math.max( -VMAX, Math.min( VMAX, vel ) );
				pos += vel * h;
			}
			sl.scrollLeft = pos;
			if ( Math.abs( g - pos ) < .6 && Math.abs( vel ) < 8 ) { sl.scrollLeft = g; active = false; raf2 = 0; lt2 = 0; vel = 0; return; }
			raf2 = requestAnimationFrame( frame2 );
		}
		sl.addEventListener( 'pointermove', function ( e ) {
			if ( e.pointerType !== 'mouse' || e.buttons || sl.classList.contains( 'is-dragging' ) || sl.classList.contains( 'is-gliding' ) ) return;
			if ( lastX >= 0 && Math.abs( e.clientX - lastX ) < 4 ) return;   // ignore micro-jitter so a still pointer never fights the buttons or the wheel
			lastX = e.clientX;
			var r = sl.getBoundingClientRect();
			var t = Math.min( 1, Math.max( 0, ( ( e.clientX - r.left ) / r.width - EDGE ) / ( 1 - 2 * EDGE ) ) );
			goal = t * ( sl.scrollWidth - sl.clientWidth );
			if ( ! active ) vel = 0;
			active = true;
			if ( ! raf2 ) raf2 = requestAnimationFrame( frame2 );
		} );
		// Wheel, drag, keys and the arrow buttons take over; the pointer takes back control on its next real movement.
		[ 'wheel', 'pointerdown', 'keydown', 'touchstart' ].forEach( function ( ev ) { sl.addEventListener( ev, function () { active = false; lastX = -1; }, { passive: true } ); } );
		var buttons = document.querySelectorAll( '.gr-slider-btn' );
		buttons.forEach( function ( b ) { b.addEventListener( 'click', function () { active = false; lastX = -1; } ); } );
	} )();
} )();
