/* Case study modules: the same scroll reveals as the homepage (blur-in, word by word),
   staggered inside each module. Section labels, slider tiles and Contact are handled by motion.js. */
( function () {
	var mods = document.querySelectorAll( '.gr-m' );
	// Arriving through the push: the head script holds the page (all but the title) hidden until the
	// copy below has been split and set to its "before" state, so it never flashes up and then vanishes.
	function release() { document.documentElement.classList.remove( 'gr-push-hold' ); }
	if ( ! mods.length ) { release(); return; }
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	document.documentElement.classList.add( 'gr-js' );

	/* Words: title, intro text and statements fade up one after another */
	// Same runtime splitter as the homepage (motion.js loads first and shares it).
	var splitWords = window.grSplitWords || function ( root, start ) { return start; };

	var items = [];
	/* Text: every piece of copy animates in word by word, exactly like the Contact section
	   (same .gr-w styles in site.css). Each block starts its own stagger when it scrolls in. */
	var WORDS = [
		'.gr-m-intro__title', '.gr-m-quote__text', '.gr-m-intro__text', '.gr-m-fact',
		'.gr-m-text > *', '.gr-m-split__title', '.gr-m-split__body > *', '.gr-m-quote__cite',
		'.gr-m-film__caption > *', '.gr-m-awards__text > *', '.gr-m-stagger > p', '.gr-next__title'
	].join( ',' );
	/* Media and small mono labels keep the block reveal, like the homepage section labels */
	var ITEMS = '.gr-m .gr-ph, .gr-m-awards__label';

	document.querySelectorAll( WORDS ).forEach( function ( el ) {
		if ( el.closest( '.gr-tile' ) ) return;
		if ( ! reduce ) splitWords( el, 0 );
		el.setAttribute( 'data-words', '' );
		items.push( el );
	} );
	// Stagger counts from the start of each module, so long pages don't build up delay.
	mods.forEach( function ( m ) {
		var i = 0;
		m.querySelectorAll( ITEMS ).forEach( function ( el ) {
			if ( el.closest( '.gr-tile' ) || el.classList.contains( 'gr-clone' ) ) return;   // slider tiles: motion.js
			el.setAttribute( 'data-reveal', '' );
			el.style.setProperty( '--gr-delay', Math.min( i++ * 0.07, 0.42 ) + 's' );
			items.push( el );
		} );
	} );

	if ( ! ( 'IntersectionObserver' in window ) || reduce ) {
		items.forEach( function ( el ) { el.classList.add( 'is-in' ); } );
		release();
		return;
	}
	release();
	var io = new IntersectionObserver( function ( entries ) {
		entries.forEach( function ( en ) {
			if ( en.isIntersecting ) { en.target.classList.add( 'is-in' ); return; }
			// Replays when scrolled back past from below, like the homepage.
			var below = en.rootBounds && en.boundingClientRect.top >= en.rootBounds.bottom;
			if ( below ) en.target.classList.remove( 'is-in' );
		} );
	}, { rootMargin: '0px 0px -8% 0px', threshold: 0 } );
	function begin() { items.forEach( function ( el ) { io.observe( el ); } ); }
	if ( window.__grReady === false ) window.addEventListener( 'gr:ready', begin, { once: true } );
	else begin();
} )();

/* Phone screens on phones: an endless centred carousel that moves on every 3 s (like the live site).
   Copies of the screens sit before and after the originals; after each move the track jumps
   back into the middle set without animation, so it never runs out. Swiping still works;
   autoplay waits while a finger is down and only runs while the carousel is on screen. */
( function () {
	var mq = window.matchMedia( '(max-width: 767px)' );
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var rows = Array.prototype.filter.call( document.querySelectorAll( '.gr-m-screens__row' ), function ( r ) {
		return r.querySelectorAll( ':scope > .is-style-phone' ).length > 1;
	} );
	if ( ! rows.length ) return;

	rows.forEach( function ( row ) {
		var ready = false, timer = 0, visible = false, touching = false, settleT = 0;
		var items = Array.prototype.slice.call( row.children );
		var n = items.length;

		function clone( el ) {
			var c = el.cloneNode( true );
			c.classList.add( 'gr-clone', 'is-in' );
			c.removeAttribute( 'data-reveal' );
			c.setAttribute( 'aria-hidden', 'true' );
			return c;
		}
		function step() {
			var a = row.children[ 0 ].getBoundingClientRect(), b = row.children[ 1 ].getBoundingClientRect();
			return b.left - a.left;
		}
		function index() { return Math.round( row.scrollLeft / step() ); }
		function jumpTo( i ) { row.scrollTo( { left: i * step(), behavior: 'instant' } ); }
		function recentre() {
			var i = index();
			if ( i < n ) jumpTo( i + n );
			else if ( i >= 2 * n ) jumpTo( i - n );
		}
		function setup() {
			if ( ready ) return;
			ready = true;
			var before = document.createDocumentFragment(), after = document.createDocumentFragment();
			items.forEach( function ( el ) { before.appendChild( clone( el ) ); after.appendChild( clone( el ) ); } );
			row.insertBefore( before, row.firstChild );
			row.appendChild( after );
			jumpTo( n );
		}
		function tick() {
			if ( ! mq.matches || ! visible || touching || document.hidden ) return;
			row.scrollTo( { left: ( index() + 1 ) * step(), behavior: 'smooth' } );
		}
		function start() { stop(); if ( ! reduce ) timer = setInterval( tick, 3000 ); }
		function stop() { clearInterval( timer ); timer = 0; }

		row.addEventListener( 'scroll', function () {
			clearTimeout( settleT );
			settleT = setTimeout( function () { if ( ready && mq.matches ) recentre(); }, 120 );
		}, { passive: true } );
		row.addEventListener( 'touchstart', function () { touching = true; stop(); }, { passive: true } );
		row.addEventListener( 'touchend', function () { touching = false; start(); }, { passive: true } );

		if ( 'IntersectionObserver' in window ) {
			new IntersectionObserver( function ( en ) { visible = en[ 0 ].isIntersecting; }, { threshold: 0.5 } ).observe( row );
		} else {
			visible = true;
		}
		function apply() {
			if ( mq.matches ) { setup(); jumpTo( n ); start(); } else { stop(); }
		}
		( mq.addEventListener ? mq.addEventListener( 'change', apply ) : mq.addListener( apply ) );
		apply();
	} );
} )();

/* Next project: clicking the strip, or scrolling on once the bottom of the page is reached, pushes the
   page up until the strip's title sits exactly where the next page's title will be; everything else fades
   to white. Then the next page opens already in that state: no wipe, no fade, the title in place
   (head script in functions.php reads the "gr-push" flag). The next page is prefetched when the strip
   comes near, so the hand-over is quick. New tabs and back/forward work like a normal link. */
( function () {
	var sec = document.querySelector( '.gr-next' );
	var link = sec && sec.querySelector( '.gr-next__link a' );
	var title = sec && sec.querySelector( '.gr-next__title' );
	if ( ! link || ! title ) return;
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var url = new URL( link.href, location.href );
	var busy = false, anims = [];

	// Prefetch the next page once the strip is within a screen of the viewport.
	function prefetch() {
		if ( prefetch.done ) return;
		prefetch.done = true;
		if ( HTMLScriptElement.supports && HTMLScriptElement.supports( 'speculationrules' ) ) {
			var s = document.createElement( 'script' );
			s.type = 'speculationrules';
			s.textContent = JSON.stringify( { prefetch: [ { source: 'list', urls: [ url.href ] } ] } );
			document.head.appendChild( s );
		} else {
			var l = document.createElement( 'link' );
			l.rel = 'prefetch'; l.href = url.href;
			document.head.appendChild( l );
		}
	}
	if ( 'IntersectionObserver' in window ) {
		var pio = new IntersectionObserver( function ( en ) { if ( en[ 0 ].isIntersecting ) { prefetch(); pio.disconnect(); } }, { rootMargin: '100% 0px' } );
		pio.observe( sec );
	}

	function go() {
		try { sessionStorage.setItem( 'gr-push', JSON.stringify( { t: Date.now(), path: url.pathname } ) ); } catch ( err ) {}
		location.href = url.href;
	}
	// The next page's title top: the case intro's top padding (shared --gr-intro-top), below the admin bar if any.
	function targetTop() {
		var probe = document.createElement( 'div' );
		probe.style.cssText = 'position:absolute;visibility:hidden;padding-top:var(--gr-intro-top)';
		document.body.appendChild( probe );
		var top = parseFloat( getComputedStyle( probe ).paddingTop ) || 0;
		probe.remove();
		return top + ( parseFloat( getComputedStyle( document.documentElement ).marginTop ) || 0 );
	}
	function push() {
		if ( busy ) return;
		busy = true;
		prefetch();
		var dy = title.getBoundingClientRect().top - targetTop();
		if ( reduce || ! Element.prototype.animate ) { go(); return; }
		var DUR = Math.round( Math.min( 1100, Math.max( 700, Math.abs( dy ) * 1.2 ) ) ), EASE = 'cubic-bezier(.65, 0, .35, 1)';
		title.style.transition = 'none'; title.style.color = 'inherit';   // no hover grey on the way
		var last = null;
		// Everything but the fixed header moves up together…
		Array.prototype.forEach.call( sec.parentNode.children, function ( el ) {
			if ( el.querySelector( '.gr-header' ) || el.classList.contains( 'gr-header' ) || el.tagName === 'SCRIPT' ) return;
			var a = el.animate( [ { transform: 'translateY(0)' }, { transform: 'translateY(' + ( -dy ) + 'px)' } ], { duration: DUR, easing: EASE, fill: 'forwards' } );
			anims.push( a );
			if ( el === sec ) last = a;
			// …and everything but the strip's title fades to white.
			if ( el !== sec ) anims.push( el.animate( [ { opacity: 1 }, { opacity: 0 } ], { duration: DUR * 0.55, easing: 'ease-out', fill: 'forwards' } ) );
		} );
		sec.querySelectorAll( '.gr-section-label, .gr-next__arrow' ).forEach( function ( el ) {
			anims.push( el.animate( [ { opacity: 1 }, { opacity: 0 } ], { duration: DUR * 0.4, easing: 'ease-out', fill: 'forwards' } ) );
		} );
		( last || anims[ 0 ] ).onfinish = go;
	}

	// Click: capture phase, so it runs before the circle wipe in transition.js, which then skips the click.
	document.addEventListener( 'click', function ( e ) {
		if ( ! e.target.closest || e.target.closest( '.gr-next' ) !== sec ) return;
		if ( e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ) return;
		e.preventDefault();
		push();
	}, true );

	/* Scrolling on at the bottom: once the page has rested at its end for a moment (so the momentum of the
	   scroll that got there doesn't count), a further deliberate scroll down (wheel, trackpad or a finger
	   dragging up) starts the push. The arrow leans forward while it builds up. */
	var WHEEL_NEED = 260, TOUCH_NEED = 90, REST = 450;
	var atEnd = 0, built = 0, decay = 0, touchY = null;
	function atBottom() { return innerHeight + scrollY >= document.documentElement.scrollHeight - 4; }
	function lean( p ) {
		var arrow = sec.querySelector( '.gr-next__arrow' );
		if ( arrow ) arrow.style.translate = p ? ( p * 0.5 ).toFixed( 3 ) + 'em 0' : '';
	}
	function build( amount, need ) {
		if ( busy ) return;
		if ( ! atBottom() ) { atEnd = 0; built = 0; lean( 0 ); return; }
		var now = Date.now();
		if ( ! atEnd ) { atEnd = now; return; }
		if ( now - atEnd < REST ) return;
		built += amount;
		lean( Math.min( built / need, 1 ) );
		clearTimeout( decay );
		decay = setTimeout( function () { built = 0; lean( 0 ); }, 600 );   // a pause resets it
		if ( built >= need ) { clearTimeout( decay ); push(); }
	}
	window.addEventListener( 'scroll', function () { if ( ! atBottom() ) { atEnd = 0; built = 0; lean( 0 ); } else if ( ! atEnd ) atEnd = Date.now(); }, { passive: true } );
	window.addEventListener( 'wheel', function ( e ) {
		if ( e.deltaY <= 0 ) { built = 0; lean( 0 ); return; }
		build( e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY, WHEEL_NEED );
	}, { passive: true } );
	window.addEventListener( 'touchstart', function ( e ) { touchY = e.touches[ 0 ].clientY; built = 0; }, { passive: true } );
	window.addEventListener( 'touchmove', function ( e ) {
		if ( touchY === null ) return;
		var y = e.touches[ 0 ].clientY, d = touchY - y;
		touchY = y;
		if ( d > 0 ) build( d, TOUCH_NEED );
	}, { passive: true } );
	window.addEventListener( 'touchend', function () { touchY = null; }, { passive: true } );

	// Back from the next page (bfcache): put this page back as it was.
	window.addEventListener( 'pageshow', function ( e ) {
		if ( ! e.persisted ) return;
		busy = false; atEnd = 0; built = 0; lean( 0 );
		anims.forEach( function ( a ) { a.cancel(); } );
		anims = [];
		title.style.transition = ''; title.style.color = '';
	} );
} )();


/* Scrolling tablet screen (Rolf Benz): the tall page screenshot scrolls down like a thumb on glass (short flicks that
   decelerate, with small reading pauses), rests at the end, then scrolls back up and rests. Starts 2 s after it comes into view; runs only while visible. */
( function () {
	var boxes = document.querySelectorAll( '.gr-scrollshot' );
	if ( ! boxes.length ) return;
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	if ( reduce ) return;
	// Down: share of the page per flick, flick seconds, pause after it. Up: fewer, longer, smoother moves.
	var DOWN = [ [ .09, 1.5, .5 ], [ .12, 1.8, .9 ], [ .10, 1.5, .4 ], [ .13, 1.9, .8 ], [ .08, 1.4, .6 ], [ .14, 2.0, 1.0 ], [ .11, 1.6, .5 ], [ .09, 1.4, .7 ], [ .14, 1.9, 0 ] ];
	var UP = [ [ .25, 2.2, .15 ], [ .22, 2.0, .15 ], [ .20, 1.9, .15 ], [ .18, 1.8, .15 ], [ .15, 1.7, 0 ] ];
	var END_REST = 1.2, TOP_REST = 1.2, START_DELAY = 2000;
	function outQuart( t ) { return 1 - Math.pow( 1 - t, 4 ); }
	function inOut( t ) { return t < .5 ? 4 * t * t * t : 1 - Math.pow( -2 * t + 2, 3 ) / 2; }
	// One loop as a list of { t0, t1, from, to, ease } on a 0..1 position scale.
	function timeline() {
		var segs = [], t = 0, pos = 0;
		DOWN.forEach( function ( d ) { segs.push( { t0: t, t1: t + d[ 1 ], from: pos, to: pos + d[ 0 ], ease: outQuart } ); t += d[ 1 ] + d[ 2 ]; pos += d[ 0 ]; } );
		t += END_REST;
		UP.forEach( function ( d ) { segs.push( { t0: t, t1: t + d[ 1 ], from: pos, to: pos - d[ 0 ], ease: inOut } ); t += d[ 1 ] + d[ 2 ]; pos -= d[ 0 ]; } );
		return { segs: segs, total: t + TOP_REST };
	}
	var tl = timeline();
	function at( time ) {
		time = time % tl.total;
		var p = 0;
		for ( var i = 0; i < tl.segs.length; i++ ) {
			var s = tl.segs[ i ];
			if ( time >= s.t1 ) { p = s.to; continue; }
			if ( time >= s.t0 ) p = s.from + ( s.to - s.from ) * s.ease( ( time - s.t0 ) / ( s.t1 - s.t0 ) );
			else p = s.from;
			break;
		}
		return Math.max( 0, Math.min( 1, p ) );
	}
	Array.prototype.forEach.call( boxes, function ( box ) {
		var img = box.querySelector( 'img' ), range = 0, raf = 0, start = 0, visible = false;
		function measure() { range = Math.max( 0, img.offsetHeight - box.clientHeight ); }
		function frame( now ) {
			if ( ! start ) start = now + START_DELAY;   // waits 2 s after it scrolls into view
			img.style.transform = 'translate3d(0,' + ( -at( Math.max( 0, now - start ) / 1000 ) * range ).toFixed( 1 ) + 'px,0)';
			raf = requestAnimationFrame( frame );
		}
		function run() { if ( ! raf && visible ) { measure(); start = 0; raf = requestAnimationFrame( frame ); } }
		function halt() { cancelAnimationFrame( raf ); raf = 0; }
		img.addEventListener( 'load', measure );
		window.addEventListener( 'resize', measure );
		new IntersectionObserver( function ( es ) { visible = es[ 0 ].isIntersecting; visible ? run() : halt(); }, { threshold: .25 } ).observe( box );
	} );
} )();
