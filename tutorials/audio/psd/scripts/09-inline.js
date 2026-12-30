

(function () {
  /* T3 P86: the K pieces are drawn on the clip, and each piece's own periodogram sits behind their average */
  var Ks = [1, 2, 4, 8, 16, 32, 64], x = C2.psdSignal(), states = Ks.map(function (K) { return C2.welch(x, K, C2.PSD.fs); });
  /* one piece's density, the welch() scaling for a single segment, so the pieces average to the drawn estimate */
  var pieces = Ks.map(function (K) {
    var L = x.length / K, w = C2.hann(L), s2 = 0, i, k, out = [];
    for (i = 0; i < L; i++) s2 += w[i] * w[i];
    for (i = 0; i < K; i++) {
      var p = C2.power(x, i * L, w), d = new Float64Array(L / 2 + 1);
      for (k = 0; k <= L / 2; k++) d[k] = p[k] / (C2.PSD.fs * s2) * ((k === 0 || k === L / 2) ? 1 : 2);
      out.push(d);
    }
    return out;
  });
  var xmax = 0; for (var n0 = 0; n0 < x.length; n0++) xmax = Math.max(xmax, Math.abs(x[n0]));
  var slider = document.getElementById('psdK'), cv = document.getElementById('psdCv'), val = document.getElementById('psdKv'), rd = document.getElementById('psdRead');
  var YLO = -85, YHI = -10, FMAX = 2000, TOP = 66;
  function draw() {
    var i = +slider.value, K = Ks[i], st = states[i], c = C2P.fit(cv, 300 + TOP), ctx = c.ctx;
    var b = C2P.box(c, { l: 48, r: 10, t: 40 + TOP, b: 42 });
    ctx.clearRect(0, 0, c.w, c.h);
    /* the clip, cut into K Hann-windowed pieces */
    var a0 = { x0: b.x0, x1: b.x1, y0: 20, y1: 56 }, N = x.length, L = N / K, n, u;
    ctx.save(); ctx.fillStyle = '#2c3e50'; ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    C2P.vtext(ctx, 'the clip, cut into <var>K</var> pieces', a0.x0, a0.y0 - 3); ctx.restore();
    for (u = 0; u < K; u++) {
      var xs0 = [], ys0 = [], yb = [];
      for (n = 0; n <= L; n += Math.max(1, L / 64)) { var wv = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / L); xs0.push(C2P.sx(a0, u * L + n, 0, N)); ys0.push(a0.y1 - wv * (a0.y1 - a0.y0)); }
      ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = u % 2 ? '#a04000' : '#2e86c1';
      ctx.beginPath(); ctx.moveTo(xs0[0], a0.y1); xs0.forEach(function (xx, j) { ctx.lineTo(xx, ys0[j]); }); ctx.lineTo(xs0[xs0.length - 1], a0.y1); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    var wx = [], wy = [], step = Math.max(1, Math.floor(N / (a0.x1 - a0.x0) / 2));
    for (n = 0; n < N; n += step) { wx.push(C2P.sx(a0, n, 0, N)); wy.push((a0.y0 + a0.y1) / 2 - x[n] / xmax * (a0.y1 - a0.y0) / 2); }
    C2P.line(ctx, wx, wy, '#566573', 0.8, null, 0.9);
    var xt = [0, 500, 1000, 1500, 2000].map(function (f) { return { px: C2P.sx(b, f, 0, FMAX), label: f === 2000 ? '2k' : (f === 1000 ? '1k' : String(f)) }; });
    var yt = [-80, -60, -40, -20].map(function (v) { return { px: C2P.sy(b, v, YLO, YHI), label: '\u2212' + (-v) }; });
    C2P.axes(ctx, b, xt, yt, 'frequency (Hz)', 'dB per Hz');
    function trace(P, df, color, w, alpha) {
      var xs = [], ys = [], k;
      for (k = 1; k < P.length - 1; k++) { var f = k * df; if (f > FMAX) break; xs.push(C2P.sx(b, f, 0, FMAX)); ys.push(C2P.sy(b, Math.max(YLO, Math.min(YHI, C2.db(P[k]))), YLO, YHI)); }
      C2P.line(ctx, xs, ys, color, w, null, alpha);
    }
    var pa = K === 1 ? 0 : Math.max(0.12, 0.55 * Math.sqrt(2 / K));
    if (K !== 1) pieces[i].forEach(function (P) { trace(P, st.df, '#5dade2', 1, pa); });
    var tx = [], ty = [], f;
    for (f = 5; f <= FMAX; f += 5) { tx.push(C2P.sx(b, f, 0, FMAX)); ty.push(C2P.sy(b, C2.db(C2.psdTrue(f)), YLO, YHI)); }
    trace(st.P, st.df, '#1f618d', 2.2, 1);
    C2P.line(ctx, tx, ty, '#2c3e50', 2, [6, 4]);
    var items = [{ label: K === 1 ? 'estimate' : 'average of the pieces', color: '#1f618d' }, { label: 'true noise PSD', color: '#2c3e50', dash: [6, 4] }];
    if (K !== 1) items.push({ label: 'one piece', color: '#5dade2', width: 1, alpha: 0.8 });
    C2P.legend(ctx, items, b.x0 + 4, 9 + TOP, c.w - 4); fw3Mark(ctx, 1, C2P.sx(b, 1360, 0, FMAX), C2P.sy(b, -22, YLO, YHI));
    val.textContent = String(K);
    rd.textContent = 'Bin width = ' + (st.df < 100 ? st.df.toFixed(1) : Math.round(st.df)) + '\u00a0Hz';
  }
  slider.addEventListener('input', draw);
  window.addEventListener('resize', draw);
  draw();
  var wtDemo = document.getElementById('psdT1');
  if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
    var lo = +slider.min || 0, hi = +slider.max || lo, step = +slider.step || 1;
    slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * step));
    draw();
  };
})();

