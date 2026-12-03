// Runs in <head> before the page paints, so the saved theme applies with no flash.
// Dark is the default. A visitor's choice is remembered in localStorage.
(function () {
  var theme = 'dark';
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) { /* storage blocked: keep dark */ }
  document.documentElement.setAttribute('data-bs-theme', theme);
})();
