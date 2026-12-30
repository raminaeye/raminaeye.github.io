 /* r7reflow-reserve */
  /* Reserve each Play button's width to its widest label so the control row never reflows. */
  (function () {
    var sets = {
      'gbPlay': ['Play', 'Pause', 'Replay']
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
  
