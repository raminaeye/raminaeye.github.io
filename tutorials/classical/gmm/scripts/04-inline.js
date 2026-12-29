
(function(){
  /* T1: EM on the geyser-shaped cloud. Parameters per round precomputed in the build (gmm.py, same steps as toys/toy_gmm_dump.py). */
  var svg = document.getElementById('gmmEmSvg'); if (!svg) return;
  var plate = document.getElementById('fig4-plate-content') || svg;
  var gFrame = SD.el('g', {id: 'fig4-plot-frame'}, plate);
  var gEll = SD.el('g', {id: 'fig4-component-ellipses'}, plate);
  var gPts = SD.el('g', {id: 'fig4-share-colored-points'}, plate);
  var gCtr = SD.el('g', {id: 'fig4-component-centers'}, plate);
  var gPips = SD.el('g', {id: 'fig4-round-pips'}, plate);
  var X = [[2.078, 55.005], [1.738, 53.503], [1.692, 52.515], [2.356, 55.322], [1.784, 52.307], [2.147, 57.681], [1.769, 55.582], [2.178, 54.836], [1.733, 47.64], [1.455, 44.593], [1.737, 44.914], [1.932, 48.056], [1.968, 55.86], [1.583, 41.218], [2.024, 54.734], [1.707, 46.622], [1.682, 49.645], [1.906, 60.815], [2.227, 54.817], [1.907, 51.804], [2.029, 55.605], [1.885, 48.29], [1.746, 62.451], [2.125, 59.706], [2.451, 51.476], [1.771, 59.181], [2.159, 55.405], [2.157, 53.962], [2.167, 54.632], [1.982, 62.883], [1.902, 56.115], [1.705, 55.703], [1.885, 51.828], [2.397, 59.917], [1.648, 47.755], [1.552, 58.554], [1.924, 52.464], [2.318, 61.881], [1.868, 53.21], [2.37, 53.622], [1.874, 52.657], [2.007, 56.932], [1.688, 53.925], [1.883, 54.939], [2.298, 61.384], [2.172, 54.864], [2.237, 53.133], [2.151, 54.967], [1.949, 47.928], [1.284, 45.764], [1.732, 53.337], [2.603, 55.887], [1.746, 50.448], [2.151, 56.122], [1.927, 54.035], [2.213, 58.845], [1.866, 49.339], [1.729, 55.199], [1.805, 56.428], [2.157, 60.323], [1.856, 55.492], [1.466, 54.361], [1.97, 48.801], [1.987, 43.337], [2.006, 45.432], [2.11, 50.365], [1.614, 55.725], [2.513, 61.834], [1.921, 54.641], [1.728, 54.129], [1.979, 61.02], [1.788, 54.724], [1.598, 51.578], [2.098, 61.886], [2.11, 60.29], [1.839, 51.198], [1.941, 51.931], [1.881, 52.946], [1.638, 47.453], [2.007, 64.063], [1.972, 49.225], [1.775, 62.716], [1.812, 53.861], [1.998, 45.351], [2.016, 54.871], [2.036, 50.877], [1.904, 52.047], [1.561, 48.936], [2.014, 62.318], [2.023, 56.598], [1.819, 52.586], [1.99, 58.453], [1.989, 54.17], [2.307, 61.44], [1.895, 57.099], [2.096, 47.426], [2.069, 60.294], [2.263, 57.964], [2.331, 59.548], [2.345, 52.497], [4.377, 72.511], [4.701, 82.954], [5.173, 91.258], [3.49, 73.147], [4.09, 84.912], [4.596, 79.916], [3.248, 70.16], [4.363, 81.555], [4.268, 78.525], [3.604, 74.853], [3.924, 79.011], [4.177, 70.134], [4.433, 79.627], [3.884, 74.071], [3.801, 74.015], [4.058, 81.181], [4.486, 82.133], [4.178, 92.166], [4.432, 85.328], [3.782, 79.932], [4.479, 77.231], [4.314, 79.504], [4.657, 78.243], [3.515, 79.895], [3.473, 75.869], [3.514, 60.497], [4.562, 88.001], [3.75, 72.975], [4.564, 86.782], [4.29, 80.289], [4.593, 80.222], [4.478, 83.313], [4.29, 73.737], [4.563, 75.883], [4.017, 72.375], [3.828, 79.97], [5.136, 90.316], [4.489, 77.21], [3.441, 82.301], [4.324, 81.503], [3.933, 80.511], [4.187, 78.386], [4.637, 87.125], [4.842, 79.95], [4.06, 76.673], [4.523, 69.082], [4.803, 85.776], [4.462, 84.012], [4.25, 81.296], [4.282, 78.778], [4.776, 89.065], [4.083, 79.656], [4.752, 76.173], [4.417, 83.039], [3.842, 77.935], [4.598, 79.589], [4.147, 77.647], [4.298, 78.673], [3.923, 70.445], [4.457, 74.864], [4.363, 75.37], [4.469, 89.15], [4.257, 76.388], [3.947, 79.999], [5.101, 82.744], [4.18, 78.454], [4.221, 73.727], [3.677, 72.53], [4.214, 87.688], [5.04, 86.472], [4.544, 81.55], [4.589, 91.716], [3.71, 76.457], [4.833, 80.234], [4.142, 85.768], [3.964, 74.873], [4.281, 81.756], [4.445, 81.283], [4.231, 78.208], [4.308, 81.24], [5.057, 83.001], [4.429, 83.551], [4.128, 69.879], [3.441, 68.335], [4.708, 85.12], [3.665, 79.119], [3.991, 77.779], [5.219, 83.796], [4.063, 81.31], [4.065, 72.977], [3.858, 78.952], [3.913, 80.711], [4.882, 86.661], [4.331, 86.514], [4.348, 83.089], [4.108, 77.671], [3.548, 72.217], [4.378, 84.768], [4.696, 81.288], [3.703, 69.61], [4.472, 81.048], [4.596, 77.726], [3.908, 81.276], [4.415, 74.407], [3.711, 82.804], [4.76, 88.08], [4.411, 88.064], [3.846, 78.238], [4.704, 95.223], [4.362, 89.532], [3.737, 81.001], [4.579, 77.692], [4.451, 72.478], [3.991, 82.035], [4.045, 76.995], [4.1, 79.709], [4.04, 75.04], [3.653, 73.853], [4.605, 79.701], [4.02, 70.824], [3.833, 76.111], [4.273, 85.126], [4.299, 88.998], [4.29, 82.321], [4.37, 75.469], [4.486, 79.064], [3.906, 79.728], [4.3, 79.387], [4.154, 85.761], [3.681, 79.783], [4.036, 83.921], [3.947, 69.163], [3.962, 86.651], [3.836, 73.48], [4.227, 73.219], [3.895, 75.164], [4.139, 83.508], [4.035, 82.607], [3.425, 72.747], [4.529, 91.171], [4.334, 81.464], [4.347, 80.959], [4.282, 91.461], [3.654, 70.666], [4.32, 71.984], [4.109, 84.933], [3.918, 71.661], [3.554, 88.377], [4.015, 83.171], [4.109, 86.254], [3.712, 78.304], [4.612, 74.121], [4.308, 84.928], [3.467, 74.8], [4.217, 77.638], [4.251, 79.497], [4.07, 73.27], [4.751, 79.754], [4.595, 91.202], [4.136, 75.403], [3.925, 76.362], [3.919, 79.659], [4.375, 83.638], [4.281, 81.502], [3.83, 75.647], [4.061, 78.582], [4.341, 81.403], [4.073, 71.825], [3.834, 71.95], [3.509, 78.256], [4.37, 80.547], [4.12, 79.056]], TR = [{"w": [0.5, 0.5], "M": [[-0.2, 0.0], [0.2, 0.0]], "S": [[[0.5, 0.0], [0.0, 0.5]], [[0.5, 0.0], [0.0, 0.5]]], "ll": -845.29}, {"w": [0.4965, 0.5035], "M": [[-0.3739, -0.3478], [0.3688, 0.343]], "S": [[[1.00123, 0.94475], [0.94475, 1.02272]], [[0.72492, 0.65847], [0.65847, 0.74068]]], "ll": -497.59}, {"w": [0.4999, 0.5001], "M": [[-0.4331, -0.4053], [0.4329, 0.4051]], "S": [[[0.99776, 0.9514], [0.9514, 1.03269]], [[0.62739, 0.55557], [0.55557, 0.63908]]], "ll": -493.72}, {"w": [0.5054, 0.4946], "M": [[-0.518, -0.4868], [0.5294, 0.4974]], "S": [[[0.95423, 0.91775], [0.91775, 1.0031]], [[0.49234, 0.41925], [0.41925, 0.5073]]], "ll": -484.21}, {"w": [0.5088, 0.4912], "M": [[-0.6328, -0.5949], [0.6556, 0.6163]], "S": [[[0.86753, 0.83918], [0.83918, 0.92865]], [[0.29262, 0.22776], [0.22776, 0.32745]]], "ll": -456.87}, {"w": [0.4909, 0.5091], "M": [[-0.7797, -0.733], [0.7518, 0.7067]], "S": [[[0.71463, 0.69302], [0.69302, 0.78749]], [[0.12378, 0.07391], [0.07391, 0.18742]]], "ll": -418.35}, {"w": [0.4532, 0.5468], "M": [[-0.927, -0.8781], [0.7684, 0.7279]], "S": [[[0.51315, 0.49619], [0.49619, 0.59538]], [[0.10074, 0.05341], [0.05341, 0.16637]]], "ll": -404.89}, {"w": [0.4199, 0.5801], "M": [[-1.0573, -1.0088], [0.7654, 0.7303]], "S": [[[0.31484, 0.29854], [0.29854, 0.39881]], [[0.10098, 0.05414], [0.05414, 0.16521]]], "ll": -387.68}, {"w": [0.3891, 0.6109], "M": [[-1.1739, -1.1269], [0.7477, 0.7177]], "S": [[[0.14684, 0.12856], [0.12856, 0.22683]], [[0.10661, 0.05942], [0.05942, 0.16856]]], "ll": -357.78}, {"w": [0.3697, 0.6303], "M": [[-1.2439, -1.1939], [0.7297, 0.7004]], "S": [[[0.05416, 0.03936], [0.03936, 0.13944]], [[0.11463, 0.06837], [0.06837, 0.17811]]], "ll": -331.42}, {"w": [0.3676, 0.6324], "M": [[-1.2509, -1.2002], [0.7273, 0.6978]], "S": [[[0.04571, 0.03183], [0.03183, 0.13265]], [[0.11612, 0.07005], [0.07005, 0.1799]]], "ll": -330.66}], MU0 = [3.37673, 70.29251], SD0 = [1.1375, 13.42456];
  var PX = 40, PY = 6, PW = 254, PH = 254, XL = [0.8, 5.8], YL = [34, 104];
  function sx(m){ return PX + (m - XL[0]) / (XL[1] - XL[0]) * PW; }
  function sy(m){ return PY + (YL[1] - m) / (YL[1] - YL[0]) * PH; }
  SD.el('rect', {x: PX, y: PY, width: PW, height: PH, style: 'fill:var(--fig-panel);stroke:var(--fig-border)'}, gFrame);
  [1, 2, 3, 4, 5].forEach(function(v){ SD.txt(String(v), {x: sx(v), y: PY + PH + 16, 'text-anchor': 'middle', style: 'font-size:11.7px;font-weight:400;fill:var(--fig-ink)'}, gFrame); });
  [50, 70, 90].forEach(function(v){ SD.txt(String(v), {x: PX - 5, y: sy(v) + 4, 'text-anchor': 'end', style: 'font-size:11.7px;font-weight:400;fill:var(--fig-ink)'}, gFrame); });
  SD.txt('eruption, minutes', {x: PX + PW / 2, y: PY + PH + 32, 'text-anchor': 'middle', style: 'font-size:11.7px;font-weight:400;fill:var(--fig-muted)'}, gFrame);
  SD.txt('wait, minutes', {x: 0, y: 0, transform: 'translate(13,' + (PY + PH / 2) + ') rotate(-90)', 'text-anchor': 'middle', style: 'font-size:11.7px;font-weight:400;fill:var(--fig-muted)'}, gFrame);
  var cp = SD.el('clipPath', {id: 'f4-clip'}, SD.el('defs', {}, plate)); SD.el('rect', {x: PX, y: PY, width: PW, height: PH}, cp);
  var gE = SD.el('g', {'clip-path': 'url(#f4-clip)'}, gEll);
  var pts = X.map(function(p){ return SD.el('circle', {cx: sx(p[0]).toFixed(1), cy: sy(p[1]).toFixed(1), r: 3.1}, gPts); });
  var ells = [SD.el('path', {style: 'fill:var(--fig-blue);fill-opacity:.08;stroke:var(--fig-blue);stroke-width:1.6px'}, gE), SD.el('path', {style: 'fill:var(--fig-amber);fill-opacity:.08;stroke:var(--fig-amber);stroke-width:1.6px'}, gE)];
  var ctr = [SD.el('circle', {r: 5, style: 'fill:var(--fig-blue);stroke:var(--fig-bg);stroke-width:1.5px'}, gCtr), SD.el('circle', {r: 5, style: 'fill:var(--fig-amber);stroke:var(--fig-bg);stroke-width:1.5px'}, gCtr)];
  var pips = []; for (var k = 0; k < 10; k++) pips.push(SD.el('circle', {cx: 60 + k * 20, cy: 318, r: 6}, gPips));
  function pdf(z, m, S){ var a = S[0][0], b = S[0][1], d = S[1][1], det = a * d - b * b, u = z[0] - m[0], v = z[1] - m[1];
    return Math.exp(-0.5 * (d * u * u - 2 * b * u * v + a * v * v) / det) / (2 * Math.PI * Math.sqrt(det)); }
  function ellipse(m, S){ var a = S[0][0], b = S[0][1], d = S[1][1], tr = (a + d) / 2, q = Math.sqrt(Math.max(0, tr * tr - (a * d - b * b)));
    var l1 = tr + q, l2 = tr - q, ang = Math.abs(b) < 1e-12 ? (a >= d ? 0 : Math.PI / 2) : Math.atan2(l1 - a, b), out = '';
    for (var j = 0; j <= 48; j++) { var t = 2 * Math.PI * j / 48, u = 2 * Math.sqrt(l1) * Math.cos(t), v = 2 * Math.sqrt(Math.max(l2, 1e-9)) * Math.sin(t);
      var zx = m[0] + u * Math.cos(ang) - v * Math.sin(ang), zy = m[1] + u * Math.sin(ang) + v * Math.cos(ang);
      out += (j ? ' L' : 'M') + sx(MU0[0] + SD0[0] * zx).toFixed(1) + ',' + sy(MU0[1] + SD0[1] * zy).toFixed(1); }
    return out + ' Z'; }
  function tokenRgb(name){ var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); if (v.charAt(0) === '#') { var n = parseInt(v.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; } var m = v.match(/[0-9.]+/g); return m ? m.slice(0, 3).map(Number) : [0, 0, 0]; }
  function mix(r){ var b = tokenRgb('--fig-blue'), o = tokenRgb('--fig-amber'); return 'rgb(' + b.map(function(c, i){ return Math.round((1 - r) * c + r * o[i]); }).join(',') + ')'; }
  var Z = X.map(function(p){ return [(p[0] - MU0[0]) / SD0[0], (p[1] - MU0[1]) / SD0[1]]; });
  var S = 0, MAX = 19, timer = null, playing = false, card = document.getElementById('gmmEqT1'), lines = card.querySelectorAll('[data-eqline]');
  function draw(){
    var k = Math.floor(S / 2), mDone = S % 2 === 1, th = mDone ? k + 1 : k, P = TR[k], Q = TR[th];
    for (var i = 0; i < Z.length; i++) { var a = P.w[0] * pdf(Z[i], P.M[0], P.S[0]), b = P.w[1] * pdf(Z[i], P.M[1], P.S[1]); pts[i].setAttribute('style', 'fill:' + mix(b / (a + b))); }
    for (var c = 0; c < 2; c++) { ells[c].setAttribute('d', ellipse(Q.M[c], Q.S[c])); ctr[c].setAttribute('cx', sx(MU0[0] + SD0[0] * Q.M[c][0])); ctr[c].setAttribute('cy', sy(MU0[1] + SD0[1] * Q.M[c][1])); }
    for (var j = 0; j < 10; j++) pips[j].setAttribute('style', j < th ? 'fill:var(--fig-ink)' : (j === th && !mDone ? 'fill:var(--fig-bg);stroke:var(--fig-ink);stroke-width:2px' : 'fill:var(--fig-grid)'));
    card.querySelectorAll('[data-eqline]').forEach(function(l){ var ix = +l.getAttribute('data-eqline'); l.classList.toggle('eq-active', mDone ? ix > 0 : ix === 0); });
    var out = document.getElementById('gmOut');
    if (out) {
      var ctrTxt = Q.M.map(function(m){ return (MU0[0] + SD0[0] * m[0]).toFixed(2) + ' and ' + (MU0[1] + SD0[1] * m[1]).toFixed(1); });
      out.innerHTML = 'Round ' + (k + 1) + ' of 10, ' + (mDone
        ? 'M step: centers, ellipses and weights refit from the shares'
        : 'E step: every point recolored by its shares')
        + (S >= MAX ? '. Finished after round 10.' : '')
        + '<br>Weights blue <strong>' + Q.w[0].toFixed(2) + '</strong>, orange <strong>' + Q.w[1].toFixed(2) + '</strong>'
        + '. Centers in minutes, eruption and wait, blue <strong>' + ctrTxt[0] + '</strong>, orange <strong>' + ctrTxt[1] + '</strong>'
        + '. Log-likelihood <strong>' + Q.ll.toFixed(0) + '</strong>.';
    }
    document.getElementById('gmPrev').disabled = S === 0; document.getElementById('gmStep').disabled = S === MAX;
  }
  function stop(){ var was = playing; if (timer) { clearInterval(timer); timer = null; } playing = false; document.getElementById('gmPlay').textContent = 'Play'; var o = document.getElementById('gmOut'); if (o) o.setAttribute('aria-live', 'polite'); if (was) draw(); }
  document.getElementById('gmStep').addEventListener('click', function(){ stop(); if (S < MAX) { S++; draw(); } });
  document.getElementById('gmPrev').addEventListener('click', function(){ stop(); if (S > 0) { S--; draw(); } });
  document.getElementById('gmReset').addEventListener('click', function(){ stop(); S = 0; draw(); });
  document.getElementById('gmPlay').addEventListener('click', function(){
    if (timer) { stop(); return; }
    /* Play shows every state Step shows, E step and M step in order. The first
       step lands at once, then each text state holds 2000 ms, so a full run
       from rest takes about 36 s for the remaining 18 steps. */
    playing = true; this.textContent = 'Pause';
    var o = document.getElementById('gmOut'); if (o) o.setAttribute('aria-live', 'off');
    if (S >= MAX) { S = 0; draw(); } else { S = Math.min(MAX, S + 1); draw(); if (S >= MAX) { stop(); return; } }
    timer = setInterval(function(){ if (S >= MAX) { stop(); return; } S = Math.min(MAX, S + 1); draw(); if (S >= MAX) stop(); }, 2000);
  });
  var demoEl = document.getElementById('gmmEmDemo');
  if (demoEl) demoEl.wtStep = function(ordinal){
    if (timer) { clearInterval(timer); timer = null; }
    playing = false; document.getElementById('gmPlay').textContent = 'Play';
    var o = document.getElementById('gmOut'); if (o) o.setAttribute('aria-live', 'polite');
    S = Math.max(0, Math.min(MAX, Math.round(+ordinal || 0))); draw();
  };
  new MutationObserver(function(){ draw(); }).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  draw();
})();
(function(){
  /* T2: hard vs soft. Bumps at -1 and +1, equal weights; each drawn scaled to the same peak height. */
  var svg = document.getElementById('gmmHardSvg'); if (!svg) return;
  var plate = document.getElementById('fig5-plate-content') || svg;
  var gBumps = SD.el('g', {id: 'fig5-equal-weight-bumps'}, plate);
  var gProbe = SD.el('g', {id: 'fig5-probe-point'}, plate);
  var gBar = SD.el('g', {id: 'fig5-share-bar'}, plate);
  var sp = document.getElementById('gmSpread'), P = 0.2, LO = -2.6, HI = 2.6, BASE = 120;
  function sx(v){ return 10 + (v - LO) / (HI - LO) * 280; }
  var cb = SD.el('path', {style: 'fill:var(--fig-blue);fill-opacity:.12;stroke:var(--fig-blue);stroke-width:1.6px'}, gBumps);
  var co = SD.el('path', {style: 'fill:var(--fig-amber);fill-opacity:.12;stroke:var(--fig-amber);stroke-width:1.6px'}, gBumps);
  SD.el('line', {x1: 10, y1: BASE, x2: 290, y2: BASE, style: 'stroke:var(--fig-muted);stroke-width:1.2px'}, gBumps);
  [-1, 0, 1].forEach(function(v){ SD.txt(String(v).replace('-', '−'), {x: sx(v), y: BASE + 18, 'text-anchor': 'middle', style: 'font-size:11.7px;font-weight:400;fill:var(--fig-ink)'}, gBumps); });
  var probe = SD.el('circle', {cy: BASE, r: 8, style: 'fill:var(--fig-ink);stroke:var(--fig-bg);stroke-width:2px;cursor:grab'}, gProbe);
  var hb = SD.el('line', {style: 'stroke:var(--fig-blue);stroke-width:2.4px'}, gProbe), ho = SD.el('line', {style: 'stroke:var(--fig-amber);stroke-width:2.4px'}, gProbe);
  SD.txt('shares of the probe point', {x: 150, y: 158, 'text-anchor': 'middle', style: 'font-size:11.7px;font-weight:400;fill:var(--fig-ink)'}, gBar);
  var bb = SD.el('rect', {x: 20, y: 164, height: 26, style: 'fill:var(--fig-blue)'}, gBar), bo = SD.el('rect', {y: 164, height: 26, style: 'fill:var(--fig-amber)'}, gBar);
  var tb = SD.txt('', {y: 182, 'text-anchor': 'middle', style: 'font-size:11.7px;font-weight:400;fill:var(--fig-bg)'}, gBar), to = SD.txt('', {y: 182, 'text-anchor': 'middle', style: 'font-size:11.7px;font-weight:400;fill:var(--fig-bg)'}, gBar);
  function bump(m, s){ var d = ''; for (var k = 0; k <= 160; k++) { var v = LO + k * (HI - LO) / 160; d += (k ? ' L' : 'M') + sx(v).toFixed(1) + ',' + (BASE - 96 * Math.exp(-0.5 * Math.pow((v - m) / s, 2))).toFixed(1); } return d + ' L' + sx(HI).toFixed(1) + ',' + BASE + ' L' + sx(LO).toFixed(1) + ',' + BASE + ' Z'; }
  function draw(){
    var s = +sp.value, r = 1 / (1 + Math.exp(-2 * P / (s * s)));
    cb.setAttribute('d', bump(-1, s)); co.setAttribute('d', bump(1, s));
    var x = sx(P), yb = BASE - 96 * Math.exp(-0.5 * Math.pow((P + 1) / s, 2)), yo = BASE - 96 * Math.exp(-0.5 * Math.pow((P - 1) / s, 2));
    probe.setAttribute('cx', x); hb.setAttribute('x1', x - 4); hb.setAttribute('x2', x - 4); hb.setAttribute('y1', BASE); hb.setAttribute('y2', yb);
    ho.setAttribute('x1', x + 4); ho.setAttribute('x2', x + 4); ho.setAttribute('y1', BASE); ho.setAttribute('y2', yo);
    var wb = 260 * (1 - r); bb.setAttribute('width', wb.toFixed(1)); bo.setAttribute('x', (20 + wb).toFixed(1)); bo.setAttribute('width', (260 - wb).toFixed(1));
    var pb = Math.round(100 * (1 - r)), po = 100 - pb;
    tb.textContent = pb + '%'; tb.setAttribute('x', Math.max(38, Math.min(262, 20 + wb / 2)));
    to.textContent = po + '%'; to.setAttribute('x', Math.max(38, Math.min(262, 20 + wb + (260 - wb) / 2)));
    var out = document.getElementById('gmHardOut');
    if (out) out.innerHTML = 'Standard deviation <strong>' + s.toFixed(2) + '</strong>. Probe at <strong>' + P.toFixed(2) + '</strong>, centers at minus 1 and plus 1, equal weights. Blue share <strong>' + pb + ' percent</strong>, orange share <strong>' + po + ' percent</strong>.';
    var val = document.getElementById('gmSpreadVal'); if (val) val.textContent = s.toFixed(2);
    sp.setAttribute('aria-valuetext', s.toFixed(2));
    svg.setAttribute('aria-label', 'Two bumps at minus 1 and plus 1 with equal weights and standard deviation ' + s.toFixed(2) + '. Probe at ' + P.toFixed(2) + ' with blue share ' + pb + ' percent and orange share ' + po + ' percent. Drag the dark point, or focus the plot and use the arrow keys to move it.');
    svg.setAttribute('aria-valuenow', P.toFixed(2));
    svg.setAttribute('aria-valuetext', 'probe at ' + P.toFixed(2) + ', blue share ' + pb + ' percent, orange share ' + po + ' percent');

  }
  function setP(e){ var b = svg.getBoundingClientRect(), vx = ((e.clientX - b.left) / b.width * 640 - 20) / 2; P = Math.round(Math.max(-2, Math.min(2, LO + (vx - 10) / 280 * (HI - LO))) * 20) / 20; draw(); }
  var drag = false;
  svg.addEventListener('pointerdown', function(e){ drag = true; svg.setPointerCapture(e.pointerId); setP(e); });
  svg.addEventListener('pointermove', function(e){ if (drag) setP(e); });
  svg.addEventListener('pointerup', function(){ drag = false; }); svg.addEventListener('pointercancel', function(){ drag = false; });
  svg.addEventListener('keydown', function(e){
    var step = e.shiftKey ? 0.25 : 0.05;
    if (e.key === 'ArrowRight') { P = Math.min(2, Math.round((P + step) * 20) / 20); draw(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { P = Math.max(-2, Math.round((P - step) * 20) / 20); draw(); e.preventDefault(); }
    else if (e.key === 'Home') { P = -2; draw(); e.preventDefault(); }
    else if (e.key === 'End') { P = 2; draw(); e.preventDefault(); }
  });
  var demoEl = document.getElementById('gmmHardDemo');
  if (demoEl) demoEl.wtStep = function(ordinal){
    var stages = [1, 0.75, 0.5, 0.25, 0.05];
    var ix = Math.max(0, Math.min(stages.length - 1, Math.round(+ordinal || 0)));
    P = 0.2; sp.value = String(stages[ix]); draw();
  };
  sp.addEventListener('input', draw);
  new MutationObserver(function(){ draw(); }).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  draw();
})();
