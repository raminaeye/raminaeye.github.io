

/* draws noisy (top) and processed (bottom) spectrograms with shared axes; returns nothing */
function c2TwoSpecs(cv, top, bottom, refDb, labels, floorDb) {
  var fl = floorDb || -35;
  var c = C2P.fit(cv, 360), ctx = c.ctx, l = 44, r = 6, ph = 140;
  ctx.clearRect(0, 0, c.w, c.h);
  var b1 = { x0: l, y0: 18, x1: c.w - r, y1: 18 + ph }, b2 = { x0: l, y0: 18 + ph + 26, x1: c.w - r, y1: 18 + 2 * ph + 26 };
  C2P.spectrogram(ctx, b1, top, refDb, fl);
  C2P.spectrogram(ctx, b2, bottom, refDb, fl);
  ctx.save(); ctx.fillStyle = '#2c3e50'; ctx.font = '12px sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  ctx.fillText(labels[0], l, b1.y0 - 3); ctx.fillText(labels[1], l, b2.y0 - 3); fw3Mark(ctx, 1, l + ctx.measureText(labels[0]).width + 14, b1.y0 - 10); fw3Mark(ctx, 2, l + ctx.measureText(labels[1]).width + 14, b2.y0 - 10);
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  [b1, b2].forEach(function (b) { [0, 2, 4].forEach(function (f) { ctx.fillText(f ? f + 'k' : '0', b.x0 - 4, C2P.sy(b, f, 0, 4)); }); });
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  [0, 0.25, 0.5, 0.75, 1].forEach(function (t) { ctx.fillText(String(t), C2P.sx(b2, t, 0, 1), b2.y1 + 4); });
  ctx.fillText('time (s)', (b2.x0 + b2.x1) / 2, b2.y1 + 18);
  ctx.save(); ctx.translate(11, (b1.y0 + b2.y1) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('frequency (Hz)', 0, -6); ctx.restore();
  ctx.restore();
}

(function () {
  /* ---- T1 ---- */
  var sl = document.getElementById('wXi'), cv = document.getElementById('wT1Cv'), rd = document.getElementById('wT1Read');
  function phrase(G) {
    if (G >= 0.9) return 'barely touches this bin';
    if (G >= 0.6) return 'turns this bin down a little';
    if (G >= 0.4) return 'turns this bin to about half its height, a quarter of its power';
    if (G >= 0.1) return 'turns this bin down hard';
    return 'nearly removes this bin';
  }
  function drawT1() {
    var xdb = +sl.value, xi = Math.pow(10, xdb / 10), G = xi / (1 + xi);
    var c = C2P.fit(cv, 250), ctx = c.ctx; ctx.clearRect(0, 0, c.w, c.h);
    var top = 34, bot = c.h - 40, H = bot - top, bw = 30, x1 = 20, x2 = 66;
    ctx.save();
    ctx.fillStyle = '#f5cba7'; ctx.fillRect(x1, top + G * H, bw, (1 - G) * H);
    ctx.fillStyle = '#a3e4d7'; ctx.fillRect(x1, top, bw, G * H);
    ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 1.5; ctx.strokeRect(x1, top, bw, H);
    ctx.fillStyle = '#d6e4f0'; ctx.fillRect(x2, bot - G * G * H, bw, G * G * H);
    ctx.strokeStyle = '#1f618d'; ctx.strokeRect(x2, bot - G * G * H, bw, G * G * H);
    ctx.fillStyle = '#2c3e50'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText('noisy', x1 + bw / 2, bot + 4); ctx.fillText('after', x2 + bw / 2, bot + 4);
    ctx.fillText('power', (x1 + x2 + bw) / 2, bot + 18);
    ctx.textBaseline = 'bottom'; ctx.fillStyle = '#117a65'; ctx.font = '600 12px sans-serif';
    ctx.textAlign = 'left'; C2P.vtext(ctx, 'speech share = <var>G</var>', 4, top - 6);
    ctx.restore();
    var b = { x0: 140, y0: top, x1: c.w - 8, y1: bot };
    var xt = [-10, 0, 10, 20].map(function (v) { return { px: C2P.sx(b, v, -10, 20), label: v < 0 ? '\u2212' + (-v) : String(v) }; });
    var yt = [0, 0.5, 1].map(function (v) { return { px: C2P.sy(b, v, 0, 1), label: String(v) }; });
    C2P.axes(ctx, b, xt, yt, '\u03be in dB', null);
    var xs = [], ys = [], ys2 = [], d;
    for (d = -10; d <= 20; d += 0.25) { var q = Math.pow(10, d / 10); xs.push(C2P.sx(b, d, -10, 20)); ys.push(C2P.sy(b, q / (1 + q), 0, 1)); ys2.push(C2P.sy(b, Math.sqrt(q / (1 + q)), 0, 1)); }
    C2P.line(ctx, xs, ys2, '#a04000', 2, null, 0.35);
    C2P.line(ctx, xs, ys, '#1f618d', 2.6);
    ctx.save(); ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(C2P.sx(b, xdb, -10, 20), C2P.sy(b, G, 0, 1), 6, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = '#2c3e50'; ctx.font = '600 12px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; C2P.vtext(ctx, 'gain', b.x0 + 4, top - 6);
    ctx.fillStyle = '#a3540f'; C2P.vtext(ctx, 'subtraction \u221a<var>G</var>', C2P.sx(b, -9.5, -10, 20), C2P.sy(b, 0.9, 0, 1));
    var lx = C2P.sx(b, -6, -10, 20); ctx.strokeStyle = '#a04000'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx, C2P.sy(b, 0.88, 0, 1)); ctx.lineTo(lx, C2P.sy(b, 0.49, 0, 1)); ctx.stroke(); ctx.restore();
    /* fix wave 12: marker 1 sits on the nearest ring spot around the dot that clears both curves, the subtraction
       label and its leader by 4 px, inside the plot */
    var dX = C2P.sx(b, xdb, -10, 20), dY = C2P.sy(b, G, 0, 1), sbx = C2P.sx(b, -9.5, -10, 20), sby = C2P.sy(b, 0.9, 0, 1);
    ctx.save(); ctx.font = '12px sans-serif'; var sbw = C2P.vwidth(ctx, 'subtraction \u221a<var>G</var>'); ctx.restore();
    var mk1 = null, rr, aa, px, py, gp, k1;
    for (rr = 20; rr <= 40 && !mk1; rr += 4) for (aa = 0; aa < 360 && !mk1; aa += 15) {
      px = dX + rr * Math.cos(aa * Math.PI / 180); py = dY + rr * Math.sin(aa * Math.PI / 180);
      if (px < b.x0 + 13 || px > b.x1 - 10 || py < b.y0 + 2 || py > b.y1 - 13) continue;
      gp = 1e9;
      for (k1 = 0; k1 < xs.length; k1++) gp = Math.min(gp, Math.hypot(xs[k1] - px, ys[k1] - py) - 1.3, Math.hypot(xs[k1] - px, ys2[k1] - py) - 1);
      gp = Math.min(gp, Math.hypot(Math.max(sbx - px, 0, px - sbx - sbw), Math.max(sby - 14 - py, 0, py - sby)));
      gp = Math.min(gp, Math.hypot(lx - px, Math.max(C2P.sy(b, 0.88, 0, 1) - py, 0, py - C2P.sy(b, 0.49, 0, 1))));
      if (gp - 9 >= 4) mk1 = [px, py];
    }
    if (!mk1) mk1 = [dX + (xdb > 12 ? -16 : 16), dY];
    fw3Mark(ctx, 1, mk1[0], mk1[1]);
    /* P87: one labelled outcome, the gain G */
    rd.innerHTML = '<span class="mk" aria-label="marker 1">1</span>The gain scales this bin\u2019s amplitude by <var>\\(G = ' + G.toFixed(2) + '\\)</var>; the after bar keeps <var>\\(G^2\\)</var> of the power.';
    if (window.siteMath) siteMath.typeset(rd);
  }
  sl.addEventListener('input', drawT1);
  /* ---- T2 (T3 P86): the smoothing weight a of the decision-directed card drives the output and the SNR guess ---- */
  var sig = C2.dnSignals(), Y2 = C2.stftPower(sig.y), PD = C2.noisePSD(Y2), CL = C2.stftPower(sig.s), refDb = -1e9;
  Y2.forEach(function (row) { row.forEach(function (v) { refDb = Math.max(refDb, C2.db(v)); }); });
  var AS = [0, 0.5, 0.9, 0.98, 0.995], KT = 16, KN = 32, XMIN = 1e-3, FRS = C2.DN.R / C2.DN.fs, FLS = C2.DN.L / C2.DN.fs;
  /* the recursion of C2.wiener (same output), also keeping the guess xi-hat; a = 0 is the one-frame guess */
  function ddRun(a) {
    var S2 = [], XI = [], prev = null, K = PD.length, m, k;
    for (m = 0; m < Y2.length; m++) {
      var o = new Float64Array(K), x = new Float64Array(K);
      for (k = 0; k < K; k++) {
        var ml = Math.max(Y2[m][k] / PD[k] - 1, 0), xi = prev ? a * prev[k] / PD[k] + (1 - a) * ml : ml;
        xi = Math.max(xi, XMIN);
        var G = xi / (1 + xi);
        o[k] = G * G * Y2[m][k]; x[k] = xi;
      }
      S2.push(o); XI.push(x); prev = o;
    }
    return { S2: S2, XI: XI };
  }
  function inWord(t) { return (t >= 0.25 && t <= 0.45) || (t >= 0.55 && t <= 0.80); }
  /* a pause frame holds no word sample (the rule of Figure 7) */
  var pauseFr = Y2.map(function (r, m) { for (var t = m * FRS; t <= m * FRS + FLS; t += 0.001) if (inWord(t)) return false; return true; });
  var runs = AS.map(function (a) {
    var r = ddRun(a), n = 0, c = 0;
    r.S2.forEach(function (row, m) { if (!pauseFr[m]) return; for (var k = 0; k < row.length; k++) { n++; if (row[k] > 0.1 * PD[k]) c++; } });
    /* a lag frame: the tone bin holds speech (true SNR at least 1) but the guess sits more than 10 dB under it */
    r.lag = r.XI.map(function (row, m) { var tr = CL[m][KT] / PD[KT]; return tr >= 1 && row[KT] < tr / 10; });
    r.pct = Math.round(100 * c / n);
    /* lag per word start: frames before 0.5 s belong to the first word (0.25 to 0.45 s), the rest to the second (0.55 to 0.80 s) */
    var fms = Math.round(1000 * FRS); r.lag1 = 0; r.lag2 = 0;
    r.lag.forEach(function (on, m) { if (on) { if (m * FRS < 0.5) r.lag1 += fms; else r.lag2 += fms; } });
    return r;
  });
  var slA = document.getElementById('wA'), cv2 = document.getElementById('wT2Cv'), key = document.getElementById('wT2Key');
  var GR = '#117a65', OR = '#d35400';
  function sdb(v) { return Math.max(-30, Math.min(25, 10 * Math.log10(v))); }
  var t2h = 360;   /* grows once if the legend wraps to more rows (narrow phones) */
  function drawT2() {
    var i = +slA.value, a = AS[i], R = runs[i], M = Y2.length, m;
    var c = C2P.fit(cv2, t2h), ctx = c.ctx, l = 44, rr = 16, ph = 128, sh = 112;
    ctx.clearRect(0, 0, c.w, c.h);
    var b1 = { x0: l, y0: 20, x1: c.w - rr, y1: 20 + ph }, b2 = { x0: l, y0: 20 + ph + 32, x1: c.w - rr, y1: 20 + ph + 32 + sh }, W2 = b2.x1 - b2.x0;
    C2P.spectrogram(ctx, b1, R.S2, refDb, -35);
    ctx.save(); ctx.fillStyle = '#2c3e50'; ctx.font = '12px sans-serif';
    /* panel labels with markers */
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    var lab1 = 'Wiener output', lab2 = 'SNR guess <var>\u03be</var> in dB';
    C2P.vtext(ctx, lab1, l, b1.y0 - 3); fw3Mark(ctx, 1, l + C2P.vwidth(ctx, lab1) + 16, b1.y0 - 10);
    C2P.vtext(ctx, lab2, l, b2.y0 - 3); fw3Mark(ctx, 2, l + C2P.vwidth(ctx, lab2) + 16, b2.y0 - 10);
    /* the hat on xi (a guess), drawn as a small chevron over the letter */
    var hx = l + C2P.vwidth(ctx, 'SNR guess ') + C2P.vwidth(ctx, '<var>\u03be</var>') / 2 + 1, hy = b2.y0 - 3 - 13;
    ctx.save(); ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(hx - 3, hy + 2); ctx.lineTo(hx, hy - 1); ctx.lineTo(hx + 3, hy + 2); ctx.stroke(); ctx.restore();
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    [0, 2, 4].forEach(function (f) { ctx.fillText(f ? f + 'k' : '0', b1.x0 - 4, C2P.sy(b1, f, 0, 4)); });
    ctx.save(); ctx.translate(11, (b1.y0 + b1.y1) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('frequency (Hz)', 0, 0); ctx.restore();
    /* the two followed bins, marked on the right edge of the spectrogram */
    [[KT, GR], [KN, OR]].forEach(function (p) {
      var y = C2P.sy(b1, p[0] * C2.DN.fs / C2.DN.L / 1000, 0, 4);
      ctx.fillStyle = p[1]; ctx.beginPath(); ctx.moveTo(b1.x1 + 2, y); ctx.lineTo(b1.x1 + 12, y - 5); ctx.lineTo(b1.x1 + 12, y + 5); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
    /* strip: word frames shaded, lag gaps in red, 0 dB line, then the curves */
    function xm(mm) { return b2.x0 + (mm + 0.5) / M * W2; }
    function yd(d) { return C2P.sy(b2, d, -32, 25); }
    ctx.save();
    for (m = 0; m < M; m++) {
      if (CL[m][KT] >= PD[KT]) { ctx.fillStyle = '#eceff1'; ctx.fillRect(b2.x0 + m / M * W2, b2.y0, W2 / M + 0.6, b2.y1 - b2.y0); }
    }
    for (m = 0; m < M; m++) {
      if (!R.lag[m]) continue;
      var yT = yd(sdb(CL[m][KT] / PD[KT])), yG = yd(sdb(R.XI[m][KT]));
      ctx.fillStyle = 'rgba(192,57,43,0.55)'; ctx.fillRect(b2.x0 + m / M * W2, yT, W2 / M + 0.6, yG - yT);
    }
    ctx.restore();
    C2P.line(ctx, [b2.x0, b2.x1], [yd(0), yd(0)], '#95a5a6', 1, [3, 3]);
    var xt = [0, 0.25, 0.5, 0.75, 1].map(function (t) { return { px: C2P.sx(b2, t, 0, 1), label: String(t) }; });
    var yt = [-30, 0, 20].map(function (v) { return { px: yd(v), label: v < 0 ? '\u2212' + (-v) : String(v) }; });
    C2P.axes(ctx, b2, xt, yt, 'time (s)', null);
    /* true SNR of the tone bin, drawn only where the tone is present */
    var tx = [], ty = [];
    function flushTrue() { if (tx.length > 1) C2P.line(ctx, tx, ty, GR, 1.6, [5, 4]); tx = []; ty = []; }
    for (m = 0; m < M; m++) {
      var tr = CL[m][KT] / PD[KT];
      if (tr > XMIN) { tx.push(xm(m)); ty.push(yd(sdb(tr))); } else flushTrue();
    }
    flushTrue();
    var xs = [], yo = [], yg = [];
    for (m = 0; m < M; m++) { xs.push(xm(m)); yo.push(yd(sdb(R.XI[m][KN]))); yg.push(yd(sdb(R.XI[m][KT]))); }
    C2P.line(ctx, xs, yo, OR, 2);
    C2P.line(ctx, xs, yg, GR, 2.2);
    var lgB = C2P.legend(ctx, [{ label: '500 Hz tone bin', color: GR }, { label: 'true SNR', color: GR, dash: [5, 4], width: 1.6 },
      { label: '1 kHz bin, no speech', color: OR }, { label: 'guess lags', color: 'rgba(192,57,43,0.55)', kind: 'box' }], b2.x0, b2.y1 + 50, c.w - 4);
    if (Math.ceil(lgB + 4) !== t2h) { t2h = Math.ceil(lgB + 4); drawT2(); return; }
    C2P.key(key, -35);
    /* P87: one labelled outcome, the longest lag at a word start */
    document.getElementById('wT2Read').textContent = (!R.lag1 && !R.lag2 ? 'The guess keeps up with both word starts.' :
      'Word-start lag = ' + Math.max(R.lag1 || 0, R.lag2 || 0) + '\u00a0ms (red).');
  }
  slA.addEventListener('input', drawT2);
  window.addEventListener('resize', function () { drawT1(); drawT2(); });
  drawT1(); drawT2();
  var wtT1 = document.getElementById('wT1');
  if (wtT1 && sl) wtT1.wtStep = function (ordinal) {
    var lo = +sl.min || 0, hi = +sl.max || lo, stepN = +sl.step || 1;
    sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    drawT1();
  };
  var wtT2 = document.getElementById('wT2');
  if (wtT2 && slA) wtT2.wtStep = function (ordinal) {
    var lo = +slA.min || 0, hi = +slA.max || lo, stepN = +slA.step || 1;
    slA.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    drawT2();
  };
})();

