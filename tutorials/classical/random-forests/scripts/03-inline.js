
/* Figure 1: three deep trees on three resamples, and the vote of many. */
(function () {
  var cvs = document.querySelectorAll('#rf-three canvas');
  if (!cvs.length || !window.TL) return;
  var D = TL.har(41, 160, 0.1), r = TL.rng(7), N = D.X.length, trees = [];
  for (var t = 0; t < 40; t++) {
    var idx = []; for (var i = 0; i < N; i++) idx.push(Math.floor(r() * N));
    trees.push(TL.tree(D.X, D.y, idx, { maxDepth: 99, mtry: 1, rnd: r }));
  }
  function draw() {
    for (var k = 0; k < cvs.length; k++) {
      var ctx = TL.canvasFit(cvs[k], 200, 200);
      ctx.fillStyle = TL.col().bg; ctx.fillRect(0, 0, 200, 200);
      var F = { x0: 2, x1: 198, y0: 2, y1: 198 };
      var fn = k < 3 ? (function (tr) { return function (x) { return TL.prob(tr, x) >= 0.5 ? 1 : 0; }; })(trees[k])
        : function (x) { var s = 0; for (var j = 0; j < trees.length; j++) s += TL.prob(trees[j], x) >= 0.5 ? 1 : 0; return s / trees.length; };
      TL.shade(ctx, F, fn, 70);
      for (var i = 0; i < N; i += 2) TL.point(ctx, F, D.X[i], D.y[i], { r: 3 });
    }
  }
  for (var q = 0; q < cvs.length; q++) cvs[q].setAttribute('data-theme-canvas', 'adaptive');
  window.addEventListener('resize', draw);
  TL.onTheme(draw);
  draw();
})();
