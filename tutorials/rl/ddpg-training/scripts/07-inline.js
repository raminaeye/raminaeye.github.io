 /* r7reflow-reserve */
  /* Scroll-stability (2026-10-09, Round 7 reflow sweep): Play-button label swaps
     ("Play"/"Pause"/"Stop", "Playing...") widened or narrowed these buttons and
     shifted their Reset siblings (up to 13px; 71px on streamPlay; 168px on obPlay).
     Reserve each button's width to its widest label variant so the control rows
     never reflow. Buttons are border-box in this UA stylesheet, so minWidth floors
     the measured border-box width directly. Follows the r4scroll reserve pattern.
     Round 8: the buttons also carry inline style="min-width:84px" (the measured
     value, viewport-independent) so the first paint is already correct even if
     main-thread contention delays this end-of-body script; the measurement below
     re-confirms the same value and stays the runtime authority. */
  (function () {
    var sets = {
      'armPlay': ['Play', 'Pause', 'Stop'],
      'loopPlay': ['Play', 'Pause', 'Stop']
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
  