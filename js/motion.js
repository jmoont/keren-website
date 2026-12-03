// Scroll motion: smooth scrolling (Lenis) and scroll-driven animation (GSAP + ScrollTrigger + SplitText).
// Skipped entirely when the visitor prefers reduced motion or the libraries fail to load;
// the page is fully readable without it.
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) {
    root.classList.remove('motion-pending');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  root.classList.add('motion');

  /* ---------- Smooth scrolling ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, anchors: { offset: -60 } });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  var ease = 'power3.out';

  /* ---------- Opening shot: letterbox closes in, title rises ---------- */
  var hero = document.querySelector('.hero');
  function splitLines(el) {
    if (!window.SplitText) return [el];
    var s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
    return s.lines;
  }

  if (hero) {
    var heroLines = [];
    hero.querySelectorAll('[data-split]').forEach(function (el) { heroLines = heroLines.concat(splitLines(el)); });
    var intro = gsap.timeline({ defaults: { ease: ease } });
    intro
      .set('.hero-copy, .site-header', { opacity: 1 })
      .from('.letterbox', { scaleY: 7.2, duration: 1.4, ease: 'power4.inOut' }, 0)
      .from('.hero-media img', { scale: 1.25, duration: 2.2, ease: 'power2.out' }, 0)
      .from(heroLines, { yPercent: 110, duration: 1.1, stagger: 0.12 }, 0.7)
      .from('.hero .eyebrow, .scroll-cue', { opacity: 0, y: 16, duration: 0.8, stagger: 0.1 }, 1.1)
      .from('.viewfinder span', { opacity: 0, scale: 1.6, duration: 0.6, stagger: 0.06 }, 1.2)
      .from('.site-header .navbar', { yPercent: -100, opacity: 0, duration: 0.8 }, 1.2)
      .add(function () { root.classList.remove('motion-pending'); }, 0);

    // As you scroll away, the letterbox opens fully and the title drifts up and fades
    gsap.fromTo('.letterbox', { scaleY: 1 }, {
      scaleY: 0,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: { trigger: hero, start: 'top top', end: '50% top', scrub: true }
    });
    gsap.to('.hero-copy', {
      yPercent: -35, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
  } else {
    root.classList.remove('motion-pending');
  }

  /* ---------- Parallax backgrounds ---------- */
  gsap.utils.toArray('[data-parallax]').forEach(function (el) {
    var speed = parseFloat(el.getAttribute('data-parallax')) || 0.25;
    gsap.fromTo(el, { yPercent: -speed * 30 }, {
      yPercent: speed * 30,
      ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- Headings: lines rise out of a mask ---------- */
  document.querySelectorAll('main [data-split]').forEach(function (el) {
    if (el.closest('.hero')) return;
    var lines = splitLines(el);
    gsap.from(lines, {
      yPercent: 110, duration: 1.1, ease: ease, stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });

  /* ---------- Simple fade-up reveals ---------- */
  gsap.utils.toArray('[data-reveal]').forEach(function (el) {
    if (el.closest('.hero')) return;
    gsap.from(el, {
      opacity: 0, y: 40, duration: 1, ease: ease,
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  /* ---------- Experiences: images unveil and settle ---------- */
  gsap.utils.toArray('.timeline-media').forEach(function (el, i) {
    gsap.fromTo(el, { clipPath: i % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, {
      clipPath: 'inset(0 0% 0 0%)', duration: 1.4, ease: 'power4.inOut',
      scrollTrigger: { trigger: el, start: 'top 80%' }
    });
    gsap.fromTo(el.querySelector('img'), { scale: 1.3 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- Bio: portrait opens like a shutter ---------- */
  gsap.utils.toArray('[data-shutter]').forEach(function (el) {
    var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%' } });
    tl.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'power4.inOut' })
      .from(el.querySelector('img'), { scale: 1.35, duration: 1.8, ease: 'power3.out' }, 0);
  });

  /* ---------- Marquee: runs on its own, speeds up and reverses with scroll ---------- */
  var track = document.querySelector('[data-marquee]');
  if (track) {
    var loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 38, repeat: -1 });
    var dir = 1;
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: function (self) {
        var v = self.getVelocity();
        dir = self.direction;
        gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 250, 8)), duration: 0.2, overwrite: true });
        gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.2, overwrite: false });
      }
    });
  }

  /* ---------- Film strip: pinned, frames slide sideways as you scroll down (desktop) ---------- */
  var strip = document.querySelector('[data-filmstrip]');
  var stripTrack = document.querySelector('[data-filmstrip-track]');
  if (strip && stripTrack) {
    var mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', function () {
      var distance = function () { return Math.max(0, stripTrack.scrollWidth - window.innerWidth); };
      gsap.to(stripTrack, {
        x: function () { return -distance(); },
        ease: 'none',
        scrollTrigger: {
          trigger: strip,
          start: 'top top',
          end: function () { return '+=' + distance(); },
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true
        }
      });
      gsap.utils.toArray('.frame img').forEach(function (img) {
        gsap.fromTo(img, { filter: 'grayscale(1) brightness(0.7)' }, {
          filter: 'grayscale(0) brightness(1)', ease: 'none',
          scrollTrigger: { trigger: strip, start: 'top top', end: function () { return '+=' + distance(); }, scrub: true }
        });
      });
    });
    mm.add('(max-width: 767.98px)', function () {
      // On phones the strip drifts sideways with the vertical scroll instead of pinning
      gsap.fromTo(stripTrack, { x: 0 }, {
        x: function () { return -Math.max(0, stripTrack.scrollWidth - window.innerWidth) * 0.6; },
        ease: 'none',
        scrollTrigger: { trigger: strip, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
      });
    });
  }

  /* ---------- Footer wordmark slides in from the side ---------- */
  var mark = document.querySelector('.footer-wordmark');
  if (mark) {
    gsap.from(mark, {
      xPercent: -18, ease: 'none',
      scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: true }
    });
  }

  /* ---------- Project page: the video grows to full width as it enters ---------- */
  var vid = document.querySelector('[data-grow]');
  if (vid) {
    gsap.fromTo(vid, { clipPath: 'inset(0 6% 0 6% round 8px)' }, {
      clipPath: 'inset(0 0% 0 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: vid, start: 'top 85%', end: 'top 15%', scrub: true }
    });
  }

  // Images loading late can change the page height
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
