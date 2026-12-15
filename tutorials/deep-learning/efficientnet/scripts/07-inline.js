 /* r7reflow-reserve */
  /* Scroll-stability (2026-10-09, Round 7 reflow sweep): Play-button label swaps
     ("Play"/"Pause"/"Stop", "Playing...") widened or narrowed these buttons and
     shifted their Reset siblings (up to 13px; 71px on streamPlay; 168px on obPlay).
     Reserve each button's width to its widest label variant so the control rows
     never reflow. Buttons are border-box in this UA stylesheet, so minWidth floors
     the measured border-box width directly. Follows the r4scroll reserve pattern. */
  (function () {
    var sets = {
      'archPlay': ['Play', 'Pause', 'Stop'],
      'duelPlay': ['Play', 'Pause', 'Stop'],
      'bnPlay': ['Play', 'Pause', 'Stop'],
      'ksPlay': ['Play', 'Pause', 'Stop'],
      'seePlay': ['Play', 'Pause', 'Stop'],
      'vggPlay': ['Play', 'Pause', 'Stop'],
      'walkPlay': ['Play', 'Pause', 'Stop']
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
    /* Readout reserve: pressing Play resets the object-size slider 100->10, so
       the "100 px" readout shrinks to "10 px" and the row shifts 9px. Pin the
       readout to its widest value ("500 px"). Readout spans are inline, so they
       need inline-block for min-width to apply. */
    (function () {
      var el = document.getElementById('seeObjVal');
      if (!el) return;
      var prev = el.textContent, max = 0;
      for (var v = 10; v <= 600; v++) {
        el.textContent = String(v) + ' px';
        var w = el.getBoundingClientRect().width;
        if (w > max) max = w;
      }
      el.textContent = prev;
      el.style.display = 'inline-block';
      el.style.minWidth = Math.ceil(max) + 'px';
    })();
  })();
  