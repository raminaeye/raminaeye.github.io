
(function () {
  var cv = document.getElementById('calibCanvas');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var read = document.getElementById('calibRead');
  var slider = document.getElementById('calibSlider');
  var sliderOut = document.getElementById('calibSliderOut');
  var resetBtn = document.getElementById('calibReset');
  var bMatch = document.getElementById('calibMatch');
  var bMiss = document.getElementById('calibMiss');
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function normal(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function draw(r, mu, n) { var a = []; for (var i = 0; i < n; i++) a.push(Math.exp(mu + 0.5 * normal(r))); return a; }
  var XMAX = 4, NB = 40;
  var prod = draw(rng(7), -0.4, 3000).filter(function (x) { return x < XMAX; });
  var hist = new Array(NB).fill(0);
  prod.forEach(function (x) { hist[Math.min(NB - 1, Math.floor(x / XMAX * NB))]++; });
  var hmax = Math.max.apply(null, hist);
  var NBATCH = 8, BSIZE = 64;
  function batches(mu, seed) { var r = rng(seed), out = []; for (var b = 0; b < NBATCH; b++) out.push(draw(r, mu, BSIZE)); return out; }
  var SETS = { match: batches(-0.4, 11), miss: batches(-1.1, 23) };
  var mode = 'match', seen = 1, lo = 0, hi = 0, shownHi = 0, textHi = 0, liveTimer = null, firstRender = true;
  function rangeAfter(k) { var a = Infinity, b = -Infinity; for (var i = 0; i < k; i++) SETS[mode][i].forEach(function (x) { if (x < a) a = x; if (x > b) b = x; }); return [a, b]; }
  function clippedCount(a, b) { var c = 0; prod.forEach(function (x) { if (x > b || x < a) c++; }); return c; }
  function clippedShare(a, b) { return clippedCount(a, b) / prod.length; }
  function sizeCanvas() { var dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return [w, h]; }
  function render() {
    var wh = sizeCanvas(), W = wh[0], H = wh[1];
    var L = 10, R = W - 10, top = 30, base = H - 52;
    function X(v) { return L + v / XMAX * (R - L); }
    ctx.clearRect(0, 0, W, H);
    var bw = (R - L) / NB;
    for (var i = 0; i < NB; i++) {
      var x0 = L + i * bw, hh = hist[i] / hmax * (base - top);
      var clipped = seen > 0 && (x0 + bw / 2) > X(shownHi);
      ctx.fillStyle = clipped ? '#c0392b' : '#bdc3c7';
      ctx.fillRect(x0 + 0.5, base - hh, bw - 1, hh);
    }
    ctx.strokeStyle = '#5d6d7e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(L, base + 0.5); ctx.lineTo(R, base + 0.5); ctx.stroke();
    ctx.font = '14px sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#555';
    ctx.fillText('production activations', R, 18);
    for (var b = 0; b < seen; b++) {
      ctx.strokeStyle = b === seen - 1 ? 'rgba(31,97,141,0.95)' : 'rgba(31,97,141,0.35)';
      ctx.lineWidth = 1;
      SETS[mode][b].forEach(function (x) { if (x < XMAX) { var px = X(x); ctx.beginPath(); ctx.moveTo(px, base + 4); ctx.lineTo(px, base + 14); ctx.stroke(); } });
    }
    ctx.textAlign = 'left'; ctx.fillStyle = '#1f618d';
    ctx.fillText(seen ? 'calibration values' : 'no batches yet', L, base + 30);
    if (seen > 0) {
      var a = X(lo), c = X(shownHi);
      ctx.strokeStyle = '#a04000'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(a, base - 6); ctx.lineTo(a, top - 6); ctx.lineTo(c, top - 6); ctx.lineTo(c, base - 6); ctx.stroke();
      ctx.fillStyle = '#a04000'; ctx.textAlign = c > W * 0.6 ? 'right' : 'left';
      ctx.fillText('observer range', c > W * 0.6 ? c - 6 : c + 6, top + 10);
      var share = clippedShare(lo, shownHi);
      if (share > 0.005) {
        /* the clipped tail: shade everything past the observer box and name it outside the box */
        ctx.fillStyle = 'rgba(192,57,43,0.12)'; ctx.fillRect(c + 2, top - 6, Math.max(0, R - c - 2), base - top + 6);
        ctx.fillStyle = '#c0392b'; ctx.textAlign = 'left';
        var tw = ctx.measureText('clipped tail').width;
        if (c + 8 + tw <= R) ctx.fillText('clipped tail', c + 8, base - 40);
      }
    }
    ctx.textAlign = 'left'; ctx.fillStyle = '#555'; ctx.fillText('0', L, base + 46); ctx.textAlign = 'right'; ctx.fillText(String(XMAX), R, base + 46);
    var clipCount = clippedCount(lo, textHi);
    var clipShare = clipCount / prod.length;
    var caseName = mode === 'match' ? 'Like production: ' : 'Missing loud inputs: ';
    var txt;
    if (!seen) txt = caseName + 'no batches fed yet.';
    else if (clipCount === 0) txt = caseName + 'no production values clipped.';
    else txt = caseName + clipCount + ' of ' + prod.length + ' production values clipped (' + (100 * clipShare).toFixed(2) + '%).';
    if (read.textContent !== txt) read.textContent = txt;
    cv.setAttribute('aria-label', 'Grey histogram of production activations, blue ticks for calibration values, an orange bracket for the observer range, and a red shaded tail for production values the range clips. ' + seen + ' of 8 calibration batches fed. ' + txt);
    var live = document.getElementById('calibLive');
    if (firstRender) { firstRender = false; if (live) live.textContent = seen + ' of 8 calibration batches fed. ' + txt; }
    else {
      if (liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(function () {
        liveTimer = null;
        var t = seen + ' of 8 calibration batches fed. ' + txt;
        if (live && live.textContent !== t) live.textContent = t;
      }, 700);
    }
  }
  function feed(k) {
    seen = k; var r = rangeAfter(seen); lo = r[0]; hi = r[1]; shownHi = hi; textHi = hi;
    slider.value = String(k); sliderOut.textContent = k + ' of 8 batches'; render();
  }
  function applyMode(m) { mode = m; bMatch.classList.toggle('active', m === 'match'); bMiss.classList.toggle('active', m === 'miss'); bMatch.setAttribute('aria-pressed', String(m === 'match')); bMiss.setAttribute('aria-pressed', String(m === 'miss')); }
  function rest() { applyMode('match'); feed(1); }
  slider.addEventListener('input', function () { feed(parseInt(slider.value, 10)); });
  resetBtn.addEventListener('click', rest);
  function setMode(m) { applyMode(m); feed(1); }
  bMatch.addEventListener('click', function () { setMode('match'); });
  bMiss.addEventListener('click', function () { setMode('miss'); });
  window.addEventListener('resize', render);
  rest();
})();
