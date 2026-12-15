
(function () {
  var N = 64, x = new Float64Array(N), n, k;
  for (n = 0; n < N; n++) x[n] = Math.cos(2 * Math.PI * 5 * n / N) + 0.6 * Math.cos(2 * Math.PI * 12 * n / N);
  var re = Float64Array.from(x), im = new Float64Array(N); fft(re, im);
  var K = 5, sl = document.getElementById('t2-k');
  function draw() {
    var g = AUI.setup(document.getElementById('t2-sig'), 120), F = AUI.frame(g, { l: 30, r: 8, t: 22, b: 8 }, [0, N - 1], [-1.8, 1.8]), xs = [], ys = [], ws = [];
    AUI.axes(g, F, '', '');
    for (n = 0; n < N; n++) { xs.push(F.X(n)); ys.push(F.Y(x[n])); ws.push(F.Y(Math.cos(2 * Math.PI * K * n / N))); }
    AUI.path(g, xs, ys, '#95a5a6', 2); AUI.path(g, xs, ws, '#1f618d', 1.8);
    AUI.label(g, 'signal', F.X(0) + 2, 14, '#6c7a7d', 'left', true); AUI.label(g, 'cosine of wave <var>k</var>', F.X(N - 1), 14, '#1f618d', 'right', true);
    var gp = AUI.setup(document.getElementById('t2-prod'), 100), FP = AUI.frame(gp, { l: 30, r: 8, t: 20, b: 8 }, [0, N - 1], [-1.8, 1.8]), cp = gp.ctx, sum = 0;
    AUI.axes(gp, FP, '', '');
    for (n = 0; n < N; n++) { var p = x[n] * Math.cos(2 * Math.PI * K * n / N); sum += p; cp.fillStyle = p >= 0 ? '#1e8449' : '#c0392b'; var y0 = FP.Y(0), y1 = FP.Y(p); cp.fillRect(FP.X(n) - 1.6, Math.min(y0, y1), 3.2, Math.abs(y1 - y0)); }
    AUI.label(gp, 'green adds, red subtracts', FP.X(0) + 1, 13, '#2c3e50', 'left', true); fw3Mark(cp, 1, FP.X(0) - 13, 10);   /* fix wave 14: marker left of the axis top, 4 px clear of it */
    var gb = AUI.setup(document.getElementById('t2-bars'), 92), FB = AUI.frame(gb, { l: 30, r: 8, t: 8, b: 22 }, [-0.5, 32.5], [0, 34]), cb = gb.ctx;
    for (k = 0; k <= 32; k++) { var m = Math.hypot(re[k], im[k]); cb.fillStyle = k === K ? '#a04000' : '#aab2b8'; var h = Math.max(1.5, FB.Y(0) - FB.Y(m)); cb.fillRect(FB.X(k - 0.35), FB.Y(0) - h, FB.X(k + 0.35) - FB.X(k - 0.35), h); }
    AUI.axes(gb, FB, '', ''); [0, 8, 16, 24, 32].forEach(function (q) { AUI.tick(gb, FB, FB.X(q), 'k ' + q); }); fw3Mark(cb, 2, Math.min(FB.X(K) + 14, gb.w - 12), FB.t + 10);
    var match = Math.abs(sum) > 1;
    document.getElementById('t2-read').innerHTML = '<span class="mk" aria-label="marker 2">2</span>The bin the slider picks. <span class="mk" aria-label="marker 1">1</span>The products add to <strong>' + (Math.abs(sum) < 0.05 ? 0 : sum).toFixed(1).replace('-', '\u2212') + '</strong>, ' + (match ? 'a match.' : 'no match.'); if (window.siteMath) siteMath.typeset(document.getElementById('t2-read'));
  }
  sl.addEventListener('input', function () { K = parseInt(sl.value, 10); if (!(K >= 0)) K = 0; draw(); });
  AUI.onResize(draw); draw();
})();
