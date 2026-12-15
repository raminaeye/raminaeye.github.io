 /* r7reflow-reserve */
  (function () {
    var sets = {
      'bvPlay': ['Play', 'Pause', 'Stop']
    };
    Object.keys(sets).forEach(function (id) {
      var btn = document.getElementById(id);
      if (!btn) return;
      var prev = btn.textContent, max = 0;
      sets[id].forEach(function (t) {
        btn.textContent = t;
        var w = btn.getBoundingClientRect().width;
        if (w > max) max = w;
      });
      btn.textContent = prev;
      btn.style.minWidth = Math.ceil(max) + 'px';
    });
    /* bvPlay bolds via .active mid-run; re-measure with the class on */
    (function () {
      var b = document.getElementById('bvPlay');
      if (!b) return;
      b.classList.add('active');
      var prev = b.textContent, max = parseFloat(b.style.minWidth) || 0;
      ['Play', 'Pause', 'Stop'].forEach(function (t) {
        b.textContent = t;
        var w = b.getBoundingClientRect().width;
        if (w > max) max = w;
      });
      b.textContent = prev;
      b.classList.remove('active');
      b.style.minWidth = Math.ceil(max) + 'px';
    })();
  })();
  