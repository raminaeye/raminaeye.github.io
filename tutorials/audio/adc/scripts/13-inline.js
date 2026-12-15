 /* r7reflow-reserve */
  /* Scroll-stability (2026-10-09, Round 7 reflow sweep): Play-button label swaps
     ("Play"/"Pause"/"Stop", "Playing...") widened or narrowed these buttons and
     shifted their Reset siblings (up to 13px; 71px on streamPlay; 168px on obPlay).
     Reserve each button's width to its widest label variant so the control rows
     never reflow. Buttons are border-box in this UA stylesheet, so minWidth floors
     the measured border-box width directly. Follows the r4scroll reserve pattern. */
  (function () {
    /* Readout reserves: pressing Play resets a slider, so the value readout in the
       same control row shrinks or grows and shifts the buttons (e.g. byolAngVal
       60->0 moved Reset 8.9px). Pin each readout to its widest value. Readout
       spans are inline, so they need inline-block for min-width to apply. */
    function reserveReadout(id, lo, hi) {
      var el = document.getElementById(id);
      if (!el) return;
      var prev = el.textContent, max = 0;
      for (var v = lo; v <= hi; v++) {
        el.textContent = String(v);
        var w = el.getBoundingClientRect().width;
        if (w > max) max = w;
      }
      el.textContent = prev;
      el.style.display = 'inline-block';
      el.style.minWidth = Math.ceil(max) + 'px';
    }
  })();
  