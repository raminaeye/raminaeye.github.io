
/* XGBoost-style helpers on one feature (shake), log loss. */
var XG = (function () {
  function sig(z) { return 1 / (1 + Math.exp(-z)); }
  function data(seed, n, flip) {
    var D = TL.har(seed, n, flip), xs = [], ys = [];
    for (var i = 0; i < D.X.length; i++) { xs.push(D.X[i][0]); ys.push(D.y[i]); }
    return { x: xs, y: ys };
  }
  function gh(D, F) {
    var g = [], h = [];
    for (var i = 0; i < D.y.length; i++) { var p = sig(F[i]); g.push(p - D.y[i]); h.push(Math.max(p * (1 - p), 1e-6)); }
    return { g: g, h: h };
  }
  function score(G, H, lam) { return G * G / (H + lam); }
  /* grow a depth-limited tree on one feature, exact greedy over gaps (Algorithm 1). */
  function grow(x, g, h, idx, depth, lam, minH) {
    var G = 0, H = 0; idx.forEach(function (i) { G += g[i]; H += h[i]; });
    var node = { G: G, H: H, idx: idx, lo: Math.min.apply(null, idx.map(function (i) { return x[i]; })), hi: Math.max.apply(null, idx.map(function (i) { return x[i]; })) };
    if (depth <= 0 || idx.length < 4) { node.leaf = true; return node; }
    var o = idx.slice().sort(function (a, b) { return x[a] - x[b]; }), GL = 0, HL = 0, best = null;
    for (var k = 0; k < o.length - 1; k++) {
      GL += g[o[k]]; HL += h[o[k]];
      if (x[o[k]] === x[o[k + 1]] || HL < minH || H - HL < minH) continue;
      var gain = 0.5 * (score(GL, HL, lam) + score(G - GL, H - HL, lam) - score(G, H, lam));
      if (!best || gain > best.gain) best = { gain: gain, k: k, thr: (x[o[k]] + x[o[k + 1]]) / 2 };
    }
    if (!best) { node.leaf = true; return node; }
    node.thr = best.thr;
    node.left = grow(x, g, h, o.slice(0, best.k + 1), depth - 1, lam, minH);
    node.right = grow(x, g, h, o.slice(best.k + 1), depth - 1, lam, minH);
    return node;
  }
  function gainOf(n, lam) { return 0.5 * (score(n.left.G, n.left.H, lam) + score(n.right.G, n.right.H, lam) - score(n.G, n.H, lam)); }
  /* bottom-up pruning: a split whose children are both kept leaves is cut when Gain - gamma < 0 */
  function prune(n, lam, gamma) {
    if (n.leaf) { n.cut = false; return true; }
    var a = prune(n.left, lam, gamma), b = prune(n.right, lam, gamma);
    n.cut = a && b && (gainOf(n, lam) - gamma < 0);
    return n.cut;
  }
  function leaves(n, out) { if (n.leaf || n.cut) out.push(n); else { leaves(n.left, out); leaves(n.right, out); } return out; }
  function w(n, lam) { return -n.G / (n.H + lam); }
  function predict(n, xv, lam) { while (!(n.leaf || n.cut)) n = xv <= n.thr ? n.left : n.right; return w(n, lam); }
  return { sig: sig, data: data, gh: gh, grow: grow, gainOf: gainOf, prune: prune, leaves: leaves, w: w, predict: predict };
})();
