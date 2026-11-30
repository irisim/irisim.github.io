// Iris Eting — small, dependency-free site script.
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');

  // ---- theme toggle (remembers the choice when storage is available) ----
  function store(key, value) {
    try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { return null; }
  }
  var saved = store('theme');
  if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store('theme', next);
    });
  });

  // ---- nav: border on scroll, mobile menu ----
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    var menuBtn = nav.querySelector('.nav__menu');
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      nav.querySelectorAll('.nav__links a').forEach(function (a) {
        a.addEventListener('click', function () { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); });
      });
    }
  }

  // ---- reveal on scroll + play project videos only while visible ----
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); revealer.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revealer.observe(el); });

    if (!reduceMotion) {
      var player = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); }
        });
      }, { threshold: 0.35 });
      document.querySelectorAll('video[data-autoplay]').forEach(function (v) { player.observe(v); });
    }
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ---- email link (assembled here so the address isn't sitting in the HTML for scrapers) ----
  document.querySelectorAll('[data-email]').forEach(function (a) {
    var addr = a.getAttribute('data-email').split('').reverse().join('');
    a.href = 'mailto:' + addr;
  });

  // ---- gallery filters ----
  var filterBtns = document.querySelectorAll('.filters button');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      document.querySelectorAll('.masonry figure').forEach(function (fig) {
        fig.hidden = !(f === 'all' || fig.getAttribute('data-cat') === f);
      });
    });
  });

  // ---- lightbox ----
  var lb = document.querySelector('.lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('.lightbox__caption');
    var items = [];
    var index = 0;
    function visibleItems() {
      return Array.prototype.filter.call(document.querySelectorAll('.masonry figure'), function (f) { return !f.hidden; });
    }
    function show(i) {
      index = (i + items.length) % items.length;
      var fig = items[index];
      var img = fig.querySelector('img');
      lbImg.src = fig.getAttribute('data-full') || img.src;
      lbImg.alt = img.alt;
      var cap = fig.querySelector('figcaption');
      lbCap.innerHTML = cap ? cap.innerHTML : '';
    }
    document.querySelectorAll('.masonry figure button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        items = visibleItems();
        show(items.indexOf(btn.closest('figure')));
        lb.showModal();
      });
    });
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    lb.addEventListener('close', function () { lbImg.removeAttribute('src'); });
  }

  // ---- footer year ----
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
