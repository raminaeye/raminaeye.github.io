
(function () {
  var N = 64, FS = 8000, pos = 10.5, win = 0, sl = document.getElementById('t2-b'), btns = document.querySelectorAll('#t2 .aud-btn'), WS = [null, [], [], []], WN = ['rectangular', 'Hann', 'Hamming', 'Blackman'];
  for (var q = 0; q < N; q++) { var th = 2 * Math.PI * q / N; WS[1].push(0.5 - 0.5 * Math.cos(th)); WS[2].push(0.54 - 0.46 * Math.cos(th)); WS[3].push(0.42 - 0.5 * Math.cos(th) + 0.08 * Math.cos(2 * th)); }
  function spec() {
    var re = new Float64Array(N), im = new Float64Array(N), n, w = WS[win], ref = 0, out = [];
    for (n = 0; n < N; n++) { re[n] = Math.cos(2 * Math.PI * pos * n / N) * (w ? w[n] : 1); ref += (w ? w[n] : 1); }
    fft(re, im); for (var k = 0; k <= N / 2; k++) out.push(DSP.db(2 * Math.hypot(re[k], im[k]) / ref)); return out;
  }
  function draw() {
    var g = AUI.setup(document.getElementById('t2-fr'), 110), F = AUI.frame(g, { l: 30, r: 8, t: 18, b: 10 }, [0, N - 1], [-1.2, 1.2]), xs = [], ys = [], ws = [], n;
    AUI.axes(g, F, '', '');
    for (n = 0; n < N; n++) { xs.push(F.X(n)); var wv = WS[win] ? WS[win][n] : 1; ys.push(F.Y(Math.cos(2 * Math.PI * pos * n / N) * wv)); ws.push(F.Y(wv)); }
    AUI.path(g, xs, ws, '#a04000', 2, win ? null : [5, 4]); AUI.path(g, xs, ys, '#1f618d', 1.6);
    AUI.label(g, 'one frame, window in orange', F.X(0) + 1, 11, '#2c3e50', 'left', true); fw3Mark(g.ctx, 1, F.X(0) - 13, 10);   /* fix wave 14: marker left of the axis top, 4 px clear of it */
    var sp = spec(), gs = AUI.setup(document.getElementById('t2-sp'), 170), FS2 = AUI.frame(gs, { l: 46, r: 8, t: 10, b: 24 }, [-0.5, 32.5], [-80, 0]), c = gs.ctx, k, pk = -200;
    for (k = 0; k <= 32; k++) pk = Math.max(pk, sp[k]);
    for (k = 0; k <= 32; k++) { var v = Math.max(-80, sp[k]), hot = sp[k] > pk - 50; c.fillStyle = hot ? '#a04000' : '#aab2b8'; c.fillRect(FS2.X(k - 0.35), FS2.Y(v), FS2.X(k + 0.35) - FS2.X(k - 0.35), FS2.Y(-80) - FS2.Y(v)); }
    AUI.axes(gs, FS2, '', ''); [0, 8, 16, 24, 32].forEach(function (q) { AUI.tick(gs, FS2, FS2.X(q) - (q === 32 ? 12 : 0), q === 0 ? 'bin 0' : String(q)); });
    [0, -40, -80].forEach(function (d) { AUI.tick(gs, FS2, FS2.Y(d), (d === 0 ? '0' : '\u2212' + (-d)) + '\u00a0dB', true); });
    var cc = gs.ctx; cc.save(); cc.setLineDash([4, 3]); cc.strokeStyle = '#a04000'; cc.beginPath(); cc.moveTo(FS2.X(-0.5), FS2.Y(pk - 50)); cc.lineTo(FS2.X(32.5), FS2.Y(pk - 50)); cc.stroke(); cc.restore(); var top9 = -80; for (k = 28; k <= 32; k++) top9 = Math.max(top9, sp[k]); fw3Mark(cc, 2, FS2.X(30), Math.max(FS2.t + 10, Math.min(FS2.Y(pk - 22), FS2.Y(top9) - 13)));
    document.getElementById('t2-read').innerHTML = 'With the ' + WN[win] + ' window, a tone between bins spreads power across bins; the orange bars are within 50\u00a0dB of the peak.';
    btns.forEach(function (b, j) { b.classList.toggle('on', j === win); b.setAttribute('aria-pressed', j === win ? 'true' : 'false'); });
  }
  sl.addEventListener('input', function () { var v = parseFloat(sl.value); pos = v >= 10 && v <= 11 ? v : 10.5; draw(); });
  btns.forEach(function (b, j) { b.addEventListener('click', function () { win = j; draw(); }); });
  AUI.onResize(draw); draw();
})();
