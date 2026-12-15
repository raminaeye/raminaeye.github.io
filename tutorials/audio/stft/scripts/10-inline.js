
(function () {
  var FS = 8000, NS = FS, x = new Float64Array(NS), n, ph = 0, r = DSP.rng(7);
  for (n = 0; n < NS; n++) {
    var t = n / FS, v = 0;
    if (t < 0.3) { ph += 2 * Math.PI * (200 + 1200 * t / 0.3) / FS; v = 0.8 * Math.sin(ph) * Math.min(1, t / 0.01, (0.3 - t) / 0.01); }
    if (t >= 0.6) v += 0.5 * (Math.sin(2 * Math.PI * 1000 * t) + Math.sin(2 * Math.PI * 1050 * t)) * Math.min(1, (t - 0.6) / 0.01, (1 - t) / 0.01);
    x[n] = v + 0.001 * DSP.gauss(r);
  }
  [0.4, 0.44].forEach(function (tc) { var c0 = Math.round(tc * FS); for (var i = 0; i < 8; i++) x[c0 + i] += 2 * (1 - i / 8) * (i % 2 ? -1 : 1); });
  var MS = [8, 16, 32, 64, 128], cache = {}, idx = 2, sl = document.getElementById('t1-l'), cv = document.getElementById('t1-cv');
  function get(i) { if (!cache[i]) { var L = MS[i] * FS / 1000; cache[i] = { L: L, R: L / 4, N: Math.max(L, 256), fr: DSP.spectrogram(x, L, L / 4, Math.max(L, 256)) }; } return cache[i]; }
  var M2 = '<span class="mk" aria-label="marker 2">2</span>', M3 = '<span class="mk" aria-label="marker 3">3</span>';
  var READ = ['At the shortest window ' + M2 + 'the clicks stand apart and ' + M3 + 'the two tones are one blurred band.', 'At a short window ' + M2 + 'the clicks are still apart and ' + M3 + 'the tones are still one band.', 'At a middle window ' + M2 + 'the clicks are just apart and ' + M3 + 'the tones still merge.', 'At a long window ' + M3 + 'the tones split into two lines and ' + M2 + 'the clicks nearly merge.', 'At the longest window ' + M3 + 'the two tone lines are clean and ' + M2 + 'the clicks are one wide smear.'];
  function draw() {
    var S = get(idx), g = AUI.setup(cv, 320), F = AUI.frame(g, { l: 52, r: 10, t: 56, b: 26 }, [0, 1], [0, 1500]), c = g.ctx;   /* fix wave 14 (F6): 20 px more top strip, so marker 2 sits above the clicks */
    AUI.spec(g, F, S.fr, Math.round(1500 / FS * S.N), -60);
    AUI.axes(g, F, '', ''); [0, 0.25, 0.5, 0.75, 1].forEach(function (s) { AUI.tick(g, F, F.X(s) - (s === 1 ? 8 : 0), s === 1 ? '1\u00a0s' : String(s)); });
    [0, 500, 1000, 1500].forEach(function (f) { AUI.tick(g, F, F.Y(f), f === 0 ? '0' : f === 1500 ? '1.5\u00a0kHz' : String(f), true); });
    /* window icon at fixed scale: its width is L on the time axis */
    /* drawn in the strip above the plot, so it never covers the chirp, clicks or tones */
    c.font = 'bold 12px sans-serif'; var WL = 'window, to time scale', wpx = F.X(MS[idx] / 1000) - F.X(0), x0 = F.l + c.measureText(WL).width + 10, y0 = 26;
    c.strokeStyle = '#a04000'; c.lineWidth = 2; c.beginPath(); for (var i = 0; i <= 40; i++) { var px = x0 + i / 40 * wpx, py = y0 + 4 - 20 * 0.5 * (1 - Math.cos(2 * Math.PI * i / 40)); if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); } c.stroke();
    c.fillStyle = '#a3540f'; c.font = 'bold 12px sans-serif'; c.textAlign = 'left'; c.fillText(WL, F.l, y0 - 4); fw3Mark(c, 1, x0 + wpx + 14, y0 - 8); fw3Mark(c, 2, F.X(0.42), F.t - 13); fw3Mark(c, 3, F.X(0.86), F.Y(1200));
    document.getElementById('t1-read').innerHTML = READ[idx];
    AUI.key(document.getElementById('t1-key'));
  }
  sl.addEventListener('input', function () { var v = parseInt(sl.value, 10); idx = v >= 0 && v <= 4 ? v : 2; draw(); });
  AUI.onResize(draw); draw();
  window.__stftT1 = function (i) { return get(i); };
})();
