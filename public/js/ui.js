// js/ui.js - shared UI behaviour: preloader, header state, scroll reveal, card spotlight.
(function () {
    'use strict';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Preloader (index page only) */
    var pre = document.getElementById('boot-loader');
    if (pre) {
        var started = performance.now();
        var hidden = false;
        var hide = function () {
            if (hidden) return;
            hidden = true;
            pre.classList.add('fade-out');
            setTimeout(function () { pre.remove(); }, 600);
        };
        window.addEventListener('load', function () {
            setTimeout(hide, Math.max(0, 500 - (performance.now() - started)));
        });
        setTimeout(hide, 3500); // never block the page for long
    }

    /* Sticky header gets a border/shadow once scrolled */
    var header = document.querySelector('header');
    var onScroll = function () {
        if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Scroll reveal for [data-reveal] blocks and project cards (also ones injected later) */
    var io = ('IntersectionObserver' in window && !reduce)
        ? new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
        : null;

    function reveal(el, i) {
        if (el.__revealed) return;
        el.__revealed = true;
        el.classList.add('reveal');
        el.style.setProperty('--d', (i % 6) * 70 + 'ms');
        if (io) io.observe(el); else el.classList.add('in');
    }
    function scan(root) {
        var list = [];
        if (root.matches && root.matches('[data-reveal], .project-card')) list.push(root);
        if (root.querySelectorAll) root.querySelectorAll('[data-reveal], .project-card').forEach(function (n) { list.push(n); });
        list.forEach(reveal);
    }
    scan(document);
    new MutationObserver(function (muts) {
        muts.forEach(function (m) {
            m.addedNodes.forEach(function (n) { if (n.nodeType === 1) scan(n); });
        });
    }).observe(document.body, { childList: true, subtree: true });

    /* Cursor spotlight on cards */
    document.addEventListener('pointermove', function (e) {
        var card = e.target.closest && e.target.closest('.project-card');
        if (!card) return;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
    /* Animated cursor (mouse devices only; skipped on touch and for reduced motion) */
    if (!reduce && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        var dot = document.createElement('div');
        var ring = document.createElement('div');
        dot.className = 'cursor-dot';
        ring.className = 'cursor-ring';
        document.body.appendChild(ring);
        document.body.appendChild(dot);
        document.documentElement.classList.add('has-cursor');

        var mx = -100, my = -100, rx = -100, ry = -100, visible = false;
        var HOVER = 'a, button, label, [role="button"], .project-card.is-link, .media-thumbnail-wrapper, .btn, .btn-small, .search-btn, .lightbox-close';
        var TEXT = 'input, textarea, select';

        document.addEventListener('pointermove', function (e) {
            mx = e.clientX; my = e.clientY;
            dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
            if (!visible) { visible = true; rx = mx; ry = my; document.documentElement.classList.add('cursor-on'); }
        }, { passive: true });

        document.addEventListener('pointerover', function (e) {
            var t = e.target;
            if (!t.closest) return;
            document.documentElement.classList.toggle('cursor-text', !!t.closest(TEXT));
            ring.classList.toggle('is-hover', !!t.closest(HOVER));
            dot.classList.toggle('is-hover', !!t.closest(HOVER));
        });
        document.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
        document.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
        document.addEventListener('mouseleave', function () { visible = false; document.documentElement.classList.remove('cursor-on'); });
        document.addEventListener('mouseenter', function () { document.documentElement.classList.add('cursor-on'); visible = true; });

        // click ripple
        document.addEventListener('click', function (e) {
            var r = document.createElement('span');
            r.className = 'cursor-ripple';
            r.style.left = e.clientX + 'px';
            r.style.top = e.clientY + 'px';
            document.body.appendChild(r);
            setTimeout(function () { r.remove(); }, 650);
        });

        // the ring trails the pointer with easing
        (function loop() {
            rx += (mx - rx) * 0.16;
            ry += (my - ry) * 0.16;
            ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
            requestAnimationFrame(loop);
        })();
    }
})();
