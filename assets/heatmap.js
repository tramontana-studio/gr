/**
 * Live heat effect. Purely visual: nothing is stored, sent or remembered after the page is left.
 *
 * Where the visitor stays, a small dot appears with a blurred halo around it; the longer they stay, the bigger
 * and hotter the halo gets: it starts blue, then cyan, green, yellow and finally red appear from the centre
 * (classic heatmap colours). Halos blend normally so the colours stay true; the dots and lines keep the
 * difference blend of the cursors. Each new spot is joined to the previous one by a line that draws itself in.
 *   mouse: the pointer rests within 8px for 1s (moving, scrolling or leaving the window ends the spot; after a
 *          page scroll the mouse has to move, by any amount, before the next spot);
 *   touch: touch and hold grows a hotspot under the finger (full after 3s); a quick tap leaves a small blue spot;
 *          any finger movement (scrolling, swiping the slider) makes no spot.
 * Spots are pinned to the page: they scroll with it, but ignore the slider and the accordion.
 * Spots stay until the page is left. The "Delete heatmap" button (left of Contact in the header; bottom left on phones; shown once there is a spot) clears them. Off under prefers-reduced-motion (like the cursors).
 */
( function () {
	if ( ! document.elementFromPoint || ! window.requestAnimationFrame ) return;
	if ( window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) return;

	var MOUSE_MS = 1000, MOUSE_PX = 8;
	var HOLD_MS = 300, TAP_PX = 10;        // touch: a press longer than 300ms without moving 10px is a hold
	var HOLD_FULL = 3000, HOLD_BASE = 35;  // a held hotspot starts ~70px wide (visible around the fingertip), full after 3s
	var FULL_MS = 30000;               // halo keeps growing and darkening for 30s on one spot
	var DOT = 3, HALO = 18, HALO_GROW = 110, LINE_MS = 700, FADE_MS = 600;

	var canvas = document.createElement( 'canvas' );
	canvas.className = 'gr-heat';
	canvas.setAttribute( 'aria-hidden', 'true' );
	var ctx = canvas.getContext( '2d' );
	// Colour layer: halos are drawn as intensity (alpha) at half resolution, then mapped to the colour ramp.
	var HS = 0.5;
	var heat = document.createElement( 'canvas' );
	heat.className = 'gr-heat gr-heat--color';
	heat.setAttribute( 'aria-hidden', 'true' );
	var hctx = heat.getContext( '2d', { willReadFrequently: true } );
	var ramp = ( function () {   // 256 colours: low intensity blue → cyan → green → yellow → red
		var c = document.createElement( 'canvas' ); c.width = 256; c.height = 1;
		var g = c.getContext( '2d' ), grad = g.createLinearGradient( 0, 0, 256, 0 );
		grad.addColorStop( 0.00, '#1f4bff' );
		grad.addColorStop( 0.30, '#1f6bff' );   // a fresh spot peaks around here: blue only
		grad.addColorStop( 0.48, '#00d2ff' );
		grad.addColorStop( 0.62, '#18e06a' );
		grad.addColorStop( 0.78, '#ffe01a' );
		grad.addColorStop( 0.90, '#ff8a00' );
		grad.addColorStop( 1.00, '#ff1e1e' );
		g.fillStyle = grad; g.fillRect( 0, 0, 256, 1 );
		return g.getImageData( 0, 0, 256, 1 ).data;
	} )();
	var spots = [], raf = 0, dpr = 1, settleUntil = 0, btn;

	var haloImg = ( function () {   // one soft white disc, scaled per spot
		var r = 96, c = document.createElement( 'canvas' );
		c.width = c.height = r * 2;
		var g = c.getContext( '2d' ), grad = g.createRadialGradient( r, r, 0, r, r, r );
		grad.addColorStop( 0, 'rgba(255,255,255,1)' );
		grad.addColorStop( 0.35, 'rgba(255,255,255,.55)' );
		grad.addColorStop( 1, 'rgba(255,255,255,0)' );
		g.fillStyle = grad; g.fillRect( 0, 0, c.width, c.height );
		return c;
	} )();

	function start() {
		document.body.appendChild( heat );
		document.body.appendChild( canvas );
		btn = document.createElement( 'p' );
		btn.className = 'gr-heat-clear';
		btn.innerHTML = '<button type="button">Delete heatmap</button>';
		btn.firstChild.addEventListener( 'click', function () {
			var now = performance.now();
			spots.forEach( function ( q ) { q.live = false; if ( ! q.gone ) q.gone = now; } );
			btn.classList.remove( 'is-on' );   // back once the next spot appears
			kick();
		} );
		// Desktop/tablet: in the header, just left of the Contact pill. Phones (≤767px, the 4-column grid): fixed
		// bottom left, since the header has no room. (It cannot stay inside the header there: the header's
		// will-change: transform would make a fixed child stick to the header instead of the screen.)
		var pill = document.querySelector( '.gr-header .gr-pill' ), phone = window.matchMedia( '(max-width: 767px)' );
		function place() {
			var inHeader = pill && ! phone.matches;
			btn.classList.toggle( 'gr-heat-clear--header', !! inHeader );
			btn.classList.toggle( 'gr-heat-clear--phone', ! inHeader && phone.matches );
			if ( inHeader ) pill.parentNode.insertBefore( btn, pill ); else document.body.appendChild( btn );
		}
		place();
		if ( phone.addEventListener ) phone.addEventListener( 'change', place );
		window.addEventListener( 'scroll', kick, { passive: true } );
		window.addEventListener( 'resize', kick );
		if ( window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches ) trackMouse(); else trackTouch();
	}
	// Begin after the page has faded in, so nothing appears on top of the intro.
	if ( window.__grReady ) start(); else window.addEventListener( 'gr:ready', start, { once: true } );

	/* ---------- Spots ---------- */
	// Spots are pinned to the page: they scroll up and down with it, but stay put when the slider slides or
	// the accordion opens (the user's choice).
	// opts: { min, full, base } override the mouse timing and start size (used by touch).
	function addSpot( x, y, already, opts ) {
		var el = document.elementFromPoint( x, y );
		if ( el && el.closest( '#wpadminbar, .gr-heat-clear' ) ) return null;
		var now = performance.now();
		opts = opts || {};
		var s = { px: x + window.scrollX, py: y + window.scrollY, born: now, start: now - already, ms: already, live: true, gone: 0,
			min: opts.min !== undefined ? opts.min : MOUSE_MS, full: opts.full || FULL_MS, base: opts.base || HALO };
		spots.push( s );
		btn.classList.add( 'is-on' );
		kick();
		return s;
	}
	function freeze( s ) {
		if ( ! s || ! s.live ) return;
		s.ms = performance.now() - s.start;
		s.live = false;
		kick();
	}
	function where( s ) { return { x: s.px - window.scrollX, y: s.py - window.scrollY }; }
	function ease( t ) { return 1 - Math.pow( 1 - t, 3 ); }

	/* ---------- Drawing ---------- */
	function kick() { settleUntil = performance.now() + 300; if ( ! raf ) raf = requestAnimationFrame( frame ); }
	function frame() {
		raf = 0;
		var now = performance.now();   // not the rAF stamp: that can be older than a spot born this frame
		var vw = window.innerWidth, vh = window.innerHeight;
		dpr = Math.min( 2, window.devicePixelRatio || 1 );
		if ( canvas.width !== Math.round( vw * dpr ) || canvas.height !== Math.round( vh * dpr ) ) {
			canvas.width = Math.round( vw * dpr ); canvas.height = Math.round( vh * dpr );
		}
		ctx.setTransform( dpr, 0, 0, dpr, 0, 0 );
		ctx.clearRect( 0, 0, vw, vh );
		var hw = Math.ceil( vw * HS ), hh = Math.ceil( vh * HS );
		if ( heat.width !== hw || heat.height !== hh ) { heat.width = hw; heat.height = hh; }
		hctx.setTransform( HS, 0, 0, HS, 0, 0 );
		hctx.clearRect( 0, 0, vw, vh );
		var anyHalo = false;

		spots = spots.filter( function ( s ) { return ! s.gone || now - s.gone < FADE_MS; } );
		var busy = now < settleUntil, pos = spots.map( where );
		function fadeOf( s ) { return s.gone ? Math.max( 0, 1 - ( now - s.gone ) / FADE_MS ) : 1; }

		// Lines: each spot to the one before it, drawing itself in from the older spot.
		ctx.strokeStyle = '#fff';
		ctx.lineWidth = 1;
		ctx.lineCap = 'round';
		for ( var i = 1; i < spots.length; i++ ) {
			var a = pos[ i - 1 ], b = pos[ i ];
			if ( ! a || ! b ) continue;
			var t = Math.min( 1, ( now - spots[ i ].born ) / LINE_MS );
			if ( t < 1 ) busy = true;
			var k = ease( t );
			ctx.globalAlpha = 0.7 * Math.min( fadeOf( spots[ i - 1 ] ), fadeOf( spots[ i ] ) );
			ctx.beginPath();
			ctx.moveTo( a.x, a.y );
			ctx.lineTo( a.x + ( b.x - a.x ) * k, a.y + ( b.y - a.y ) * k );
			ctx.stroke();
		}

		// Halos, then dots.
		for ( var j = 0; j < spots.length; j++ ) {
			var s = spots[ j ], p = pos[ j ];
			if ( s.live || s.gone ) busy = true;
			if ( ! p || p.y < -80 || p.y > vh + 80 ) continue;
			var ms = s.live ? now - s.start : s.ms;
			var g = Math.sqrt( Math.min( 1, Math.max( 0, ( ms - s.min ) / ( s.full - s.min ) ) ) );
			var appear = ease( Math.min( 1, ( now - s.born ) / 400 ) ), f = fadeOf( s );
			var R = ( s.base + HALO_GROW * g ) * ( 0.6 + 0.4 * appear );
			// Peak intensity: ~0.3 (blue) for a fresh spot, up to 1 (red centre) after a long stay.
			hctx.globalAlpha = ( 0.3 + 0.7 * g ) * appear * f;
			hctx.drawImage( haloImg, p.x - R, p.y - R, R * 2, R * 2 );
			anyHalo = true;
			ctx.globalAlpha = f;
			ctx.fillStyle = '#fff';
			ctx.beginPath();
			ctx.arc( p.x, p.y, DOT * appear, 0, Math.PI * 2 );
			ctx.fill();
		}
		if ( anyHalo ) {   // intensity → colour
			var img = hctx.getImageData( 0, 0, hw, hh ), px = img.data;
			for ( var q = 3; q < px.length; q += 4 ) {
				var v = px[ q ];
				if ( ! v ) continue;
				var o = v * 4;
				px[ q - 3 ] = ramp[ o ]; px[ q - 2 ] = ramp[ o + 1 ]; px[ q - 1 ] = ramp[ o + 2 ];
				px[ q ] = Math.min( 215, v * 2.4 );   // soft outer edge, solid-ish core
			}
			hctx.putImageData( img, 0, 0 );
		}
		if ( busy ) raf = requestAnimationFrame( frame );
	}

	/* ---------- Mouse: the pointer rests ---------- */
	function trackMouse() {
		var ox = -1, oy = -1, timer = 0, cur = null;
		var lx = -1, ly = -1, scrolling = false, movedWhileScrolling = false, sT = 0;
		function end() { clearTimeout( timer ); timer = 0; freeze( cur ); cur = null; }
		function arm( x, y ) {
			end();
			ox = x; oy = y;
			timer = setTimeout( function () { if ( ! document.hidden ) cur = addSpot( ox, oy, MOUSE_MS ); }, MOUSE_MS );
		}
		document.addEventListener( 'mousemove', function ( e ) {
			lx = e.clientX; ly = e.clientY;
			// While the page is still gliding (the smooth wheel scroll keeps going after the wheel stops), only
			// remember that the mouse moved; the timer starts once the page has settled (below).
			if ( scrolling ) { movedWhileScrolling = true; return; }
			if ( ox < 0 || Math.abs( lx - ox ) > MOUSE_PX || Math.abs( ly - oy ) > MOUSE_PX ) arm( lx, ly );
		}, { passive: true } );
		// A click counts as the mouse being here (also covers a pointer that never moved since the page loaded).
		document.addEventListener( 'mousedown', function ( e ) {
			lx = e.clientX; ly = e.clientY;
			if ( ! scrolling && ! cur ) arm( lx, ly );
		}, { passive: true } );
		// Only the page scrolling under the pointer ends the spot. A pointer that stayed completely still while the
		// page scrolled makes no new dot (the user's choice); one that moved meanwhile gets its timer as soon as the
		// page settles, and after a scroll any movement at all, even a pixel, starts the timer again.
		// The slider sliding underneath does not matter (no capture: its scroll events never reach here).
		window.addEventListener( 'scroll', function () {
			clearTimeout( timer ); timer = 0;
			freeze( cur ); cur = null;
			scrolling = true;
			clearTimeout( sT );
			sT = setTimeout( function () {
				scrolling = false;
				ox = oy = -1;
				if ( movedWhileScrolling && lx >= 0 ) arm( lx, ly );
				movedWhileScrolling = false;
			}, 180 );
		}, { passive: true } );
		document.documentElement.addEventListener( 'mouseleave', function () { end(); ox = oy = lx = ly = -1; } );
		document.addEventListener( 'visibilitychange', function () { if ( document.hidden ) end(); } );
	}

	/* ---------- Touch: hold to grow a hotspot, tap for a small one ---------- */
	function trackTouch() {
		var x0 = 0, y0 = 0, t0 = 0, holdT = 0, cur = null, pressing = false;
		// Long-pressing a link or image would open the phone's own menu (preview, save image) and select text;
		// switched off on touch screens so the hold can grow its hotspot. A normal tap still follows links.
		document.documentElement.classList.add( 'gr-heat-touch' );
		document.addEventListener( 'contextmenu', function ( e ) { if ( pressing || cur ) e.preventDefault(); } );
		function cancel() { clearTimeout( holdT ); holdT = 0; freeze( cur ); cur = null; pressing = false; }
		document.addEventListener( 'touchstart', function ( e ) {
			cancel();
			if ( e.touches.length !== 1 || e.target.closest( '.gr-heat-clear, #wpadminbar' ) ) return;
			var t = e.touches[ 0 ];
			x0 = t.clientX; y0 = t.clientY; t0 = performance.now(); pressing = true;
			holdT = setTimeout( function () {
				holdT = 0;
				cur = addSpot( x0, y0, 0, { min: 0, full: HOLD_FULL, base: HOLD_BASE } );
			}, HOLD_MS );
		}, { passive: true } );
		document.addEventListener( 'touchmove', function ( e ) {
			if ( ! pressing ) return;
			var t = e.touches[ 0 ];
			if ( Math.abs( t.clientX - x0 ) > TAP_PX || Math.abs( t.clientY - y0 ) > TAP_PX ) cancel();   // a scroll or swipe
		}, { passive: true } );
		document.addEventListener( 'touchend', function () {
			if ( ! pressing ) return;
			if ( holdT && performance.now() - t0 < HOLD_MS ) {   // quick tap: small blue spot, done growing
				clearTimeout( holdT ); holdT = 0;
				var s = addSpot( x0, y0, 0, { min: 0, full: HOLD_FULL } );
				freeze( s );
			}
			cancel();
		}, { passive: true } );
		document.addEventListener( 'touchcancel', cancel, { passive: true } );
		document.addEventListener( 'visibilitychange', function () { if ( document.hidden ) cancel(); } );
	}
} )();
