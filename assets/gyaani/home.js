/* Cached homepages still load this URL. Use the current game and audio controls. */
(function () {
  var host = document.getElementById('gy');
  if (host) {
    var art = host.querySelector('.gy-breathe');
    if (art) art.innerHTML = '<img class="gy-head" src="/assets/ditto/hero.webp" alt="" style="object-fit:contain">';
    host.setAttribute('aria-label', 'Hear Ditto');
  }
  var script = document.createElement('script');
  script.src = '/assets/ditto/home.js';
  document.head.appendChild(script);
})();
