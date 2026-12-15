
(function () {
  var e = fftSelfCheck(64); if (!(e < 1e-6)) console.error('fft self-check failed', e); else console.log('fft self-check ok', e);
  var N = 64, FS = 8000, T = [[], [], []], SPEC = [], n;
  for (n = 0; n < N; n++) {
    T[0].push(n < N / 2 ? 1 : -1);
    T[1].push(2 * n / N - 1);
    T[2].push(0.7 * Math.cos(2 * Math.PI * 2 * n / N) + 0.45 * Math.cos(2 * Math.PI * 3 * n / N + 0.8) + 0.35 * Math.cos(2 * Math.PI * 4 * n / N + 2.1));
  }
  T.forEach(function (t) { var re = Float64Array.from(t), im = new Float64Array(N); fft(re, im); SPEC.push([re, im]); });
  var tgt = 0, K = 3, cv = document.getElementById('t1-cv'), bars = document.getElementById('t1-bars'), sl = document.getElementById('t1-k'), btns = document.querySelectorAll('#t1 .aud-btn');
  function recon(t, x) { var re = SPEC[t][0], im = SPEC[t][1], y = re[0] / N; for (var k = 1; k <= Math.min(K, 31); k++) { var a = 2 * Math.PI * k * x / N; y += 2 / N * (re[k] * Math.cos(a) - im[k] * Math.sin(a)); } if (K >= 32) y += re[32] / N * Math.cos(Math.PI * x); return y; }
  function draw() {
    var g = AUI.setup(cv, 190), F = AUI.frame(g, { l: 30, r: 8, t: 10, b: 22 }, [0, N], [-1.6, 1.6]), c = g.ctx, t = T[tgt];
    AUI.axes(g, F, '', ''); AUI.tick(g, F, F.X(0), '0'); AUI.tick(g, F, F.X(N) - 22, '8\u00a0ms'); AUI.tick(g, F, F.Y(1), '1', true); AUI.tick(g, F, F.Y(-1), '\u22121', true);
    var xs = [], ys = []; for (n = 0; n < N; n++) { xs.push(F.X(n)); ys.push(F.Y(t[n])); xs.push(F.X(n + 1)); ys.push(F.Y(t[n])); }
    if (tgt === 2) { xs = []; ys = []; for (n = 0; n <= 4 * N; n++) { var xx = n / 4; xs.push(F.X(xx)); var v = 0.7 * Math.cos(2 * Math.PI * 2 * xx / N) + 0.45 * Math.cos(2 * Math.PI * 3 * xx / N + 0.8) + 0.35 * Math.cos(2 * Math.PI * 4 * xx / N + 2.1); ys.push(F.Y(v)); } }
    AUI.path(g, xs, ys, '#aab2b8', 5);
    var px = [], py = [], err = 0, ref = 0; for (n = 0; n <= 4 * N; n++) { px.push(F.X(n / 4)); py.push(F.Y(Math.max(-1.6, Math.min(1.6, recon(tgt, n / 4))))); }
    for (n = 0; n < N; n++) { var d = recon(tgt, n) - t[n]; err += d * d; ref += t[n] * t[n]; }
    AUI.path(g, px, py, '#1f618d', 2.2);
    AUI.label(g, 'target', F.X(1), F.Y(1.42), '#6c7a7d', 'left', true); AUI.label(g, 'sum of <var>K</var> waves', F.X(N) - 4, F.Y(1.42), '#1f618d', 'right', true); c.font = 'bold ' + AUI.FONT; fw3Mark(c, 1, F.X(N) - 18 - c.measureText('sum of K waves').width, F.Y(1.42) - 4);
    var gb = AUI.setup(bars, 92), FB = AUI.frame(gb, { l: 30, r: 8, t: 8, b: 22 }, [-0.5, 32.5], [0, 1]), cb = gb.ctx, re = SPEC[tgt][0], im = SPEC[tgt][1], mx = 0, k;
    for (k = 1; k <= 32; k++) mx = Math.max(mx, Math.hypot(re[k], im[k]));
    for (k = 1; k <= 32; k++) { var h = Math.hypot(re[k], im[k]) / mx, x0 = FB.X(k - 0.38), x1 = FB.X(k + 0.38); cb.fillStyle = k <= K ? '#1f618d' : '#fff'; cb.strokeStyle = k <= K ? '#1f618d' : '#95a5a6'; cb.lineWidth = 1; if (h > 0.004) { cb.fillRect(x0, FB.Y(h), x1 - x0, FB.Y(0) - FB.Y(h)); cb.strokeRect(x0, FB.Y(h), x1 - x0, FB.Y(0) - FB.Y(h)); } }
    AUI.axes(gb, FB, '', ''); [1, 8, 16, 24, 32].forEach(function (q) { AUI.tick(gb, FB, FB.X(q), 'k ' + q); }); fw3Mark(cb, 2, Math.min(FB.X(K) + 16, gb.w - 12), FB.t + 10);
    var pct = Math.round(100 * Math.sqrt(err / ref));
    document.getElementById('t1-read').innerHTML = '<span class="mk" aria-label="marker 1">1</span>With <var>\\(K = ' + K + '\\)</var> waves, the sum misses the target by <strong>' + pct + '%</strong> (the root mean square of the gap over that of the target).'; if (window.siteMath) siteMath.typeset(document.getElementById('t1-read'));
    btns.forEach(function (b, j) { b.classList.toggle('on', j === tgt); b.setAttribute('aria-pressed', j === tgt ? 'true' : 'false'); });
  }
  sl.addEventListener('input', function () { K = parseInt(sl.value, 10) || 1; draw(); });
  btns.forEach(function (b, j) { b.addEventListener('click', function () { tgt = j; draw(); }); });
  AUI.onResize(draw); draw();
})();
