
/* Room tail tool (reverberation section 6, P86; fix wave 1). One simulated room tail, Polack model h[n] = b[n] e^(-zeta n)
   plus optional white background noise, fs 8 kHz, fixed seeds 11 (tail) and 23 (noise) with DSP.rng and DSP.gauss.
   The tail and noise run for 5 s (NT), twice the 2.5 s view (NV), so the energy decay curve (EDC) sums energy past the
   view and has no window-edge dive. Plot, fit and -60 dB search use the view. The noise floor is the EDC level at the
   view end. Verdict: none / below (reaches -60 dB) / clear (never reaches -60 dB, fit within 5% of T60) / bends (fit over
   5% long) / inside (no -35 dB point, no fit). Every state is reproduced by build-t4/fixwave2/tool_model.py (tool_model.out).
   Fix wave 2 (PM6): canvas labels are placed by a clear-zone search against the drawn traces, lines and earlier labels. */
(function () {
  var FS = 8000, NV = 20000, NT = 40000, TMAX = 2.5, NZ = [null, -80, -70, -60, -50];
  var fig = document.getElementById('rtTool'); if (!fig) return;
  var sT = document.getElementById('rtT60'), sN = document.getElementById('rtNz');
  var cA = document.getElementById('rtA'), cB = document.getElementById('rtB'), rd = document.getElementById('rtRead');
  var r1 = DSP.rng(11), r2 = DSP.rng(23), Bn = new Float64Array(NT), Wn = new Float64Array(NT);
  for (var i = 0; i < NT; i++) Bn[i] = DSP.gauss(r1);
  for (i = 0; i < NT; i++) Wn[i] = DSP.gauss(r2);
  var h = new Float64Array(NT), e = new Float64Array(NT), edb = new Float64Array(NV);
  var T60S = '<var>T</var><sub>60</sub>', MN = '\u2212';
  function f2(v) { return v.toFixed(2); }
  function dB1(v) { return MN + (-v).toFixed(1); }
  /* clear-zone label placement (fix wave 2, PM6): obstacles are polylines in px; a label box (padded) must cross none */
  function segHit(r, x1, y1, x2, y2) {
    if (Math.max(x1, x2) < r[0] || Math.min(x1, x2) > r[2] || Math.max(y1, y2) < r[1] || Math.min(y1, y2) > r[3]) return false;
    if (x1 >= r[0] && x1 <= r[2] && y1 >= r[1] && y1 <= r[3]) return true;
    if (x2 >= r[0] && x2 <= r[2] && y2 >= r[1] && y2 <= r[3]) return true;
    var E = [[r[0], r[1], r[2], r[1]], [r[2], r[1], r[2], r[3]], [r[2], r[3], r[0], r[3]], [r[0], r[3], r[0], r[1]]];
    function cr(ax, ay, bx, by, cx, cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); }
    for (var k = 0; k < 4; k++) { var q = E[k], d1 = cr(x1, y1, x2, y2, q[0], q[1]), d2 = cr(x1, y1, x2, y2, q[2], q[3]), d3 = cr(q[0], q[1], q[2], q[3], x1, y1), d4 = cr(q[0], q[1], q[2], q[3], x2, y2); if (d1 * d2 <= 0 && d3 * d4 <= 0) return true; }
    return false;
  }
  function boxHits(r, obs) {
    for (var i = 0; i < obs.length; i++) { var o = obs[i];
      if (o.box) { if (!(r[2] < o.box[0] || r[0] > o.box[2] || r[3] < o.box[1] || r[1] > o.box[3])) return true; continue; }
      for (var j = 1; j < o.xs.length; j++) if (segHit(r, o.xs[j - 1], o.ys[j - 1], o.xs[j], o.ys[j])) return true; }
    return false;
  }
  /* search candidate boxes (w x h, top-left x,y) inside lim; score(x, y) is lower for better spots; pad keeps 4 px of air */
  function place(w, hh, lim, obs, score) {
    var best = null, bs = Infinity, P = 4;
    for (var y = lim[1]; y + hh <= lim[3]; y += 2) for (var x = lim[0]; x + w <= lim[2]; x += 3) {
      var sc = score(x, y); if (sc >= bs) continue;
      if (boxHits([x - P, y - P, x + w + P, y + hh + P], obs)) continue;
      bs = sc; best = [x, y];
    }
    if (!best && window.console) console.warn('rtTool: no clear spot for a label');
    return best;
  }
  function lw(g, s) { var c = g.ctx; c.font = 'bold ' + AUI.FONT; return c.measureText(s.replace(/<[^>]+>/g, '')).width * 1.04 + 2; }
  function state() {
    var T60 = (+sT.value) / 10, nd = NZ[+sN.value], z = 3 * Math.LN10 / (T60 * FS), a = nd === null ? 0 : Math.pow(10, nd / 20);
    for (var n = 0; n < NT; n++) h[n] = Bn[n] * Math.exp(-z * n) + a * Wn[n];
    var acc = 0;
    for (n = NT - 1; n >= 0; n--) { acc += h[n] * h[n]; e[n] = acc; }
    for (n = 0; n < NV; n++) edb[n] = 10 * Math.log10(e[n] / e[0] + 1e-30);
    var i5 = -1, i35 = -1, i60 = -1;
    for (n = 0; n < NV; n++) { if (i5 < 0 && edb[n] <= -5) i5 = n; if (i35 < 0 && edb[n] <= -35) i35 = n; if (i60 < 0 && edb[n] <= -60) { i60 = n; break; } }
    var fit = null, sl = 0, b0 = 0;
    if (i5 >= 0 && i35 > i5 + 1) {
      var m = i35 - i5, sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (n = i5; n < i35; n++) { var t = n / FS; sx += t; sy += edb[n]; sxx += t * t; sxy += t * edb[n]; }
      sl = (m * sxy - sx * sy) / (m * sxx - sx * sx); b0 = (sy - sl * sx) / m;
      if (isFinite(sl) && sl < 0) fit = -60 / sl;
    }
    var floor = nd === null ? null : edb[NV - 1], fr = floor === null ? null : Math.round(floor * 10) / 10, cs;
    if (nd === null) cs = 'none'; else if (fit === null) cs = 'inside'; else if (i60 >= 0) cs = 'below'; else if (fit <= 1.05 * T60) cs = 'clear'; else cs = 'bends';   /* fix wave 2 N3: bent means the fit reads over 5% long, as shown */
    return { T60: T60, nd: nd, fit: fit, sl: sl, b0: b0, cross: i60 < 0 ? null : i60 / FS, i5: i5, floor: floor, fr: fr, cs: cs };
  }
  function title(g, F, s) { var c = g.ctx; c.fillStyle = '#555'; c.font = AUI.FONT; c.textAlign = 'left'; c.fillText(s, F.l, F.t - 9); }
  function plotA(S) {
    var g = AUI.setup(cA, 164), F = AUI.frame(g, { l: 44, r: 10, t: 26, b: 24 }, [0, TMAX], [-100, 10]);
    AUI.axes(g, F, 's', ''); title(g, F, 'tail level, dB');
    [0, 0.5, 1, 1.5, 2, 2.5].forEach(function (t) { AUI.tick(g, F, F.X(t), String(t)); });
    [0, -60].forEach(function (d) { AUI.tick(g, F, F.Y(d), d === 0 ? '0' : MN + (-d), true); });
    var px = Math.max(1, Math.floor(F.r - F.l)), per = NV / px, xs = [], ys = [];
    for (var p = 0; p < px; p++) {
      var lo = Math.floor(p * per), hi = Math.max(lo + 1, Math.min(NV, Math.floor((p + 1) * per))), ss = 0;
      for (var n = lo; n < hi; n++) ss += h[n] * h[n];
      var lv = 10 * Math.log10(ss / (hi - lo) + 1e-30);
      if (lv < -100) break;   /* fix wave 1: the trace stops at the axis floor instead of running along it */
      xs.push(F.l + p + .5); ys.push(F.Y(Math.min(10, lv)));
    }
    AUI.path(g, xs, ys, 'rgba(31,97,141,.85)', 1.4);
    var tEnd = Math.min(TMAX, S.T60 * 100 / 60), yEnd = -60 * tEnd / S.T60, ex = [F.X(0), F.X(tEnd)], ey = [F.Y(0), F.Y(yEnd)];
    AUI.path(g, ex, ey, '#a3540f', 2, [6, 4]);
    var obs = [{ xs: xs, ys: ys }, { xs: ex, ys: ey }], yN = null, LH = 15, lim = [F.l + 3, F.t + 1, F.r - 2, F.b - 3];
    if (S.nd !== null) { yN = F.Y(S.nd); AUI.path(g, [F.l, F.r], [yN, yN], '#5d6d7e', 1.5, [3, 3]); obs.push({ xs: [F.l, F.r], ys: [yN, yN] }); }
    if (yN !== null) {   /* noise label first: the clear spot nearest its line, toward the right */
      var nt = 'noise ' + MN + (-S.nd) + ' dB', nw = lw(g, nt);
      var pn = place(nw, LH, lim, obs, function (x, y) { var cy = y + LH / 2; return Math.abs(cy - yN) * 2 + (F.r - x - nw) * 0.2; });
      if (pn) { AUI.label(g, nt, pn[0], pn[1] + 12, '#5d6d7e', 'left', true); obs.push({ box: [pn[0] - 3, pn[1] - 3, pn[0] + nw + 3, pn[1] + LH + 3] }); }
    }
    /* envelope label: the clear spot nearest the dashed line's upper half */
    var ew = lw(g, 'envelope'), mx = (ex[0] + ex[1]) / 2, my = (ey[0] + ey[1]) / 2;
    var pe = place(ew, LH, lim, obs, function (x, y) {
      var cx = x + ew / 2, cy = y + LH / 2, dx = ex[1] - ex[0], dy = ey[1] - ey[0], tt = Math.max(0, Math.min(.6, ((cx - ex[0]) * dx + (cy - ey[0]) * dy) / (dx * dx + dy * dy)));
      var below = cy > ey[0] + (cx - ex[0]) * dy / dx ? 12 : 0;   /* prefer the side above the line */
      return Math.hypot(cx - ex[0] - tt * dx, cy - ey[0] - tt * dy) + 0.15 * Math.hypot(cx - mx, cy - my) + below;
    });
    if (pe) AUI.label(g, 'envelope', pe[0], pe[1] + 12, '#a3540f', 'left', true);
  }
  function plotB(S) {
    var g = AUI.setup(cB, 186), F = AUI.frame(g, { l: 44, r: 12, t: 26, b: 24 }, [0, TMAX], [-80, 0]), c = g.ctx;
    AUI.axes(g, F, 's', ''); title(g, F, 'decay curve (EDC), dB');
    [0, 0.5, 1, 1.5, 2, 2.5].forEach(function (t) { AUI.tick(g, F, F.X(t), String(t)); });
    [0, -35, -60].forEach(function (d) { AUI.tick(g, F, F.Y(d), d === 0 ? '0' : MN + (-d), true); });
    c.fillStyle = 'rgba(163,84,15,.10)'; c.fillRect(F.l, F.Y(-5), F.r - F.l, F.Y(-35) - F.Y(-5));
    AUI.path(g, [F.l, F.r], [F.Y(-60), F.Y(-60)], '#5d6d7e', 1.2, [5, 4]);
    if (S.floor !== null && S.floor > -80) {
      var yF = F.Y(S.floor);
      AUI.path(g, [F.l, F.r], [yF, yF], '#7d3c98', 1.4, [2, 3]);
    }
    var xs = [], ys = [], step = Math.max(1, Math.floor(NV / 600));
    for (var n = 0; n < NV; n += step) { if (edb[n] < -80) { xs.push(F.X(n / FS)); ys.push(F.Y(-80)); break; } xs.push(F.X(n / FS)); ys.push(F.Y(edb[n])); }
    if (edb[NV - 1] >= -80 && n >= NV) { xs.push(F.X(TMAX)); ys.push(F.Y(edb[NV - 1])); }
    AUI.path(g, xs, ys, '#0e6b59', 2.6);
    var xT = F.X(Math.min(TMAX, S.T60)), obs = [{ xs: xs, ys: ys }, { xs: [xT, xT], ys: [F.t, F.b] }, { xs: [F.l, F.r], ys: [F.Y(-60), F.Y(-60)] }];
    if (S.floor !== null && S.floor > -80) obs.push({ xs: [F.l, F.r], ys: [F.Y(S.floor), F.Y(S.floor)] });
    AUI.path(g, [xT, xT], [F.t, F.b], '#2c3e50', 1.2, [2, 3]);
    var tw = lw(g, 'true T60');
    if (xT + 4 + tw <= F.r) { AUI.label(g, 'true ' + T60S, xT + 4, F.t + 14, '#2c3e50', 'left', true); obs.push({ box: [xT + 1, F.t, xT + 7 + tw, F.t + 18] }); }
    else { AUI.label(g, 'true ' + T60S, xT - 4, F.t + 14, '#2c3e50', 'right', true); obs.push({ box: [xT - 7 - tw, F.t, xT - 1, F.t + 18] }); }
    if (S.fit !== null) {
      var t0 = S.i5 / FS, t1 = Math.min(TMAX, (-60 - S.b0) / S.sl), fx = [F.X(t0), F.X(t1)], fy = [F.Y(S.b0 + S.sl * t0), F.Y(Math.max(-80, S.b0 + S.sl * t1))];
      AUI.path(g, fx, fy, '#a3540f', 2, [6, 4]); obs.push({ xs: fx, ys: fy });
      if (S.fit <= TMAX) { var fxm = Math.min(F.X(S.fit), F.r - 6); c.fillStyle = '#a3540f'; c.beginPath(); c.arc(fxm, F.Y(-60), 4.5, 0, 2 * Math.PI); c.fill(); obs.push({ box: [fxm - 5, F.Y(-60) - 5, fxm + 5, F.Y(-60) + 5] }); }
    }
    if (S.cross !== null) { var cxm = Math.min(F.X(S.cross), F.r - 8); c.strokeStyle = '#0e6b59'; c.lineWidth = 2; c.beginPath(); c.arc(cxm, F.Y(-60), 6, 0, 2 * Math.PI); c.stroke(); obs.push({ box: [cxm - 7, F.Y(-60) - 7, cxm + 7, F.Y(-60) + 7] }); }
    /* fit band label with marker 1 on its left: the clear spot inside the band, as far right as it goes */
    var bw = lw(g, 'fit band'), MW = 24, LH = 15, yb0 = F.Y(-5), yb1 = F.Y(-35);
    var pb = place(bw + MW, LH + 2, [F.l + 3, yb0 + 1, F.r - 2, yb1 - 1], obs, function (x, y) { return (F.r - x) + Math.abs(y + LH / 2 - F.Y(-20)) * 0.5; });
    if (pb) { fw3Mark(c, 1, pb[0] + 10, pb[1] + LH / 2 + 1); AUI.label(g, 'fit band', pb[0] + MW, pb[1] + 13, '#a3540f', 'left', true); }
  }
  function read(S) {
    /* P87: one labelled outcome (the fitted T60); the reason is in words */
    var fitTxt = S.fit === null ? 'No fit.' : 'Fit reads <var>\\(T_{60} = ' + f2(S.fit) + '\\)</var>&nbsp;s.';
    var fl = S.fr === null ? '' : 'The <span class="rt-floor">noise floor</span> ', why;
    if (S.cs === 'none') why = 'With no noise, the curve and the fit both read the room.';
    else if (S.cs === 'below') why = fl + 'sits below &#8722;60&nbsp;dB, so the curve gets there, slowed by the floor; the fit still reads the room.';
    else if (S.cs === 'clear') why = fl + 'stops the curve short of &#8722;60&nbsp;dB, but the fit still reads the room.';
    else if (S.cs === 'bends') why = fl + 'sits close enough to the fit band to bend the fit longer than the room.';
    else why = fl + 'sits inside the fit band, so the curve never falls 35&nbsp;dB.';
    rd.innerHTML = fitTxt + ' ' + why;
    if (window.siteMath) siteMath.typeset(rd);
  }
  function draw() {
    var S = state();
    plotA(S); plotB(S); read(S);
  }
  sT.addEventListener('input', draw); sN.addEventListener('input', draw);
  AUI.onResize(draw);
  draw();
})();
