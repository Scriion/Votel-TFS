/* Photo spots on the live pages (9 Dec 2026).
   Each spot is <figure class="photo ph-..."><img src="/img/..."></figure> inside a container
   marked data-photo-solo="<class>". Until a photo file exists, its figure stays hidden and the
   container keeps <class> (its no-photo layout). When the file loads, the figure shows and the
   class is removed. Add ?photos=preview to the address to see missing spots as labelled boxes. */
(function () {
  var preview = /[?&]photos=preview\b/.test(window.location.search);
  function update(grid) {
    if (!grid) return;
    var cls = grid.getAttribute('data-photo-solo');
    if (!cls) return;
    var shown = grid.querySelector('.photo.is-loaded');
    if (shown) { grid.classList.remove(cls); } else { grid.classList.add(cls); }
  }
  function settle(img) {
    var fig = img.closest('.photo');
    if (!fig || fig.getAttribute('data-settled')) return;
    fig.setAttribute('data-settled', '1');
    if (img.naturalWidth > 0) {
      fig.classList.add('is-loaded');
    } else if (preview) {
      img.style.display = 'none';
      fig.classList.add('is-loaded', 'ph');
    } else {
      fig.classList.add('is-missing');
    }
    var grid = fig.closest('[data-photo-solo]');
    while (grid) { update(grid); grid = grid.parentElement ? grid.parentElement.closest('[data-photo-solo]') : null; }
  }
  var imgs = document.querySelectorAll('.photo img');
  for (var i = 0; i < imgs.length; i++) {
    (function (img) {
      if (img.complete) { settle(img); }
      else {
        img.addEventListener('load', function () { settle(img); });
        img.addEventListener('error', function () { settle(img); });
      }
    })(imgs[i]);
  }
})();
