
/* Figure 5 rev P86: rank buttons and a rounds slider over a live fit. Core: plans/nmf/rk_core.js, proved by rk_tool_sim.js (plan rev 2). */
(function () {
/* rk-pure-start */
/* Figure 5 core (P86 plan). Pure functions, no DOM. The builder pastes this block verbatim into the page script.
   nmfSpec is the page's own function, unchanged. fitRounds runs the exact squared-error updates of the eqUpdate card
   (Lee and Seung 2001, eq 4): every ratio is computed from the old matrices, H first, then W with the new H. */
var RK = {
  M: 24, N: 48, ITERS: 300, SEED: 7, EPS: 1e-9,
  POS: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 300],
  ERR_TOP: 110, GAMMA: 0.6,
  CLICK: 0.55, HUMA: 1, HUMEND: 36
};
function nmfSpec() {
  var M = 24, N = 48, V = [], i, j, CLICK = RK.CLICK, HUMA = RK.HUMA, HUMEND = RK.HUMEND;
  for (i = 0; i < M; i++) { V.push([]); for (j = 0; j < N; j++) V[i].push(0); }
  var hum = { 3: 0.55, 4: 0.9, 5: 0.55 };
  var sylA = { 16: 0.7, 17: 1.0, 18: 0.6 }, sylB = sylA;
  var bursts = [[1, 4, sylA], [8, 4, sylB], [14, 3, sylA], [20, 4, sylB], [26, 3, sylA], [32, 4, sylB], [38, 3, sylA], [43, 4, sylB]];
  for (j = 0; j < HUMEND; j++) for (var b in hum) V[+b][j] += HUMA * hum[b];
  bursts.forEach(function (q) {
    for (var t = 0; t < q[1]; t++) {
      var env = Math.sin(Math.PI * (t + 0.5) / q[1]);
      for (var b in q[2]) V[+b][q[0] + t] += 1.3 * env * q[2][b];
    }
  });
  [6, 18, 30, 42].forEach(function (c) { for (i = 0; i < M; i++) V[i][c] += CLICK * (1 - 0.4 * i / (M - 1)); });
  return V;
}
function rkMul(A, B) { var n = A.length, m = B[0].length, p = B.length, C = [], i, j, k, s; for (i = 0; i < n; i++) { C.push([]); for (j = 0; j < m; j++) { s = 0; for (k = 0; k < p; k++) s += A[i][k] * B[k][j]; C[i].push(s); } } return C; }
function rkT(A) { var C = [], i, j; for (j = 0; j < A[0].length; j++) { C.push([]); for (i = 0; i < A.length; i++) C[j].push(A[i][j]); } return C; }
/* Snapshot for display: templates scaled to the same peak, the scale moved into H (the rebuild is unchanged). */
function rkSnap(V, W, H, round) {
  var M = V.length, N = V[0].length, K = W[0].length, R = rkMul(W, H), err = 0, i, j, k;
  for (i = 0; i < M; i++) for (j = 0; j < N; j++) err += (V[i][j] - R[i][j]) * (V[i][j] - R[i][j]);
  var Wd = W.map(function (r) { return r.slice(); }), Hd = H.map(function (r) { return r.slice(); });
  for (k = 0; k < K; k++) { var p = 0; for (i = 0; i < M; i++) p = Math.max(p, Wd[i][k]); if (p > 0) { for (i = 0; i < M; i++) Wd[i][k] /= p; for (j = 0; j < N; j++) Hd[k][j] *= p; } }
  return { round: round, W: Wd, H: Hd, R: R, err: err };
}
/* Fit at rank K; returns a snapshot at every round listed in RK.POS (and, when keepAll, every round). */
function fitRounds(V, K, keepAll) {
  var M = V.length, N = V[0].length, W = [], H = [], i, j, k, s = RK.SEED, e = RK.EPS;
  function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
  for (i = 0; i < M; i++) { W.push([]); for (k = 0; k < K; k++) W[i].push(0.2 + rnd()); }
  for (k = 0; k < K; k++) { H.push([]); for (j = 0; j < N; j++) H[k].push(0.2 + rnd()); }
  /* scale the random start so its rebuild is as loud on average as V (the shape of the start is unchanged) */
  var R0 = rkMul(W, H), mv = 0, mr = 0;
  for (i = 0; i < M; i++) for (j = 0; j < N; j++) { mv += V[i][j]; mr += R0[i][j]; }
  var c = Math.sqrt(mv / mr);
  for (i = 0; i < M; i++) for (k = 0; k < K; k++) W[i][k] *= c;
  for (k = 0; k < K; k++) for (j = 0; j < N; j++) H[k][j] *= c;
  var want = {}, out = [], all = [];
  RK.POS.forEach(function (r) { want[r] = true; });
  function rec(r) { if (want[r] || keepAll) { var sn = rkSnap(V, W, H, r); if (want[r]) out.push(sn); if (keepAll) all.push(sn); } }
  rec(0);
  for (var it = 1; it <= RK.ITERS; it++) {
    var Wt = rkT(W), num = rkMul(Wt, V), den = rkMul(rkMul(Wt, W), H);
    for (k = 0; k < K; k++) for (j = 0; j < N; j++) H[k][j] *= num[k][j] / (den[k][j] + e);
    var Ht = rkT(H), n2 = rkMul(V, Ht), d2 = rkMul(W, rkMul(H, Ht));
    for (i = 0; i < M; i++) for (k = 0; k < K; k++) W[i][k] *= n2[i][k] / (d2[i][k] + e);
    rec(it);
  }
  return keepAll ? { pos: out, all: all } : { pos: out };
}
/* Name and colour each template by the sound its final template looks most like (the page's own rule). */
function rkNames(Wfinal, K) {
  var M = Wfinal.length, pure = [[], [], []], i, k;
  for (i = 0; i < M; i++) { pure[0].push(i >= 3 && i <= 5 ? (i === 4 ? 0.9 : 0.55) : 0); pure[1].push(i >= 16 && i <= 18 ? [0.7, 1, 0.6][i - 16] : 0); pure[2].push(1 - 0.4 * i / (M - 1)); }
  var COL = [['var(--fig-blue)', 'color-mix(in srgb, var(--fig-blue) 55%, white)'], ['var(--fig-amber)', 'color-mix(in srgb, var(--fig-amber) 55%, white)'], ['#0e6b59', 'color-mix(in srgb, var(--fig-teal) 55%, white)']];
  function cos(a, b) { var d = 0, x = 0, y = 0; for (var q = 0; q < a.length; q++) { d += a[q] * b[q]; x += a[q] * a[q]; y += b[q] * b[q]; } return d / Math.sqrt(x * y + 1e-12); }
  var used = [0, 0, 0], col = [], lab = [];
  for (k = 0; k < K; k++) {
    var w = Wfinal.map(function (r) { return r[k]; }), best = 0, bv = -1;
    for (var s = 0; s < 3; s++) { var cv = cos(w, pure[s]); if (cv > bv) { bv = cv; best = s; } }
    var u = used[best]++;
    col.push(K === 1 ? 'var(--fig-muted)' : COL[best][Math.min(u, 1)]);
    lab.push(K === 1 ? 'all three in one' : ['hum', 'speech', 'click'][best] + (u ? ', 2nd' : ''));
  }
  if (K > 1 && !used[2]) { var hi = lab.indexOf('hum'); if (hi >= 0) lab[hi] = 'hum + click'; }
  return { col: col, lab: lab };
}
/* Colour emerges (P8, fix 1): each template starts neutral grey and takes its final colour only as its shape separates.
   s_r = cosine of the template at round r to its own sound minus its cosine to the next-closest sound (the sounds of rkNames).
   t = clamp((s_r - s_1) / (s_end - s_1)) ^ TPOW, measured from round 1 (round 1 mostly removes the random floor, which earns
   no colour), kept monotone by a running max so a colour never slides back. t = 0 at rounds 0 and 1, 1 at round 300. Rank 1 stays grey. */
var RK_GREY = 'var(--fig-muted)', RK_TPOW = 1.5;
function rkCos(a, b) { var d = 0, x = 0, y = 0; for (var q = 0; q < a.length; q++) { d += a[q] * b[q]; x += a[q] * a[q]; y += b[q] * b[q]; } return d / Math.sqrt(x * y + 1e-12); }
function rkPure(M) { var pure = [[], [], []], i; for (i = 0; i < M; i++) { pure[0].push(i >= 3 && i <= 5 ? (i === 4 ? 0.9 : 0.55) : 0); pure[1].push(i >= 16 && i <= 18 ? [0.7, 1, 0.6][i - 16] : 0); pure[2].push(1 - 0.4 * i / (M - 1)); } return pure; }
function rkProgress(pos, K) {
  var L = pos.length - 1, last = pos[L].W, pure = rkPure(last.length), out = [], p, k, s;
  function colOf(W, k) { return W.map(function (r) { return r[k]; }); }
  var own = [];
  for (k = 0; k < K; k++) { var bv = -1, b = 0; for (s = 0; s < 3; s++) { var cv = rkCos(colOf(last, k), pure[s]); if (cv > bv) { bv = cv; b = s; } } own.push(b); }
  function sep(W, k) { var w = colOf(W, k), o = -2; for (var q = 0; q < 3; q++) if (q !== own[k]) o = Math.max(o, rkCos(w, pure[q])); return rkCos(w, pure[own[k]]) - o; }
  var s1 = [], se = [], mx = [];
  for (k = 0; k < K; k++) { s1.push(sep(pos[1].W, k)); se.push(sep(last, k)); mx.push(0); }
  for (p = 0; p <= L; p++) {
    var row = [];
    for (k = 0; k < K; k++) {
      if (p === L) { row.push(1); continue; }
      if (p <= 1) { row.push(0); continue; }
      var d = se[k] - s1[k], t = d < 1e-6 ? 1 : (sep(pos[p].W, k) - s1[k]) / d;
      mx[k] = Math.max(mx[k], Math.max(0, Math.min(1, t)));
      row.push(Math.pow(mx[k], RK_TPOW));
    }
    out.push(row);
  }
  return out;
}
function rkBlend(hex, t) {
  function ch(h, i) { return parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16); }
  var s = '#';
  for (var i = 0; i < 3; i++) { var v = Math.round(ch(RK_GREY, i) + (ch(hex, i) - ch(RK_GREY, i)) * t); s += (v < 16 ? '0' : '') + v.toString(16); }
  return s;
}
/* The colour a template is drawn in at slider position p: rank 1 keeps its grey; ranks 2 to 4 blend from RK_GREY. */
function rkColour(col, prog, K, p, k) { return K === 1 ? col[k] : rkBlend(col[k], prog[p][k]); }
function rkErrText(err) {
  if (err < 0.005) return 'about 0';
  if (err >= 100) return err.toFixed(0);
  if (err >= 10) return err.toFixed(1);
  if (err >= 1) return err.toFixed(2);
  return err.toFixed(3).replace(/0+$/, '');
}
function rkReadout(round, err) { return 'squared error ' + rkErrText(err); }   /* P87: one labelled outcome */
/* rk-pure-end */
  var svg = document.getElementById('rkSvg'), btns = Array.prototype.slice.call(document.querySelectorAll('#rkDemo .rk-b'));
  var slider = document.getElementById('rkRound'), read = document.getElementById('rkRead');
  if (!svg || !btns.length || !slider) return;
  var NS = 'http://www.w3.org/2000/svg', V = nmfSpec(), M = RK.M, N = RK.N, K = 3, P = RK.POS.length - 1, i, j, k;
  var fits = [], HMAX = 0, HDMAX = 0;
  for (k = 1; k <= 4; k++) {
    var f = fitRounds(V, k, false), last = f.pos[f.pos.length - 1], nm = rkNames(last.W, k);
    f.col = nm.col; f.lab = nm.lab; f.prog = rkProgress(f.pos, k); fits.push(f);
    f.pos.forEach(function (s) { s.R.forEach(function (r) { r.forEach(function (v) { HMAX = Math.max(HMAX, v); }); }); s.H.forEach(function (r) { r.forEach(function (v) { HDMAX = Math.max(HDMAX, v); }); }); });
  }
  V.forEach(function (r) { r.forEach(function (v) { HMAX = Math.max(HMAX, v); }); });
  function el(n, a, t) { var e = document.createElementNS(NS, n); for (var q in a) e.setAttribute(q, a[q]); if (t !== undefined) e.textContent = t; return e; }
  function plate(svgEl, id, W, H2) { var defs = el('defs', {}), grad = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }); grad.appendChild(el('stop', { offset: '0%', style: 'stop-color:var(--fig-panel)' })); grad.appendChild(el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' })); defs.appendChild(grad); svgEl.appendChild(defs); svgEl.appendChild(el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' })); var root = el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }); svgEl.appendChild(root); return root; }
  var CW = 180 / N, CH = 3.5, Y0 = 26;
  function heat(x0, A) {
    var g = el('g', {});
    for (var a = 0; a < M; a++) for (var b = 0; b < N; b++) {
      var v = Math.pow(Math.max(0, A[a][b]) / HMAX, RK.GAMMA); if (v < 0.04) continue;
      g.appendChild(el('rect', { x: (x0 + b * CW).toFixed(2), y: (Y0 + (M - 1 - a) * CH).toFixed(2), width: (CW + 0.05).toFixed(2), height: CH + 0.05, style: 'fill:var(--fig-ink);fill-opacity:' + Math.min(1, v).toFixed(2) }));
    }
    return g;
  }
  var T17 = 'font-size:17px', B17 = 'font-size:17px;font-weight:400';
  var EX0 = 60, EY0 = 316, EY1 = 366, STEP = 17.5, XLAST = 362, GAP0 = 340, GAP1 = 355;
  function ex(p) { return p < P ? EX0 + p * STEP : XLAST; }
  function ey(e) { return EY1 - (EY1 - EY0) * Math.min(e, RK.ERR_TOP) / RK.ERR_TOP; }
  var root = plate(svg, 'f5-plate', 380, 741);
  root.appendChild(el('text', { x: 94, y: 18, 'text-anchor': 'middle', style: B17 }, 'V, illustrative'));
  root.appendChild(el('text', { x: 286, y: 18, 'text-anchor': 'middle', style: B17 }, 'W H, rebuild'));
  root.appendChild(el('rect', { x: 4, y: Y0, width: 180, height: M * CH, 'class': 'mtd-pic' }));
  root.appendChild(el('rect', { x: 196, y: Y0, width: 180, height: M * CH, 'class': 'mtd-pic' }));
  root.appendChild(heat(4, V));
  root.appendChild(el('text', { x: 190, y: 140, 'text-anchor': 'middle', 'class': 'mtd-sub', style: T17 }, 'frequency up, time to the right'));
  root.appendChild(el('text', { x: 190, y: 162, 'text-anchor': 'middle', 'class': 'mtd-sub', style: T17 }, 'darker is louder'));
  root.appendChild(el('circle', { cx: 13, cy: 192, r: 11, 'class': 'pm-c' }));
  root.appendChild(el('text', { x: 13, y: 198, 'class': 'pm-t' }, '1'));
  root.appendChild(el('text', { x: 30, y: 198, style: B17 }, 'W'));
  root.appendChild(el('text', { x: 140, y: 198, style: B17 }, 'H'));
  root.appendChild(el('text', { x: 4, y: 346, style: T17 }, 'error'));
  /* error box cut at GAP0 to GAP1, so the break mark sits in a real gap (rounds 16 to 299 are not drawn) */
  root.appendChild(el('rect', { x: EX0 - 4, y: EY0 - 4, width: GAP0 - EX0 + 4, height: EY1 - EY0 + 8, 'class': 'mtd-pic' }));
  root.appendChild(el('rect', { x: GAP1, y: EY0 - 4, width: 376 - GAP1, height: EY1 - EY0 + 8, 'class': 'mtd-pic' }));
  root.appendChild(el('line', { x1: EX0, y1: EY1, x2: GAP0, y2: EY1, 'class': 'mtd-zero' }));
  root.appendChild(el('line', { x1: GAP1, y1: EY1, x2: 376, y2: EY1, 'class': 'mtd-zero' }));
  root.appendChild(el('line', { x1: 342, y1: EY1 + 6, x2: 348, y2: EY1 - 6, 'class': 'rk-brk' }));
  root.appendChild(el('line', { x1: 347, y1: EY1 + 6, x2: 353, y2: EY1 - 6, 'class': 'rk-brk' }));
  root.appendChild(el('text', { x: 4, y: 386, 'class': 'mtd-sub', style: T17 }, 'round'));
  [[0, '0'], [5, '5'], [10, '10'], [15, '15']].forEach(function (t) { root.appendChild(el('text', { x: ex(t[0]), y: 386, 'text-anchor': 'middle', 'class': 'mtd-sub', style: T17 }, t[1])); });
  root.appendChild(el('text', { x: XLAST, y: 386, 'text-anchor': 'middle', 'class': 'mtd-sub', style: T17 }, '300'));
  root.appendChild(el('circle', { cx: 13, cy: 404, r: 11, 'class': 'pm-c' }));
  root.appendChild(el('text', { x: 13, y: 410, 'class': 'pm-t' }, '2'));
  root.appendChild(el('text', { x: 30, y: 410, style: T17 }, 'each template ends as'));
  var dyn = el('g', {}); root.appendChild(dyn);
  /* fix 1: persistent cells. The W H heat cells are built once and only their opacity changes; each rank's bars are built
     once (on its first visit) and only their sizes and colours change. */
  var heatG = el('g', {}), cells = [], cellOp = [], a, b;
  for (a = 0; a < M; a++) for (b = 0; b < N; b++) {
    var c = el('rect', { x: (196 + b * CW).toFixed(2), y: (Y0 + (M - 1 - a) * CH).toFixed(2), width: (CW + 0.05).toFixed(2), height: CH + 0.05, style: 'fill:var(--fig-ink);fill-opacity:0' });
    heatG.appendChild(c); cells.push(c); cellOp.push('0');
  }
  dyn.appendChild(heatG);
  var WY = 206, WH = 96, cwid = 29, HX = 140, HW = 236, rh = WH / 4, fw = HW / N, bars = {}, barsOn = null;
  var topG = el('g', {}); dyn.appendChild(topG);
  var curveEl = el('polyline', { 'class': 'rk-curve' }), gapEl = el('polyline', { 'class': 'rk-curve rk-gap' }), dotEl = el('circle', { r: 5, 'class': 'rk-dot' }), keyOn = null;
  topG.appendChild(dotEl);
  fits.forEach(function (f) { f.ptx = f.pos.map(function (s, p) { return ex(p).toFixed(1) + ',' + ey(s.err).toFixed(1); }); });
  function barsFor(K) {
    if (bars[K]) return bars[K];
    var g = el('g', {}), wr = [], hr = [], q;
    for (k = 0; k < K; k++) {
      var x0 = 4 + k * 33; g.appendChild(el('rect', { x: x0, y: WY, width: cwid, height: WH, 'class': 'mtd-pic' })); wr.push([]);
      for (i = 0; i < M; i++) { q = el('rect', { x: x0, y: (WY + (M - 1 - i) * 4).toFixed(1), width: 0, height: 3.4, style: 'fill:' + RK_GREY }); g.appendChild(q); wr[k].push(q); }
    }
    for (k = 0; k < K; k++) {
      var y0 = WY + k * rh; g.appendChild(el('rect', { x: HX, y: y0, width: HW, height: rh - 3, 'class': 'mtd-pic' })); hr.push([]);
      for (j = 0; j < N; j++) { q = el('rect', { x: (HX + j * fw).toFixed(2), y: (y0 + rh - 4).toFixed(2), width: (fw - 0.6).toFixed(2), height: 0, style: 'fill:' + RK_GREY }); g.appendChild(q); hr[k].push(q); }
    }
    bars[K] = { g: g, wr: wr, hr: hr, col: [], key: null, sw: null };
    return bars[K];
  }
  function setA(e, n, v) { if (e.getAttribute(n) !== v) e.setAttribute(n, v); }
  var pos = P;
  function readSlider() { var v = Math.round(+slider.value); pos = isFinite(v) ? Math.max(0, Math.min(P, v)) : P; }
  /* per-state attribute strings, made once (in the background after the first draw, or on a state's first visit) and
     reused, so a slider input only compares strings and sets the attributes that change */
  function attrs(s, KK) {
    if (s.at) return s.at;
    var op = [], ww = [], hy = [], hh = [], q;
    for (a = 0; a < M; a++) for (b = 0; b < N; b++) { var v = Math.pow(Math.max(0, s.R[a][b]) / HMAX, RK.GAMMA); op.push(v < 0.04 ? '0' : Math.min(1, v).toFixed(2)); }
    for (q = 0; q < KK; q++) {
      ww.push([]); hy.push([]); hh.push([]);
      for (i = 0; i < M; i++) { var w = Math.max(0, s.W[i][q]); ww[q].push(w < 0.01 ? '0' : (w * cwid).toFixed(1)); }
      for (j = 0; j < N; j++) { var h = Math.max(0, s.H[q][j]) / HDMAX * (rh - 5); if (h < 0.3) h = 0; hy[q].push((WY + q * rh + rh - 4 - h).toFixed(2)); hh[q].push(h.toFixed(2)); }
    }
    s.at = { op: op, ww: ww, hy: hy, hh: hh };
    return s.at;
  }
  function draw() {
    var f = fits[K - 1], s = f.pos[pos], at = attrs(s, K), n;
    for (n = 0; n < M * N; n++) { var o = at.op[n]; if (o !== cellOp[n]) { cellOp[n] = o; cells[n].setAttribute('fill-opacity', o); } }
    var B = barsFor(K), cc = [];
    if (barsOn !== B) { if (barsOn) dyn.removeChild(barsOn.g); dyn.insertBefore(B.g, topG); barsOn = B; }
    for (k = 0; k < K; k++) cc.push(rkColour(f.col, f.prog, K, pos, k));
    var recolKey = false; for (k = 0; k < K; k++) if (B.col[k] !== cc[k]) recolKey = true;
    for (k = 0; k < K; k++) {
      var recol = B.col[k] !== cc[k]; B.col[k] = cc[k];
      for (i = 0; i < M; i++) { var e = B.wr[k][i]; setA(e, 'width', at.ww[k][i]); if (recol) e.setAttribute('style', 'fill:' + cc[k]); }
      for (j = 0; j < N; j++) { var e2 = B.hr[k][j]; setA(e2, 'y', at.hy[k][j]); setA(e2, 'height', at.hh[k][j]); if (recol) e2.setAttribute('style', 'fill:' + cc[k]); }
    }
    /* curve, jump segment, dot and each rank's key are persistent too; the curve and the jump are attached only when drawn */
    var pts = '';
    for (var p = 0; p <= Math.min(pos, P - 1); p++) pts += (p ? ' ' : '') + f.ptx[p];
    if (pos >= 1) { curveEl.setAttribute('points', pts); if (!curveEl.parentNode) topG.insertBefore(curveEl, dotEl); } else if (curveEl.parentNode) topG.removeChild(curveEl);
    if (pos === P) { gapEl.setAttribute('points', f.ptx[P - 1] + ' ' + f.ptx[P]); if (!gapEl.parentNode) topG.insertBefore(gapEl, dotEl); } else if (gapEl.parentNode) topG.removeChild(gapEl);
    dotEl.setAttribute('cx', ex(pos).toFixed(1)); dotEl.setAttribute('cy', ey(s.err).toFixed(1));
    if (!B.key) {
      B.key = el('g', {}); B.sw = []; var kx = 4;
      for (k = 0; k < K; k++) {
        var sw = el('rect', { x: kx, y: 421, width: 14, height: 14, rx: 2, style: 'fill:' + cc[k] }), kt = el('text', { x: kx + 19, y: 434, style: T17 }, f.lab[k]);
        B.key.appendChild(sw); B.key.appendChild(kt); B.sw.push(sw); topG.appendChild(B.key);
        kx += 19 + kt.getComputedTextLength() + 16;
      }
    }
    if (keyOn !== B.key) { if (keyOn) topG.removeChild(keyOn); topG.appendChild(B.key); keyOn = B.key; }
    if (recolKey) for (k = 0; k < K; k++) B.sw[k].setAttribute('style', 'fill:' + cc[k]);
    read.textContent = 'Rank K = ' + K + ', round ' + s.round + ', ' + rkReadout(s.round, s.err); var rv=document.getElementById('rkRoundVal'); if(rv) rv.textContent=String(s.round); slider.setAttribute('aria-valuetext','Rounds: '+s.round+' (from 0 to 300)');

    btns.forEach(function (bt) { var on = +bt.getAttribute('data-k') === K; bt.classList.toggle('active', on); bt.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  btns.forEach(function (bt) { bt.addEventListener('click', function () { K = +bt.getAttribute('data-k'); draw(); }); });
  slider.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Spacebar') e.preventDefault(); });
  slider.addEventListener('input', function () { readSlider(); draw(); });
  /* fix 1: after Back or a restore, redraw from the control values so slider, drawing and readout agree */
  window.addEventListener('pageshow', function () { readSlider(); draw(); });
  readSlider();
  draw();
  fits.forEach(function (f, q) { setTimeout(function () { f.pos.forEach(function (s) { attrs(s, q + 1); }); }, 50 + 30 * q); });
})();
