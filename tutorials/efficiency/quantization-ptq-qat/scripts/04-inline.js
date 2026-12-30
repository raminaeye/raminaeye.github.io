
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
  var wtDemo = document.getElementById('calibDemo');
  if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
    var lo = +slider.min || 1, hi = +slider.max || lo, stepN = +slider.step || 1;
    feed(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
  };
})();

(function () {
  var cv = document.getElementById('ptqLevelsCanvas');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var bitsEl = document.getElementById('ptqBits');
  var rangeEl = document.getElementById('ptqRange');
  var bitsOut = document.getElementById('ptqBitsOut');
  var rangeOut = document.getElementById('ptqRangeOut');
  var read = document.getElementById('ptqLevelsRead');
  var live = document.getElementById('ptqLevelsLive');
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function normal(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var XMIN = -3.2, XMAX = 3.2, NB = 60;
  var r = rng(29), weights = [];
  while (weights.length < 4000) {
    var w0 = (r() < 0.85 ? 0.7 : 1.4) * normal(r);
    if (w0 >= XMIN && w0 <= XMAX) weights.push(w0);
  }
  var hist = new Array(NB).fill(0);
  weights.forEach(function (x) {
    var b = Math.floor((x - XMIN) / (XMAX - XMIN) * NB);
    if (b >= 0 && b < NB) hist[b]++;
  });
  var liveTimer = null;
  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }
  function fmt(x, d) { return x.toFixed(d).replace('-', '−'); }
  function render() {
    var bits = parseInt(bitsEl.value, 10);
    var range = parseFloat(rangeEl.value);
    var levels = Math.pow(2, bits);
    var step = 2 * range / (levels - 1);
    var levelCounts = new Array(levels).fill(0);
    var mse = 0, largest = 0, clipped = 0;
    weights.forEach(function (x) {
      var c = Math.max(-range, Math.min(range, x));
      if (c !== x) clipped++;
      var k = Math.round((c + range) / step);
      k = Math.max(0, Math.min(levels - 1, k));
      levelCounts[k]++;
      var err = x - (-range + k * step);
      mse += err * err;
      if (Math.abs(err) > largest) largest = Math.abs(err);
    });
    mse /= weights.length;
    var clippedShare = 100 * clipped / weights.length;
    bitsOut.textContent = bits + ' bits, ' + levels + ' levels';
    rangeOut.textContent = '−' + fmt(range, 1) + ' to ' + fmt(range, 1);
    read.innerHTML = '<span class="ptq-w-levels">' + levels + ' quantization levels</span>, step ' + fmt(step, 3) +
      ' · <span class="ptq-w-error">mean squared error ' + fmt(mse, 4) + '</span>' +
      ' · <span class="ptq-w-error">largest error ' + fmt(largest, 2) + '</span>' +
      ' · <span class="ptq-w-range">clipped share ' + fmt(clippedShare, 1) + '%</span>';
    var summary = bits + ' bits, ' + levels + ' quantization levels, calibration range −' + fmt(range, 1) + ' to ' + fmt(range, 1) +
      ', step ' + fmt(step, 3) + ', mean squared error ' + fmt(mse, 4) + ', largest error ' + fmt(largest, 2) +
      ', clipped share ' + fmt(clippedShare, 1) + ' percent.';
    cv.setAttribute('aria-label', 'Weight histogram bins collapsing onto quantization levels inside the calibration range. ' + summary);
    if (liveTimer) clearTimeout(liveTimer);
    liveTimer = setTimeout(function () { liveTimer = null; if (live) live.textContent = summary; }, 600);

    var dpr = window.devicePixelRatio || 1;
    var W = cv.clientWidth, H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var ink = cssVar('--fig-ink', '#1E293B'), muted = cssVar('--fig-muted', '#64748B');
    var blue = cssVar('--fig-blue', '#2563EB'), teal = cssVar('--fig-teal', '#0F766E');
    var amber = cssVar('--fig-amber', '#B45309'), rose = cssVar('--fig-rose', '#BE123C');
    var grid = cssVar('--fig-grid', '#E2E8F0');
    var L = 12, R = W - 12, top = 26, base = H - 34;
    function X(v) { return L + (v - XMIN) / (XMAX - XMIN) * (R - L); }
    var ymax = Math.max.apply(null, hist.concat(levelCounts)) * 1.08;
    function Y(c) { return base - c / ymax * (base - top); }
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var y = base - f * (base - top);
      ctx.beginPath(); ctx.moveTo(L, y + 0.5); ctx.lineTo(R, y + 0.5); ctx.stroke();
    });
    var levelW = Math.max(2, Math.min(26, step / (XMAX - XMIN) * (R - L) * 0.72));
    ctx.fillStyle = teal;
    for (var k2 = 0; k2 < levels; k2++) {
      if (!levelCounts[k2]) continue;
      var cx = X(-range + k2 * step);
      ctx.fillRect(cx - levelW / 2, Y(levelCounts[k2]), levelW, base - Y(levelCounts[k2]));
    }
    var bw = (R - L) / NB;
    for (var b = 0; b < NB; b++) {
      var mid = XMIN + (b + 0.5) / NB * (XMAX - XMIN);
      var clippedBin = Math.abs(mid) > range;
      ctx.globalAlpha = clippedBin ? 0.75 : 0.5;
      ctx.fillStyle = clippedBin ? rose : blue;
      ctx.fillRect(L + b * bw + 0.5, Y(hist[b]), Math.max(1, bw - 1), base - Y(hist[b]));
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = clippedBin ? rose : blue;
      ctx.lineWidth = 1;
      ctx.strokeRect(L + b * bw + 0.5, Y(hist[b]) + 0.5, Math.max(1, bw - 1), Math.max(0, base - Y(hist[b]) - 0.5));
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = muted; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(L, base + 0.5); ctx.lineTo(R, base + 0.5); ctx.stroke();
    ctx.strokeStyle = amber; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    [-range, range].forEach(function (v) {
      ctx.beginPath(); ctx.moveTo(X(v), top - 8); ctx.lineTo(X(v), base); ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.font = '13px sans-serif'; ctx.fillStyle = amber; ctx.textAlign = 'center';
    ctx.fillText('calibration range', W / 2, 16);
    ctx.fillStyle = muted;
    [-3, 0, 3].forEach(function (v) { ctx.fillText(fmt(v, 0), X(v), base + 20); });
  }
  bitsEl.addEventListener('input', render);
  rangeEl.addEventListener('input', render);
  window.addEventListener('resize', render);
  if (window.MutationObserver) {
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  render();
  var wtDemo = document.getElementById('ptqLevelsDemo');
  if (wtDemo && bitsEl) wtDemo.wtStep = function (ordinal) {
    var lo = +bitsEl.min || 2, hi = +bitsEl.max || lo, stepN = +bitsEl.step || 1;
    bitsEl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    render();
  };
})();
