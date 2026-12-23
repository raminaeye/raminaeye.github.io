
(function () {
  var mapCv = document.getElementById('prMap'), curCv = document.getElementById('prCurve'), sl = document.getElementById('prA');
  var out = document.getElementById('prOut'), barsEl = document.getElementById('prBars');
  if (!mapCv || !curCv || !sl || !window.TL) return;
  var Tr = TL.har(21, 150, 0.12), Te = TL.har(22, 150, 0.12);
  var root = TL.tree(Tr.X, Tr.y, TL.range(Tr.X.length), { maxDepth: 99 });
  var internals = [];
  (function walk(n) { if (!n.leaf) { internals.push(n); walk(n.left); walk(n.right); } })(root);
  function errAsLeaf(n) { return Math.min(n.n0, n.n1); }
  function subtree(n) { if (n.leaf || n.cut) return [errAsLeaf(n), 1]; var a = subtree(n.left), b = subtree(n.right); return [a[0] + b[0], a[1] + b[1]]; }
  /* weakest-link sequence */
  var seq = [], alphas = [];
  function isActive(n) { /* internal, not cut, and no cut ancestor */ return !n.leaf && !n.cut && !n.hidden; }
  function markHidden(n) { if (n.leaf) return; [n.left, n.right].forEach(function (c) { c.hidden = true; markHidden(c); }); }
  for (;;) {
    var best = null, bg = Infinity;
    internals.forEach(function (n) {
      if (!isActive(n)) return;
      var s = subtree(n), g = (errAsLeaf(n) - s[0]) / Math.max(1, s[1] - 1);
      if (g < bg - 1e-12) { bg = g; best = n; }
    });
    if (!best) break;
    best.cut = true; markHidden(best); seq.push(best); alphas.push(bg);
  }
  internals.forEach(function (n) { n.cut = false; n.hidden = false; });
  function leaves() { return subtree(root)[1]; }
  function pred(x) { return TL.prob(root, x); }
  var states = [];
  for (var k = 0; k <= seq.length; k++) {
    internals.forEach(function (n) { n.cut = false; });
    for (var j = 0; j < k; j++) seq[j].cut = true;
    states.push({ L: leaves(), tr: TL.acc(pred, Tr.X, Tr.y), te: TL.acc(pred, Te.X, Te.y) });
  }
  /* slider stops: spread over the sequence by leaves, from full to root */
  var K = seq.length, STOPS = 10;
  sl.max = String(STOPS);
  function stateAt(v) { return Math.round(v / STOPS * K); }
  var bestK = 0; states.forEach(function (s, i) { if (s.te > states[bestK].te + 1e-9) bestK = i; });
  function apply(k) { internals.forEach(function (n) { n.cut = false; }); for (var j = 0; j < k; j++) seq[j].cut = true; }
  function draw() {
    var k = stateAt(+sl.value); apply(k);
    var W = 600, H = 330, ctx = TL.canvasFit(mapCv, W, H);
    ctx.fillStyle = TL.tok('--fig-bg', '#F8FAFC'); ctx.fillRect(0, 0, W, H);
    var F = TL.frame(ctx, W, H, { l: 30, r: 10, t: 10, b: 30 });
    TL.shade(ctx, F, function (x) { return pred(x) >= 0.5 ? 1 : 0; }, 90);
    var i;
    for (i = 0; i < Tr.X.length; i++) TL.point(ctx, F, Tr.X[i], Tr.y[i], { r: 4 });
    for (i = 0; i < Te.X.length; i++) { var wrong = (pred(Te.X[i]) >= 0.5 ? 1 : 0) !== Te.y[i]; TL.point(ctx, F, Te.X[i], Te.y[i], { r: 4.4, hollow: true, ring: wrong }); }
    TL.axes(ctx, F, 'how hard the phone shakes \u2192', 'tilt \u2192');
    /* curve: x = pruning strength, full tree left, root only right, same way as the slider */
    var c2 = TL.canvasFit(curCv, 600, 170), kf = c2._k; c2.fillStyle = TL.tok('--fig-bg', '#F8FAFC'); c2.fillRect(0, 0, 600, 170);
    var R = { x0: 12, x1: 588, y0: 8 + 15 * kf, y1: 170 - 13 * kf - 12 }, Lmax = states[0].L;
    var lo = 1, hi = 1; states.forEach(function (s) { lo = Math.min(lo, s.tr, s.te); });
    lo = Math.max(0, lo - 0.03);
    function xs(i) { return 1 - (Math.log(states[i].L) / Math.log(Lmax)); }
    TL.chart(c2, R, [{ ys: states.map(function (s) { return s.tr; }), color: TL.tok('--fig-muted', '#64748B') }, { ys: states.map(function (s) { return s.te; }), color: TL.tok('--fig-teal', '#0F766E') }], { lo: lo, hi: hi, xs: xs });
    var bx = R.x0 + xs(bestK) * (R.x1 - R.x0), by = R.y1 - (states[bestK].te - lo) / (hi - lo) * (R.y1 - R.y0);
    c2.fillStyle = TL.tok('--fig-teal', '#0F766E'); c2.beginPath(); c2.arc(bx, by, 5 * Math.sqrt(kf), 0, 2 * Math.PI); c2.fill();
    c2.font = '400 13px sans-serif'; c2.textAlign = bx > 400 ? 'right' : 'left'; c2.textBaseline = 'bottom'; c2.fillText('best held-out', bx + (bx > 400 ? -8 : 8), Math.max(by - 4, 4 + 13 * kf));
    var cx = R.x0 + xs(k) * (R.x1 - R.x0);
    c2.strokeStyle = TL.tok('--fig-ink', '#1E293B'); c2.lineWidth = 2.5; c2.setLineDash([6, 4]); c2.beginPath(); c2.moveTo(cx, R.y0); c2.lineTo(cx, R.y1); c2.stroke(); c2.setLineDash([]);
    c2.fillStyle = TL.tok('--fig-ink', '#1E293B'); c2.font = '400 13px sans-serif'; c2.textBaseline = 'top';
    c2.textAlign = 'left'; c2.fillText('full tree', R.x0, R.y1 + 6); c2.textAlign = 'right'; c2.fillText('root only', R.x1, R.y1 + 6);
    c2.textAlign = 'center'; c2.fillText('pruning strength \u2192', 300, R.y1 + 6);
    TL.bars(barsEl, [{ label: 'train accuracy', v: states[k].tr, color: TL.tok('--fig-muted', '#64748B') }, { label: 'held-out accuracy', v: states[k].te, color: TL.tok('--fig-teal', '#0F766E') }]);
    var price = k === 0 ? 0 : alphas[k - 1];
    var prVal = document.getElementById('prVal');
    if (prVal) prVal.textContent = String(+sl.value);
    sl.setAttribute('aria-valuetext', 'pruning step ' + sl.value + ' of 10, ' + states[k].L +
      (states[k].L === 1 ? ' leaf' : ' leaves') + ', held-out accuracy ' +
      Math.round(states[k].te * 150) + ' of 150');
    var head = k === 0 ? 'Full tree, islands around stray windows. ' :
      k === K ? 'Root only, one call for every window. ' :
      k === bestK ? 'Best held-out tree on this data. ' :
      k < bestK ? 'Branches that fit single windows are dropping off. ' :
      'Past the held-out peak, pruning removes real structure. ';
    out.textContent = head + 'Step ' + sl.value + ' of 10, ' + states[k].L +
      (states[k].L === 1 ? ' leaf' : ' leaves') + ', price alpha ' + price.toFixed(2) +
      ' training windows per leaf. Train accuracy ' + Math.round(states[k].tr * 150) +
      ' of 150 (' + (states[k].tr * 100).toFixed(1) + ' percent), held-out accuracy ' +
      Math.round(states[k].te * 150) + ' of 150 (' + (states[k].te * 100).toFixed(1) + ' percent).';
  }
  sl.addEventListener('input', draw);
  window.addEventListener('resize', draw);
  var pruneDemoEl = document.getElementById('pruneDemo');
  if (pruneDemoEl) pruneDemoEl.wtStep = function (ordinal) {
    sl.value = String(Math.max(0, Math.min(STOPS, Math.round(ordinal)))); draw();
  };
  if (window.MutationObserver) new MutationObserver(function () { draw(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  draw();
})();
