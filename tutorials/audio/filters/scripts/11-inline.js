
(function () {
  var FS = 16000, sos = DSP.butterLowSOS(4, 1000, FS), lo = 900, hi = 1500, fc = 0, b, k;
  /* FIR cutoff solved so the 31-tap Hamming FIR is also -3 dB at 1 kHz (similar cutoff) */
  for (k = 0; k < 40; k++) { fc = (lo + hi) / 2; b = DSP.lowpassFIR(31, fc, FS, 'hamming'); if (DSP.mag(DSP.respFIR(b, 1000, FS)) < Math.SQRT1_2) lo = fc; else hi = fc; }
  console.log('t2 FIR fc', fc.toFixed(1), 'Hz; |H(1k)| dB', DSP.db(DSP.mag(DSP.respFIR(b, 1000, FS))).toFixed(2));
  var N = 160, x = new Float64Array(N); for (k = 24; k < 56; k++) x[k] = 1;
  var outs = [x, DSP.firFilter(x, b), DSP.sosFilter(x, sos)], mode = 1, btns = document.querySelectorAll('#t2 .aud-btn');
  var freqs = []; for (k = 0; k <= 2000; k += 10) freqs.push(k);
  var phs = [freqs.map(function () { return 0; }), DSP.phaseCurve(function (q) { return DSP.respFIR(b, q, FS); }, freqs), DSP.phaseCurve(function (q) { return DSP.respSOS(sos, q, FS); }, freqs)];
  var READ = ['With no filter, the 2\u00a0ms pulse comes out as it went in.', 'Every frequency waits the same <var>\\(M/2\\)</var> samples, so the ringing is the same before and after each edge.', 'Frequencies near the cutoff wait longest, so the ringing piles up <strong>after</strong> each edge.'];
  function draw() {
    var g = AUI.setup(document.getElementById('t2-time'), 150), F = AUI.frame(g, { l: 30, r: 8, t: 22, b: 22 }, [0, N / FS * 1000], [-0.3, 1.3]), xs = [], a = [], o = [];
    AUI.axes(g, F, '', ''); [0, 5, 10].forEach(function (m) { AUI.tick(g, F, F.X(m) - (m === 10 ? 12 : 0), m === 10 ? '10\u00a0ms' : String(m)); }); AUI.tick(g, F, F.Y(1), '1', true); AUI.tick(g, F, F.Y(0), '0', true);
    for (k = 0; k < N; k++) { xs.push(F.X(k / FS * 1000)); a.push(F.Y(x[k])); o.push(F.Y(outs[mode][k])); }
    AUI.path(g, xs, a, '#aab2b8', 2.5); AUI.path(g, xs, o, '#1f618d', 2.2);
    AUI.label(g, 'in', F.X(0) + 4, 14, '#6c7a7d', 'left', true); AUI.label(g, 'out', F.X(0) + 30, 14, '#1f618d', 'left', true);
    var gp = AUI.setup(document.getElementById('t2-ph'), 140), FP = AUI.frame(gp, { l: 46, r: 10, t: 12, b: 22 }, [0, 2000], [-720, 0]), px = freqs.map(function (q) { return FP.X(q); });
    AUI.axes(gp, FP, '', ''); [0, 1000, 2000].forEach(function (q) { AUI.tick(gp, FP, FP.X(q) - (q === 2000 ? 14 : 0), q === 0 ? '0' : (q / 1000) + '\u00a0kHz'); });
    [0, -360, -720].forEach(function (d) { AUI.tick(gp, FP, FP.Y(d), (d === 0 ? '0' : '\u2212' + (-d)) + '\u00b0', true); });
    [1, 2].forEach(function (m) { if (m !== mode) AUI.path(gp, px, phs[m].map(function (p) { return FP.Y(p * 180 / Math.PI); }), '#d5d8dc', 1.6); });
    AUI.path(gp, px, phs[mode].map(function (p) { return FP.Y(p * 180 / Math.PI); }), mode === 2 ? '#a04000' : '#1f618d', 2.4);
    var pt9 = mode === 0 ? 'phase, flat at 0' : (mode === 1 ? 'phase, a straight line' : 'phase, bent'), pc9 = gp.ctx; pc9.font = 'bold ' + pc9.font; var ph9 = pc9.measureText(pt9).width / 2; pc9.font = pc9.font.replace(/^bold /, '');
    /* fix wave 10 (recheck9 minors 4, 5): label, marker 2 and marker 1 take the first spot clear of every curve drawn on their canvas */
    var far10 = function (P, x0, y0, x1, y1, m) { for (var i = 1; i < P.length; i++) { var ax = P[i - 1][0], ay = P[i - 1][1], bx = P[i][0], by = P[i][1]; if (Math.max(ax, bx) < x0 - m || Math.min(ax, bx) > x1 + m || Math.max(ay, by) < y0 - m || Math.min(ay, by) > y1 + m) continue; for (var s = 0; s <= 8; s++) { var qx = ax + (bx - ax) * s / 8, qy = ay + (by - ay) * s / 8; if (Math.hypot(Math.max(x0 - qx, 0, qx - x1), Math.max(y0 - qy, 0, qy - y1)) < m) return false; } } return true; };
    var phC10 = [1, 2, mode].filter(function (m, i, A) { return A.indexOf(m) === i; }).map(function (m) { return phs[m].map(function (p, i) { return [px[i], FP.Y(p * 180 / Math.PI)]; }); });
    /* tiers: the full label in the top rows, then the short label in the top rows, then the full label anywhere */
    var full10 = pt9, short10 = ['flat at 0', 'straight line', 'bent'][mode], top10 = mode === 0 ? [-100, -110, -120, -130, -140, -160, -190] : [-60, -80, -100, -120, -140, -160];
    var FX10 = []; for (var q = 0; q <= 26; q++) FX10.push(0.6 + (q % 2 ? 1 : -1) * Math.ceil(q / 2) * 0.025);
    var pick10 = null;
    [[full10, top10], [short10, top10], [full10, top10.concat([-250, -320, -400, -480, -560, -640])]].some(function (tier) {
      pc9.font = 'bold ' + pc9.font; var hw = pc9.measureText(tier[0]).width / 2; pc9.font = pc9.font.replace(/^bold /, '');
      return tier[1].some(function (dg) { return FX10.some(function (fx) { return [[hw + 14, -5], [-hw - 14, -5], [hw - 9, 17], [9 - hw, 17]].some(function (sd) {
        var x = FP.X(2000 * fx), y = FP.Y(dg), mx = x + sd[0], my = y + sd[1];
        if (Math.min(x - hw, mx - 9) < FP.l + 4 || Math.max(x + hw, mx + 9) > FP.r || Math.min(y - 10, my - 9) < FP.t || Math.max(y + 3, my + 9) > FP.b) return false;
        var ok = phC10.every(function (P) { return far10(P, x - hw, y - 10, x + hw, y + 3, 4) && far10(P, mx - 9, my - 9, mx + 9, my + 9, 4); });
        if (ok) pick10 = [tier[0], x, y, mx, my]; return ok; }); }); }); });
    if (!pick10) pick10 = [full10, FP.X(1000), FP.Y(mode === 0 ? -190 : -60), FP.X(1000) + ph9 + 14, FP.Y(mode === 0 ? -190 : -60) - 5];
    AUI.label(gp, pick10[0], pick10[1], pick10[2], '#2c3e50', 'center', true); fw3Mark(gp.ctx, 2, pick10[3], pick10[4]);
    var tC10 = [xs.map(function (v, i) { return [v, a[i]]; }), xs.map(function (v, i) { return [v, o[i]]; })], m1x = F.X(56 / FS * 1000) + 14, m1y = F.Y(1.12);
    [F.Y(1.12), F.Y(0.6)].some(function (y) { for (var x = F.X(56 / FS * 1000) + 14; x <= F.r - 10; x += 2) {
      if (tC10.every(function (P) { return far10(P, x, y, x, y, 15); })) { m1x = x; m1y = y; return true; } } return false; });
    fw3Mark(g.ctx, 1, m1x, m1y);
    btns.forEach(function (bt, j) { bt.classList.toggle('on', j === mode); bt.setAttribute('aria-pressed', j === mode ? 'true' : 'false'); });
    var r2 = document.getElementById('t2-read'); r2.innerHTML = READ[mode]; if (window.siteMath) siteMath.typeset(r2);
  }
  btns.forEach(function (bt, j) { bt.addEventListener('click', function () { mode = j; draw(); }); });
  AUI.onResize(draw); draw();
})();
