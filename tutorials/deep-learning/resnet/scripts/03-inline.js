
/* resDepthToy (P86 plan rev 3): at the same step, more blocks leave a plain stack with more error and a residual
   stack with less. Every number is a live run of the rdCore toy (full-batch gradient descent on the toy's
   eq-card block). Training runs in a Worker built from a Blob of the same pasted core (rdCore + rdWorker);
   the main thread only draws. If the Worker cannot start, the same rdWorker runs on the main thread in
   slices of at most 3 ms. Training starts when the tool comes within about two screens; the selected depth
   trains first. The SVG is built once; handlers only set attributes. At rest: 24 blocks, step 100. No Play.
   Start-up: the fit panels, the chart and the first draw run synchronously at load (window.__rdFirstMs times them);
   wire() (handlers and the lazy start) follows in an idle callback, the Worker starts in an idle callback, and a
   Worker message only stores its snapshot and
   asks for a frame; frames coalesce, and while training a frame draws at most 4 times a second. */
/* rc-pure-start */
/* Residual vs plain toy (plan rev 3, fix wave 2): pure core, no DOM. The builder pastes everything between the
   rc-pure markers verbatim. rdCore() returns RC; rdWorker(scope, RC, budgetMs) is the Worker body, also
   used on the main thread as the fallback (scope = a local shim). Function.prototype.toString of both
   functions builds the Worker's Blob, so the Worker runs exactly this text.
   One run = one network trained by full-batch gradient descent on N points of sin 3t (t is the network's input).
   Block input h (16 numbers), block output h'. Plain block: h' = F(h). Residual block: h' = h + F(h).
   F(h) = W2 relu(W1 h + b1) + b2 (the two-layer block, biases kept).
   Width 16. Init, exactly: input layer weights a ~ N(0, 2) (He, fan-in 1), input biases c ~ N(0, 0.25);
   every W1 ~ N(0, 2/16) (He / kaiming_normal_, fan-in 16, ReLU gain 2: a ReLU follows W1);
   every plain W2 ~ N(0, 1/16) (gain 1: no ReLU follows W2, so this keeps the signal's size; rev 2 used
   gain 2 here, which doubled the squared signal at every plain block); b1 = b2 = 0;
   output weights v ~ N(0, 0.09/16), output bias 0. Residual: W2 drawn then set to 0 (so W1 and the
   input and output layers are the same numbers in both versions).
   Step size (rev 3): warmup then cosine, as optimizers-in-practice.html#schedulers teaches:
   rate(t) = 0.03 (t + 1) / 20 for t < 20, else 0.003 + 0.027 (1 + cos(pi (t - 20) / 280)) / 2.
   The whole gradient is shortened to length 0.5 when longer (clipping). */
function rdCore() {
  var W = 16, N = 16, LR = 0.03, LRMIN = 0.003, WARM = 20, CLIP = 0.5, T = 300, EVERY = 20, SEED = 6;
  var DEPTHS = [3, 6, 12, 24];
  function target(x) { return Math.sin(3 * x); }
  function rate(t) { return t < WARM ? LR * (t + 1) / WARM : LRMIN + (LR - LRMIN) * 0.5 * (1 + Math.cos(Math.PI * (t - WARM) / (T - WARM))); }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function gauss(r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var X = new Float64Array(N), Y = new Float64Array(N);
  for (var i = 0; i < N; i++) { X[i] = -1 + 2 * i / (N - 1); Y[i] = target(X[i]); }
  function make(L, res, seed) {
    seed = seed || SEED;
    var r = rng(seed), r2 = rng(seed * 31 + 5);
    var a = new Float64Array(W), c = new Float64Array(W), v = new Float64Array(W), d = [0];
    for (var j = 0; j < W; j++) { a[j] = gauss(r) * Math.SQRT2; c[j] = gauss(r) * 0.5; v[j] = gauss(r) * Math.sqrt(1 / W) * 0.3; }
    var W1 = [], W2 = [], B1 = [], B2 = [], gW1 = [], gW2 = [], gB1 = [], gB2 = [], H = [], U = [];
    for (var l = 0; l < L; l++) {
      var m1 = new Float64Array(W * W), m2 = new Float64Array(W * W);
      for (var k = 0; k < W * W; k++) { m1[k] = gauss(r2) * Math.sqrt(2 / W); m2[k] = gauss(r2) * Math.sqrt(1 / W); }
      if (res) m2.fill(0); /* residual: W2 starts at 0, so each block starts as the identity */
      W1.push(m1); W2.push(m2); B1.push(new Float64Array(W)); B2.push(new Float64Array(W));
      gW1.push(new Float64Array(W * W)); gW2.push(new Float64Array(W * W)); gB1.push(new Float64Array(W)); gB2.push(new Float64Array(W));
      U.push(new Float64Array(N * W));
    }
    for (l = 0; l <= L; l++) H.push(new Float64Array(N * W));
    var dh = new Float64Array(N * W), dr = new Float64Array(N * W), nh = new Float64Array(N * W);
    var gA = new Float64Array(W), gC = new Float64Array(W), gV = new Float64Array(W);
    var run = { L: L, res: res, t: 0, done: false, snaps: [], gnorm: [], clipped: 0 };
    function forward() {
      var h0 = H[0];
      for (var i = 0; i < N; i++) for (var j = 0; j < W; j++) h0[i * W + j] = a[j] * X[i] + c[j];
      for (var l = 0; l < L; l++) {
        var hi = H[l], ho = H[l + 1], u = U[l], w1 = W1[l], w2 = W2[l], b1 = B1[l], b2 = B2[l];
        for (var i2 = 0; i2 < N; i2++) {
          var o = i2 * W;
          for (var p = 0; p < W; p++) { var s = b1[p]; for (var q = 0; q < W; q++) s += w1[p * W + q] * hi[o + q]; u[o + p] = s; }
          for (p = 0; p < W; p++) { s = b2[p]; for (q = 0; q < W; q++) { var z = u[o + q]; if (z > 0) s += w2[p * W + q] * z; } ho[o + p] = (res ? hi[o + p] : 0) + s; }
        }
      }
      var pred = new Float64Array(N), hl = H[L];
      for (i = 0; i < N; i++) { var t = d[0]; for (j = 0; j < W; j++) t += v[j] * hl[i * W + j]; pred[i] = t; }
      return pred;
    }
    function snap(pred) {
      var loss = 0; for (var i = 0; i < N; i++) { var e = pred[i] - Y[i]; loss += e * e / N; }
      run.snaps.push({ t: run.t, loss: loss, pred: Array.prototype.slice.call(pred) });
    }
    function trainStep() {
      var pred = forward();
      if (run.t % EVERY === 0) snap(pred);
      if (run.t >= T) { run.done = true; return; }
      var hl = H[L], gD = 0; gV.fill(0);
      for (var i = 0; i < N; i++) { var dy = 2 * (pred[i] - Y[i]) / N; gD += dy; for (var j = 0; j < W; j++) { gV[j] += dy * hl[i * W + j]; dh[i * W + j] = dy * v[j]; } }
      var g2sum = gD * gD; for (j = 0; j < W; j++) g2sum += gV[j] * gV[j];
      for (var l = L - 1; l >= 0; l--) {
        var hi = H[l], u = U[l], w1 = W1[l], w2 = W2[l], g1 = gW1[l], g2 = gW2[l], gb1 = gB1[l], gb2 = gB2[l];
        g1.fill(0); g2.fill(0); gb1.fill(0); gb2.fill(0);
        for (var i2 = 0; i2 < N; i2++) {
          var o = i2 * W;
          for (var q = 0; q < W; q++) dr[o + q] = 0;
          for (var p = 0; p < W; p++) { var g = dh[o + p]; gb2[p] += g; for (q = 0; q < W; q++) { var z = u[o + q]; if (z > 0) { g2[p * W + q] += g * z; dr[o + q] += w2[p * W + q] * g; } } }
          for (q = 0; q < W; q++) nh[o + q] = res ? dh[o + q] : 0;
          for (p = 0; p < W; p++) { if (u[o + p] <= 0) continue; g = dr[o + p]; gb1[p] += g; for (q = 0; q < W; q++) { g1[p * W + q] += g * hi[o + q]; nh[o + q] += w1[p * W + q] * g; } }
        }
        dh.set(nh);
        for (var k = 0; k < W * W; k++) g2sum += g1[k] * g1[k] + g2[k] * g2[k];
        for (p = 0; p < W; p++) g2sum += gb1[p] * gb1[p] + gb2[p] * gb2[p];
      }
      gA.fill(0); gC.fill(0);
      for (i = 0; i < N; i++) for (j = 0; j < W; j++) { gA[j] += dh[i * W + j] * X[i]; gC[j] += dh[i * W + j]; }
      for (j = 0; j < W; j++) g2sum += gA[j] * gA[j] + gC[j] * gC[j];
      var gn = Math.sqrt(g2sum), lr = rate(run.t) * (gn > CLIP ? CLIP / gn : 1);
      if (run.t % EVERY === 0) run.gnorm.push(gn);
      if (gn > CLIP) run.clipped++;
      for (j = 0; j < W; j++) { a[j] -= lr * gA[j]; c[j] -= lr * gC[j]; v[j] -= lr * gV[j]; } d[0] -= lr * gD;
      for (l = 0; l < L; l++) {
        w1 = W1[l]; w2 = W2[l]; g1 = gW1[l]; g2 = gW2[l];
        for (k = 0; k < W * W; k++) { w1[k] -= lr * g1[k]; w2[k] -= lr * g2[k]; }
        for (p = 0; p < W; p++) { B1[l][p] -= lr * gB1[l][p]; B2[l][p] -= lr * gB2[l][p]; }
      }
      run.t++;
    }
    /* advance up to n steps; returns true when the run is complete */
    run.advance = function (n) { for (var s = 0; s < n && !run.done; s++) trainStep(); return run.done; };
    return run;
  }
  function full(L, res, seed) { var r = make(L, res, seed); r.advance(1e9); return r; }
  /* Caption choice from the snapshots the page holds. s is the shown snapshot index (step = s * EVERY);
     lossAt(L, m) returns that snapshot's loss or null when it is not computed yet.
     'training' until all 8 runs hold the shown step; 'start' at step 0 (every residual stack is the same
     network then); 'early' at steps 20 and 40 (a pointing caption with no claim). From step 60 the claim is
     chosen from the drawn numbers, each rounded to 2 decimals as the readout shows them (fix wave 2):
     'verdict' only when plain error rises at every step from 3 to 24 blocks and residual error falls at every
     step; else 'deep' when plain at 12 and 24 blocks sits above plain at 3 and 6 and residual at 12 and 24 sits
     below residual at 3 and 6; else the pointing caption 'point', which claims nothing. */
  var VERDICT_FROM = 3;
  function r2(v) { return +v.toFixed(2); }
  function captionId(s, lossAt) {
    var k, L, n = DEPTHS.length, p = [], r = [];
    for (k = 0; k < n; k++) { L = DEPTHS[k]; if (lossAt(L, 'p') == null || lossAt(L, 'r') == null) return 'training'; p.push(r2(lossAt(L, 'p'))); r.push(r2(lossAt(L, 'r'))); }
    if (s === 0) return 'start';
    if (s < VERDICT_FROM) return 'early';
    var rise = true, fall = true;
    for (k = 1; k < n; k++) { if (!(p[k] > p[k - 1])) rise = false; if (!(r[k] < r[k - 1])) fall = false; }
    if (rise && fall) return 'verdict';
    var h = n >> 1, pDeep = Math.min.apply(null, p.slice(h)), pShal = Math.max.apply(null, p.slice(0, h));
    var rDeep = Math.max.apply(null, r.slice(h)), rShal = Math.min.apply(null, r.slice(0, h));
    return pDeep > pShal && rDeep < rShal ? 'deep' : 'point';
  }
  var CAPTION = {
    training: 'Training in your browser; the lines fill in as networks finish.',
    start: '{2} Before training, every residual stack gives the same output.',
    early: '{1} Plain and {2} residual, early in training.',
    verdict: 'With more blocks, {1} plain error rises; {2} residual falls.',
    deep: 'For the deeper stacks, {1} plain error is higher; {2} residual is lower.',
    point: '{1} Plain and {2} residual, at the deepest stack.'
  };
  function readout(L, lp, lr, step) { var a = r2(lp), b = r2(lr); return "the plain stack's error is " + (a > b ? 'higher than' : a < b ? 'lower than' : 'about the same as') + " the residual stack's."; }
  function trainingReadout(L, t, step) { return 'training: the stacks are still learning.'; }
  return { W: W, N: N, LR: LR, LRMIN: LRMIN, WARM: WARM, CLIP: CLIP, T: T, EVERY: EVERY, SEED: SEED, DEPTHS: DEPTHS, X: X, Y: Y, target: target, rate: rate,
           make: make, full: full, r2: r2, captionId: captionId, CAPTION: CAPTION, VERDICT_FROM: VERDICT_FROM, readout: readout, trainingReadout: trainingReadout };
}
/* Worker body. Protocol (structured-clone messages):
     main -> worker  {cmd: 'first', L}   train depth L next (sent at start and on every Blocks change)
     worker -> main  {k: 'snap', L, m: 'p'|'r', s, loss, pred, done}   one new snapshot (step = s * EVERY)
     worker -> main  {k: 'idle'}         all 8 runs complete
   Order: depth L first, then 24, 12, 6, 3; inside a depth the plain and residual runs alternate one
   snapshot at a time. A tick trains until it takes a snapshot or its time budget runs out, then yields
   with setTimeout(0), so a 'first' message can reorder the queue between ticks. */
function rdWorker(scope, RC, budgetMs) {
  var runs = {}, order = RC.DEPTHS.slice().reverse(), timer = 0;
  function now() { return (scope.performance || performance).now(); }
  budgetMs = budgetMs || 40;
  function get(L, m) { var k = m + L; return runs[k] || (runs[k] = RC.make(L, m === 'r')); }
  function next() {
    var LEVEL = 5; /* snapshot index of step 100, the default shown step: every network reaches it first */
    for (var j = 0; j < order.length; j++) {
      var pj = get(order[j], 'p'), rj = get(order[j], 'r');
      if (!pj.done && pj.snaps.length <= LEVEL && (rj.done || rj.snaps.length > LEVEL || pj.snaps.length <= rj.snaps.length)) return pj;
      if (!rj.done && rj.snaps.length <= LEVEL) return rj;
    }
    for (var i = 0; i < order.length; i++) {
      var p = get(order[i], 'p'), r = get(order[i], 'r');
      if (!p.done && (r.done || p.snaps.length <= r.snaps.length)) return p;
      if (!r.done) return r;
    }
    return null;
  }
  function tick() {
    timer = 0;
    var t0 = now(), run = next();
    if (!run) { scope.postMessage({ k: 'idle' }); return; }
    var n0 = run.snaps.length;
    while (!run.done && run.snaps.length === n0 && now() - t0 < budgetMs) run.advance(1);
    if (run.snaps.length !== n0) {
      var sn = run.snaps[run.snaps.length - 1];
      scope.postMessage({ k: 'snap', L: run.L, m: run.res ? 'r' : 'p', s: run.snaps.length - 1, loss: sn.loss, pred: sn.pred, done: run.done });
    }
    timer = scope.setTimeout(tick, 0);
  }
  scope.onmessage = function (e) {
    var d = e.data;
    if (d && d.cmd === 'first') {
      order = [d.L].concat(RC.DEPTHS.slice().reverse().filter(function (x) { return x !== d.L; }));
      if (!timer) timer = scope.setTimeout(tick, 0);
    }
  };
}
/* rc-pure-end */
var RC = rdCore();
(function () {
  var root = document.getElementById('resDepthToy');
  if (!root) return;
  var svg = document.getElementById('rdSvg'), stats = document.getElementById('rdStats'), capText = document.getElementById('rdCapText');
  var sD = document.getElementById('rdDepth'), sS = document.getElementById('rdStep');
  var oD = document.getElementById('rdDepthVal'), oS = document.getElementById('rdStepVal');
  var NS = 'http://www.w3.org/2000/svg', D = RC.DEPTHS;
  var COL = { p: 'var(--fig-ink)', r: 'var(--fig-amber)', tgt: 'var(--fig-muted)', ink: 'var(--fig-ink)', grid: 'var(--fig-grid)', pane: 'var(--fig-panel)', band: 'var(--fig-blue-fill)', bandEdge: 'var(--fig-blue)', x: 'var(--fig-blue)', lab: 'var(--fig-muted)' };
  var runs = {}, started = false, idle = false, raf = 0, worker = null, shim = null, mode = 'none', heard = false, ready = false;
  function later(fn) { if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: 300 }); else setTimeout(fn, 0); }
  /* step-100 results of all 8 networks, made at build time by: node embed.js rc-core-orig.js (seed 6) */
  var EMB = {"p3":{"loss":0.049221,"pred":[-0.56446,-0.60519,-0.64607,-0.68696,-0.84549,-0.90739,-0.5834,-0.19391,0.20514,0.56576,0.67359,0.64571,0.61286,0.58002,0.54717,0.51544]},"r3":{"loss":0.18252,"pred":[-0.84515,-0.74753,-0.64975,-0.55198,-0.4542,-0.33758,-0.21337,-0.067709,0.078388,0.21344,0.32613,0.43672,0.54576,0.65283,0.75765,0.86247]},"p6":{"loss":0.0691744,"pred":[-0.66702,-0.66314,-0.65354,-0.63854,-0.68786,-0.70347,-0.63022,-0.15893,0.28954,0.56397,0.72602,0.76286,0.76331,0.76216,0.76026,0.75836]},"r6":{"loss":0.157316,"pred":[-0.79866,-0.72636,-0.65341,-0.57992,-0.50137,-0.39743,-0.26469,-0.089295,0.097828,0.25787,0.37177,0.47406,0.57032,0.66428,0.75613,0.84795]},"p12":{"loss":0.10373,"pred":[-0.7553,-0.69975,-0.65456,-0.61306,-0.56544,-0.53475,-0.085787,-0.05949,0.18047,0.41021,0.57919,0.64221,0.53974,0.44101,0.34131,0.24534]},"r12":{"loss":0.059225,"pred":[-0.53194,-0.59121,-0.65341,-0.71064,-0.76252,-0.73844,-0.51857,-0.17161,0.21257,0.47023,0.59981,0.63685,0.65042,0.66151,0.67197,0.68233]},"p24":{"loss":0.279556,"pred":[-0.35593,-0.37133,-0.38155,-0.38386,-0.38378,-0.37017,-0.26866,-0.015745,0.07983,0.081031,0.082018,0.082274,0.080896,0.078086,0.07496,0.070771]},"r24":{"loss":0.0225956,"pred":[-0.35438,-0.50185,-0.66013,-0.81402,-0.93078,-0.87662,-0.63247,-0.17908,0.33455,0.68195,0.87181,0.90763,0.84182,0.74973,0.65646,0.56437]}};
  Object.keys(EMB).forEach(function (k) { var r = runs[k] = { L: +k.slice(1), m: k[0], snaps: [], t: 0, done: false, emb: true }; r.snaps[5] = EMB[k]; });
  window.__rd = { runs: runs, draw: function () { if (ready) draw(); }, RC: RC, mode: function () { return mode; }, idle: function () { return idle; }, ready: function () { return ready; } };

  function el(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    if (text != null) e.textContent = text;
    (parent || svg).appendChild(e); return e;
  }
  function txt(x, y, s, anchor, style, parent) {
    return el('text', { x: x, y: y, 'text-anchor': anchor || 'start', style: 'font-size:15px;font-weight:400;' + (style || '') }, parent, s);
  }
  var ITAL = "font-family:Georgia,'Times New Roman',serif;font-style:italic;";

  /* ---- layout (viewBox 400 x 325) ---- */
  var FW = 170, FH = 105, FY = 35, FX = [15, 215], PMAX = 1.8;
  var CX0 = 69, CX1 = 325, CY0 = 199, CY1 = 268, YMAX = 0.6, BW = 28;
  function fx(i, x) { return FX[i] + 5 + (x + 1) / 2 * (FW - 10); }
  function fy(v) { return FY + FH / 2 - v * (FH / 2 - 4) / PMAX; }
  function cx(k) { return CX0 + k * (CX1 - CX0) / (D.length - 1); }
  function cy(v) { return CY1 - v / YMAX * (CY1 - CY0); }

  var fitLine = [], band, ticks, cLine = {}, cDots = {}, mk = {};
  /* chunk 1: fit panels (target curve and points, the network's output line) and key row 1 */
  function buildFits() {
  ['p', 'r'].forEach(function (m, i) {
    el('rect', { x: FX[i], y: FY, width: FW, height: FH, rx: 6, style: 'fill:' + COL.pane + ';stroke:' + COL.grid + ';stroke-width:1px' });
    var tp = [], k;
    for (k = 0; k <= 60; k++) { var xx = -1 + 2 * k / 60; tp.push(fx(i, xx).toFixed(1) + ',' + fy(RC.target(xx)).toFixed(1)); }
    el('polyline', { points: tp.join(' '), style: 'fill:none;stroke:' + COL.tgt + ';stroke-width:1.6px;stroke-dasharray:5 4' });
    for (k = 0; k < RC.N; k++) el('circle', { cx: fx(i, RC.X[k]).toFixed(1), cy: fy(RC.Y[k]).toFixed(1), r: 3, style: 'fill:' + COL.tgt });
    fitLine[i] = el('polyline', { points: '', style: 'fill:none;stroke:' + COL[m] + ';stroke-width:2.8px;stroke-linejoin:round' });
    txt(FX[i] + 6, FY + 18, 'output', 'start', 'fill:' + COL.lab);
    txt(FX[i] + 6, FY + FH + 18, '\u22121', 'start', 'fill:' + COL.lab);
    txt(FX[i] + FW / 2, FY + FH + 18, 't', 'middle', 'fill:' + COL.ink + ';' + ITAL);
    txt(FX[i] + FW - 6, FY + FH + 18, '1', 'end', 'fill:' + COL.lab);
    txt(FX[i], 24, m === 'p' ? 'plain' : 'residual', 'start', 'fill:' + COL[m]);
  });
  /* key row 1: the target */
  el('circle', { cx: 23, cy: 170, r: 3.5, style: 'fill:' + COL.tgt });
  el('line', { x1: 30, x2: 48, y1: 170, y2: 170, style: 'stroke:' + COL.tgt + ';stroke-width:1.6px;stroke-dasharray:5 4' });
  var k1 = el('text', { x: 53, y: 175, style: 'font-size:15px;font-weight:400;fill:' + COL.lab });
  el('tspan', {}, k1, 'target curve'); el('tspan', { style: 'fill:' + COL.ink + ';' + ITAL }, k1, 't'); el('tspan', {}, k1, ', training points');
  }

  /* chunk 2: depth chart and key row 2 */
  function buildChart() {
  txt(15, 191, 'error, lower is better', 'start', 'fill:' + COL.ink);
  band = el('rect', { x: 0, y: CY0 - 4, width: BW, height: CY1 - CY0 + 8, rx: 4, style: 'fill:' + COL.band + ';stroke:' + COL.bandEdge + ';stroke-width:1px' });
  [0, 0.2, 0.4, 0.6].forEach(function (v) {
    el('line', { x1: CX0, x2: CX1, y1: cy(v), y2: cy(v), style: 'stroke:' + COL.grid + ';stroke-width:1px' });
  });
  ticks = D.map(function (L, k) { return txt(cx(k), CY1 + 18, L + ' blocks', 'middle', 'fill:' + COL.lab); });
  txt((CX0 + CX1) / 2, CY1 + 38, 'blocks, one network per dot', 'middle', 'fill:' + COL.lab);
  cLine.p = el('path', { d: '', style: 'fill:none;stroke:' + COL.p + ';stroke-width:2.4px;stroke-linejoin:round;stroke-dasharray:6 3' });
  cLine.r = el('path', { d: '', style: 'fill:none;stroke:' + COL.r + ';stroke-width:2.4px;stroke-linejoin:round' });
  cDots.p = D.map(function () { return el('circle', { cx: 0, cy: 0, r: 4, style: 'fill:' + COL.p + ';stroke:var(--fig-bg);stroke-width:1.5px', visibility: 'hidden' }); });
  cDots.r = D.map(function () { return el('circle', { cx: 0, cy: 0, r: 4.5, style: 'fill:none;stroke:' + COL.r + ';stroke-width:2px', visibility: 'hidden' }); });
  ['p', 'r'].forEach(function (m, i) {
    var g = el('g', { visibility: 'hidden' });
    el('circle', { cx: 0, cy: 0, r: 11, style: 'fill:' + COL.ink + ';stroke:var(--fig-bg);stroke-width:2px' }, g);
    txt(0, 5, String(i + 1), 'middle', 'fill:var(--fig-bg)', g);
    mk[m] = g;
  });
  /* key row 2: the band and the two dot styles */
  el('rect', { x: 15, y: 308, width: 13, height: 13, rx: 3, style: 'fill:' + COL.band + ';stroke:' + COL.bandEdge + ';stroke-width:1px' });
  txt(33, 319, 'Blocks setting', 'start', 'fill:' + COL.lab);
  el('circle', { cx: 168, cy: 314, r: 4.5, style: 'fill:' + COL.p + ';stroke:var(--fig-bg);stroke-width:1.5px' });
  txt(178, 319, 'plain', 'start', 'fill:' + COL.p);
  el('circle', { cx: 238, cy: 314, r: 5, style: 'fill:none;stroke:' + COL.r + ';stroke-width:2px' });
  txt(248, 319, 'residual', 'start', 'fill:' + COL.r);
  }

  /* ---- state ---- */
  function depthIdx() { return Math.max(0, Math.min(D.length - 1, Math.round(+sD.value || 0))); }
  function stepIdx() { return Math.max(0, Math.min(RC.T / RC.EVERY, Math.round(+sS.value || 0))); } /* snapshot index 0..15 = slider value */
  function snapOf(L, m, s) { var r = runs[m + L]; return r && r.snaps[s] ? r.snaps[s] : null; }
  function colourWords(s) { return s.replace(/\b(Deep plain|shallow plain|Plain|plain)\b/g, '<span class="rd-p">$1</span>').replace(/\bresidual\b/g, '<span class="rd-r">residual</span>'); }
  function capHtml(id) {
    return colourWords(RC.CAPTION[id]).replace('{1}', '<span class="rdmk" aria-label="marker 1">1</span>').replace('{2}', '<span class="rdmk" aria-label="marker 2">2</span>');
  }
  var shownCap = '';

  /* write text and attributes only when they change, so a frame during training touches as little layout as it can */
  function put(el, prop, v) { if (el['_' + prop] !== v) { el[prop] = v; el['_' + prop] = v; } }
  function putA(el, a, v) { if (el['_a' + a] !== v) { el.setAttribute(a, v); el['_a' + a] = v; } }
  var lastDraw = -1e9, urgent = false;
  function draw() {
    lastDraw = performance.now();
    var di = depthIdx(), si = stepIdx(), L = D[di], step = si * RC.EVERY;
    put(oD, 'textContent', String(L)); put(oS, 'textContent', String(step));
    putA(sD, 'aria-valuetext', L + ' blocks'); putA(sS, 'aria-valuetext', step + ' steps');
    var have = {};
    ['p', 'r'].forEach(function (m, i) {
      var sn = snapOf(L, m, si); have[m] = sn;
      fitLine[i].setAttribute('points', sn ? sn.pred.map(function (v, k) { return fx(i, RC.X[k]).toFixed(1) + ',' + fy(v).toFixed(1); }).join(' ') : '');
    });
    band.setAttribute('x', (cx(di) - BW / 2).toFixed(1));
    ticks.forEach(function (t, k) { t.setAttribute('style', 'font-size:15px;font-weight:400;fill:' + (k === di ? COL.ink : COL.lab)); });
    var ys = {};
    ['p', 'r'].forEach(function (m) {
      var d = '', prev = false;
      D.forEach(function (LL, k) {
        var sn = snapOf(LL, m, si), c = cDots[m][k];
        if (sn) {
          var X = cx(k).toFixed(1), Y = cy(sn.loss).toFixed(1);
          d += (prev ? ' L' : ' M') + X + ',' + Y; prev = true;
          c.setAttribute('cx', X); c.setAttribute('cy', Y); c.setAttribute('visibility', 'visible');
        } else { prev = false; c.setAttribute('visibility', 'hidden'); }
      });
      cLine[m].setAttribute('d', d.trim());
      var last = snapOf(D[D.length - 1], m, si);
      ys[m] = last ? cy(last.loss) : null;
    });
    /* markers beside the 24-block points; pushed apart vertically when closer than 22 units */
    var y1 = ys.p, y2 = ys.r;
    if (y1 != null && y2 != null && Math.abs(y1 - y2) < 22) { var mid = (y1 + y2) / 2, s = y1 <= y2 ? -1 : 1; y1 = mid + s * 11; y2 = mid - s * 11; }
    [['p', y1], ['r', y2]].forEach(function (a) {
      if (a[1] != null) { mk[a[0]].setAttribute('transform', 'translate(' + (cx(D.length - 1) + 23).toFixed(1) + ',' + a[1].toFixed(1) + ')'); mk[a[0]].setAttribute('visibility', 'visible'); }
      else mk[a[0]].setAttribute('visibility', 'hidden');
    });
    if (have.p && have.r) {
      put(stats, 'innerHTML', colourWords(step === 0 ? 'before training: the plain and residual stacks start near the same error.' : RC.readout(L, have.p.loss, have.r.loss, step)));
    } else {
      var rp = runs['p' + L], rr = runs['r' + L];
      var tt = Math.min(rp ? rp.t : 0, rr ? rr.t : 0);
      put(stats, 'innerHTML', RC.trainingReadout(L, tt, step));
    }
    var id = RC.captionId(si, function (LL, m) { var sn = snapOf(LL, m, si); return sn ? sn.loss : null; });
    if (id !== shownCap) { capText.innerHTML = capHtml(id); shownCap = id; }
  }
  /* one pending frame at most; a training frame draws only when 250 ms have passed since the last draw, else it
     waits for a later frame (user input draws at once in its own handler, and 'idle' draws on the next frame) */
  function frame() {
    raf = 0;
    if (!ready) return;
    if (!urgent && performance.now() - lastDraw < 250) { raf = requestAnimationFrame(frame); return; }
    urgent = false; draw();
  }
  function redraw() { urgent = true; if (!raf) raf = requestAnimationFrame(frame); }
  function soon() { if (!raf) raf = requestAnimationFrame(frame); }

  /* ---- messages from the Worker (or the main-thread fallback) ---- */
  function onMsg(d) {
    heard = true;
    if (d.k === 'idle') { idle = true; redraw(); return; }
    var k = d.m + d.L, run = runs[k] || (runs[k] = { L: d.L, m: d.m, snaps: [], t: 0, done: false });
    if (!(run.emb && d.s === 5)) run.snaps[d.s] = { loss: d.loss, pred: d.pred }; run.t = d.s * RC.EVERY; run.done = d.done;
    if (d.L === D[depthIdx()] || d.s === stepIdx()) soon();
  }
  function useFallback() {
    if (mode === 'fallback') return;
    if (worker) { try { worker.terminate(); } catch (e) {} worker = null; }
    mode = 'fallback';
    shim = { performance: window.performance, setTimeout: function (fn) { return setTimeout(fn, 0); }, postMessage: onMsg };
    rdWorker(shim, RC, 3);
    shim.onmessage({ data: { cmd: 'first', L: D[depthIdx()] } });
  }
  function sendFirst() {
    if (idle) return;
    var msg = { cmd: 'first', L: D[depthIdx()] };
    if (worker) worker.postMessage(msg); else if (shim) shim.onmessage({ data: msg });
  }
  function start() {
    if (started) return; started = true;
    try {
      if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || !window.URL || !URL.createObjectURL) throw new Error('no worker');
      var src = rdCore.toString() + '\n' + rdWorker.toString() + '\nrdWorker(self, rdCore());\n';
      var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = function (e) { onMsg(e.data); };
      worker.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); useFallback(); };
      mode = 'worker';
      sendFirst();
      setTimeout(function () { if (!heard) useFallback(); }, 3000);
    } catch (e) { useFallback(); }
  }

  /* wiring and the lazy start, deferred with later(); the first draw already ran synchronously below (the Worker is created in an idle callback) */
  function wire() {
  sD.addEventListener('input', function () { draw(); if (started) sendFirst(); });
  sS.addEventListener('input', draw);
  [sD, sS].forEach(function (s) {
    var v0 = null;
    s.addEventListener('pointerdown', function () { v0 = s.value; });
    s.addEventListener('pointercancel', function () { if (v0 !== null && s.value !== v0) { s.value = v0; draw(); if (started) sendFirst(); } v0 = null; });
    s.addEventListener('pointerup', function () { v0 = null; });
    s.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Spacebar') e.preventDefault(); });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) draw(); });
  window.addEventListener('pagehide', function (e) { if (!e.persisted && worker) { worker.terminate(); worker = null; } });
  root.wtStep = function (o) { var vals = [0, 2, 3]; sD.value = String(vals[Math.max(0, Math.min(2, o || 0))]); sS.value = '5'; draw(); if (started) sendFirst(); };
  ready = true; draw();
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); later(start); } }, { rootMargin: '1600px 0px' });
    io.observe(root);
  } else later(start);
  }
  var tFirst = performance.now(); buildFits(); buildChart(); ready = true; draw();
  window.__rdFirstMs = performance.now() - tFirst;
  later(wire);
})();
