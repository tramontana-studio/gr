/* Vimeo films that sit side by side (e.g. the three freistil social films):
   background mode (muted, looping, no controls), held at the first frame until the row
   scrolls into view, then all started together from 0. Paused off screen, re-synced on return. */
( function () {
	var rows = Array.prototype.filter.call( document.querySelectorAll( '.gr-m-screens__row' ), function ( row ) {
		return row.querySelectorAll( 'iframe[src*="player.vimeo.com"]' ).length > 1;
	} );
	if ( ! rows.length ) return;

	// Background mode even if the stored content predates it.
	rows.forEach( function ( row ) {
		row.querySelectorAll( 'iframe[src*="player.vimeo.com"]' ).forEach( function ( f ) {
			if ( /[?&]background=1/.test( f.src ) ) return;
			f.src = f.src + ( f.src.indexOf( '?' ) < 0 ? '?' : '&' ) + 'background=1';
		} );
	} );

	var s = document.createElement( 'script' );
	s.src = 'https://player.vimeo.com/api/player.js';
	s.async = true;
	s.onload = function () { rows.forEach( sync ); };
	document.head.appendChild( s );

	function sync( row ) {
		var players = Array.prototype.map.call( row.querySelectorAll( 'iframe[src*="player.vimeo.com"]' ), function ( f ) {
			return new window.Vimeo.Player( f );
		} );
		var all = function ( fn ) { return Promise.all( players.map( function ( p ) {
			// Never let one slow call hold the others (seeking a film that has not started yet can hang).
			return Promise.race( [ Promise.resolve( fn( p ) ).catch( function () {} ), new Promise( function ( r ) { setTimeout( r, 1500 ); } ) ] );
		} ) ); };
		var visible = false, ready = false, started = false;

		function start() {
			if ( ! ready || ! visible ) return;
			var go = function () { if ( visible ) all( function ( p ) { return p.play(); } ); };
			if ( ! started ) {
				// First time: films buffer at different speeds, so once every one is actually playing,
				// put them all back to 0 together.
				started = true;
				var waiting = players.length;
				players.forEach( function ( p ) {
					p.on( 'playing', function once() { p.off( 'playing', once ); if ( --waiting === 0 ) restart(); } );
				} );
				go();
				return;
			}
			restart();
			function restart() {
				all( function ( p ) { return p.pause(); } )
					.then( function () { return all( function ( p ) { return p.setCurrentTime( 0 ); } ); } )
					.then( go );
			}
		}

		Promise.all( players.map( function ( p ) { return p.ready(); } ) ).then( function () {
			ready = true;
			if ( visible ) start();
			else all( function ( p ) { return p.pause(); } );
		} );

		new IntersectionObserver( function ( entries ) {
			var v = entries[ 0 ].isIntersecting;
			if ( v === visible ) return;
			visible = v;
			if ( v ) start();
			else if ( ready ) all( function ( p ) { return p.pause(); } );
		}, { rootMargin: '-15% 0px' } ).observe( row );   // counts as in view once it is 15% past the edges
	}
} )();
