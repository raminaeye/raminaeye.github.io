
/* Shared regression tree for boosting: squared error on residuals, leaf value
   from a per-leaf rule (mean residual, or a Newton step when weights are given). */
var GBT = (function () {
  function fit(X, r, w, depth, minLeaf) {
    minLeaf = minLeaf || 5;
    function leafVal(ix) {
      var s = 0, h = 0; for (var i = 0; i < ix.length; i++) { s += r[ix[i]]; h += w ? w[ix[i]] : 1; }
      return h > 1e-9 ? s / h : 0;
    }
    function build(ix, d) {
      if (d >= depth || ix.length < 2 * minLeaf) return { leaf: true, v: leafVal(ix) };
      var best = null, n = ix.length, tot = 0, tot2 = 0;
      for (var i = 0; i < n; i++) { tot += r[ix[i]]; }
      for (var f = 0; f < X[0].length; f++) {
        var o = ix.slice().sort(function (a, b) { return X[a][f] - X[b][f]; }), ls = 0;
        for (i = 0; i < n - 1; i++) {
          ls += r[o[i]];
          if (X[o[i]][f] === X[o[i + 1]][f]) continue;
          var ln = i + 1, rn = n - ln; if (ln < minLeaf || rn < minLeaf) continue;
          var sc = ls * ls / ln + (tot - ls) * (tot - ls) / rn;
          if (!best || sc > best.sc) best = { sc: sc, f: f, thr: (X[o[i]][f] + X[o[i + 1]][f]) / 2 };
        }
      }
      if (!best) return { leaf: true, v: leafVal(ix) };
      var L = [], R = [];
      ix.forEach(function (j) { (X[j][best.f] <= best.thr ? L : R).push(j); });
      return { f: best.f, thr: best.thr, left: build(L, d + 1), right: build(R, d + 1) };
    }
    var all = []; for (var i = 0; i < X.length; i++) all.push(i);
    return build(all, 0);
  }
  function pred(t, x) { while (!t.leaf) t = x[t.f] <= t.thr ? t.left : t.right; return t.v; }
  function sig(z) { return 1 / (1 + Math.exp(-z)); }
  return { fit: fit, pred: pred, sig: sig };
})();
