
/* Figure 4: mixer. Sources: the Figure 9 unmixing tool's s1/s2 (script below, every 5th sample, 80 points). Mic traces redraw live from the four sliders; each panel uses one fixed scale, so a weight of 0 flattens its voice. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var S1 = [-0.017, 0.001, -0.005, -0.008, -0.110, -2.888, -0.945, 0.086, 0.905, 0.005, -0.006, 0.010, -0.001, 0.004, 0.606, -0.789, 3.044, -1.284, 1.214, 0.002, -0.002, 0.000, 0.006, -0.395, 1.751, -1.284, 0.495, -0.119, -0.004, -0.002, -0.008, -0.010, -0.014, 0.034, 0.290, 0.523, -2.237, -1.383, -0.046, 0.004, 0.018, 0.006, -0.001, -0.015, 0.679, -2.556, 5.160, 0.354, -0.268, -0.005, 0.013, 0.007, 0.004, -0.001, -0.226, -0.627, 4.980, -2.041, -0.242, 0.011, -0.010, -0.002, 0.384, 0.730, -0.574, -3.878, -0.288, 0.099, 0.007, -0.004, -0.013, 0.004, 0.008, 0.002, 0.393, -2.284, -1.301, 2.919, 0.868, 0.012];
  var S2 = [0.000, -0.657, 2.099, -0.438, 0.693, -0.291, 0.132, -0.263, 0.054, -0.072, 0.000, 1.569, -0.010, -0.647, -0.005, 0.295, -0.005, -0.125, -0.003, 0.055, -0.000, -2.444, -0.652, 0.441, 0.694, -0.005, -0.301, -0.079, 0.054, 0.085, -0.000, 2.703, 2.100, 0.854, 0.316, 0.193, 0.077, -0.030, -0.053, -0.034, -0.036, -0.702, 2.067, -0.445, 0.703, -0.281, 0.137, -0.261, 0.054, -0.071, 0.000, 1.569, -0.010, -0.647, -0.005, 0.295, -0.005, -0.125, -0.003, 0.055, 0.000, -2.444, -0.652, 0.441, 0.694, -0.005, -0.301, -0.079, 0.054, 0.085, -0.000, 2.703, 2.100, 0.854, 0.316, 0.193, 0.077, -0.030, -0.053, -0.034];
  var N = S1.length;
  var srcSvg = document.getElementById('mixSrcSvg'), micSvg = document.getElementById('mixMicSvg');
  function el(n, at) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); return e; }
  function plate(svgEl, id, W, H2) { var defs = el('defs', {}), grad = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }); grad.appendChild(el('stop', { offset: '0%', style: 'stop-color:var(--fig-panel)' })); grad.appendChild(el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' })); defs.appendChild(grad); svgEl.appendChild(defs); svgEl.appendChild(el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' })); var root = el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }); svgEl.appendChild(root); return root; }
  function text(x, y, s, cls) { var t = el('text', { x: x, y: y, 'class': cls }); t.textContent = s; return t; }
  function zeroLine(svg, cy) { svg.appendChild(el('line', { x1: 8, y1: cy, x2: 372, y2: cy, 'class': 'mtd-zero' })); }
  function tracePts(a, b, scale, cy) {
    var pts = [];
    for (var i = 0; i < N; i++) pts.push((8 + 364 * i / (N - 1)).toFixed(1) + ',' + (cy - 22 * (a * S1[i] + b * S2[i]) / scale).toFixed(1));
    return pts.join(' ');
  }
  var srcRoot = plate(srcSvg, 'f4-src-plate', 380, 248), micRoot = plate(micSvg, 'f4-mic-plate', 380, 248);
  zeroLine(srcRoot, 42); zeroLine(srcRoot, 106);
  srcRoot.appendChild(text(8, 16, 'voice 1', 'tl-lab m1'));
  srcRoot.appendChild(text(8, 80, 'voice 2', 'tl-lab m2'));
  srcRoot.appendChild(el('polyline', { points: tracePts(1, 0, 5.5, 42), 'class': 'tl-tr m1' }));
  srcRoot.appendChild(el('polyline', { points: tracePts(0, 1, 5.5, 106), 'class': 'tl-tr m2' }));
  zeroLine(micRoot, 42); zeroLine(micRoot, 106);
  micRoot.appendChild(text(8, 16, 'mic 1', 'tl-lab'));
  micRoot.appendChild(text(8, 80, 'mic 2', 'tl-lab'));
  var mic1 = el('polyline', { 'class': 'tl-tr' }), mic2 = el('polyline', { 'class': 'tl-tr' });
  micRoot.appendChild(mic1); micRoot.appendChild(mic2);
  var ids = ['mixA11', 'mixA12', 'mixA21', 'mixA22'];
  function draw() {
    var a = ids.map(function (id) { return +document.getElementById(id).value; });
    mic1.setAttribute('points', tracePts(a[0], a[1], 22, 42));
    mic2.setAttribute('points', tracePts(a[2], a[3], 22, 106));
    ids.forEach(function (id) { document.getElementById(id + 'v').textContent = document.getElementById(id).value; });
    var mr=document.getElementById('mixRead'); if(mr){var v=ids.map(function(id){return document.getElementById(id).value;}); mr.textContent='Each slider runs 0 to 4. Mixing matrix rows are '+v[0]+', '+v[1]+' and '+v[2]+', '+v[3]+', so mic 1 is '+v[0]+' times voice 1 plus '+v[1]+' times voice 2.';}
  }
  ids.forEach(function (id) { document.getElementById(id).addEventListener('input', draw); });
  draw();
})();
