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
})();
