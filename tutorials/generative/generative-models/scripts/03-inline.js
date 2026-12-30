
(function(){
  var svg = document.getElementById('gmSvg'), sl = document.getElementById('gmA'), out = document.getElementById('gmOut');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var raw = atob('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'), N = raw.length, vals = new Float64Array(N);
  for (var i = 0; i < N; i++) vals[i] = raw.charCodeAt(i) / 127.5 - 1;
  var srt = Array.prototype.slice.call(vals).sort(function(a, b){ return a - b; });
  function erf(x){ var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
  function Phi(z){ return 0.5 * (1 + erf(z / Math.SQRT2)); }
  function invPhi(p){ // Acklam
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00],
        b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01],
        c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00],
        d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00], q, r;
    if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
    if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
    q = p - 0.5; r = q * q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5]) * q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); }
  function Q(z){ var k = Math.floor(Phi(z) * N); if (k < 0) k = 0; if (k > N - 1) k = N - 1; return srt[k]; }
  function G(z, a){ var g = (1 - a) * 0.3 * z + a * Q(z); return Math.max(-1, Math.min(1, g)); }
  var M = 2000, zq = new Float64Array(M);
  for (i = 0; i < M; i++) zq[i] = invPhi((i + 0.5) / M);
  // layout
  var X0 = 44, X1 = 252, Y0 = 22, Y1 = 262, HX = 268, HW = 84, BINS = 20;
  function sx(z){ return X0 + 12 + (z + 3) / 6 * (X1 - X0 - 12); }
  function sy(b){ return Y1 - (b + 1) / 2 * (Y1 - Y0); }
  function el(tag, at, txt){ var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; }
  function hist(arr){ var h = new Array(BINS).fill(0); for (var j = 0; j < arr.length; j++){ var b = Math.floor((arr[j] + 1) / 2 * BINS); if (b < 0) b = 0; if (b >= BINS) b = BINS - 1; h[b]++; } return h; }
  var hData = hist(vals), mxD = Math.max.apply(null, hData);
  // static parts
  el('line', {x1: X0, y1: Y1, x2: X1, y2: Y1, 'class': 'axis'});
  el('line', {x1: X0, y1: Y0, x2: X0, y2: Y1, 'class': 'axis'});
  el('line', {x1: X0, y1: sy(0), x2: X1, y2: sy(0), 'class': 'grid'});
  el('text', {x: X0 - 6, y: sy(1) + 5, 'class': 'ts end'}, '1');
  el('text', {x: X0 - 6, y: sy(0) + 5, 'class': 'ts end'}, '0');
  el('text', {x: X0 - 6, y: sy(-1) + 1, 'class': 'ts end'}, '\u22121');
  el('text', {x: 14, y: (Y0 + Y1) / 2, 'class': 'ts mid', transform: 'rotate(-90 14 ' + (Y0 + Y1) / 2 + ')'}, 'brightness, black to white');
  [-3, 0, 3].forEach(function(z){ el('text', {x: sx(z), y: Y1 + 24, 'class': 'ts mid'}, z === -3 ? '\u22123' : String(z)); });
  el('text', {x: (X0 + X1) / 2, y: Y1 + 66, 'class': 'ts mid'}, 'noise value, drawn from the bell, most near 0');
  // bell along the bottom edge
  var bp = 'M' + sx(-3) + ',' + (Y1 + 48);
  for (i = 0; i <= 60; i++){ var z = -3 + i / 10; bp += ' L' + sx(z).toFixed(1) + ',' + (Y1 + 48 - 18 * Math.exp(-z * z / 2)).toFixed(1); }
  bp += ' L' + X1 + ',' + (Y1 + 48) + ' Z';
  el('path', {d: bp, 'class': 'bell'});
  var dragLab = el('text', {x: X0 + 8, y: Y0 + 36, 'class': 'tb t-o'}, 'drag the dot');
  var stateLab = el('text', {x: 8, y: Y1 + 88, 'class': 'tm'}, '');
  // histograms frame
  el('text', {x: HX + 19, y: 14, 'class': 'tm mid'}, 'data');
  el('text', {x: HX + 62, y: 14, 'class': 'tm t-o mid'}, 'model');
  el('line', {x1: HX, y1: sy(0), x2: HX + HW, y2: sy(0), 'class': 'grid'});
  el('text', {x: HX + HW / 2, y: Y1 + 22, 'class': 'tm mid'}, 'share \u2192');
  el('text', {x: HX + HW / 2, y: Y1 + 42, 'class': 'tm mid'}, 'full bar: 77%');
  el('text', {x: HX - 8, y: (Y0 + Y1) / 2, 'class': 'tm mid', transform: 'rotate(-90 ' + (HX - 8) + ' ' + (Y0 + Y1) / 2 + ')'}, 'brightness');
  el('line', {x1: HX, y1: Y0, x2: HX, y2: Y1, 'class': 'axis'});
  el('line', {x1: HX + HW * 0.48, y1: Y0, x2: HX + HW * 0.48, y2: Y1, 'class': 'axis'});
  var bh = (Y1 - Y0) / BINS, gD = document.createElementNS(NS, 'g'), gM = document.createElementNS(NS, 'g'); svg.appendChild(gD); svg.appendChild(gM);
  for (i = 0; i < BINS; i++){
    var y = Y1 - (i + 1) * bh, r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', HX); r.setAttribute('y', y + 0.5); r.setAttribute('height', bh - 1); r.setAttribute('width', (hData[i] / mxD * HW * 0.44).toFixed(1)); r.setAttribute('class', 'c-dgrey'); gD.appendChild(r);
  }
  var mRects = [];
  for (i = 0; i < BINS; i++){ var r2 = document.createElementNS(NS, 'rect'); r2.setAttribute('x', HX + HW * 0.48); r2.setAttribute('y', Y1 - (i + 1) * bh + 0.5); r2.setAttribute('height', bh - 1); r2.setAttribute('class', 'c-o'); gM.appendChild(r2); mRects.push(r2); }
  [0.25, 0.5, 0.75].forEach(function(p){ var gx = p / (mxD / vals.length) * HW * 0.44;
    el('line', {x1: HX + gx, y1: Y0, x2: HX + gx, y2: Y1, 'class': 'grid'});
    el('line', {x1: HX + HW * 0.48 + gx, y1: Y0, x2: HX + HW * 0.48 + gx, y2: Y1, 'class': 'grid'}); });
  var curve = el('path', {'class': 's-b'});
  var lab = el('text', {x: X0 + 8, y: Y0 + 14, 'class': 'tb t-b'}, "the generator's map");
  var gv = el('polyline', {'class': 'guide'});
  var sw = el('rect', {width: 14, height: 14, 'class': 'frame'});
  var hit = el('rect', {x: X0 - 10, y: Y1 - 32, width: X1 - X0 + 20, height: 72, 'class': 'hit', tabindex: 0, role: 'slider', 'aria-label': 'noise value', 'aria-valuemin': -3, 'aria-valuemax': 3});
  var dot = el('circle', {r: 9, cy: Y1, 'class': 'dot', 'aria-hidden': 'true'});
  var n = 1.5;
  function draw(){
    var a = parseFloat(sl.value), d = '';
    for (var k = 0; k <= 240; k++){ var z = -3 + k / 40; d += (k ? ' L' : 'M') + sx(z).toFixed(1) + ',' + sy(G(z, a)).toFixed(1); }
    curve.setAttribute('d', d);
    var g = new Float64Array(M); for (k = 0; k < M; k++) g[k] = G(zq[k], a);
    var h = hist(g);
    for (k = 0; k < BINS; k++) mRects[k].setAttribute('width', (h[k] / M / (mxD / vals.length) * HW * 0.44).toFixed(1));
    var b = G(n, a), px = sx(n), py = sy(b);
    dot.setAttribute('cx', px.toFixed(1)); hit.setAttribute('aria-valuenow', n.toFixed(2)); hit.setAttribute('aria-valuetext', n.toFixed(2));
    gv.setAttribute('points', px.toFixed(1) + ',' + Y1 + ' ' + px.toFixed(1) + ',' + py.toFixed(1) + ' ' + (HX - 4) + ',' + py.toFixed(1));
    var grey = Math.round((b + 1) / 2 * 255);
    sw.setAttribute('x', HX - 22); sw.setAttribute('y', (py - 7).toFixed(1)); sw.setAttribute('style', 'fill:rgb(' + grey + ',' + grey + ',' + grey + ');stroke:var(--fig-ink);stroke-width:1px');
    var words = b < -0.6 ? 'a\u00a0dark\u00a0background\u00a0pixel' : (b > 0.6 ? 'a\u00a0bright\u00a0stroke\u00a0pixel' : 'a brightness real digit pixels rarely use');
    out.textContent = 'This noise value lands on ' + words + '.';
    stateLab.textContent = a === 0 ? 'Straight untrained map, shown for scale.' : (a === 1 ? 'The bent curve is the trained map.' : 'Blending the straight and bent maps.');
    var av = a === 0 ? 'untrained' : (a === 1 ? 'trained' : Math.round(a * 100) + '% of the way to trained');
    var avEl = document.getElementById('gmAv'); if (avEl) avEl.textContent = Math.round(a * 100) + '%';
    sl.setAttribute('aria-valuetext', av);
    svg.setAttribute('aria-label', "A plot: noise value across the bottom with its bell, brightness up the side, the generator's map as a curve, a draggable noise dot with a guide line to the curve and across to its brightness, and on the right two histograms, grey for the data's pixel values and orange for the model's. The blend is " + Math.round(a * 100) + " percent of the way to trained, and the noise dot sits at " + n.toFixed(2) + ", landing on " + words.replace(/\u00a0/g, ' ') + ".");
  }
  function setN(clientX){ var pt = svg.createSVGPoint(); pt.x = clientX; pt.y = 0; var p = pt.matrixTransform(svg.getScreenCTM().inverse());
    n = Math.max(-3, Math.min(3, (p.x - X0 - 12) / (X1 - X0 - 12) * 6 - 3)); draw(); }
  var drag = false;
  [dot, hit].forEach(function(t){ t.addEventListener('pointerdown', function(e){ drag = true; t.setPointerCapture && t.setPointerCapture(e.pointerId); setN(e.clientX); e.preventDefault(); });
    t.addEventListener('pointermove', function(e){ if (drag) setN(e.clientX); });
    t.addEventListener('pointerup', function(){ drag = false; }); t.addEventListener('pointercancel', function(){ drag = false; }); });
  hit.addEventListener('keydown', function(e){ if (e.key === 'ArrowLeft' || e.key === 'ArrowDown'){ n = Math.max(-3, n - 0.1); draw(); e.preventDefault(); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp'){ n = Math.min(3, n + 0.1); draw(); e.preventDefault(); }
    if (e.key === 'Home'){ n = -3; draw(); e.preventDefault(); }
    if (e.key === 'End'){ n = 3; draw(); e.preventDefault(); }
    if (e.key === 'PageUp'){ n = Math.min(3, n + 1); draw(); e.preventDefault(); }
    if (e.key === 'PageDown'){ n = Math.max(-3, n - 1); draw(); e.preventDefault(); } });
  sl.addEventListener('input', draw);
  draw();
  var wtDemo = document.getElementById('gmDemo');
  if (wtDemo && sl) wtDemo.wtStep = function (ordinal) {
    var lo = +sl.min || 0, hi = +sl.max || lo, stepN = +sl.step || 0.01;
    sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    draw();
  };
})();
(function(){
  // Tool: the same 300 noise points denoised with 1 to 50 calls (Figure 5).
  // Exact posterior-mean denoiser of 8 Gaussian blobs (numbers/generative_models_numbers.py), DDIM jumps, cosine schedule.
  var svg = document.getElementById('gcSvg'), sl = document.getElementById('gcK'), out = document.getElementById('gcOut');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg', STOPS = [1, 2, 3, 4, 6, 10, 20, 50];
  var R = 2.0, SD = 0.18, HIT = 0.5, NP = 300, T = 1000, S = 0.008, NPATH = 28, i, k;
  var C = []; for (k = 0; k < 8; k++) C.push([R * Math.cos(2 * Math.PI * k / 8), R * Math.sin(2 * Math.PI * k / 8)]);
  function fc(t){ var c = Math.cos(((t / T + S) / (1 + S)) * Math.PI / 2); return c * c; }
  function ab(t){ return Math.min(1, fc(t) / fc(0)); }
  var seed = 2026; function u(){ seed = (seed * 1103515245 + 12345) % 2147483648; return (seed + 0.5) / 2147483648; }
  var P = []; while (P.length < NP){ var u1 = u(), u2 = u(), r = Math.sqrt(-2 * Math.log(u1)); P.push([r * Math.cos(2 * Math.PI * u2), r * Math.sin(2 * Math.PI * u2)]); }
  function x0hat(x, y, a){
    var sa = Math.sqrt(a), s2 = a * SD * SD + 1 - a, lw = [], m = -1e300, j;
    for (j = 0; j < 8; j++){ var l = -((x - sa * C[j][0]) * (x - sa * C[j][0]) + (y - sa * C[j][1]) * (y - sa * C[j][1])) / (2 * s2); lw.push(l); if (l > m) m = l; }
    var z = 0, hx = 0, hy = 0, g = sa * SD * SD / s2;
    for (j = 0; j < 8; j++){ var w = Math.exp(lw[j] - m); z += w; hx += w * (C[j][0] + g * (x - sa * C[j][0])); hy += w * (C[j][1] + g * (y - sa * C[j][1])); }
    return [hx / z, hy / z];
  }
  function run(K){
    var ts = [], res = [], paths = [], p;
    for (i = 0; i <= K; i++) ts.push(Math.round(T - i * T / K));
    for (p = 0; p < NP; p++){
      var x = P[p][0], y = P[p][1], path = [[x, y]];
      for (i = 0; i < K; i++){
        var a = ab(ts[i]), a2 = ab(ts[i + 1]), h = x0hat(x, y, a);
        if (a2 >= 1){ x = h[0]; y = h[1]; }
        else { var ex = (x - Math.sqrt(a) * h[0]) / Math.sqrt(1 - a), ey = (y - Math.sqrt(a) * h[1]) / Math.sqrt(1 - a);
          x = Math.sqrt(a2) * h[0] + Math.sqrt(1 - a2) * ex; y = Math.sqrt(a2) * h[1] + Math.sqrt(1 - a2) * ey; }
        path.push([x, y]);
      }
      var best = 1e9; for (var j = 0; j < 8; j++){ var d = Math.hypot(x - C[j][0], y - C[j][1]); if (d < best) best = d; }
      res.push([x, y, best < HIT]); if (p < NPATH) paths.push(path);
    }
    return {pts: res, paths: paths, hits: res.filter(function(q){ return q[2]; }).length};
  }
  var cache = {}; function get(K){ return cache[K] || (cache[K] = run(K)); }
  var X0 = 30, X1 = 330, Y0 = 34, Y1 = 334;
  function sx(x){ return X0 + (x + 3) / 6 * (X1 - X0); } function sy(y){ return Y1 - (y + 3) / 6 * (Y1 - Y0); }
  function el(tag, at, txt, par){ var e = document.createElementNS(NS, tag); for (var a in at) e.setAttribute(a, at[a]); if (txt != null) e.textContent = txt; (par || svg).appendChild(e); return e; }
  el('rect', {x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, 'class': 'frame'});
  el('text', {x: 8, y: 16, 'class': 'tm'}, 'Computed from the toy blobs, not a trained network');
  for (k = 0; k < 8; k++) el('circle', {cx: sx(C[k][0]), cy: sy(C[k][1]), r: HIT / 6 * (X1 - X0), 'class': 'gc-blob'});
  el('circle', {cx: sx(0), cy: sy(0), r: 4, 'class': 'c-ink'});
  var gP = el('g', {}), gD = el('g', {}), dots = [], lines = [];
  for (i = 0; i < NPATH; i++) lines.push(el('polyline', {'class': 'gc-path'}, null, gP));
  for (i = 0; i < NP; i++) dots.push(el('circle', {r: 3.4}, null, gD));
  el('circle', {cx: 40, cy: 350, r: 5, 'class': 'c-o'}); el('text', {x: 50, y: 355, 'class': 'ts'}, 'on a blob');
  el('circle', {cx: 150, cy: 350, r: 5, 'class': 'gc-off'}); el('text', {x: 160, y: 355, 'class': 'ts'}, 'between blobs (a blur)');
  // the centre dot is named in the legend, so no label sits over the moving samples
  el('circle', {cx: 40, cy: 374, r: 4, 'class': 'c-ink'}); el('text', {x: 50, y: 379, 'class': 'ts'}, 'the average of all blobs');
  var cur = null, anim = 0;
  function place(A, B, f){
    for (var p = 0; p < NP; p++){
      var x = A ? A.pts[p][0] + (B.pts[p][0] - A.pts[p][0]) * f : B.pts[p][0], y = A ? A.pts[p][1] + (B.pts[p][1] - A.pts[p][1]) * f : B.pts[p][1];
      dots[p].setAttribute('cx', sx(x).toFixed(1)); dots[p].setAttribute('cy', sy(y).toFixed(1));
      dots[p].setAttribute('class', (f >= 1 ? B.pts[p][2] : (A ? A.pts[p][2] : B.pts[p][2])) ? 'c-o' : 'gc-off');
    }
  }
  function draw(){
    var K = STOPS[+sl.value], B = get(K), A = cur, t0 = performance.now(), my = ++anim;
    for (i = 0; i < NPATH; i++) lines[i].setAttribute('points', B.paths[i].map(function(q){ return sx(q[0]).toFixed(1) + ',' + sy(q[1]).toFixed(1); }).join(' '));
    function frame(now){ if (my !== anim) return; var f = Math.min(1, (now - t0) / 600); f = f < 1 ? 1 - Math.pow(1 - f, 3) : 1; place(A, B, f); if (f < 1) requestAnimationFrame(frame); }
    if (A) requestAnimationFrame(frame); else place(null, B, 1);
    cur = B;
    out.textContent = K + (K === 1 ? ' network call: ' : ' network calls: ') + B.hits + ' of 300 dots land\u00a0on\u00a0a\u00a0blob' + (K === 1 ? ', and the rest land on the average of the blobs, as a blur.' : '.');
    var kv = document.getElementById('gcKv'); if (kv) kv.textContent = K;
    sl.setAttribute('aria-valuetext', K + (K === 1 ? ' network call' : ' network calls'));
    svg.setAttribute('aria-label', 'A square plot with 8 grey blobs on a ring, the toy data. 300 dots start as random noise and are denoised with ' + K + (K === 1 ? ' network call' : ' network calls') + '; ' + B.hits + ' of the 300 dots land on a blob and are orange, dots left between blobs are hollow. Thin purple lines trace 28 of the paths');
  }
  sl.addEventListener('input', draw);
  draw();
  var wtDemo = document.getElementById('gcDemo');
  if (wtDemo && sl) wtDemo.wtStep = function (ordinal) {
    var lo = +sl.min || 0, hi = +sl.max || lo, stepN = +sl.step || 1;
    sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    draw();
  };
})();

