
/* trees-lab: shared helpers for this page's tools (seeded data, CART, drawing). */
var TL = (function () {
  function rng32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) {
    var u = 0, v = 0;
    while (u === 0) u = r();
    while (v === 0) v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function clip(v) { return Math.max(0.03, Math.min(0.97, v)); }
  /* Illustrative windows: feature 0 = how hard the phone shakes, feature 1 = how the
     phone is tilted. Class 1 = moving, class 0 = still (laying or upright). */
  function har(seed, n, flip) {
    var r = rng32(seed), X = [], y = [];
    for (var i = 0; i < n; i++) {
      var u = r(), s, t, c;
      if (u < 0.45) { c = 1; s = 0.63 + 0.13 * gauss(r); t = 0.60 + 0.13 * gauss(r); }
      else if (u < 0.70) { c = 0; s = 0.30 + 0.10 * gauss(r); t = 0.22 + 0.08 * gauss(r); }
      else { c = 0; s = 0.32 + 0.11 * gauss(r); t = 0.68 + 0.10 * gauss(r); }
      if (r() < (flip || 0)) c = 1 - c;
      X.push([clip(s), clip(t)]); y.push(c);
    }
    return { X: X, y: y };
  }
  /* CART classifier with Gini. opts: maxDepth, minLeaf, mtry (features tried per
     split, drawn with rnd), rnd. idx may hold repeats (bootstrap). */
  function tree(X, y, idx, opts) {
    var maxDepth = opts.maxDepth == null ? 99 : opts.maxDepth;
    var minLeaf = opts.minLeaf || 1, mtry = opts.mtry || 2, rnd = opts.rnd;
    function counts(ix) { var n1 = 0; for (var i = 0; i < ix.length; i++) n1 += y[ix[i]]; return [ix.length - n1, n1]; }
    function build(ix, depth) {
      var c = counts(ix), n = ix.length;
      var node = { n0: c[0], n1: c[1], p: n ? c[1] / n : 0.5, depth: depth };
      if (depth >= maxDepth || n < 2 * minLeaf || c[0] === 0 || c[1] === 0) { node.leaf = true; return node; }
      var feats = [0, 1];
      if (mtry < 2) feats = [rnd() < 0.5 ? 0 : 1];
      var best = null;
      for (var fi = 0; fi < feats.length; fi++) {
        var f = feats[fi];
        var order = ix.slice().sort(function (a, b) { return X[a][f] - X[b][f]; });
        var l0 = 0, l1 = 0;
        for (var i = 0; i < n - 1; i++) {
          if (y[order[i]] === 1) l1++; else l0++;
          if (X[order[i]][f] === X[order[i + 1]][f]) continue;
          var ln = i + 1, rn = n - ln;
          if (ln < minLeaf || rn < minLeaf) continue;
          var r0 = c[0] - l0, r1 = c[1] - l1;
          var lg = 1 - (l0 * l0 + l1 * l1) / (ln * ln);
          var rg = 1 - (r0 * r0 + r1 * r1) / (rn * rn);
          var wg = (lg * ln + rg * rn) / n;
          if (!best || wg < best.wg) best = { wg: wg, f: f, thr: (X[order[i]][f] + X[order[i + 1]][f]) / 2 };
        }
      }
      if (!best) { node.leaf = true; return node; }
      var li = [], ri = [];
      for (var k = 0; k < n; k++) { if (X[ix[k]][best.f] <= best.thr) li.push(ix[k]); else ri.push(ix[k]); }
      node.f = best.f; node.thr = best.thr;
      node.left = build(li, depth + 1); node.right = build(ri, depth + 1);
      return node;
    }
    return build(idx, 0);
  }
  function leafOf(node, x) {
    while (!node.leaf && !node.cut) node = x[node.f] <= node.thr ? node.left : node.right;
    return node;
  }
  function prob(node, x) { return leafOf(node, x).p; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function acc(predFn, X, y) {
    var ok = 0; for (var i = 0; i < X.length; i++) ok += ((predFn(X[i]) > 0.5 ? 1 : 0) === y[i]) ? 1 : 0;
    return X.length ? ok / X.length : 0;
  }
  /* Drawing. Plot area in canvas pixels; data live in [0,1] x [0,1]. */
  /* Canvas colours come from the --fig-* theme tokens, read at draw time
     so a theme flip redraws in the new palette. Fallbacks are the light
     token values as rgb triples, used only before the tokens load. */
  function tokRgb(name, fb) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    var m = v.match(/^#([0-9a-f]{6})$/i);
    if (!m) return fb;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function tok(name, fb) { var c = tokRgb(name, fb); return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
  function tokA(name, fb, a) { var c = tokRgb(name, fb); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function col() {
    return { blue: tok('--fig-blue', [37, 99, 235]), amber: tok('--fig-amber', [180, 83, 9]),
      ink: tok('--fig-ink', [30, 41, 59]), muted: tok('--fig-muted', [100, 116, 139]),
      bg: tok('--fig-bg', [248, 250, 252]), grid: tok('--fig-grid', [226, 232, 240]),
      rose: tok('--fig-rose', [190, 18, 60]), teal: tok('--fig-teal', [15, 118, 110]),
      violet: tok('--fig-violet', [124, 58, 237]) };
  }
  function shadeA(p, a) {
    return p >= 0.5 ? tokA('--fig-blue', [37, 99, 235], a) : tokA('--fig-amber', [180, 83, 9], a);
  }
  function onTheme(fn) {
    if (window.MutationObserver) new MutationObserver(fn).observe(document.documentElement,
      { attributes: true, attributeFilter: ['data-theme'] });
  }
  function frame(ctx, W, H, pad) { var k = K(ctx); return { x0: pad.l * k, x1: W - pad.r, y0: pad.t, y1: H - pad.b * k }; }
  function px(F, v) { return F.x0 + v * (F.x1 - F.x0); }
  function py(F, v) { return F.y1 - v * (F.y1 - F.y0); }
  function shade(ctx, F, pFn, cells, gray) {
    var nx = cells, ny = cells, w = (F.x1 - F.x0) / nx, h = (F.y1 - F.y0) / ny;
    for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) {
      var x = [(i + 0.5) / nx, 1 - (j + 0.5) / ny];
      if (gray) { ctx.fillStyle = col().grid; }
      else {
        var p = pFn(x), a = Math.abs(p - 0.5) * 2;
        ctx.fillStyle = shadeA(p, (0.12 + 0.38 * a).toFixed(3));
      }
      ctx.fillRect(F.x0 + i * w, F.y0 + j * h, w + 0.6, h + 0.6);
    }
  }
  function point(ctx, F, x, c, opt) {
    opt = opt || {};
    var k = Math.sqrt(K(ctx)), X = px(F, x[0]), Y = py(F, x[1]), r = (opt.r || 4.6) * k;
    var pal = col();
    ctx.lineWidth = 1.6 * k; ctx.strokeStyle = opt.hollow ? pal.ink : pal.bg;
    ctx.fillStyle = opt.gray ? pal.muted : (c === 1 ? pal.blue : pal.amber);
    if (opt.hollow) ctx.fillStyle = pal.bg;
    ctx.beginPath();
    if (c === 1) ctx.arc(X, Y, r, 0, 2 * Math.PI);
    else ctx.rect(X - r * 0.9, Y - r * 0.9, r * 1.8, r * 1.8);
    ctx.fill(); ctx.stroke();
    if (opt.hollow && !opt.gray) {
      ctx.lineWidth = 2.2 * k; ctx.strokeStyle = c === 1 ? pal.blue : pal.amber;
      ctx.beginPath();
      if (c === 1) ctx.arc(X, Y, r - 1.6, 0, 2 * Math.PI); else ctx.rect(X - r * 0.9 + 1.6, Y - r * 0.9 + 1.6, r * 1.8 - 3.2, r * 1.8 - 3.2);
      ctx.stroke();
    }
    if (opt.ring) {
      ctx.lineWidth = 2.4 * k; ctx.strokeStyle = pal.rose;
      ctx.beginPath(); ctx.arc(X, Y, r + 4.2 * k, 0, 2 * Math.PI); ctx.stroke();
    }
  }
  function axes(ctx, F, xl, yl) {
    var pal = col();
    ctx.strokeStyle = pal.muted; ctx.lineWidth = 1.2;
    ctx.strokeRect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0);
    ctx.fillStyle = pal.ink; ctx.font = '400 15px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(xl, (F.x0 + F.x1) / 2, F.y1 + 6);
    if (yl) {
      ctx.save(); ctx.translate(F.x0 - 6 * K(ctx), (F.y0 + F.y1) / 2); ctx.rotate(-Math.PI / 2);
      ctx.textBaseline = 'bottom'; ctx.fillText(yl, 0, 0); ctx.restore();
    }
  }
  /* Drawing happens in a fixed logical space (W x H). k is how many logical units
     one CSS pixel spans, so text, markers and margins scale up on narrow screens and
     stay readable. */
  var FONT = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
  function canvasFit(cv, W, H) {
    var cw = cv.clientWidth || W, k = Math.max(1, Math.min(2.1, W / cw));
    var d = Math.min(window.devicePixelRatio || 1, 2) * Math.max(1, cw / W);
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    var ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx._k = k;
    Object.defineProperty(ctx, 'font', { configurable: true,
      get: function () { return FONT.get.call(ctx); },
      set: function (v) { FONT.set.call(ctx, String(v).replace(/(\d+(?:\.\d+)?)px/, function (m, n) { return (n * ctx._k).toFixed(1) + 'px'; })); } });
    return ctx;
  }
  function K(ctx) { return ctx._k || 1; }
  /* Small line chart: series = [{ys:[...], color, dash, label}], x from 0..n-1. */
  function chart(ctx, R, series, opt) {
    opt = opt || {};
    var lo = opt.lo, hi = opt.hi;
    ctx.strokeStyle = col().muted; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(R.x0, R.y0); ctx.lineTo(R.x0, R.y1); ctx.lineTo(R.x1, R.y1); ctx.stroke();
    series.forEach(function (s) {
      var n = s.ys.length; if (!n) return;
      ctx.strokeStyle = s.color; ctx.lineWidth = (s.width || 2.4) * Math.sqrt(K(ctx)); ctx.setLineDash(s.dash || []);
      ctx.beginPath(); var started = false;
      for (var i = 0; i < n; i++) {
        if (s.ys[i] == null) continue;
        var X = R.x0 + (opt.xs ? opt.xs(i) : i / Math.max(1, (opt.n || n) - 1)) * (R.x1 - R.x0);
        var Y = R.y1 - (s.ys[i] - lo) / (hi - lo) * (R.y1 - R.y0);
        if (!started) { ctx.moveTo(X, Y); started = true; } else ctx.lineTo(X, Y);
      }
      ctx.stroke(); ctx.setLineDash([]);
    });
  }
  function bars(el, items) {
    el.innerHTML = items.map(function (it) {
      return '<div class="tl-bar"><span class="tl-bl">' + it.label + '</span><span class="tl-bt"><span class="tl-bf" style="width:' +
        Math.max(0, Math.min(100, (it.v || 0) * 100)).toFixed(1) + '%;background:' + it.color + '"></span></span><span class="tl-bv">' +
        (it.v == null ? 'not yet' : (it.v * 100).toFixed(1) + '%') + '</span></div>';
    }).join('');
  }
  return { rng: rng32, gauss: gauss, har: har, tree: tree, leafOf: leafOf, prob: prob, range: range, acc: acc,
    frame: frame, K: K, px: px, py: py, shade: shade, point: point, axes: axes, canvasFit: canvasFit, chart: chart, bars: bars, col: col, shadeA: shadeA, tokA: tokA, onTheme: onTheme };
})();
