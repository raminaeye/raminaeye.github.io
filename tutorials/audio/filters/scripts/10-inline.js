
(function () {
  var e = fftSelfCheck(64); if (!(e < 1e-6)) console.error('fft self-check failed', e); else console.log('fft self-check ok', e);
  var FS = 16000, sos = DSP.butterLowSOS(4, 1000, FS), f = 500, sl = document.getElementById('t1-f');
  function draw() {
    var h = DSP.respSOS(sos, f, FS), gn = DSP.mag(h), ph = DSP.phaseCurve(function (q) { return DSP.respSOS(sos, q, FS); }, (function () { var a = []; for (var q = 0; q <= f; q += 10) a.push(q); if (a[a.length - 1] !== f) a.push(f); return a; })());
    var phi = ph[ph.length - 1], lag = -phi / (2 * Math.PI * f), T = 3 / f;
    var g = AUI.setup(document.getElementById('t1-time'), 150), F = AUI.frame(g, { l: 30, r: 8, t: 22, b: 22 }, [0, T], [-1.25, 1.25]);
    AUI.axes(g, F, '', ''); AUI.tick(g, F, F.X(0), '0'); AUI.tick(g, F, F.X(T) - 24, (T * 1000).toFixed(T < 0.002 ? 2 : 1) + '\u00a0ms');
    var xs = [], a = [], b = [], N = 300; for (var i = 0; i <= N; i++) { var t = T * i / N; xs.push(F.X(t)); a.push(F.Y(Math.cos(2 * Math.PI * f * t))); b.push(F.Y(gn * Math.cos(2 * Math.PI * f * (t - lag)))); }
    AUI.path(g, xs, a, '#aab2b8', 2.5); AUI.path(g, xs, b, '#1f618d', 2.4);
    AUI.label(g, 'in', F.X(0) + 4, 14, '#6c7a7d', 'left', true); AUI.label(g, 'out', F.X(0) + 30, 14, '#1f618d', 'left', true); AUI.label(g, 'Butterworth', F.X(T), 14, '#2c3e50', 'right', true);   /* fix wave 1 row 11 */
    var gm = AUI.setup(document.getElementById('t1-mag'), 150), FM = AUI.frame(gm, { l: 52, r: 10, t: 12, b: 22 }, [0, 4000], [-60, 3]), xm = [], ym = [];
    for (var q = 0; q <= 4000; q += 20) { xm.push(FM.X(q)); ym.push(FM.Y(Math.max(-60, DSP.db(DSP.mag(DSP.respSOS(sos, q, FS)))))); }
    AUI.axes(gm, FM, '', ''); [0, 1000, 2000, 3000, 4000].forEach(function (q) { AUI.tick(gm, FM, FM.X(q) - (q === 4000 ? 14 : 0), q === 0 ? '0' : (q / 1000) + (q === 4000 ? '\u00a0kHz' : '')); });
    [0, -20, -40, -60].forEach(function (d) { AUI.tick(gm, FM, FM.Y(d), String(d).replace('-', '\u2212') + '\u00a0dB', true); });
    AUI.path(gm, xm, ym, '#1f618d', 2);
    var dB = DSP.db(gn), c = gm.ctx; c.fillStyle = '#a04000'; c.beginPath(); c.arc(FM.X(f), FM.Y(Math.max(-60, dB)), 6, 0, 2 * Math.PI); c.fill(); var dx9 = FM.X(f), dy9 = FM.Y(Math.max(-60, dB)), pick9 = null, r9, a9, px, py, j, gp9;
    /* fix wave 12: the nearest ring spot around the dot that keeps 4 px from the curve and the |H(f)| label, inside the plot */
    c.save(); c.font = 'bold ' + AUI.FONT; var hw9 = c.measureText('|H(f)|').width; c.restore(); var hx9 = FM.X(2600), hy9 = FM.Y(-18);
    for (r9 = 20; r9 <= 40 && !pick9; r9 += 4) for (a9 = 0; a9 < 360 && !pick9; a9 += 15) {
      px = dx9 + r9 * Math.cos(a9 * Math.PI / 180); py = dy9 + r9 * Math.sin(a9 * Math.PI / 180);
      if (px - 9 < FM.l + 4 || px + 9 > gm.w - 2 || py - 9 < 2 || py + 9 > FM.b - 4) continue;
      gp9 = 1e9; for (j = 0; j < xm.length; j++) gp9 = Math.min(gp9, Math.hypot(xm[j] - px, ym[j] - py) - 1);
      gp9 = Math.min(gp9, Math.hypot(Math.max(hx9 - 2 - px, 0, px - hx9 - hw9 - 2), Math.max(hy9 - 12 - py, 0, py - hy9 - 4)));
      if (gp9 - 9 >= 4) pick9 = [px, py];
    }
    if (!pick9) pick9 = [dx9 + (dx9 > gm.w - 40 ? -18 : 18), Math.max(11, dy9 - 4)]; fw3Mark(c, 1, pick9[0], pick9[1]);
    AUI.label(gm, '|H(f)|', FM.X(2600), FM.Y(-18), '#1f618d', 'left', true);
    var dtxt = (Math.abs(dB) < 0.05 ? '0.0' : dB.toFixed(1).replace('-', '\u2212'));
    document.getElementById('t1-read').innerHTML = '<span class="mk" aria-label="marker 1">1</span>Gain <strong>' + dtxt + '\u00a0dB</strong>';
  }
  sl.addEventListener('input', function () { var v = parseInt(sl.value, 10); f = v >= 100 ? v : 100; draw(); });
  AUI.onResize(draw); draw();
})();
