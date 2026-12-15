
  /* RoPE fixwave 7: name what each chrome toggle controls. */
  document.addEventListener('DOMContentLoaded', function () {
    var pairs = [['nav.prereq', 'prereqNav'], ['.tab-strip', 'tabStrip']];
    pairs.forEach(function (pair) {
      var el = document.querySelector(pair[0]);
      if (!el) return;
      if (!el.id) el.id = pair[1];
      var btn = el.querySelector('button.chrome-toggle');
      if (!btn && el.previousElementSibling && el.previousElementSibling.classList.contains('chrome-toggle')) btn = el.previousElementSibling;
      if (btn) btn.setAttribute('aria-controls', el.id);
    });
  });
  