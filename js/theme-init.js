// Runs in <head> before the page paints.
// 1. Applies the saved theme (dark by default) so there is no flash.
// 2. Hides the hero text until js/motion.js plays the opening animation.
//    A failsafe shows it again after 2.5s if that script never runs.
(function () {
  var root = document.documentElement;
  var theme = 'dark';
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) { /* storage blocked: keep dark */ }
  root.setAttribute('data-bs-theme', theme);

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    root.classList.add('motion-pending');
    setTimeout(function () { root.classList.remove('motion-pending'); }, 2500);
  }
})();
