
(function () {
  function fit() {
    document.querySelectorAll('.rad-tall').forEach(function (r) {
      var s = r.querySelector('.rad-sym'), b = r.querySelector('.rad-body'); if (!s || !b) return;
      s.style.transform = '';
      var sr = s.getBoundingClientRect(), br = b.getBoundingClientRect(); if (!sr.height) return;
      var k = (br.bottom - sr.top) / sr.height;
      if (k > 1.05) { s.style.transformOrigin = '50% 0'; s.style.transform = 'scaleY(' + k.toFixed(3) + ')'; }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fit); else fit();
  window.addEventListener('load', fit); window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
