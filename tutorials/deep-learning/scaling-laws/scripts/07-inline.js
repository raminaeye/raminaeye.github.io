 /* r7reflow-reserve */
  (function () {
    var sets = {
      'slBudgetPlay': ['Play', 'Pause', 'Stop'],
      'slLinfPlay': ['Play', 'Pause', 'Stop'],
      'slChinPlay': ['Play', 'Pause', 'Stop']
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
  })();
  