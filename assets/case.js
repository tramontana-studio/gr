/* Case study modules: the same scroll reveals as the homepage (blur-in, word by word),
   staggered inside each module. Section labels, slider tiles and Contact are handled by motion.js. */
( function () {
	var mods = document.querySelectorAll( '.gr-m' );
	if ( ! mods.length ) return;
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	document.documentElement.classList.add( 'gr-js' );

	/* Words: title, intro text and statements fade up one after another */
	function splitWords( root, start ) {
		var n = start;
		( function walk( node ) {
			Array.prototype.slice.call( node.childNodes ).forEach( function ( child ) {
				if ( child.nodeType === 3 ) {
					var frag = document.createDocumentFragment();
					child.textContent.split( /(\s+)/ ).forEach( function ( part ) {
						if ( ! part ) return;
						if ( /^\s+$/.test( part ) ) { frag.appendChild( document.createTextNode( ' ' ) ); return; }
						var w = document.createElement( 'span' );
						w.className = 'gr-w';
						w.style.setProperty( '--i', n++ );
						w.textContent = part;
						frag.appendChild( w );
					} );
					node.replaceChild( frag, child );
				} else if ( child.nodeType === 1 && child.tagName !== 'BR' ) {
					walk( child );
				}
			} );
		} )( root );
		return n;
	}

	var items = [];
	var WORDS = '.gr-m-intro__title, .gr-m-quote__text';
	var ITEMS = [
		'.gr-m-intro__text', '.gr-m-fact',
		'.gr-m .gr-ph',
		'.gr-m-text > *', '.gr-m-split__title', '.gr-m-split__body > *', '.gr-m-quote__cite',
		'.gr-m-film__caption', '.gr-m-awards__label', '.gr-m-awards__text', '.gr-m-stagger > p',
		'.gr-next__link'
	].join( ',' );

	if ( ! reduce ) {
		document.querySelectorAll( WORDS ).forEach( function ( el ) {
			splitWords( el, 0 );
			el.setAttribute( 'data-words', '' );
			items.push( el );
		} );
	}
	// Stagger counts from the start of each module, so long pages don't build up delay.
	mods.forEach( function ( m ) {
		var i = 0;
		m.querySelectorAll( ITEMS ).forEach( function ( el ) {
			if ( el.closest( '.gr-tile' ) ) return;   // slider tiles: motion.js
			el.setAttribute( 'data-reveal', '' );
			el.style.setProperty( '--gr-delay', Math.min( i++ * 0.07, 0.42 ) + 's' );
			items.push( el );
		} );
	} );
	var next = document.querySelector( '.gr-next__link' );
	if ( next && items.indexOf( next ) < 0 ) { next.setAttribute( 'data-reveal', '' ); items.push( next ); }

	if ( ! ( 'IntersectionObserver' in window ) || reduce ) {
		items.forEach( function ( el ) { el.classList.add( 'is-in' ); } );
		return;
	}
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
