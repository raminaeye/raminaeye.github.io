
/* Figure 5 (P86): held-out fit on the Section 5 slice. Core: plans/reco/ho_core.js pasted as is, proved by ho_tool_sim.js; the SVG is built once and draw() updates attributes. */
(function () {
/* ho-pure-start */
/* Figure 5 core for reco.html: K = 2 matrix factorization fitted by plain
   full-batch gradient descent on the page's cost J (recoEqLoss), on the real
   8-movie x 6-user MovieLens slice of Section 5 (RECO_PAYLOAD.ratings).
   The prediction adds the average rating mu (the mean of the rated
   cells, never penalised): r-hat = mu + b_u + b_i + p_u . q_i, so lambda pulls
   the vectors and biases toward 0 and the prediction toward mu, as the page's
   lambda reading says. Every number this core produces is illustrative (a
   script fit on 48 real ratings), and the figure says so. */
var HO = {
  K: 2,
  LR: 0.001,
  POS: [0, 1, 2, 3, 5, 8, 12, 20, 35, 50, 75, 125, 250, 500, 1000, 1500],
  LAMS: [0, 0.02, 0.2, 5],
  SEED: 7,
  /* a cell (movie i, user u) is hidden from J when (i * 6 + u) % 5 === 2:
     10 of the 48 ratings, at least one per movie and one per user */
  hidden: function (i, u) { return (i * 6 + u) % 5 === 2; }
};
function hoRng(s) {
  return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
function hoMu(R) {
  var s = 0, n = 0;
  for (var i = 0; i < R.length; i++) for (var u = 0; u < R[0].length; u++) if (!HO.hidden(i, u)) { s += R[i][u]; n++; }
  return s / n;
}
/* One fit for one lambda (K = 2, unrolled), 1500 full-batch steps of size 0.001.
   Returns the misses (root mean square of predicted minus real, on rated and on
   hidden cells) and snapshots of every vector, bias and prediction at HO.POS.
   The page calls hoFit(R, lam): misses only at HO.POS steps (cheap). The sim
   calls hoFit(R, lam, true): misses and J at every step, to prove J never rises. */
function hoFit(R, lam, full) {
  var NM = R.length, NU = R[0].length, T = HO.POS[HO.POS.length - 1];
  var r = hoRng(HO.SEED), mu = hoMu(R), i, u, t, c, k;
  var P0 = new Float64Array(NU), P1 = new Float64Array(NU), Q0 = new Float64Array(NM), Q1 = new Float64Array(NM);
  var bu = new Float64Array(NU), bi = new Float64Array(NM);
  for (u = 0; u < NU; u++) { P0[u] = (r() - 0.5) * 0.2; P1[u] = (r() - 0.5) * 0.2; }
  for (i = 0; i < NM; i++) { Q0[i] = (r() - 0.5) * 0.2; Q1[i] = (r() - 0.5) * 0.2; }
  /* rated cells first (indices 0..ntr-1), hidden cells after */
  var ci = [], cu = [], cy = [];
  for (k = 0; k < 2; k++) for (i = 0; i < NM; i++) for (u = 0; u < NU; u++) if ((HO.hidden(i, u) ? 1 : 0) === k) { ci.push(i); cu.push(u); cy.push(R[i][u] - mu); }
  var NC = ci.length, ntr = 0; for (i = 0; i < NM; i++) for (u = 0; u < NU; u++) if (!HO.hidden(i, u)) ntr++;
  ci = Int32Array.from(ci); cu = Int32Array.from(cu); cy = Float64Array.from(cy);
  var nh = NC - ntr, nu = new Float64Array(NU), ni = new Float64Array(NM);
  for (c = 0; c < ntr; c++) { nu[cu[c]]++; ni[ci[c]]++; }
  var gP0 = new Float64Array(NU), gP1 = new Float64Array(NU), gQ0 = new Float64Array(NM), gQ1 = new Float64Array(NM);
  var gbu = new Float64Array(NU), gbi = new Float64Array(NM);
  var errTr = full ? new Float64Array(T + 1) : {}, errHo = full ? new Float64Array(T + 1) : {}, J = full ? new Float64Array(T + 1) : null, snaps = {}, want = {}, LR = HO.LR, l2 = 2 * lam;
  HO.POS.forEach(function (s, p) { want[s] = p; });
  for (t = 0; ; t++) {
    var keep = t in want, meas = full || keep;
    if (meas) {
      var str = 0, sho = 0, j = 0, pred = keep ? [] : null;
      if (keep) for (i = 0; i < NM; i++) pred.push(new Array(NU));
      for (c = 0; c < NC; c++) {
        i = ci[c]; u = cu[c];
        var e = bu[u] + bi[i] + P0[u] * Q0[i] + P1[u] * Q1[i] - cy[c];
        if (keep) pred[i][u] = mu + e + cy[c];
        if (c < ntr) { str += e * e; j += e * e + lam * (P0[u] * P0[u] + P1[u] * P1[u] + Q0[i] * Q0[i] + Q1[i] * Q1[i] + bu[u] * bu[u] + bi[i] * bi[i]); }
        else sho += e * e;
      }
      errTr[t] = Math.sqrt(str / ntr); errHo[t] = Math.sqrt(sho / nh); if (full) J[t] = j;
      if (keep) {
        var s = { P: [], Q: [], bu: Array.prototype.slice.call(bu), bi: Array.prototype.slice.call(bi), pred: pred };
        for (u = 0; u < NU; u++) s.P.push([P0[u], P1[u]]);
        for (i = 0; i < NM; i++) s.Q.push([Q0[i], Q1[i]]);
        snaps[want[t]] = s;
      }
    }
    if (t === T) break;
    /* one gradient descent step on J for every vector and bias at once (rated cells only) */
    /* J's penalty sits inside the sum over rated cells, so each vector's penalty counts once per rated cell it is in */
    for (u = 0; u < NU; u++) { var a = l2 * nu[u]; gP0[u] = a * P0[u]; gP1[u] = a * P1[u]; gbu[u] = a * bu[u]; }
    for (i = 0; i < NM; i++) { var b = l2 * ni[i]; gQ0[i] = b * Q0[i]; gQ1[i] = b * Q1[i]; gbi[i] = b * bi[i]; }
    for (c = 0; c < ntr; c++) {
      i = ci[c]; u = cu[c];
      var d = 2 * (bu[u] + bi[i] + P0[u] * Q0[i] + P1[u] * Q1[i] - cy[c]);
      gP0[u] += d * Q0[i]; gP1[u] += d * Q1[i]; gQ0[i] += d * P0[u]; gQ1[i] += d * P1[u]; gbu[u] += d; gbi[i] += d;
    }
    for (u = 0; u < NU; u++) { P0[u] -= LR * gP0[u]; P1[u] -= LR * gP1[u]; bu[u] -= LR * gbu[u]; }
    for (i = 0; i < NM; i++) { Q0[i] -= LR * gQ0[i]; Q1[i] -= LR * gQ1[i]; bi[i] -= LR * gbi[i]; }
  }
  return { errTr: errTr, errHo: errHo, J: J, snaps: snaps, mu: mu };
}
function hoAll(R) { return HO.LAMS.map(function (l) { return hoFit(R, l); }); }
/* readout: one line, one number (the hidden error); the two error curves are
   drawn on the strip, and the slider shows the step. Rev 3 drops the step and
   the rated error from the text (P87 readout sweep, 2026-11-10). */
function hoReadout(fit, p) {
  var s = HO.POS[p];
  return 'rated error ' + fit.errTr[s].toFixed(2) + ', hidden error ' + fit.errHo[s].toFixed(2);
}
/* rev 2: true when every user and movie vector is shorter than HO.NEAR0, so the
   plane shows the note "all shrunk flat" instead of looking empty (lambda 1) */
HO.NEAR0 = 0.06;
function hoNear0(snap) {
  return snap.P.concat(snap.Q).every(function (v) { return Math.hypot(v[0], v[1]) < HO.NEAR0; });
}
/* ho-pure-end */
  var svg = document.getElementById('hoSvg'), btns = Array.prototype.slice.call(document.querySelectorAll('#hoDemo .ho-b'));
  var slider = document.getElementById('hoStep'), read = document.getElementById('hoRead');
  if (!svg || !btns.length || !slider || typeof RECO_PAYLOAD === 'undefined') return;
  var R = RECO_PAYLOAD.ratings, NM = R.length, NU = R[0].length, NP = HO.POS.length, NS = 'http://www.w3.org/2000/svg';
  var fits = [];
  function fit(li) { if (!fits[li]) fits[li] = hoFit(R, HO.LAMS[li]); return fits[li]; }
  function el(n, a, t) { var e = document.createElementNS(NS, n); for (var q in a) e.setAttribute(q, a[q]); if (t !== undefined) e.textContent = t; return e; }
  var T17 = 'font-size:14.1px;font-weight:400;fill:var(--fig-ink)', B17 = 'font-size:14.1px;font-weight:400;fill:var(--fig-ink)';
  var plate = el('defs', {}), grad = el('linearGradient', { id: 'f5-plate', x1: 0, y1: 0, x2: 0, y2: 1 });
  grad.appendChild(el('stop', { offset: '0%', style: 'stop-color:var(--fig-bg)' })); grad.appendChild(el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' }));
  plate.appendChild(grad); svg.appendChild(plate);
  svg.appendChild(el('rect', { x: 1, y: 1, width: 638, height: 732, rx: 14, style: 'fill:url(#f5-plate);stroke:var(--fig-border);stroke-width:1.2px' }));
  var root = el('g', { transform: 'scale(1.6842)' }); svg.appendChild(root);
  /* left plane: centre (90, 116), radius 1.7 -> 80 units */
  var CX = 90, CY = 116, PS = 80 / 1.7;
  /* right scatter: real 1..5 across x 240..360 (jitter and ring stay inside 376), predicted 0..8 up y 200..32 */
  function sx(v) { return 240 + (v - 1) * 30; } function sy(v) { return 200 - v * 21; }
  /* miss strip: positions 0..15 across x 44..372, miss 0..2 up y 338..262 */
  function ex(p) { return 44 + p * (328 / (NP - 1)); } function ey(e) { return 338 - Math.min(e, 2) * 38; }
  root.appendChild(el('text', { x: 90, y: 18, 'text-anchor': 'middle', style: B17 }, 'vectors'));
  root.appendChild(el('circle', { cx: 150, cy: 13, r: 11, 'class': 'pm-c' })); root.appendChild(el('text', { x: 150, y: 18.5, 'class': 'pm-t' }, '1'));
  root.appendChild(el('text', { x: 302, y: 18, 'text-anchor': 'middle', style: B17 }, 'predicted \u2191'));
  root.appendChild(el('rect', { x: 8, y: 34, width: 164, height: 164, rx: 6, 'class': 'mtd-pic' }));
  root.appendChild(el('line', { x1: 12, y1: CY, x2: 168, y2: CY, 'class': 'mtd-zero' }));
  root.appendChild(el('line', { x1: CX, y1: 38, x2: CX, y2: 194, 'class': 'mtd-zero' }));
  root.appendChild(el('rect', { x: 229, y: sy(5), width: 147, height: sy(0.5) - sy(5), 'class': 'ho-band', style: 'fill:var(--fig-grid)' }));
  root.appendChild(el('line', { x1: 228, y1: 200, x2: 376, y2: 200, 'class': 'mtd-axis' }));
  root.appendChild(el('line', { x1: 228, y1: 32, x2: 228, y2: 200, 'class': 'mtd-axis' }));
  [0, 4, 8].forEach(function (v) { root.appendChild(el('text', { x: 222, y: sy(v) + 6, 'text-anchor': 'end', 'class': 'mtd-sub', style: 'font-size:14.1px;font-weight:400;fill:var(--fig-muted)' }, String(v))); });
  [1, 5].forEach(function (v) { root.appendChild(el('text', { x: sx(v), y: 220, 'text-anchor': 'middle', 'class': 'mtd-sub', style: 'font-size:14.1px;font-weight:400;fill:var(--fig-muted)' }, String(v))); });
  root.appendChild(el('text', { x: sx(3), y: 220, 'text-anchor': 'middle', style: B17 }, 'real \u2192'));
  root.appendChild(el('line', { x1: sx(1), y1: sy(1), x2: sx(5), y2: sy(5), 'class': 'ho-diag' }));
  root.appendChild(el('text', { x: 4, y: 244, style: B17 }, 'miss by step, uneven step scale'));
  root.appendChild(el('line', { x1: 44, y1: 338, x2: 372, y2: 338, 'class': 'mtd-axis' }));
  [0, 1, 2].forEach(function (v) { root.appendChild(el('text', { x: 34, y: ey(v) + 6, 'text-anchor': 'end', 'class': 'mtd-sub', style: 'font-size:14.1px;font-weight:400;fill:var(--fig-muted)' }, String(v))); });
  [[0, '0'], [4, '5'], [9, '50'], [12, '250'], [15, '1500']].forEach(function (t) { root.appendChild(el('text', { x: ex(t[0]), y: 358, 'text-anchor': t[0] === 15 ? 'end' : 'middle', 'class': 'mtd-sub', style: 'font-size:14.1px;font-weight:400;fill:var(--fig-muted)' }, t[1])); });
  /* key */
  root.appendChild(el('circle', { cx: 13, cy: 384, r: 4.5, 'class': 'ho-dot' })); root.appendChild(el('text', { x: 23, y: 390, style: T17 }, 'rated'));
  root.appendChild(el('circle', { cx: 112, cy: 384, r: 11, 'class': 'pm-c' })); root.appendChild(el('text', { x: 112, y: 389.5, 'class': 'pm-t' }, '2'));
  root.appendChild(el('circle', { cx: 135, cy: 384, r: 5, 'class': 'ho-ring' })); root.appendChild(el('text', { x: 146, y: 390, style: T17 }, 'hidden'));
  root.appendChild(el('line', { x1: 218, y1: 392, x2: 236, y2: 376, 'class': 'ho-diag' })); root.appendChild(el('text', { x: 242, y: 390, style: T17 }, 'predicted = real'));
  root.appendChild(el('line', { x1: 8, y1: 412, x2: 30, y2: 412, 'class': 'ho-u' })); root.appendChild(el('circle', { cx: 30, cy: 412, r: 3.5, 'class': 'ho-uh' }));
  function sub(x, y, a, v, b) { var t = el('text', { x: x, y: y, style: T17 }, a), w = el('tspan', { 'font-style': 'italic' }, v.charAt(0)), z = el('tspan', { 'font-style': 'italic', 'baseline-shift': 'sub', style: 'font-size:14.1px;font-weight:400' }, v.charAt(1)); t.appendChild(w); t.appendChild(z); return t; }
  root.appendChild(sub(38, 418, 'user ', 'pu'));
  root.appendChild(el('line', { x1: 118, y1: 412, x2: 140, y2: 412, 'class': 'ho-m' })); root.appendChild(el('circle', { cx: 140, cy: 412, r: 3.5, 'class': 'ho-mh' }));
  root.appendChild(sub(148, 418, 'movie ', 'qi'));
  root.appendChild(el('rect', { x: 236, y: 404, width: 16, height: 16, 'class': 'ho-band', style: 'fill:var(--fig-grid);stroke:var(--fig-border);stroke-width:1px' }));
  root.appendChild(el('text', { x: 258, y: 418, style: T17 }, 'rating range'));
  var near0 = el('text', { x: 90, y: 160, 'text-anchor': 'middle', 'class': 'mtd-sub', style: 'font-size:14.1px;font-weight:400;fill:var(--fig-muted)' }, 'all shrunk flat'); root.appendChild(near0);
  /* dynamic marks: built once here, then draw() only updates their attributes */
  var dyn = el('g', {}); root.appendChild(dyn);
  function set(e, a) { for (var q in a) e.setAttribute(q, a[q]); }
  var UL = [], UH = [], ML = [], MH = [], CELL = [], i, u;
  for (u = 0; u < NU; u++) { UL.push(dyn.appendChild(el('line', { x1: CX, y1: CY, 'class': 'ho-u' }))); UH.push(dyn.appendChild(el('circle', { r: 3.5, 'class': 'ho-uh' }))); }
  for (i = 0; i < NM; i++) { ML.push(dyn.appendChild(el('line', { x1: CX, y1: CY, 'class': 'ho-m' }))); MH.push(dyn.appendChild(el('circle', { r: 3.5, 'class': 'ho-mh' }))); }
  for (i = 0; i < NM; i++) for (u = 0; u < NU; u++) {
    var cx = sx(R[i][u] + (u - 2.5) * 0.07).toFixed(1);
    if (HO.hidden(i, u)) CELL.push({ x: cx, l: dyn.appendChild(el('line', { x1: cx, y1: sy(R[i][u]).toFixed(1), x2: cx, 'class': 'ho-miss' })), c: dyn.appendChild(el('circle', { cx: cx, r: 5, 'class': 'ho-ring' })) });
    else CELL.push({ x: cx, l: null, c: dyn.appendChild(el('circle', { cx: cx, r: 3.5, 'class': 'ho-dot', style: 'fill-opacity:.8' })) });
  }
  var plA = dyn.appendChild(el('polyline', { 'class': 'ho-ctr' })), plB = dyn.appendChild(el('polyline', { 'class': 'ho-cho' }));
  var curA = dyn.appendChild(el('circle', { r: 4.5, 'class': 'ho-dot' })), curB = dyn.appendChild(el('circle', { r: 5, 'class': 'ho-ring' }));
  var rtx = read.firstChild, hs = read.lastChild;
  var li = 2, pos = NP - 1;
  function draw() {
    var f = fit(li), s = f.snaps[pos], step = HO.POS[pos], i, u, p, k;
    s.P.forEach(function (v, n) { var x = (CX + v[0] * PS).toFixed(1), y = (CY - v[1] * PS).toFixed(1); set(UL[n], { x2: x, y2: y }); set(UH[n], { cx: x, cy: y }); });
    s.Q.forEach(function (v, n) { var x = (CX + v[0] * PS).toFixed(1), y = (CY - v[1] * PS).toFixed(1); set(ML[n], { x2: x, y2: y }); set(MH[n], { cx: x, cy: y }); });
    for (i = 0, k = 0; i < NM; i++) for (u = 0; u < NU; u++, k++) {
      var y = sy(Math.max(0, Math.min(8, s.pred[i][u]))).toFixed(1), c = CELL[k];
      if (c.l) c.l.setAttribute('y2', y);
      c.c.setAttribute('cy', y);
    }
    var a = [], b = [];
    for (p = 0; p <= pos; p++) { a.push(ex(p).toFixed(1) + ',' + ey(f.errTr[HO.POS[p]]).toFixed(1)); b.push(ex(p).toFixed(1) + ',' + ey(f.errHo[HO.POS[p]]).toFixed(1)); }
    plA.setAttribute('points', pos > 0 ? a.join(' ') : ''); plB.setAttribute('points', pos > 0 ? b.join(' ') : '');
    plA.style.display = plB.style.display = pos > 0 ? '' : 'none';
    set(curA, { cx: ex(pos).toFixed(1), cy: ey(f.errTr[step]).toFixed(1) });
    set(curB, { cx: ex(pos).toFixed(1), cy: ey(f.errHo[step]).toFixed(1) });
    var rs = hoReadout(f, pos); rtx.nodeValue = rs;
    near0.style.display = hoNear0(s) ? '' : 'none';
    slider.setAttribute('aria-valuetext', 'step ' + step + ' of 0 to 1500');
    slider.setAttribute('aria-valuenow', String(step));
    var sv = document.getElementById('hoStepVal'); if (sv) sv.textContent = step;
    btns.forEach(function (bt) { var on = +bt.getAttribute('data-l') === li; bt.classList.toggle('active', on); bt.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function sync() { pos = Math.max(0, Math.min(NP - 1, Math.round(+slider.value))); draw(); }
  btns.forEach(function (bt) { bt.addEventListener('click', function () { li = +bt.getAttribute('data-l'); draw(); }); });
  slider.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Spacebar') e.preventDefault(); });
  slider.addEventListener('input', sync);
  /* Narration stages, idempotent and clamped: 0 small lambda at step 1500
     (rest), 1 none, 2 tiny, 3 large, all at step 1500, 4 small at step 0. */
  var hoEl = document.getElementById('hoDemo');
  if (hoEl) hoEl.wtStep = function (ordinal) {
    var stages = [[2, NP - 1], [0, NP - 1], [1, NP - 1], [3, NP - 1], [2, 0]];
    var st = stages[Math.max(0, Math.min(stages.length - 1, Math.round(ordinal) || 0))];
    li = st[0]; pos = st[1]; slider.value = String(pos);
    draw();
  };
  window.addEventListener('pageshow', function () { if (fits[li]) sync(); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); sync(); } }, { rootMargin: '600px 0px' });
    io.observe(document.getElementById('hoDemo'));
  } else sync();
})();
