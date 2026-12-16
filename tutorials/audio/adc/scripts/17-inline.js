/* fix wave 5 (recheck4 minor 1): each tool's readouts and control rows keep the height of their tallest state */
(function () {
  var SKIP = /prev|next|play|pause|reset|step/i;
  function hold() {
    Array.prototype.forEach.call(document.querySelectorAll('figure'), function (fig) {
      if (fig.querySelector('.eq-stepped')) return;
      var reads = Array.prototype.filter.call(fig.querySelectorAll('.aud-read, .c2-read, p[aria-live], .stair-caption, .stair-readouts, .aud-ctl, .alias-controls, .c2-row'), function (r) { return !r.closest('.eq-card'); });
      var sl = fig.querySelectorAll('input[type=range]');
      var groups = [];
      Array.prototype.forEach.call(fig.querySelectorAll('button'), function (b) {
        if (SKIP.test(b.textContent) || b.disabled) return;
        var g = groups.filter(function (x) { return x.el === b.parentElement; })[0];
        if (!g) { g = { el: b.parentElement, bs: [] }; groups.push(g); }
        g.bs.push(b);
      });
      groups = groups.filter(function (g) {
        g.on = g.bs.filter(function (b) { return /\b(on|active)\b/.test(b.className) || b.getAttribute('aria-pressed') === 'true'; })[0];
        return g.on && g.bs.length > 1;
      });
      if (!reads.length || (!sl.length && !groups.length)) return;
      window.__adcHold = true;
      reads.forEach(function (r) { r.style.minHeight = ''; r.style.boxSizing = 'border-box'; });
      var mx = reads.map(function (r) { return r.getBoundingClientRect().height; });
      function take() { reads.forEach(function (r, j) { mx[j] = Math.max(mx[j], r.getBoundingClientRect().height); }); }
      Array.prototype.forEach.call(sl, function (el) {
        var v0 = el.value, lo = +el.min || 0, hi = el.max === '' ? 100 : +el.max, st = +el.step || 1;
        var n = Math.max(1, Math.min(12, Math.round((hi - lo) / st)));
        for (var i = 0; i <= n; i++) { el.value = lo + (hi - lo) * i / n; el.dispatchEvent(new Event('input', { bubbles: true })); take(); }
        el.value = v0; el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      groups.forEach(function (g) {
        g.bs.forEach(function (b) { b.click(); take(); Array.prototype.forEach.call(sl, function (el) {
          var v0 = el.value, lo = +el.min || 0, hi = el.max === '' ? 100 : +el.max;
          [lo, (lo + hi) / 2, hi].forEach(function (v) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); take(); });
          el.value = v0; el.dispatchEvent(new Event('input', { bubbles: true })); }); });
        g.on.click();
      });
      reads.forEach(function (r, j) { r.style.minHeight = Math.ceil(mx[j]) + 'px'; });
      window.__adcHold = false;
    });
  }
  var w = 0, t;
  window.addEventListener('load', function () { w = window.innerWidth; hold(); });
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (window.innerWidth !== w) { w = window.innerWidth; hold(); } }, 200); });
})();
