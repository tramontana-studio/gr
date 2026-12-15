/* Text scramble for mono texts: plays once when each element scrolls into view. Self-contained. */
(function () {
	'use strict';
	if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	if (!('IntersectionObserver' in window)) return;

	var CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-_+*#%';
	var SKIP = /^(SCRIPT|STYLE|SVG|TEXTAREA|INPUT|SELECT|NOSCRIPT|CANVAS|VIDEO)$/;
	var monoName = (getComputedStyle(document.documentElement).getPropertyValue('--wp--preset--font-family--mono') || '')
		.split(',')[0].replace(/["']/g, '').trim().toLowerCase();

	function isMono(el) {
		var f = getComputedStyle(el).fontFamily.toLowerCase();
		return (monoName && f.indexOf(monoName) === 0) || /^["']?(ui-)?monospace|mono\b/.test(f.split(',')[0]);
	}
	function rnd() { return CHARS.charAt(Math.floor(Math.random() * CHARS.length)); }

	function scramble(el) {
		var real = el.textContent;
		if (!real.trim()) return;
		var len = real.length;
		var dur = Math.min(1800, 900 + len * 30);
		var node = el.firstChild;   // leaf element: a single text node, updated in place (no extra markup, so no duplicate)
		el.setAttribute('aria-label', real);
		var start = performance.now();
		(function frame(now) {
			var t = Math.min(1, (now - start) / dur);
			var out = '';
			for (var i = 0; i < len; i++) {
				var c = real.charAt(i);
				var lock = (i / len) * 0.6 + 0.15; // left-to-right stagger
				out += (/\s/.test(c) || t >= lock + 0.25 * (1 - lock)) ? c : rnd();
			}
			node.nodeValue = out;
			if (t < 1) requestAnimationFrame(frame);
			else { node.nodeValue = real; el.removeAttribute('aria-label'); }
		})(start);
	}

	// Start only once the page has faded in and the element's own fade-in reveal has begun, so the scramble is actually seen.
	var ready = !!window.__grReady;
	window.addEventListener('gr:ready', function () { ready = true; });
	setTimeout(function () { ready = true; }, 4000);
	function whenVisible(el, cb) {
		(function check() {
			var r = el.closest('[data-reveal]');
			if (ready && (!r || r.classList.contains('is-in')) && parseFloat(getComputedStyle(el).opacity) > 0.05) { cb(); return; }
			setTimeout(check, 80);
		})();
	}

	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (e) {
			if (!e.isIntersecting) return;
			io.unobserve(e.target);
			whenVisible(e.target, function () { scramble(e.target); });
		});
	}, { threshold: 0.2 });

	function collect() {
		var all = document.body.getElementsByTagName('*');
		for (var i = 0; i < all.length; i++) {
			var el = all[i];
			if (el.__grScr || SKIP.test(el.tagName.toUpperCase()) || el.closest('svg, .gr-tap, .gr-cursor--soon, [data-no-scramble]')) continue;
			if (el.children.length || !el.textContent.trim() || el.firstChild.nodeType !== 3 || el.childNodes.length !== 1) continue;
			if (!isMono(el)) continue;
			el.__grScr = true;
			io.observe(el);
		}
	}

	function init() { collect(); }
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else init();
	// pick up late-rendered content (slider, etc.)
	var timer; new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(collect, 200); })
		.observe(document.body, { childList: true, subtree: true });
})();
