
/* Figure 3: mlp.html's network (W1 = [[-1, 1], [1, -1]], b1 = (-2, -2), W2 = (0.5, 0.5), b2 = -0.25), label y = 1.
   Forward, backward (stepped one layer at a time), a one-sided nudge (card 1, eps = 0.001) and one gradient
   descent step (alpha = 0.5), all recomputed live; numbers match bp_numbers.out (FW1 block). */
(function(){
  var svg = document.getElementById('bpSvg'), out = document.getElementById('bpOut'), btn = document.getElementById('bpStep'), touch = document.getElementById('bpTouch');
  if (!svg || !out || !btn || !touch) return;
  var NS = 'http://www.w3.org/2000/svg';
  var BLUE = 'var(--fig-blue)', NEG = 'var(--fig-amber)', POS = 'var(--fig-teal)', GRAY = 'var(--fig-muted)', DARK = 'var(--fig-ink)', T1 = 'var(--fig-violet-fill)', T2 = 'var(--fig-amber-fill)';
  var W1 = [[-1, 1], [1, -1]], b1 = [-2, -2], W2 = [0.5, 0.5], b2 = -0.25, EPS = 1e-3, ALPHA = 0.5;
  var X = [-2, 2], stage = 0;  /* 0 = rest (finished backward pass), 1..5 = the walk, 6 = one update */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(t, a, p){ var e = document.createElementNS(NS, t); for (var n in a) e.setAttribute(n, a[n]); (p || svg).appendChild(e); return e; }
  function txt(x, y, s, size, anchor, style, p){ var e = el('text', {x: x, y: y, 'text-anchor': anchor || 'start', style: 'font-size:' + size + 'px;fill:' + DARK + ';' + (style || '')}, p); e.innerHTML = s; return e; }
  var I = '<tspan style="font-style:italic;font-family:Georgia,serif">', S = '</tspan><tspan style="font-size:15.5px" dy="4">', Z = '</tspan><tspan dy="-4">&#8203;</tspan>';  /* FW3: an empty tspan's dy is ignored, so the zero-width space carries the baseline back up */
  function iv(c, n){ return I + c + (n ? S + n + Z : '</tspan>'); }
  function fwd(A, a1, Bw, a2, x){
    var z = [A[0][0] * x[0] + A[0][1] * x[1] + a1[0], A[1][0] * x[0] + A[1][1] * x[1] + a1[1]];
    var h = [Math.max(z[0], 0), Math.max(z[1], 0)];
    var s = Bw[0] * h[0] + Bw[1] * h[1] + a2, yh = 1 / (1 + Math.exp(-s));
    return {z: z, h: h, s: s, yh: yh, L: -Math.log(yh)};
  }
  var BASE = {A: W1, a1: b1, Bw: W2, a2: b2};
  function back(x, P){  /* the backward pass at the weights P (BASE = mlp's, or the updated set at stage 6) */
    var f = fwd(P.A, P.a1, P.Bw, P.a2, x), ds = f.yh - 1;
    var m = [f.z[0] > 0 ? 1 : 0, f.z[1] > 0 ? 1 : 0];
    var dh = [P.Bw[0] * ds, P.Bw[1] * ds], dz = [dh[0] * m[0], dh[1] * m[1]];
    f.ds = ds; f.m = m; f.dh = dh; f.dz = dz;
    f.dx = [P.A[0][0] * dz[0] + P.A[1][0] * dz[1], P.A[0][1] * dz[0] + P.A[1][1] * dz[1]];
    f.g = [dz[0] * x[0], dz[0] * x[1], dz[1] * x[0], dz[1] * x[1], ds * f.h[0], ds * f.h[1]];
    return f;
  }
  function updated(f){  /* one gradient descent step from mlp's weights */
    var A = [[W1[0][0] - ALPHA * f.g[0], W1[0][1] - ALPHA * f.g[1]], [W1[1][0] - ALPHA * f.g[2], W1[1][1] - ALPHA * f.g[3]]];
    var a1 = [b1[0] - ALPHA * f.dz[0], b1[1] - ALPHA * f.dz[1]], Bw = [W2[0] - ALPHA * f.g[4], W2[1] - ALPHA * f.g[5]], a2 = b2 - ALPHA * f.ds;
    return {A: A, a1: a1, Bw: Bw, a2: a2, f: fwd(A, a1, Bw, a2, X)};
  }
  /* the six weights: W1 entry (j, k) joins input k to unit j; W2 entry j joins unit j to the output */
  var E = [{l: 1, j: 0, k: 0, a: 'x1', b: 'h1'}, {l: 1, j: 0, k: 1, a: 'x2', b: 'h1'}, {l: 1, j: 1, k: 0, a: 'x1', b: 'h2'},
           {l: 1, j: 1, k: 1, a: 'x2', b: 'h2'}, {l: 2, j: 0, a: 'h1', b: 'o'}, {l: 2, j: 1, a: 'h2', b: 'o'}];
  function name(e){ return e.l === 1 ? iv('W', '1') + '<tspan> entry (' + (e.j + 1) + ', ' + (e.k + 1) + ')</tspan>' : iv('W', '2') + '<tspan> entry ' + (e.j + 1) + '</tspan>'; }
  function nudge(x, q, P){
    var A = [[P.A[0][0], P.A[0][1]], [P.A[1][0], P.A[1][1]]], Bw = [P.Bw[0], P.Bw[1]], e = E[q];
    if (e.l === 1) A[e.j][e.k] += EPS; else Bw[e.j] += EPS;
    return (fwd(A, P.a1, Bw, P.a2, x).L - fwd(P.A, P.a1, P.Bw, P.a2, x).L) / EPS;
  }
  /* ---- input plane: x1, x2 from -4 to 4 ---- */
  var P0 = 27, PY = 30, PS = 140;
  function px(v){ return P0 + (v + 4) / 8 * PS; }
  function py(v){ return PY + (4 - v) / 8 * PS; }
  var SQ = [[-4, -4], [4, -4], [4, 4], [-4, 4]];
  function clip(poly, w, c){  /* keep the part of poly where w . x + c > 0 */
    var o = [];
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length], vp = w[0] * p[0] + w[1] * p[1] + c, vq = w[0] * q[0] + w[1] * q[1] + c;
      if (vp > 0) o.push(p);
      if ((vp > 0) !== (vq > 0)) { var t = vp / (vp - vq); o.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    }
    return o;
  }
  function seg(w, c){  /* the line w . x + c = 0 inside the square */
    var pts = [];
    for (var i = 0; i < 4; i++) {
      var p = SQ[i], q = SQ[(i + 1) % 4], vp = w[0] * p[0] + w[1] * p[1] + c, vq = w[0] * q[0] + w[1] * q[1] + c;
      if ((vp > 0) !== (vq > 0)) { var t = vp / (vp - vq); pts.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    }
    return pts.length === 2 ? pts : null;
  }
  function polyStr(poly){ return poly.map(function(p){ return px(p[0]).toFixed(1) + ',' + py(p[1]).toFixed(1); }).join(' '); }
  el('rect', {x: P0, y: PY, width: PS, height: PS, style: 'fill:var(--fig-panel)'});
  var reg1 = el('polygon', {style: 'fill:' + T1}), reg2 = el('polygon', {style: 'fill:' + T2});
  var old1 = el('line', {style: 'stroke:' + DARK + ';stroke-width:1.5px;stroke-dasharray:4 4;opacity:0'}), old2 = el('line', {style: 'stroke:' + DARK + ';stroke-width:1.5px;stroke-dasharray:4 4;opacity:0'});
  var kl1 = el('line', {style: 'stroke:' + DARK + ';stroke-width:2px'}), kl2 = el('line', {style: 'stroke:' + DARK + ';stroke-width:2px'});
  el('rect', {x: P0, y: PY, width: PS, height: PS, style: 'fill:none;stroke:' + GRAY + ';stroke-width:1px'});
  var HALO = 'paint-order:stroke;stroke:var(--fig-bg);stroke-width:4px;stroke-linejoin:round';
  var rl1 = txt(px(-2.55), py(3.05), iv('h', '1') + '<tspan> on</tspan>', 15.5, 'middle', HALO);
  var rl2 = txt(px(2.55), py(-3.45), iv('h', '2') + '<tspan> on</tspan>', 15.5, 'middle', HALO);
  var rlb = txt(0, 5, 'both off', 15.5, 'middle', HALO + ';fill:var(--fig-muted)', null); rlb.setAttribute('transform', 'translate(' + px(0.25) + ',' + py(-0.25) + ') rotate(-45)');
  var kt1 = txt(0, 0, iv('z', '1') + '<tspan> = 0</tspan>', 15.5, 'middle', HALO), kt2 = txt(0, 0, iv('z', '2'), 15.5, 'middle', HALO);
  /* label clearance, measured: a label's box is its getBBox corners through its own transform (plane units) */
  function corners(t){
    var b = t.getBBox(), m = t.transform.baseVal.consolidate(), M = m ? m.matrix : svg.createSVGMatrix(), P = svg.createSVGPoint();
    return [[b.x, b.y], [b.x + b.width, b.y], [b.x + b.width, b.y + b.height], [b.x, b.y + b.height]].map(function(q){ P.x = q[0]; P.y = q[1]; var r = P.matrixTransform(M); return [r.x, r.y]; });
  }
  function apart(A, B, gap){  /* separating-axis test with a gap */
    var Q = [A, B];
    for (var u = 0; u < 2; u++) for (var i = 0; i < 4; i++) {
      var a = Q[u][i], b = Q[u][(i + 1) % 4], nx = a[1] - b[1], ny = b[0] - a[0], L = Math.sqrt(nx * nx + ny * ny); nx /= L; ny /= L;
      var pa = A.map(function(p){ return p[0] * nx + p[1] * ny; }), pb = B.map(function(p){ return p[0] * nx + p[1] * ny; });
      if (Math.max.apply(null, pa) + gap <= Math.min.apply(null, pb) || Math.max.apply(null, pb) + gap <= Math.min.apply(null, pa)) return true;
    }
    return false;
  }
  function clearOfDot(C, cx, cy, r){  /* distance from the dot's centre to the label box is at least r */
    var ex = C[1][0] - C[0][0], ey = C[1][1] - C[0][1], fx = C[3][0] - C[0][0], fy = C[3][1] - C[0][1];
    var le = Math.sqrt(ex * ex + ey * ey), lf = Math.sqrt(fx * fx + fy * fy), dx = cx - C[0][0], dy = cy - C[0][1];
    var a = (dx * ex + dy * ey) / le, b = (dx * fx + dy * fy) / lf, ca = Math.max(0, Math.min(le, a)), cb = Math.max(0, Math.min(lf, b));
    return Math.sqrt((a - ca) * (a - ca) + (b - cb) * (b - cb)) >= r;
  }
  function segClear(C, sg, gap){  /* separating-axis test between a label box and a line segment, with a gap */
    var S = [sg[0], sg[1]], ax = [[C[0][1] - C[1][1], C[1][0] - C[0][0]], [C[1][1] - C[2][1], C[2][0] - C[1][0]], [sg[0][1] - sg[1][1], sg[1][0] - sg[0][0]]];
    for (var i = 0; i < 3; i++) {
      var L = Math.sqrt(ax[i][0] * ax[i][0] + ax[i][1] * ax[i][1]); if (L < 1e-9) continue;
      var nx = ax[i][0] / L, ny = ax[i][1] / L, pa = C.map(function(p){ return p[0] * nx + p[1] * ny; }), pb = S.map(function(p){ return p[0] * nx + p[1] * ny; });
      if (Math.max.apply(null, pa) + gap <= Math.min.apply(null, pb) || Math.max.apply(null, pb) + gap <= Math.min.apply(null, pa)) return true;
    }
    return false;
  }
  var SEGS = [];  /* every plane line drawn now, in screen units: the two kink lines and, at stage 6, the two dashed old ones */
  function linesClear(C){ return SEGS.every(function(sg){ return segClear(C, sg, 1.5); }); }
  function scr(sg){ return [[px(sg[0][0]), py(sg[0][1])], [px(sg[1][0]), py(sg[1][1])]]; }
  function inPlane(C){ return C.every(function(p){ return p[0] >= P0 + 1 && p[0] <= P0 + PS - 1 && p[1] >= PY + 1 && p[1] <= PY + PS - 1; }); }
  /* candidate spots for each kink label: a point on the line (as an offset t along it) and a sideways offset in px,
     positive toward the unit's on side. The label takes the first spot that is inside the plane, clear of every other
     label and clear of the blue point; if none clears the point, the first spot clear of the labels (the point is then
     drawn over the label only while it is dragged across it). */
  var SPOTS = [];
  [12, 15, 18, 20, -13, -17, 28].forEach(function(o){ [-1.5, -1, -2, -0.5, -2.5, 0, -3, 0.5].forEach(function(t){ SPOTS.push([t, o]); }); });
  /* the "both off" label slides along the band to one of three spots; the first layout that keeps all three
     band and kink labels clear of the blue point wins, else the one that clears the most */
  var BOTH = [[-1.6, -2.1], [2.1, 1.6], [0.25, -0.25]];
  function kinkLines(A, a1, olds){
    var dX = px(X[0]), dY = py(X[1]), bestN = -1, bestB = 0;
    SEGS = [seg(A[0], a1[0]), seg(A[1], a1[1])].concat(olds).filter(function(sg){ return sg; }).map(scr);
    for (var bi = 0; bi < BOTH.length && bestN < 23; bi++) {
      var n = layout(A, a1, bi, dX, dY);
      if (n > bestN) { bestN = n; bestB = bi; }
    }
    if (bi - 1 !== bestB) layout(A, a1, bestB, dX, dY);
  }
  function layout(A, a1, bi, dX, dY){
    rlb.setAttribute('transform', 'translate(' + px(BOTH[bi][0]) + ',' + py(BOTH[bi][1]) + ') rotate(-45)');
    /* each region label takes the first of its spots clear of every plane line and of the blue point, else the first
       clear of the lines, else the spot farthest from the point */
    [[rl1, [[-2.55, 3.05], [-3.0, 1.2], [-0.9, 3.45], [-3.0, 3.45]]], [rl2, [[2.55, -3.45], [3.0, -1.6], [0.9, -3.45], [3.0, -3.45]]]].forEach(function(r){
      var far = 0, farD = -1, lc = -1;
      for (var j = 0; j < r[1].length; j++) {
        r[0].setAttribute('x', px(r[1][j][0])); r[0].setAttribute('y', py(r[1][j][1]));
        var C = corners(r[0]), ok = linesClear(C);
        if (ok && clearOfDot(C, dX, dY, 10)) return;
        if (ok && lc < 0) lc = j;
        var dd = Math.pow(px(r[1][j][0]) - dX, 2) + Math.pow(py(r[1][j][1]) - dY, 2);
        if (dd > farD) { farD = dd; far = j; }
      }
      var k = lc >= 0 ? lc : far;
      r[0].setAttribute('x', px(r[1][k][0])); r[0].setAttribute('y', py(r[1][k][1]));
    });
    var placed = [corners(rl1), corners(rl2), corners(rlb)], nClear = clearOfDot(placed[2], dX, dY, 11) ? 1 : 0;
    nClear += 4 * placed.filter(linesClear).length;  /* line clearance outweighs the draggable point */
    [[kl1, kt1, 0], [kl2, kt2, 1]].forEach(function(r){
      var w = A[r[2]], c = a1[r[2]], s = seg(w, c);
      if (!s) { r[0].style.opacity = 0; r[1].style.opacity = 0; return; }
      r[0].style.opacity = 1; r[1].style.opacity = 1;
      r[0].setAttribute('x1', px(s[0][0])); r[0].setAttribute('y1', py(s[0][1])); r[0].setAttribute('x2', px(s[1][0])); r[0].setAttribute('y2', py(s[1][1]));
      var ww = w[0] * w[0] + w[1] * w[1], dx = px(s[1][0]) - px(s[0][0]), dy = py(s[1][1]) - py(s[0][1]);
      var ang = Math.atan2(dy, dx) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
      var nl = Math.sqrt(ww), nx = w[0] / nl, ny = -w[1] / nl;  /* screen direction toward z > 0, the unit's on side */
      /* a spot's t is its x1 on the line for unit 1 (the point (t, t + 2) on mlp's weights), mirrored for unit 2 */
      var mid = [-c * w[0] / ww, -c * w[1] / ww], dir = [-w[1] / nl, w[0] / nl], first = null, lineOk = null, best = null, zero = null;
      r[1].setAttribute('y', '5');
      for (var i = 0; i < SPOTS.length && !best; i++) {
        var d = -(SPOTS[i][0] + 1) * Math.SQRT2, q = [mid[0] + dir[0] * d, mid[1] + dir[1] * d];
        q = [Math.max(-3.4, Math.min(3.4, q[0])), Math.max(-3.4, Math.min(3.4, q[1]))];
        var o = SPOTS[i][1], tr = 'translate(' + (px(q[0]) + nx * o).toFixed(1) + ',' + (py(q[1]) + ny * o).toFixed(1) + ') rotate(' + ang.toFixed(1) + ')';
        r[1].setAttribute('transform', tr);
        if (zero === null) zero = tr;
        var C = corners(r[1]);
        if (!inPlane(C) || !placed.every(function(B){ return apart(C, B, 2); })) continue;
        if (first === null) first = tr;
        if (!linesClear(C)) continue;
        if (lineOk === null) lineOk = tr;
        if (clearOfDot(C, dX, dY, 12)) best = tr;
      }
      r[1].setAttribute('transform', best || lineOk || first || zero);
      if (best || lineOk) nClear += 4;
      if (best) nClear++;
      placed.push(corners(r[1]));
    });
    return nClear;
  }
  function regions(A, a1, olds){ reg1.setAttribute('points', polyStr(clip(SQ, A[0], a1[0]))); reg2.setAttribute('points', polyStr(clip(SQ, A[1], a1[1]))); kinkLines(A, a1, olds || []); }
  txt(px(0), 20, 'input ' + iv('x') + ', label 1', 15.5, 'middle');
  txt(px(0), PY + PS + 18, iv('x', '1'), 15.5, 'middle');
  txt(8, py(0) + 5, iv('x', '2'), 15.5, 'middle');
  var pt = el('g', {'class': 'bp-pt', tabindex: '0', role: 'slider', 'aria-label': 'Input point; arrow keys move it', 'aria-valuetext': ''});
  var PT_R = 9 + 1.25;  /* the dot's drawn radius, stroke included */
  el('circle', {r: 9, style: 'fill:' + BLUE + ';stroke:var(--fig-bg);stroke-width:2.5px'}, pt);
  /* ---- network ---- */
  var N = {x1: [194, 64], x2: [194, 144], h1: [270, 64], h2: [270, 144], o: [329, 104]}, R = 19;
  var lines = [], halo = el('line', {style: 'stroke:none'});  /* the outline under the line the nudge check tests */
  var HALO_S = 'stroke:' + DARK + ';stroke-dasharray:3 3;stroke-opacity:.7;stroke-linecap:butt';
  E.forEach(function(e){
    var a = N[e.a], b = N[e.b], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy);
    e.p = [a[0] + dx / L * (R + 4), a[1] + dy / L * (R + 4), b[0] - dx / L * (R + 4), b[1] - dy / L * (R + 4)];
    lines.push(el('line', {x1: e.p[0], y1: e.p[1], x2: e.p[2], y2: e.p[3], style: 'stroke-linecap:round'}));
  });
  var pulses = el('g', {});
  var nodes = {}, rings = {}, halves = {}, vals = {};
  ['x1', 'x2', 'h1', 'h2', 'o'].forEach(function(k){
    rings[k] = el('circle', {cx: N[k][0], cy: N[k][1], r: R + 4, style: 'fill:none'});
    nodes[k] = el('circle', {cx: N[k][0], cy: N[k][1], r: R});
    halves[k] = el('path', {d: 'M' + N[k][0] + ' ' + (N[k][1] - R + 1) + ' A' + (R - 1) + ' ' + (R - 1) + ' 0 0 0 ' + N[k][0] + ' ' + (N[k][1] + R - 1) + ' Z', style: 'fill:var(--fig-border);opacity:0'});
    vals[k] = txt(N[k][0], N[k][1] + 5, '', 15.5, 'middle', 'font-weight:600');
  });
  function lab(k, s, dy){ txt(N[k][0], N[k][1] + dy, s, 15.5, 'middle'); }
  lab('x1', iv('x', '1'), -27); lab('x2', iv('x', '2'), 42);
  lab('h1', iv('h', '1'), -27); lab('h2', iv('h', '2'), 42);
  lab('o', iv('ŷ'), -27);
  /* gradient sign key and the loss bar */
  el('line', {x1: 12, y1: 205, x2: 32, y2: 205, style: 'stroke:' + NEG + ';stroke-width:5px;stroke-linecap:round'});
  txt(38, 210, 'gradient below 0', 15.5, 'start');
  el('line', {x1: 12, y1: 227, x2: 32, y2: 227, style: 'stroke:' + POS + ';stroke-width:5px;stroke-linecap:round'});
  txt(38, 232, 'above 0', 15.5, 'start');
  var oldKey = el('g', {style: 'opacity:0'});
  el('line', {x1: 12, y1: 249, x2: 32, y2: 249, style: 'stroke:' + DARK + ';stroke-width:1.5px;stroke-dasharray:4 4'}, oldKey);
  txt(38, 254, 'before the step', 15.5, 'start', '', oldKey);
  var lossT = txt(186, 210, '', 15.5, 'start');
  el('rect', {x: 186, y: 218, width: 166, height: 12, style: 'fill:var(--fig-grid);stroke:var(--fig-border);stroke-width:1px'});
  var lossBar = el('rect', {x: 186, y: 218, width: 0, height: 12, style: 'fill:' + DARK});
  var lossOld = el('rect', {x: 186, y: 216, width: 0, height: 16, style: 'fill:none;stroke:' + DARK + ';stroke-width:1.5px;stroke-dasharray:3 2;opacity:0'});
  /* nudge check */
  el('line', {x1: 8, y1: 266, x2: 352, y2: 266, style: 'stroke:var(--fig-grid);stroke-width:1px'});
  el('line', {x1: 10, y1: 282, x2: 28, y2: 282, style: HALO_S + ';stroke-width:9px'});
  el('line', {x1: 10, y1: 282, x2: 28, y2: 282, style: 'stroke:' + GRAY + ';stroke-width:3px'});
  var chkT = txt(34, 287, '', 15.5, 'start', 'font-weight:600');
  var bLab = txt(146, 312, '', 15.5, 'end'), nLab = txt(146, 335, '', 15.5, 'end');
  var ZX = 252, HALF = 98;
  el('line', {x1: ZX, y1: 296, x2: ZX, y2: 342, style: 'stroke:' + DARK + ';stroke-width:1.5px'});
  var barB = el('rect', {y: 301, height: 15}), barN = el('rect', {y: 324, height: 15});
  function setBar(r, g, sc, op){
    var w = HALF * Math.abs(g) / sc;
    r.setAttribute('x', (g < 0 ? ZX - w : ZX).toFixed(1)); r.setAttribute('width', Math.max(w, 1).toFixed(1));
    r.setAttribute('style', 'fill:' + (Math.abs(g) < 1e-9 ? GRAY : g < 0 ? NEG : POS) + ';fill-opacity:' + op);
  }
  function f3(v){ var s = (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3); return s.replace('-', '&#8722;'); }
  function fx(v){ return (v < 0 ? '&#8722;' : '') + Math.abs(v); }
  function pair(a){ return '(' + f3(a[0]) + ', ' + f3(a[1]) + ')'; }
  function hv(c, n){ var s = (c === 'ŷ' ? '\\hat{y}' : c === 'α' ? '\\alpha' : c); return '\\(' + s + (n ? '_{' + n + '}' : '') + '\\)'; }
  function dl(n){ return '\\(\\delta_{' + n + '}\\)'; }
  function lineStyle(g, lit){
    if (!lit) return 'stroke-linecap:round;stroke-width:1.5px;stroke:var(--fig-grid)';
    var a = Math.abs(g);
    if (a < 1e-9) return 'stroke-linecap:round;stroke-width:1.5px;stroke:var(--fig-border);stroke-dasharray:4 4';
    return 'stroke-linecap:round;stroke-width:' + (2.5 + 8.5 * Math.min(1, a / 0.7)).toFixed(1) + 'px;stroke:' + (g < 0 ? NEG : POS);
  }
  function ringStyle(dv, lit){
    if (!lit || Math.abs(dv) < 1e-9) return 'fill:none;stroke:none';
    return 'fill:none;stroke:' + (dv < 0 ? NEG : POS) + ';stroke-width:' + (2 + 4 * Math.min(1, Math.abs(dv) / 0.35)).toFixed(1) + 'px;stroke-opacity:.85';
  }
  /* which weights are lit at each stage */
  function litLines(st){ var w2 = st === 0 || st >= 1, w1 = st === 0 || st >= 4; return [w1, w1, w1, w1, w2, w2]; }
  function pickCheck(f, gn, lit){
    var cand = lit[0] ? [0, 1, 2, 3] : [4, 5], best = cand[0], bestD = -1, bestG = -1;
    cand.forEach(function(q){ var dd = Math.abs(f.g[q] - gn[q]); if (dd > 1e-2 && dd > bestD) { bestD = dd; best = q; } });
    if (bestD > 0) return best;
    cand.forEach(function(q){ if (Math.abs(f.g[q]) > bestG + 1e-12) { bestG = Math.abs(f.g[q]); best = q; } });
    return best;
  }
  function pulse(q, color){
    if (reduce) return;
    var e = E[q], c = el('circle', {r: 5.5, cx: e.p[2], cy: e.p[3], style: 'fill:' + color + ';stroke:var(--fig-bg);stroke-width:1.5px'}, pulses), t0 = null;
    function fr(ts){ if (t0 === null) t0 = ts; var t = Math.min(1, (ts - t0) / 650);
      c.setAttribute('cx', (e.p[2] + (e.p[0] - e.p[2]) * t).toFixed(1)); c.setAttribute('cy', (e.p[3] + (e.p[1] - e.p[3]) * t).toFixed(1));
      if (t < 1) requestAnimationFrame(fr); else if (c.parentNode) c.parentNode.removeChild(c); }
    requestAnimationFrame(fr);
  }
  var LABELS = ['Walk the error back', 'Next step back', 'Next step back', 'Next step back', 'Next step back', 'Update the weights', 'Start over'];
  function draw(anim){
    /* f: mlp's weights. At stage 6 everything solid (plane, nodes, lines, rings, loss bar, check) is drawn at the
       updated weights, cur; the dashed lines and box are the state before the step */
    var f = back(X, BASE), lit = litLines(stage), up = stage === 6 ? updated(f) : null, cur = up ? back(X, up) : f;
    var gn = [0, 1, 2, 3, 4, 5].map(function(q){ return nudge(X, q, up || BASE); });
    pt.setAttribute('transform', 'translate(' + px(X[0]).toFixed(1) + ',' + py(X[1]).toFixed(1) + ')');
    pt.setAttribute('aria-valuetext', 'the input point');
    oldKey.style.opacity = up ? 1 : 0;
    if (up) {
      regions(up.A, up.a1, [seg(W1[0], b1[0]), seg(W1[1], b1[1])]);
      [[old1, 0], [old2, 1]].forEach(function(r){ var s = seg(W1[r[1]], b1[r[1]]); r[0].setAttribute('x1', px(s[0][0])); r[0].setAttribute('y1', py(s[0][1])); r[0].setAttribute('x2', px(s[1][0])); r[0].setAttribute('y2', py(s[1][1])); r[0].style.opacity = 1; });
    } else { regions(W1, b1); old1.style.opacity = 0; old2.style.opacity = 0; }
    E.forEach(function(e, q){ lines[q].setAttribute('style', lineStyle(cur.g[q], lit[q])); });
    var kink = [cur.z[0] === 0, cur.z[1] === 0];
    var dH = stage === 2 ? cur.dh : cur.dz;
    var ringV = {o: cur.ds, h1: dH[0], h2: dH[1], x1: cur.dx[0], x2: cur.dx[1]};
    var ringLit = {o: true, h1: stage === 0 || stage >= 2, h2: stage === 0 || stage >= 2, x1: stage === 0 || stage >= 5, x2: stage === 0 || stage >= 5};
    /* nodes show the forward pass of the weights drawn: after the update at stage 6 (h and y-hat agree), else mlp's */
    var nf = cur, nm = [nf.z[0] > 0 ? 1 : 0, nf.z[1] > 0 ? 1 : 0], nk = [nf.z[0] === 0, nf.z[1] === 0];
    ['x1', 'x2', 'h1', 'h2', 'o'].forEach(function(k){
      var j = k === 'h1' ? 0 : k === 'h2' ? 1 : -1, off = j >= 0 && !nm[j] && !nk[j], kk = j >= 0 && nk[j];
      nodes[k].setAttribute('style', off ? 'fill:var(--fig-grid);stroke:' + GRAY + ';stroke-width:1.5px;stroke-dasharray:3 3' : 'fill:var(--fig-panel);stroke:' + DARK + ';stroke-width:1.5px');
      halves[k].style.opacity = kk ? 1 : 0;
      rings[k].setAttribute('style', ringStyle(ringV[k], ringLit[k]));
    });
    vals.x1.innerHTML = ''; vals.x2.innerHTML = '';
    function hval(v){ return v > 0 ? 'on' : 'off'; }
    vals.h1.innerHTML = hval(nf.h[0]); vals.h2.innerHTML = hval(nf.h[1]);
    vals.o.innerHTML = nf.yh >= 0.5 ? 'yes' : 'no';
    vals.h1.style.fill = nm[0] ? DARK : GRAY; vals.h2.style.fill = nm[1] ? DARK : GRAY;
    if (up) {
      lossT.innerHTML = 'loss ' + iv('L') + ' falls';
      lossBar.setAttribute('width', (166 * Math.min(1, up.f.L / 1.2)).toFixed(1));
      lossOld.setAttribute('width', (166 * Math.min(1, f.L / 1.2)).toFixed(1)); lossOld.style.opacity = 1;
    } else {
      lossT.innerHTML = 'loss ' + iv('L');
      lossBar.setAttribute('width', (166 * Math.min(1, f.L / 1.2)).toFixed(1)); lossOld.style.opacity = 0;
    }
    var q = pickCheck(cur, gn, lit), gb = cur.g[q], gq = gn[q], e = E[q];
    chkT.innerHTML = 'Nudge check on ' + name(e);
    var hw = parseFloat(lines[q].style.strokeWidth) || 1.5;
    halo.setAttribute('x1', e.p[0]); halo.setAttribute('y1', e.p[1]); halo.setAttribute('x2', e.p[2]); halo.setAttribute('y2', e.p[3]);
    halo.setAttribute('style', HALO_S + ';stroke-width:' + (hw + 6).toFixed(1) + 'px'); halo.setAttribute('data-q', q);
    bLab.innerHTML = 'backprop'; nLab.innerHTML = 'nudge';
    var sc = Math.max(0.7, Math.abs(gb), Math.abs(gq));
    setBar(barB, gb, sc, 1); setBar(barN, gq, sc, 0.55);
    var agree = Math.abs(gb - gq) <= 0.01 * Math.max(Math.abs(gb), Math.abs(gq)) + 2e-3;
    /* readout */
    var kj = kink[0] ? 1 : kink[1] ? 2 : 0, offj = (!cur.m[0] && !kink[0]) ? 1 : (!cur.m[1] && !kink[1]) ? 2 : 0;
    var unit;
    if (kj) unit = 'Unit ' + hv('h', kj) + ' sits on its kink, where its ' + hv('z', kj) + ' is 0 and backprop takes ReLU&#8217;s slope as 0.';
    else if (!cur.m[0] && !cur.m[1]) unit = 'Both units are off here, so no line gets a gradient; only ' + hv('b', '2') + ' does.';
    else unit = 'Unit ' + hv('h', offj) + ' is off, so its weights get no gradient.';
    var msg;
    if (stage === 0) msg = unit;
    else if (stage === 1) msg = 'Step 1 of 6. The error at the score, ' + dl('s') + ', is the gap between ' + hv('ŷ') + ' and the label. Each output weight gets ' + dl('s') + ' times its unit&#8217;s ' + hv('h') + '.';
    else if (stage === 2) msg = 'Step 2 of 6. \\(W_2^T\\) sends ' + dl('s') + ' back to both hidden units, giving ' + dl('h') + ', one entry per hidden unit.';
    else if (stage === 3) msg = 'Step 3 of 6. ReLU passes the error only where a unit fired, giving ' + dl('z') + '. ' + unit;
    else if (stage === 4) msg = 'Step 4 of 6. Each first-layer weight gets its unit&#8217;s ' + dl('z') + ' times its input, one row per hidden unit.';
    else if (stage === 5) msg = 'Step 5 of 6. Through \\(W_1^T\\), the input&#8217;s error ' + dl('x') + ' is the hidden error sent back through the first layer. The backward pass is done.';
    else msg = 'Step 6 of 6. One gradient descent step, learning rate \\(\\alpha\\), moves each weight against its gradient; zero-gradient weights stay put. The loss falls.' + (!f.m[0] && !f.m[1] ? ' Only ' + hv('b', '2') + ' moves.' : '') + ' Lines, rings and the check now use the new weights.';
    var chk;
    if (agree) chk = (kj && Math.abs(gb) < 1e-9 && Math.abs(gq) < 1e-9) ? ' This nudge keeps ' + hv('h', kj) + ' off, so both slopes read 0.' : ' Backprop and the nudge agree.';
    else chk = ' They disagree: the nudge turns ' + hv('h', kj || 1) + ' on, a slope backprop does not see.';
    out.innerHTML = msg + chk;
    if (window.siteMath) siteMath.typeset(out);
    btn.textContent = LABELS[stage];
    if (anim) {
      if (stage === 1) [4, 5].forEach(function(q){ if (Math.abs(f.g[q]) > 1e-9) pulse(q, f.g[q] < 0 ? NEG : POS); });
      if (stage === 2) [4, 5].forEach(function(q){ pulse(q, f.ds < 0 ? NEG : POS); });
      if (stage === 4) [0, 1, 2, 3].forEach(function(q){ if (Math.abs(f.g[q]) > 1e-9) pulse(q, f.g[q] < 0 ? NEG : POS); });
      if (stage === 5) [0, 1, 2, 3].forEach(function(q){ var dz = f.dz[E[q].j]; if (Math.abs(dz) > 1e-9) pulse(q, dz < 0 ? NEG : POS); });
    }
    placeTouch();
  }
  btn.addEventListener('click', function(){ stage = (stage + 1) % 7; draw(true); });
  /* drag on the plane through a transparent overlay (grab cursor, touch-action pan-y), snapped to a 0.5 grid */
  function placeTouch(){
    var s = svg.getBoundingClientRect(), w = touch.parentNode.getBoundingClientRect(), k = s.width / 360;
    /* the plane plus a margin on the left, right and bottom, so a point on an edge can be grabbed; nothing on top, so
       the overlay stays below the title and a swipe there scrolls (the dot's upper half on the top edge is caught by
       the svg handler below) */
    /* FW6: margins in svg units, capped so the overlay stops before the drawn parts beside the plane: left starts at 17
       (the x2 label box ends at 15.7 to 16.1 by width; the left-edge dot rim at 16.75 is caught by the svg handler), right at 170 (input node rings start at 171), bottom
       at 173 (x1 label starts at 174). The dot's outer part on the right and bottom edges is caught by the svg handler */
    var mL = 10 * k, mR = 3 * k, mB = 3 * k;
    touch.style.left = (s.left - w.left + P0 * k - mL) + 'px'; touch.style.top = (s.top - w.top + PY * k) + 'px';
    touch.style.width = (PS * k + mL + mR) + 'px'; touch.style.height = (PS * k + mB) + 'px';
  }
  function toSvg(ev){ var m = svg.getScreenCTM(); if (!m) return null; var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(m.inverse()); }
  function setFrom(p){
    var a = Math.round(((p.x - P0) / PS * 8 - 4) * 2) / 2, b = Math.round((4 - (p.y - PY) / PS * 8) * 2) / 2;
    a = Math.max(-4, Math.min(4, a)); b = Math.max(-4, Math.min(4, b));
    if (a !== X[0] || b !== X[1]) { X = [a, b]; draw(false); }
  }
  var drag = false;
  /* FW7: one accept test on the raw press point, whatever element got the event. Chromium's touch adjustment can hand
     a touch that starts a few px outside the overlay to the overlay, so the hit target is not trusted. A press is
     accepted only inside the plane plus the overlay margins (x 17 to 170, y 30 to 173) or inside the drawn dot. The
     overlay has touch-action pan-y, and a non-passive touchstart cancels the scroll only for an accepted press, so a
     declined press scrolls the page and leaves the point alone */
  function onDot(p){ var dx = p.x - px(X[0]), dy = p.y - py(X[1]); return dx * dx + dy * dy <= PT_R * PT_R; }
  function accept(p){ return !!p && ((p.x >= P0 - 10 && p.x <= P0 + PS + 3 && p.y >= PY && p.y <= PY + PS + 3) || onDot(p)); }
  [touch, svg].forEach(function(t){
    t.addEventListener('pointerdown', function(ev){ var p = toSvg(ev); if (!accept(p)) return; drag = true; try { t.setPointerCapture(ev.pointerId); } catch (e) {} setFrom(p); ev.preventDefault(); });
    t.addEventListener('pointermove', function(ev){ if (drag) { var p = toSvg(ev); if (p) setFrom(p); } });
    ['pointerup', 'pointercancel'].forEach(function(n){ t.addEventListener(n, function(){ drag = false; }); });
    t.addEventListener('touchstart', function(ev){ var q = ev.touches[0]; if (q && accept(toSvg(q))) ev.preventDefault(); }, {passive: false});
  });
  pt.addEventListener('keydown', function(ev){
    var k = ev.key, a = X[0], b = X[1];
    if (k === 'ArrowLeft') a -= 0.5; else if (k === 'ArrowRight') a += 0.5; else if (k === 'ArrowUp') b += 0.5; else if (k === 'ArrowDown') b -= 0.5; else return;
    ev.preventDefault(); X = [Math.max(-4, Math.min(4, a)), Math.max(-4, Math.min(4, b))]; draw(false);
  });
  window.addEventListener('resize', placeTouch);
  window.bpSet = function(a, b, st){ X = [a, b]; if (st !== undefined) stage = st; draw(false); };
  draw(false);
})();
/* Figure 4: a to the n over 27 steps back, one slider (numbers match bp_numbers.out FW1 block) */
(function(){
  var svg = document.getElementById('bpLongSvg'), sl = document.getElementById('bpA'), av = document.getElementById('bpAv'), out = document.getElementById('bpLongOut');
  if (!svg || !sl) return;
  var NS = 'http://www.w3.org/2000/svg', DARK = 'var(--fig-ink)', NEG = 'var(--fig-amber)', POS = 'var(--fig-teal)', GRAY = 'var(--fig-muted)', NMAX = 27;
  function el(t, a){ var e = document.createElementNS(NS, t); for (var n in a) e.setAttribute(n, a[n]); svg.appendChild(e); return e; }
  function txt(x, y, s, anchor, style){ var e = el('text', {x: x, y: y, 'text-anchor': anchor || 'start', style: 'font-size:16.5px;fill:' + DARK + ';' + (style || '')}); e.innerHTML = s; return e; }
  var X0 = 74, X1 = 290, Y0 = 196, Y1 = 22;
  function sx(n){ return X0 + (X1 - X0) * n / NMAX; }
  function sy(v){ return Y0 - (Y0 - Y1) * (Math.log(v) / Math.LN10 + 2) / 4; }
  [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']].forEach(function(r){
    var y = sy(Math.pow(10, r[0]));
    el('line', {x1: X0, y1: y, x2: X1, y2: y, style: 'stroke:' + (r[0] ? 'var(--fig-grid)' : GRAY) + ';stroke-width:' + (r[0] ? 1 : 1.5) + 'px'});
    txt(X0 - 6, y + 5, r[1], 'end');
  });
  [0, 9, 18, 27].forEach(function(n){ txt(sx(n), Y0 + 20, String(n), 'middle'); });
  var yl = txt(16, (Y0 + Y1) / 2, 'error left, log scale', 'middle'); yl.setAttribute('transform', 'rotate(-90 16 ' + ((Y0 + Y1) / 2) + ')');
  txt((X0 + X1) / 2, Y0 + 42, 'steps back from the loss, <tspan style="font-style:italic;font-family:Georgia,serif">n</tspan>', 'middle');
  var curve = el('polyline', {style: 'fill:none;stroke-width:3px'}), dots = el('g', {}), end = el('circle', {r: 6}), endT = txt(0, 0, '', 'start');
  function draw(){
    var a = parseFloat(sl.value), c = Math.abs(a - 1) < 1e-9 ? DARK : a < 1 ? NEG : POS, pts = [];
    for (var n = 0; n <= NMAX; n++) pts.push(sx(n).toFixed(1) + ',' + sy(Math.pow(a, n)).toFixed(1));
    curve.setAttribute('points', pts.join(' ')); curve.style.stroke = c;
    while (dots.firstChild) dots.removeChild(dots.firstChild);
    for (var m = 0; m < NMAX; m += 3) { var d = document.createElementNS(NS, 'circle'); d.setAttribute('cx', sx(m)); d.setAttribute('cy', sy(Math.pow(a, m))); d.setAttribute('r', 3.5); d.setAttribute('style', 'fill:' + c); dots.appendChild(d); }
    var v = Math.pow(a, NMAX), vs = v >= 10 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toFixed(3);
    end.setAttribute('cx', sx(NMAX)); end.setAttribute('cy', sy(v)); end.setAttribute('style', 'fill:' + c);
    endT.setAttribute('x', X1 + 9); endT.setAttribute('y', sy(v) + 5); endT.innerHTML = vs; endT.style.fill = c;
    av.textContent = '= ' + a.toFixed(2);
    out.innerHTML = Math.abs(a - 1) < 1e-9 ? 'With \\(a = 1\\) the error reaches the first step whole.'
      : a < 1 ? 'The error vanishes: only a small share of it reaches the first step.' : 'The error explodes: it reaches the first step far larger.';
    if (window.siteMath) siteMath.typeset(out);
  }
  sl.addEventListener('input', draw);
  window.bpLongSet = function(a){ sl.value = a; draw(); };
  var bpLongEl = document.getElementById('bpLong');
  if (bpLongEl) bpLongEl.wtStep = function(o){ var vals = [0.90, 1.00, 1.10]; sl.value = String(vals[Math.max(0, Math.min(2, o || 0))]); draw(); };
  draw();
})();
