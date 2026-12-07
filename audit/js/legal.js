/* Terms and Privacy pages: contents menu. Smooth scroll on click and highlights the section in view. */
(function () {
  var nav = document.querySelector('.legal .contents');
  if (!nav) return;
  var links = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
  if (!links.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#' + id);
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  if (!('IntersectionObserver' in window)) return;
  var visible = {};
  function setActive() {
    var current = null;
    for (var i = 0; i < links.length; i++) {
      if (visible[links[i].getAttribute('href').slice(1)]) { current = links[i]; break; }
    }
    if (!current) return;
    links.forEach(function (a) {
      var on = a === current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
    setActive();
  }, { rootMargin: '0px 0px -60% 0px' });
  links.forEach(function (a) {
    var s = document.getElementById(a.getAttribute('href').slice(1));
    if (s) io.observe(s);
  });
})();
