 /* r7reflow-reserve */
  /* Scroll-stability (2026-10-09, Round 7 reflow sweep): Play-button label swaps
     ("Play"/"Pause"/"Stop", "Playing...") widened or narrowed these buttons and
     shifted their Reset siblings (up to 13px; 71px on streamPlay; 168px on obPlay).
     Reserve each button's width to its widest label variant so the control rows
     never reflow. Buttons are border-box in this UA stylesheet, so minWidth floors
     the measured border-box width directly. Follows the r4scroll reserve pattern. */
  (function () {
    var sets = {
      'attnPlay': ['Play', 'Pause', 'Stop'],
      'causalPlay': ['Play', 'Pause', 'Stop'],
      'flopPlay': ['Play', 'Pause', 'Stop'],
      'headPlay': ['Play', 'Pause', 'Stop'],
      'hpPlay': ['Play', 'Pause', 'Stop'],
      'kvPlay': ['Play', 'Pause', 'Stop'],
      'maskPlay': ['Play', 'Pause', 'Stop'],
      'streamPlay': ['Play streaming', 'Play', 'Pause', 'Stop']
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
  