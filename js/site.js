// Site behaviour that works with or without the scroll animations:
// theme toggle, header state, mobile menu, camera HUD, work carousel, video player, contact form.
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Dark / light toggle ---------- */
  var toggles = document.querySelectorAll('[data-theme-toggle]');
  var themeColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-bs-theme', theme);
    var next = theme === 'dark' ? 'light' : 'dark';
    toggles.forEach(function (btn) { btn.setAttribute('aria-label', 'Switch to ' + next + ' mode'); });
    if (themeColor) themeColor.setAttribute('content', theme === 'dark' ? '#0b0b0c' : '#f1ece3');
  }
  applyTheme(root.getAttribute('data-bs-theme') === 'light' ? 'light' : 'dark');
  toggles.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var theme = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(theme);
      try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
    });
  });

  /* ---------- Header: clear over the hero, solid after it, hides while scrolling down ---------- */
  var header = document.querySelector('[data-header]');
  var hero = document.querySelector('.hero');
  if (header) {
    if (!hero) header.classList.add('is-solid');
    var lastY = window.scrollY;
    var onScroll = function () {
      var y = window.scrollY;
      if (hero) header.classList.toggle('is-solid', y > hero.offsetHeight - header.offsetHeight);
      var menuOpen = !!document.querySelector('#mainNav.show');
      header.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 400);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });
    onScroll();
  }

  /* ---------- Close the mobile menu after a link is chosen ---------- */
  var nav = document.getElementById('mainNav');
  if (nav && window.bootstrap) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(nav).hide();
      }
    });
  }

  /* ---------- Camera HUD: timecode follows the scroll, scene follows the section ---------- */
  var tc = document.querySelector('[data-timecode]');
  var scene = document.querySelector('[data-scene]');
  if (tc) {
    var FPS = 25;
    var RUNTIME = 3 * 60 + 24; // the whole page "plays" as 3 min 24 s of footage
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      var frames = Math.round(p * RUNTIME * FPS);
      var f = frames % FPS, s = Math.floor(frames / FPS) % 60, m = Math.floor(frames / FPS / 60);
      tc.textContent = '00:' + pad(m) + ':' + pad(s) + ':' + pad(f);
    };
    window.addEventListener('scroll', tick, { passive: true });
    tick();
  }
  if (scene && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) scene.innerHTML = en.target.getAttribute('data-scene-label');
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('[data-scene-label]').forEach(function (s) { io.observe(s); });
  }

  /* ---------- Work carousel (Swiper) ---------- */
  var carousel = document.querySelector('.work-carousel .swiper');
  if (carousel && window.Swiper) {
    var bar = document.querySelector('[data-carousel-bar]');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var swiper = new Swiper(carousel, {
      slidesPerView: 1.12,
      spaceBetween: 16,
      speed: reduceMotion ? 0 : 700,
      grabCursor: true,
      initialSlide: parseInt(carousel.getAttribute('data-start') || '0', 10),
      keyboard: { enabled: true, onlyInViewport: true },
      navigation: { prevEl: '.work-carousel .carousel-prev', nextEl: '.work-carousel .carousel-next' },
      a11y: { prevSlideMessage: 'Previous project', nextSlideMessage: 'Next project' },
      breakpoints: {
        768: { slidesPerView: 1.6, spaceBetween: 24 },
        1200: { slidesPerView: 2.15, spaceBetween: 32 }
      }
    });
    var updateBar = function () {
      if (!bar) return;
      var total = swiper.slides.length;
      var visible = Math.max(1, Math.floor(swiper.params.slidesPerView));
      var shown = Math.min(total, swiper.activeIndex + visible);
      bar.style.transform = 'scaleX(' + (shown / total) + ')';
    };
    swiper.on('slideChange resize', updateBar);
    updateBar();
  }

  /* ---------- Video: load the player only when someone presses play ---------- */
  document.querySelectorAll('[data-video]').forEach(function (box) {
    var btn = box.querySelector('.video-play');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var youtube = box.getAttribute('data-youtube-id');
      var vimeo = box.getAttribute('data-vimeo-id');
      var src = '';
      if (youtube) src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(youtube) + '?autoplay=1&rel=0';
      else if (vimeo) src = 'https://player.vimeo.com/video/' + encodeURIComponent(vimeo) + '?autoplay=1';
      if (!src) {
        var note = box.querySelector('.video-note');
        if (note) note.hidden = false;
        return;
      }
      var frame = document.createElement('iframe');
      frame.src = src;
      frame.title = box.getAttribute('data-title') || 'Video';
      frame.allow = 'autoplay; fullscreen; picture-in-picture';
      frame.allowFullscreen = true;
      box.innerHTML = '';
      box.appendChild(frame);
    });
  });

  /* ---------- Contact form (Formspree) ---------- */
  document.querySelectorAll('.contact-form').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var submit = form.querySelector('[type="submit"]');
    function show(type, text) {
      status.innerHTML = '';
      var div = document.createElement('div');
      div.className = 'alert alert-' + type + ' mb-0';
      div.textContent = text;
      status.appendChild(div);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        var firstBad = form.querySelector(':invalid');
        if (firstBad) firstBad.focus();
        return;
      }
      if (form.action.indexOf('YOUR_FORM_ID') !== -1) {
        show('warning', 'The contact form is not connected yet. Add the Formspree form ID to index.html.');
        return;
      }
      submit.disabled = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error('Request failed');
          form.reset();
          form.classList.remove('was-validated');
          show('success', 'Thanks, your message has been sent.');
        })
        .catch(function () { show('danger', 'Sorry, something went wrong. Please try again in a moment.'); })
        .finally(function () { submit.disabled = false; });
    });
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
