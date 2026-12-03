// Site behaviour: theme toggle, mobile menu, work carousel, video player, contact form.
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Dark / light toggle ---------- */
  var toggles = document.querySelectorAll('[data-theme-toggle]');
  var themeColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-bs-theme', theme);
    var next = theme === 'dark' ? 'light' : 'dark';
    toggles.forEach(function (btn) {
      btn.setAttribute('aria-label', 'Switch to ' + next + ' mode');
    });
    if (themeColor) themeColor.setAttribute('content', theme === 'dark' ? '#0e0e0e' : '#f4f2ee');
  }

  applyTheme(root.getAttribute('data-bs-theme') === 'light' ? 'light' : 'dark');

  toggles.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var theme = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(theme);
      try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
    });
  });

  /* ---------- Close the mobile menu after a link is chosen ---------- */
  var nav = document.getElementById('mainNav');
  if (nav && window.bootstrap) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(nav).hide();
      }
    });
  }

  /* ---------- Work carousel (Swiper) ---------- */
  var carousel = document.querySelector('.work-carousel .swiper');
  if (carousel && window.Swiper) {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    new Swiper(carousel, {
      slidesPerView: 1.25,
      centeredSlides: true,
      spaceBetween: 16,
      rewind: true,
      initialSlide: parseInt(carousel.getAttribute('data-start') || '0', 10),
      speed: reduceMotion ? 0 : 450,
      grabCursor: true,
      keyboard: { enabled: true, onlyInViewport: true },
      navigation: {
        prevEl: '.work-carousel .carousel-prev',
        nextEl: '.work-carousel .carousel-next'
      },
      a11y: {
        prevSlideMessage: 'Previous project',
        nextSlideMessage: 'Next project'
      },
      breakpoints: {
        768: { slidesPerView: 2, spaceBetween: 24 },
        992: { slidesPerView: 3, spaceBetween: 32 }
      }
    });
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
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (res) {
        if (!res.ok) throw new Error('Request failed');
        form.reset();
        form.classList.remove('was-validated');
        show('success', 'Thanks, your message has been sent.');
      }).catch(function () {
        show('danger', 'Sorry, something went wrong. Please try again in a moment.');
      }).finally(function () {
        submit.disabled = false;
      });
    });
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
