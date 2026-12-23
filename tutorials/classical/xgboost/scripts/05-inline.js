
/* Leaf price tool. A depth-3 tree on shake under log loss; lambda shrinks leaves, gamma prunes. */
(function () {
  var cv = document.getElementById('lpMap'), curCv = document.getElementById('lpCurve');
  var lamS = document.getElementById('lpLam'), gamS = document.getElementById('lpGam');
  var out = document.getElementById('lpOut'), barsEl = document.getElementById('lpBars');
  if (!cv || !curCv || !lamS || !gamS || !window.XG) return;
  var D = XG.data(71, 160, 0.08), Te = XG.data(72, 400, 0.08), N = D.y.length, NU = 1;
  var ybar = D.y.reduce(function (a, b) { return a + b; }, 0) / N, F0 = Math.log(ybar / (1 - ybar));
  var F = D.y.map(function () { return F0; });
  var GH = XG.gh(D, F);
  var t1 = XG.grow(D.x, GH.g, GH.h, TL.range(N), 1, 1, 0.5);
  F = F.map(function (v, i) { return v + 0.6 * XG.predict(t1, D.x[i], 1); });
  var FT = Te.y.map(function (v, i) { return F0 + 0.6 * XG.predict(t1, Te.x[i], 1); });
  GH = XG.gh(D, F); var g = GH.g, h = GH.h;
  var T = XG.grow(D.x, g, h, TL.range(N), 3, 0, 0.6);
  var internals = []; (function walk(n) { if (!n.leaf) { internals.push(n); walk(n.left); walk(n.right); } })(T);
  var LAMS = [], GMAX = 0;
  var Hl = XG.leaves(T, []).map(function (l) { return l.H; }), Hmed = Hl.slice().sort(function (a, b) { return a - b; })[Math.floor(Hl.length / 2)];
  for (var i = 0; i <= 10; i++) LAMS.push(Math.pow(i / 10, 1.6) * Hmed * 3);
  internals.forEach(function (n) { GMAX = Math.max(GMAX, XG.gainOf(n, 0)); });
  GMAX *= 1.15;
  function gamAt(v) { var f = v / 100; return f * f * GMAX; }
  function gam() { return gamAt(+gamS.value); }
  function leavesAt(l, gm) { XG.prune(T, l, gm); return XG.leaves(T, []).length; }
  function lam() { return LAMS[+lamS.value]; }
  function teLoss(l, gm) {
    XG.prune(T, l, gm); var s = 0;
    for (var i = 0; i < Te.y.length; i++) { var p = XG.sig(FT[i] + NU * XG.predict(T, Te.x[i], l)); p = Math.min(1 - 1e-9, Math.max(1e-9, p)); s -= Te.y[i] ? Math.log(p) : Math.log(1 - p); }
    return s / Te.y.length;
  }
  var curves = LAMS.map(function (l) { var c = []; for (var k = 0; k <= 40; k++) c.push(teLoss(l, gamAt(k * 2.5))); return c; });
  XG.prune(T, 0, 0); var YR = 1.25 * Math.max.apply(null, XG.leaves(T, []).map(function (n) { return Math.abs(XG.w(n, 0)); }));
  function draw() {
    var l = lam(), gm = gam();
    XG.prune(T, l, gm);
    var W = 600, Hh = 260, ctx = TL.canvasFit(cv, W, Hh), k = ctx._k, k2 = Math.sqrt(k), band = 6 + 18 * k2;
    ctx.fillStyle = TL.tok('--fig-bg'); ctx.fillRect(0, 0, W, Hh);
    var R = { x0: 12 + 16 * k, x1: 590, y0: 10, y1: Hh - 14 * k - 14 - band };
    function X(v) { return R.x0 + v * (R.x1 - R.x0); }
    function Y(v) { v = Math.max(-YR, Math.min(YR, v)); return (R.y0 + R.y1) / 2 - v / YR * (R.y1 - R.y0) / 2; }
    ctx.strokeStyle = TL.tok('--fig-muted'); ctx.lineWidth = 1; ctx.strokeRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
    ctx.strokeStyle = TL.tok('--fig-muted'); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(R.x0, Y(0)); ctx.lineTo(R.x1, Y(0)); ctx.stroke(); ctx.setLineDash([]);
    for (var i = 0; i < N; i++) {
      var st = -g[i] / h[i];
      ctx.fillStyle = D.y[i] ? TL.tokA('--fig-blue',0.92) : TL.tokA('--fig-amber',0.95);
      ctx.beginPath(); ctx.arc(X(D.x[i]), Y(st), 3.2 * k2, 0, 2 * Math.PI); ctx.fill();
    }
    /* pruned splits: their old children drawn faint */
    internals.forEach(function (n) {
      if (n.cut) [n.left, n.right].forEach(function (c) {
        if (!c.leaf && c.cut) return;
        ctx.strokeStyle = TL.tokA('--fig-teal',0.92); ctx.lineWidth = 3 * k2; ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.moveTo(X(c.lo), Y(XG.w(c, l))); ctx.lineTo(X(c.hi), Y(XG.w(c, l))); ctx.stroke(); ctx.setLineDash([]);
      });
    });
    var Lv = XG.leaves(T, []), Hm = Math.max.apply(null, Lv.map(function (n) { return n.H; }));
    Lv.forEach(function (n) {
      var y = Y(XG.w(n, l));
      ctx.strokeStyle = TL.tok('--fig-teal'); ctx.lineWidth = 5 * k2; ctx.beginPath(); ctx.moveTo(X(n.lo) - 3, y); ctx.lineTo(X(n.hi) + 3, y); ctx.stroke();
      var bh = 4 + n.H / Hm * (band - 10);
      ctx.fillStyle = TL.tok('--fig-amber'); ctx.fillRect(X(n.lo), R.y1 + 6, Math.max(3, X(n.hi) - X(n.lo)), bh);
    });
    ctx.fillStyle = TL.tok('--fig-ink'); ctx.font = '400 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText('how hard the phone shakes \u2192', (R.x0 + R.x1) / 2, R.y1 + band + 8);
    ctx.save(); ctx.translate(R.x0 - 6 * k, (R.y0 + R.y1) / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'bottom'; ctx.fillText('leaf score', 0, 0); ctx.restore();
    /* curve */
    var CH = 130, c2 = TL.canvasFit(curCv, 600, CH), kk = c2._k; c2.fillStyle = TL.tok('--fig-bg'); c2.fillRect(0, 0, 600, CH);
    var Rr = { x0: 12, x1: 588, y0: 10 + 15 * kk, y1: CH - 13 * kk - 14 }, cu = curves[+lamS.value], lo = Infinity, hi = -Infinity;
    cu.forEach(function (v) { lo = Math.min(lo, v); hi = Math.max(hi, v); });
    var rg = Math.max(hi - lo, 0.02 * lo); lo -= rg * 0.6; hi += rg * 0.1;
    TL.chart(c2, Rr, [{ ys: cu, color: TL.tok('--fig-teal'), width: 2.8 }], { lo: lo, hi: hi });
    var bi = 0; cu.forEach(function (v, j) { if (v < cu[bi]) bi = j; });
    var bx = Rr.x0 + bi / 40 * (Rr.x1 - Rr.x0), by = Rr.y1 - (cu[bi] - lo) / (hi - lo) * (Rr.y1 - Rr.y0);
    var cx = Rr.x0 + (+gamS.value) / 100 * (Rr.x1 - Rr.x0);
    c2.strokeStyle = TL.tok('--fig-ink'); c2.lineWidth = 2.5; c2.setLineDash([6, 4]); c2.beginPath(); c2.moveTo(cx, Rr.y0); c2.lineTo(cx, Rr.y1); c2.stroke(); c2.setLineDash([]);
    c2.fillStyle = TL.tok('--fig-teal'); c2.beginPath(); c2.arc(bx, by, 5 * Math.sqrt(kk), 0, 2 * Math.PI); c2.fill();
    var bRight = bx > 300;
    c2.font = '400 13px sans-serif'; c2.textAlign = bRight ? 'right' : 'left'; c2.textBaseline = 'bottom'; c2.fillText('lowest ' + cu[bi].toFixed(3), bx + (bRight ? -6 : 6) * kk, by - 5 * kk);
    c2.fillStyle = TL.tok('--fig-ink'); c2.font = '400 13px sans-serif'; c2.textAlign = 'left'; c2.textBaseline = 'bottom'; c2.fillText('held-out loss, this penalty', Rr.x0, Rr.y0 - 4);
    c2.font = '400 13px sans-serif'; c2.textBaseline = 'top'; c2.textAlign = 'center'; c2.fillText('leaf price slider, gamma 0 to ' + GMAX.toFixed(2) + ' \u2192', (Rr.x0 + Rr.x1) / 2, Rr.y1 + 6);
    var nL = Lv.length;
    var full = 0; (function cnt(n) { if (n.leaf) full++; else { cnt(n.left); cnt(n.right); } })(T);
    var curL = teLoss(l, gm), lmax = Math.max.apply(null, curves.map(function (c) { return Math.max.apply(null, c); }));
    barsEl.innerHTML = '<div class="tl-bar"><span class="tl-bl">leaves kept ' + nL + ' of ' + full + '</span><span class="tl-bt" style="background:none;display:flex;gap:4px">' +
      Array.apply(null, Array(full)).map(function (_, j) { return '<span style="flex:1;border-radius:4px;border:1px solid var(--fig-ink);background:' + (j < nL ? TL.tok('--fig-teal') : TL.tok('--fig-grid')) + '"></span>'; }).join('') + '</span></div>' +
      '<div class="tl-bar"><span class="tl-bl">held-out loss ' + curL.toFixed(3) + '</span><span class="tl-bt"><span class="tl-bf" style="width:' + Math.max(4, Math.min(100, curL / lmax * 100)).toFixed(1) + '%;background:var(--fig-teal)"></span></span></div>';
    XG.prune(T, l, gm);
    var lamVal = document.getElementById('lpLamVal'), gamVal = document.getElementById('lpGamVal');
    if (lamVal) lamVal.textContent = l.toFixed(2);
    var gmTxt = gm > 0 && gm < 0.1 ? gm.toFixed(3) : gm.toFixed(2);
    if (gamVal) gamVal.textContent = gmTxt;
    lamS.setAttribute('aria-valuetext', 'lambda ' + l.toFixed(2));
    gamS.setAttribute('aria-valuetext', 'gamma ' + gmTxt);
    var nNoPrice = leavesAt(l, 0), nNoPenalty = leavesAt(0, gm);
    XG.prune(T, l, gm);
    var cause;
    if (nL === full) cause = 'Every split survives at these settings and dashed leaves are absent.';
    else if (gm === 0) cause = 'The price is zero, so the penalty merged the dashed leaves.';
    else if (l === 0) cause = 'The penalty is zero, so the price merged the dashed leaves.';
    else if (nNoPrice === nL && nNoPenalty === nL) cause = 'Either price on its own merges the same dashed leaves here.';
    else if (nNoPrice === nL) cause = 'The penalty alone merges the dashed leaves. The leaf price adds no further merge here.';
    else if (nNoPenalty === nL) cause = 'The leaf price alone merges the dashed leaves. The penalty adds no further merge here.';
    else cause = 'Together the two prices merge more leaves than either one alone here.';
    var msg = 'Lambda ' + l.toFixed(2) + ' and gamma ' + gmTxt + ' keep ' + nL + ' of ' + full + ' leaves. Held-out log loss is ' + curL.toFixed(3) + ' and the lowest sampled loss at this penalty is ' + cu[bi].toFixed(3) + '. ' + cause;
    if (nL === 1) msg += ' No split pays, so the tree is a single leaf.';
    out.textContent = msg;
    cv.setAttribute('aria-label', 'Leaf scores along shake. ' + msg);
    curCv.setAttribute('aria-label', 'Held-out log loss against the leaf price slider. Current gamma ' + gm.toFixed(2) + ', loss ' + curL.toFixed(3) + ', lowest sampled loss ' + cu[bi].toFixed(3) + '.');
  }
  lamS.addEventListener('input', draw); gamS.addEventListener('input', draw);
  /* Narration stages, idempotent: 0 rest, 1 no prices, 2 penalty at max
     only, 3 leaf price at max only, 4 both prices at max. */
  var priceDemoEl = document.getElementById('priceDemo');
  if (priceDemoEl) priceDemoEl.wtStep = function (ordinal) {
    var stages = [[4, 8], [0, 0], [10, 0], [4, 100], [10, 100]];
    var st = stages[Math.max(0, Math.min(stages.length - 1, Math.round(ordinal)))];
    lamS.value = st[0]; gamS.value = st[1]; draw();
  };
  lamS.value = 4; gamS.value = 8;
    if (window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('resize', draw);
  draw();
})();
