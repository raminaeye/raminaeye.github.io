 /* r7reflow-reserve */
  /* Scroll-stability (2026-10-09, Round 7 reflow sweep): Play-button label swaps
     ("Play"/"Stop") widened or narrowed these buttons and shifted their Reset
     siblings. Reserve each button's width to its widest label variant so the
     control rows never reflow. Buttons are border-box in this UA stylesheet,
     so minWidth floors the measured border-box width directly. */
  (function () {
    var sets = {
      'rlaifWalkPlay': ['Play', 'Stop'],
      'rlaifToolPlay': ['Play', 'Stop']
    };
    Object.keys(sets).forEach(function (id) {
      var btn = document.getElementById(id);
      if (!btn) return;
      var prev = btn.textContent, max = 0;
      sets[id].forEach(function (t) {
        btn.textContent = t;
        max = Math.max(max, btn.getBoundingClientRect().width);
      });
      btn.textContent = prev;
      btn.style.minWidth = Math.ceil(max) + 'px';
    });
  })();
  