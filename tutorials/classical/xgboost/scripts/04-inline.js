
/* W4: one XGBoost round on the shake feature. */
(function () {
  var cv = document.getElementById('xwCv'), out = document.getElementById('xwOut');
  var prev = document.getElementById('xwPrev'), next = document.getElementById('xwNext');
  if (!cv || !out || !window.TL || !window.XG) return;
  var D = XG.data(65, 30, 0.15), N = D.y.length, LAM = 1, GAM = 0.06, NU = 0.5, NU0 = 0.8;
  var ybar = D.y.reduce(function (a, b) { return a + b; }, 0) / N, F0 = Math.log(ybar / (1 - ybar));
  var F = D.y.map(function () { return F0; });
  /* earlier rounds: three stumps, so the current prediction is a staircase */
  var T0 = [];
  for (var r0 = 0; r0 < 3; r0++) {
    var gh0 = XG.gh(D, F), t0 = XG.grow(D.x, gh0.g, gh0.h, TL.range(N), 1, LAM, 0.01);
    T0.push(t0); F = F.map(function (v, i) { return v + NU0 * XG.predict(t0, D.x[i], LAM); });
  }
  function Fprev(xv) { var z = F0; T0.forEach(function (t) { z += NU0 * XG.predict(t, xv, LAM); }); return z; }
  var GH = XG.gh(D, F), g = GH.g, h = GH.h;
  var order = TL.range(N).sort(function (a, b) { return D.x[a] - D.x[b]; });
  var Gt = 0, Ht = 0; g.forEach(function (v) { Gt += v; }); h.forEach(function (v) { Ht += v; });
  var gaps = [], GL = 0, HL = 0;
  for (var k = 0; k < N - 1; k++) {
    GL += g[order[k]]; HL += h[order[k]];
    var gain = 0.5 * (GL * GL / (HL + LAM) + (Gt - GL) * (Gt - GL) / (Ht - HL + LAM) - Gt * Gt / (Ht + LAM)) - GAM;
    gaps.push({ x: (D.x[order[k]] + D.x[order[k + 1]]) / 2, GL: GL, HL: HL, gain: gain, k: k });
  }
  var bi = 0; gaps.forEach(function (q, i) { if (q.gain > gaps[bi].gain) bi = i; });
  var B = gaps[bi], wL = -B.GL / (B.HL + LAM), wR = -(Gt - B.GL) / (Ht - B.HL + LAM);
  var demo = gaps[Math.round(N * 0.3)];
  var W = 600, H = 510, step = 1;
  var P = { x0: 20, x1: 580, y0: 80, y1: 250 }, S = { x0: 20, x1: 580, y0: 364, y1: 500 };
  function px(v) { return P.x0 + v * (P.x1 - P.x0); }
  function py(p) { return P.y1 - p * (P.y1 - P.y0); }
  function txt(ctx, s, x, y, o) { o = o || {}; ctx.font = (o.w || 400) + ' ' + (o.s || 16) + 'px sans-serif'; ctx.fillStyle = o.c || TL.tok('--fig-ink'); ctx.textAlign = o.a || 'left'; ctx.textBaseline = o.b || 'alphabetic'; ctx.fillText(s, x, y); }
  function pcurve(ctx, fn, col, wd) { ctx.strokeStyle = col; ctx.lineWidth = wd * Math.sqrt(ctx._k); ctx.beginPath(); for (var k = 0; k <= 300; k++) { var xv = k / 300, Y = py(XG.sig(fn(xv))); if (k) ctx.lineTo(px(xv), Y); else ctx.moveTo(px(xv), Y); } ctx.stroke(); }
  function newF(xv) { return Fprev(xv) + NU * (xv <= B.x ? wL : wR); }
  var dots = Array.prototype.slice.call(document.querySelectorAll('#xgWalk .gdot'));
  function draw() {
    var ctx = TL.canvasFit(cv, W, H), k2 = Math.sqrt(ctx._k), i;
    ctx.fillStyle = TL.tok('--fig-bg'); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = TL.tok('--fig-grid'); ctx.lineWidth = 1; [0, 1].forEach(function (v) { ctx.beginPath(); ctx.moveTo(P.x0, py(v)); ctx.lineTo(P.x1, py(v)); ctx.stroke(); });
    var kk = ctx._k;
    txt(ctx, 'moving', P.x1, py(1) - 9 * k2, { a: 'right', s: 14, c: TL.tok('--fig-muted') }); txt(ctx, 'still', P.x1, py(0) + 14 * k2 + 16 * kk, { a: 'right', s: 14, c: TL.tok('--fig-muted') });
    if (step === 6) { ctx.setLineDash([7, 5]); pcurve(ctx, Fprev, TL.tok('--fig-muted'), 2.5); ctx.setLineDash([]); txt(ctx, 'before, dashed', P.x0, 52, { c: TL.tok('--fig-muted'), w: 400, s: 14 }); }
    pcurve(ctx, step === 6 ? newF : Fprev, TL.tok('--fig-blue'), 4);
    txt(ctx, step === 6 ? 'after this round' : 'current prediction', P.x0, 28, { c: TL.tok('--fig-blue'), w: 400 });
    if (step === 2) for (i = 0; i < N; i++) {
      var X = px(D.x[i]), p = XG.sig(F[i]), Y0 = py(p), Y1 = py(p - g[i] * 0.85);
      ctx.strokeStyle = TL.tok('--fig-rose'); ctx.lineWidth = 2.5 * k2; ctx.beginPath(); ctx.moveTo(X, Y0); ctx.lineTo(X, Y1); ctx.stroke();
      var dir = Y1 < Y0 ? -1 : 1; ctx.fillStyle = TL.tok('--fig-rose'); ctx.beginPath(); ctx.moveTo(X, Y1 + dir * 2); ctx.lineTo(X - 5 * k2, Y1 - dir * 7 * k2); ctx.lineTo(X + 5 * k2, Y1 - dir * 7 * k2); ctx.fill();
    }
    for (i = 0; i < N; i++) TL.point(ctx, { x0: px(D.x[i]), x1: px(D.x[i]) + 1, y0: py(D.y[i]), y1: py(D.y[i]) + 1 }, [0, 1], D.y[i], { r: 5 });
    if (step >= 3 && step <= 5) {
      var cx = px(step === 3 ? demo.x : B.x);
      /* the cut runs through both panels but breaks over the labels between them, so it never crosses the axis name, the panel title or the step 3 bar names */
      ctx.strokeStyle = TL.tok('--fig-ink'); ctx.lineWidth = 2.5 * k2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(cx, P.y0); ctx.lineTo(cx, P.y1 + 4); ctx.moveTo(cx, S.y0); ctx.lineTo(cx, step === 3 ? S.y1 - 6 - 16 * kk : S.y1); ctx.stroke(); ctx.setLineDash([]);
    }
    txt(ctx, 'shake \u2192', (P.x0 + P.x1) / 2, py(0) + 14 * k2 + 16 * kk, { a: 'center', s: 15 });
    /* lower strip */
    ctx.strokeStyle = TL.tok('--fig-muted'); ctx.lineWidth = 1; ctx.strokeRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
    var lab = '';
    if (step === 2) {
      lab = 'curvature of each window';
      var hm = Math.max.apply(null, h);
      for (i = 0; i < N; i++) { var bh = h[i] / hm * (S.y1 - S.y0 - 16); ctx.fillStyle = TL.tok('--fig-amber'); ctx.fillRect(px(D.x[i]) - 3 * k2, S.y1 - 4 - bh, 6 * k2, bh); }
    }
    if (step === 3) {
      lab = 'sums left and right of the cut';
      var q = demo, vals = [[-q.GL, 'push left', TL.tok('--fig-rose')], [q.HL, 'bend left', TL.tok('--fig-amber')], [-(Gt - q.GL), 'push right', TL.tok('--fig-rose')], [Ht - q.HL, 'bend right', TL.tok('--fig-amber')]];
      var mx = Math.max.apply(null, vals.map(function (v) { return Math.abs(v[0]); })), mid = (S.y0 + S.y1) / 2 + 6;
      vals.forEach(function (v, j) {
        var x0 = S.x0 + 14 + j * 138, bw = 110 * Math.min(1, 1.6 / ctx._k), hh = v[0] / mx * (S.y1 - S.y0 - 44) / 2;
        ctx.fillStyle = v[2]; ctx.fillRect(x0, Math.min(mid, mid - hh), bw * 0.5, Math.abs(hh));
        txt(ctx, v[1], x0, S.y1 - 6, { s: 13, w: 600 });
      });
      ctx.strokeStyle = TL.tok('--fig-muted'); ctx.beginPath(); ctx.moveTo(S.x0, mid); ctx.lineTo(S.x1, mid); ctx.stroke();
    }
    if (step === 4) {
      lab = 'gain at each gap';
      var gm = Math.max.apply(null, gaps.map(function (q) { return q.gain; })), gl = Math.min(0, Math.min.apply(null, gaps.map(function (q) { return q.gain; })));
      var zy = S.y1 - 8 - (0 - gl) / (gm - gl) * (S.y1 - S.y0 - 24);
      ctx.strokeStyle = TL.tok('--fig-muted'); ctx.beginPath(); ctx.moveTo(S.x0, zy); ctx.lineTo(S.x1, zy); ctx.stroke();
      gaps.forEach(function (q) {
        var X = px(q.x), Y = S.y1 - 8 - (q.gain - gl) / (gm - gl) * (S.y1 - S.y0 - 24);
        ctx.fillStyle = q.gain < 0 ? TL.tok('--fig-muted') : (q === B ? TL.tok('--fig-teal') : TL.tok('--fig-blue'));
        ctx.beginPath(); ctx.arc(X, Y, (q === B ? 6 : 4) * k2, 0, 2 * Math.PI); ctx.fill();
      });
      var bY = S.y1 - 8 - (B.gain - gl) / (gm - gl) * (S.y1 - S.y0 - 24), bR = px(B.x) > 380;
      txt(ctx, 'best gap', px(B.x) + (bR ? -12 : 12) * k2, bY, { a: bR ? 'right' : 'left', b: 'middle', c: TL.tok('--fig-teal'), w: 400, s: 14 });
    }
    if (step === 5 || step === 6) {
      lab = step === 5 ? 'leaf scores of the new tree' : 'the tree, scaled by the learning rate';
      var wm = Math.max(Math.abs(wL), Math.abs(wR)), zy2 = (S.y0 + S.y1) / 2 + 6, sc = (S.y1 - S.y0 - 40) / 2 / wm * (step === 6 ? NU : 1);
      ctx.strokeStyle = TL.tok('--fig-muted'); ctx.beginPath(); ctx.moveTo(S.x0, zy2); ctx.lineTo(S.x1, zy2); ctx.stroke();
      [[S.x0, px(B.x), wL], [px(B.x), S.x1, wR]].forEach(function (s2) {
        var Y = zy2 - s2[2] * sc; ctx.strokeStyle = TL.tok('--fig-teal'); ctx.lineWidth = 4 * k2; ctx.beginPath(); ctx.moveTo(s2[0] + 6, Y); ctx.lineTo(s2[1] - 6, Y); ctx.stroke();
        var mx2 = (s2[0] + s2[1]) / 2; ctx.lineWidth = 2.5 * k2; ctx.beginPath(); ctx.moveTo(mx2, zy2); ctx.lineTo(mx2, Y); ctx.stroke();
      });
    }
    if (step === 1) lab = 'nothing computed yet';
    txt(ctx, lab, S.x0, S.y0 - 8, { c: TL.tok('--fig-ink'), w: 400, s: 15 });
  }
  var OUT = [
    'Step 1 of 6. Thirty synthetic windows, seventeen moving and thirteen still, seed sixty five. Three earlier stumps are already in the model and the curve is its predicted chance of moving along shake.',
    'Step 2 of 6. Each window gets a slope and a curvature. Slopes run from minus zero point seven eight to plus zero point eight seven and curvatures from zero point one one to zero point two four, tall bars for unsure windows.',
    'Step 3 of 6. The shown cut at shake zero point three seven puts ten windows left, with slope sum zero point six zero and curvature sum one point eight six, and twenty right, with slope sum minus zero point seven four and curvature sum three point one nine. The red push bars are minus the slope sums and the brown bend bars are the curvature sums. Its gain after the leaf price is zero point zero seven.',
    'Step 4 of 6. Every gap gets a gain at penalty one and price zero point zero six. The best gap at shake zero point two seven, with four windows left, gains zero point two six. Fifteen of the twenty nine gaps gain less than zero and would never be kept.',
    'Step 5 of 6. The left leaf score is minus zero point five two and the right leaf score is plus zero point one nine, each the total push of its windows over its total curvature plus the penalty.',
    'Step 6 of 6. The tree is added scaled by the learning rate one half, so left windows move by minus zero point two six and right windows by plus zero point one zero in raw score.'
  ];
  function render(n) {
    step = n; draw(); out.textContent = OUT[n - 1];
    dots.forEach(function (d) { var on = +d.getAttribute('data-step') === n; d.classList.toggle('active', on); if (on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    cv.setAttribute('aria-label', 'XGBoost round walkthrough, step ' + n + ' of 6. ' + OUT[n - 1]);
    prev.disabled = n === 1; next.disabled = n === 6;
  }
  dots.forEach(function (d) { d.addEventListener('click', function () { render(+d.getAttribute('data-step')); }); });
  var xgWalkEl = document.getElementById('xgWalk');
  if (xgWalkEl) xgWalkEl.wtStep = function (ordinal) { render(Math.max(1, Math.min(6, Math.round(ordinal) + 1))); };
  prev.addEventListener('click', function () { if (step > 1) render(step - 1); });
  next.addEventListener('click', function () { if (step < 6) render(step + 1); });
    if (window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('resize', draw);
  render(1);
})();
