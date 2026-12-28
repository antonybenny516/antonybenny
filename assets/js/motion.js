/* Homepage motion: Lenis smooth scroll + GSAP ScrollTrigger.
   Everything here is an enhancement. If a library fails to load, or the visitor
   prefers reduced motion, the page stays fully visible and scrolls natively. */
(function () {
    'use strict';

    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    var root = document.documentElement;
    var mm = gsap.matchMedia();
    var lenis = null;

    function headerOffset() {
        return parseFloat(getComputedStyle(root).scrollPaddingTop) || 90;
    }

    /* ---------- Motion allowed (any screen size) ---------- */
    mm.add('(prefers-reduced-motion: no-preference)', function () {
        root.classList.add('has-motion');

        // Touch keeps its native momentum: Lenis only smooths the mouse wheel.
        // Lenis already honours scroll-padding-top, so anchors need no extra offset.
        var tick = null;
        if (window.Lenis) {
            lenis = new Lenis({ lerp: 0.1, anchors: true });
            lenis.on('scroll', ScrollTrigger.update);
            tick = function (time) { lenis.raf(time * 1000); };
            gsap.ticker.add(tick);
            gsap.ticker.lagSmoothing(0);
        }
        var onNav = function (e) { if (lenis) { lenis[e.detail ? 'stop' : 'start'](); } };
        document.addEventListener('nav:toggle', onNav);

        // Section headings: words rise from behind a mask
        gsap.utils.toArray('main h2').forEach(function (h) {
            var words = splitWords(h);
            gsap.from(words, {
                yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.035,
                scrollTrigger: { trigger: h, start: 'top 88%', once: true }
            });
        });

        // About copy brightens as it is read
        gsap.utils.toArray('[data-brighten]').forEach(function (p) {
            gsap.fromTo(splitWords(p, true), { opacity: 0.52 }, {
                opacity: 1, stagger: 0.1, ease: 'none',
                scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 60%', scrub: 0.6 }
            });
        });

        // Light parallax inside the about photo (image is 112% tall)
        gsap.fromTo('.about-frame img', { yPercent: 0 }, {
            yPercent: -10, ease: 'none',
            scrollTrigger: { trigger: '.about-frame', start: 'top bottom', end: 'bottom top', scrub: true }
        });

        // Process: the line draws and each number lights up as it is reached
        gsap.fromTo('.steps', { '--line-p': 0 }, {
            '--line-p': 1, ease: 'none',
            scrollTrigger: { trigger: '.steps', start: 'top 60%', end: 'bottom 60%', scrub: 0.4 }
        });
        gsap.utils.toArray('.step').forEach(function (step) {
            ScrollTrigger.create({ trigger: step, start: 'top 60%', end: 'max', toggleClass: 'is-on' });
        });

        return function () {
            root.classList.remove('has-motion');
            document.removeEventListener('nav:toggle', onNav);
            if (tick) gsap.ticker.remove(tick);
            if (lenis) { lenis.destroy(); lenis = null; }
        };
    });

    /* ---------- Large screens only ---------- */
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 992px) and (min-height: 600px)', function () {
        // Hero stage grows into place
        gsap.fromTo('.hero-stage', { scale: 0.93 }, {
            scale: 1, ease: 'none',
            scrollTrigger: { trigger: '.hero-stage', start: 'top bottom', end: 'top 25%', scrub: 0.6 }
        });

        // Services: the single pinned scene
        var section = document.querySelector('.svc-section');
        var rail = section.querySelector('.rail');
        var track = section.querySelector('.rail-track');
        var distance = function () { return Math.max(0, track.scrollWidth - root.clientWidth); };
        section.classList.add('is-pinned-rail');

        // Hold the section with CSS position: sticky inside a taller wrapper. Letting
        // ScrollTrigger pin it (position: fixed) moved the whole section and hurt CLS.
        var scene = document.createElement('div');
        section.parentNode.insertBefore(scene, section);
        scene.appendChild(section);
        var stickyTop = function () {
            var spare = innerHeight - section.offsetHeight;
            return Math.round(spare < 0 ? spare : spare / 2);
        };
        var sizeScene = function () {
            section.style.top = stickyTop() + 'px';
            scene.style.height = section.offsetHeight + distance() + 'px';
        };
        sizeScene();
        ScrollTrigger.addEventListener('refreshInit', sizeScene);
        rail.scrollLeft = 0;
        rail.removeAttribute('tabindex');

        var tween = gsap.to(track, {
            x: function () { return -distance(); }, ease: 'none',
            scrollTrigger: {
                trigger: scene, start: function () { return 'top ' + stickyTop() + 'px'; },
                end: function () { return '+=' + distance(); },
                scrub: 0.5, invalidateOnRefresh: true
            }
        });

        // Keyboard: bring the focused card into view by moving the page, not the rail
        var onFocus = function (e) {
            var card = e.target.closest('.rail-card');
            if (!card || !e.target.matches(':focus-visible')) return;
            rail.scrollLeft = 0;
            var st = tween.scrollTrigger;
            var p = Math.min(1, Math.max(0, (card.offsetLeft - (innerWidth - card.offsetWidth) / 2) / distance()));
            var y = st.start + p * (st.end - st.start);
            if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
        };
        rail.addEventListener('focusin', onFocus);

        // Work: each card settles back as the next one slides over it
        var cards = gsap.utils.toArray('.stack-card');
        cards.slice(0, -1).forEach(function (card, i) {
            gsap.to(card, {
                scale: 0.93 + i * 0.015, ease: 'none',
                scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 15%', scrub: true }
            });
        });

        return function () {
            ScrollTrigger.removeEventListener('refreshInit', sizeScene);
            section.classList.remove('is-pinned-rail');
            section.style.top = '';
            if (scene.parentNode) { scene.parentNode.insertBefore(section, scene); scene.remove(); }
            rail.setAttribute('tabindex', '0');
            rail.removeEventListener('focusin', onFocus);
        };
    });

    /* ---------- Mouse only: primary buttons lean towards the pointer ---------- */
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', function () {
        var off = [];
        document.querySelectorAll('main .button--primary:not(.button--block)').forEach(function (b) {
            b.classList.add('magnetic');
            var x = gsap.quickTo(b, 'x', { duration: 0.45, ease: 'power3.out' });
            var y = gsap.quickTo(b, 'y', { duration: 0.45, ease: 'power3.out' });
            var move = function (e) {
                var r = b.getBoundingClientRect();
                x((e.clientX - r.left - r.width / 2) * 0.18);
                y((e.clientY - r.top - r.height / 2) * 0.25);
            };
            var leave = function () { x(0); y(0); };
            b.addEventListener('pointermove', move);
            b.addEventListener('pointerleave', leave);
            off.push(function () {
                b.classList.remove('magnetic');
                b.removeEventListener('pointermove', move);
                b.removeEventListener('pointerleave', leave);
            });
        });
        return function () { off.forEach(function (f) { f(); }); };
    });

    /* ---------- Keep positions right when the layout changes ---------- */
    document.querySelectorAll('.faq-item').forEach(function (d) {
        d.addEventListener('toggle', function () { ScrollTrigger.refresh(); });
    });

    // The pinned section adds height, so re-align /#work, /#contact etc. on arrival.
    // This file runs after window load; wait for ScrollTrigger's first refresh to settle.
    ScrollTrigger.refresh();
    setTimeout(goToHash, 350);
    function goToHash() {
        var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
        if (!target || Math.abs(target.getBoundingClientRect().top - headerOffset()) < 4) return;
        if (lenis) lenis.resize();
        window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - headerOffset());
    }

    /* Wrap each word in place. Links and spaces are kept, so the text is unchanged. */
    function splitWords(el, plain) {
        var done = el.querySelectorAll('[data-w]');
        if (done.length) return done;
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        var nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(function (node) {
            var frag = document.createDocumentFragment();
            node.data.split(/(\s+)/).forEach(function (part) {
                if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
                var word = document.createElement('span');
                word.setAttribute('data-w', '');
                word.textContent = part;
                if (plain) { frag.appendChild(word); return; }
                var mask = document.createElement('span');
                mask.className = 'w';
                mask.appendChild(word);
                frag.appendChild(mask);
            });
            node.replaceWith(frag);
        });
        return el.querySelectorAll('[data-w]');
    }
})();
