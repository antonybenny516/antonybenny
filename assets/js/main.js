/* Antony Benny — site interactions (no dependencies) */
(function () {
    'use strict';

    var doc = document.documentElement;
    doc.classList.add('js');

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Header: scrolled state + reading progress ---------- */
    var header = document.querySelector('.site-header');
    var progress = document.querySelector('.read-progress');
    var ticking = false;

    function onScroll() {
        var y = window.scrollY || doc.scrollTop;
        if (header) header.classList.toggle('is-scrolled', y > 12);
        if (progress) {
            var max = doc.scrollHeight - doc.clientHeight;
            progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
        }
        ticking = false;
    }
    window.addEventListener('scroll', function () {
        if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();

    /* ---------- Mobile navigation ---------- */
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');

    function setNav(open) {
        document.body.classList.toggle('nav-open', open);
        document.dispatchEvent(new CustomEvent('nav:toggle', { detail: open }));
        if (toggle) {
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        }
    }
    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            setNav(!document.body.classList.contains('nav-open'));
        });
        nav.addEventListener('click', function (e) {
            var link = e.target.closest('a');
            if (link) setNav(false);
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth >= 992) setNav(false);
        });
    }

    /* ---------- Dropdown (Services) ---------- */
    document.querySelectorAll('.has-dropdown').forEach(function (item) {
        var btn = item.querySelector('.nav-link');
        if (!btn) return;
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            var open = !item.classList.contains('is-open');
            item.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', String(open));
        });
    });
    document.addEventListener('click', function (e) {
        document.querySelectorAll('.has-dropdown.is-open').forEach(function (item) {
            if (!item.contains(e.target)) {
                item.classList.remove('is-open');
                var b = item.querySelector('.nav-link');
                if (b) b.setAttribute('aria-expanded', 'false');
            }
        });
    });
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        setNav(false);
        document.querySelectorAll('.has-dropdown.is-open').forEach(function (item) {
            item.classList.remove('is-open');
            var b = item.querySelector('.nav-link');
            if (b) { b.setAttribute('aria-expanded', 'false'); b.focus(); }
        });
    });

    /* ---------- Reveal on scroll ---------- */
    var revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
    if (!reduceMotion && 'IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
        revealEls.forEach(function (el) { io.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }

    /* ---------- Article FAQ accordions (markup from older posts) ---------- */
    document.querySelectorAll('[data-bs-toggle="collapse"]').forEach(function (btn) {
        var sel = btn.getAttribute('data-bs-target');
        var panel = sel ? document.querySelector(sel) : null;
        if (!panel) return;
        btn.setAttribute('aria-controls', panel.id);
        btn.setAttribute('aria-expanded', String(panel.classList.contains('show')));
        btn.addEventListener('click', function () {
            var open = !panel.classList.contains('show');
            var parentSel = panel.getAttribute('data-bs-parent');
            if (open && parentSel) {
                var parent = document.querySelector(parentSel);
                if (parent) {
                    parent.querySelectorAll('.collapse.show').forEach(function (other) {
                        if (other === panel) return;
                        other.classList.remove('show');
                        var ob = parent.querySelector('[data-bs-target="#' + other.id + '"]');
                        if (ob) { ob.classList.add('collapsed'); ob.setAttribute('aria-expanded', 'false'); }
                    });
                }
            }
            panel.classList.toggle('show', open);
            btn.classList.toggle('collapsed', !open);
            btn.setAttribute('aria-expanded', String(open));
        });
    });

    /* ---------- Blog listing filters ---------- */
    var filterBar = document.querySelector('[data-filter-bar]');
    if (filterBar) {
        var posts = document.querySelectorAll('[data-category]');
        var countEl = document.querySelector('[data-post-count]');
        var updateCount = function (n) {
            if (countEl) countEl.textContent = n + (n === 1 ? ' article' : ' articles');
        };
        updateCount(posts.length);
        filterBar.addEventListener('click', function (e) {
            var btn = e.target.closest('.filter-btn');
            if (!btn) return;
            var f = btn.getAttribute('data-filter');
            filterBar.querySelectorAll('.filter-btn').forEach(function (b) {
                b.setAttribute('aria-pressed', String(b === btn));
            });
            var shown = 0;
            posts.forEach(function (p) {
                var match = f === 'all' || p.getAttribute('data-category').split(' ').indexOf(f) > -1;
                p.hidden = !match;
                if (match) shown++;
            });
            updateCount(shown);
        });
    }

    /* ---------- Hero search typing effect ---------- */
    var typed = document.querySelector('[data-typed]');
    if (typed && !reduceMotion) {
        var phrases = typed.getAttribute('data-typed').split('|');
        var pi = 0, ci = phrases[0].length, deleting = true;
        var tick = function () {
            var word = phrases[pi];
            ci += deleting ? -1 : 1;
            typed.textContent = word.slice(0, ci);
            var delay = deleting ? 38 : 70;
            if (!deleting && ci === word.length) { deleting = true; delay = 2200; }
            else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 350; }
            setTimeout(tick, delay);
        };
        setTimeout(tick, 2600);
    }

    /* ---------- Footer year ---------- */
    document.querySelectorAll('[data-year]').forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });

    /* ---------- Contact form → Google Form ---------- */
    var form = document.getElementById('portfolio-contact-form');
    if (form) {
        var feedback = document.getElementById('form-feedback');
        var submitBtn = document.getElementById('submit-btn');
        var btnText = document.getElementById('btn-text');
        var GOOGLE_FORM_URL = 'https://docs.google.com/forms/u/0/d/e/1FAIpQLSci_pGVeNmUDdiWoV4moV5ekmgfNTltRzCzGQScptIsGrg4Jw/formResponse';

        var show = function (state, html) {
            feedback.hidden = false;
            feedback.className = 'form-feedback is-' + state;
            feedback.innerHTML = html;
        };

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            submitBtn.disabled = true;
            btnText.textContent = 'Sending…';
            show('loading', 'Sending your message…');

            // Google Forms does not support CORS; no-cors still delivers the data.
            fetch(GOOGLE_FORM_URL, { method: 'POST', body: new FormData(form), mode: 'no-cors' })
                .then(function () {
                    show('success', '<i class="bi bi-check-circle-fill"></i> Thank you — your message has been sent. I’ll get back to you shortly.');
                    form.reset();
                    if (window.dataLayer) window.dataLayer.push({ event: 'contact_form_submit' });
                })
                .catch(function (err) {
                    console.error('Submission error:', err);
                    show('error', 'Something went wrong. Please try again, or reach me on WhatsApp.');
                })
                .finally(function () {
                    submitBtn.disabled = false;
                    btnText.textContent = 'Send Message';
                });
        });
    }
})();
