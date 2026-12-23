
/* Figure 2: cloud. One mixed cloud; the shape slider stretches its parallelogram. Red arrows are the PCA directions from the cloud's own spread; blue and brown-orange arrows are the parallelogram's edges. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('cloudSvg');
  var slider = document.getElementById('cloudShape');
  var pcaBtn = document.getElementById('cloudPca'), icaBtn = document.getElementById('cloudIca');
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var rnd = mulberry32(7), PTS = [];
  for (var i = 0; i < 150; i++) PTS.push([rnd() * 2 - 1, rnd() * 2 - 1]);
  function el(n, at) { var e = document.createElementNS(NS, n); for (var k in at) e.setAttribute(k, at[k]); return e; }
  function plate(svgEl, id, W, H2) { var defs = el('defs', {}), grad = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }); grad.appendChild(el('stop', { offset: '0%', style: 'stop-color:var(--fig-panel)' })); grad.appendChild(el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' })); defs.appendChild(grad); svgEl.appendChild(defs); svgEl.appendChild(el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' })); var root = el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }); svgEl.appendChild(root); return root; }
  function text(x, y, s, cls) { var t = el('text', { x: x, y: y, 'class': cls }); t.textContent = s; return t; }
  function marker(id, fill) {
    var m = el('marker', { id: id, markerWidth: 7, markerHeight: 7, refX: 5, refY: 2.5, orient: 'auto-start-reverse' });
    m.appendChild(el('path', { d: 'M0,0 L6,2.5 L0,5 Z', style: 'fill:' + fill + ';stroke:none' }));
    return m;
  }
  var defs = el('defs', {});
  defs.appendChild(marker('f2-arr-r', 'var(--fig-rose)'));
  defs.appendChild(marker('f2-arr-b', 'var(--fig-blue)'));
  defs.appendChild(marker('f2-arr-o', 'var(--fig-amber)'));
  var root = plate(svg, 'f2-plate', 340, 569);
  svg.appendChild(defs);
  var ptsG = el('g', {}), pcaG = el('g', {}), icaG = el('g', {}), pcaLabG = el('g', {}), icaLabG = el('g', {});
  root.appendChild(ptsG); root.appendChild(pcaG); root.appendChild(icaG); root.appendChild(pcaLabG); root.appendChild(icaLabG);
  var CX = 170, CY = 150;
  var mode = 'both';
  var pcaLab = null, icaLab = null;
  function draw() {
    var s = +slider.value / 100;
    var between = (90 - 84 * s) * Math.PI / 180;
    var a1 = 45 * Math.PI / 180, a2 = a1 - between;
    var e1 = [Math.cos(a1), Math.sin(a1)], e2 = [Math.cos(a2), Math.sin(a2)];
    var P = PTS.map(function (q) { return [q[0] * e1[0] + q[1] * e2[0], q[0] * e1[1] + q[1] * e2[1]]; });
    var mx = 0, my = 0;
    P.forEach(function (p) { mx = Math.max(mx, Math.abs(p[0])); my = Math.max(my, Math.abs(p[1])); });
    var sc = Math.min(150 / mx, 130 / my);
    function X(x) { return (CX + x * sc).toFixed(1); }
    function Y(y) { return (CY - y * sc).toFixed(1); }
    while (ptsG.firstChild) ptsG.removeChild(ptsG.firstChild);
    P.forEach(function (p) { ptsG.appendChild(el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 1.6, 'class': 'ica-gpt' })); });
    var cxx = 0, cxy = 0, cyy = 0;
    P.forEach(function (p) { cxx += p[0] * p[0]; cxy += p[0] * p[1]; cyy += p[1] * p[1]; });
    cxx /= P.length; cxy /= P.length; cyy /= P.length;
    var th = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
    var v = [Math.cos(th), Math.sin(th)];
    function reach(d) { var m = 0; P.forEach(function (p) { m = Math.max(m, Math.abs(p[0] * d[0] + p[1] * d[1])); }); return 0.88 * m; }
    function labPos(d, r, f, o) {
      var x = CX + d[0] * r * f * sc, y = CY - d[1] * r * f * sc;
      if (o) {
        var px = d[1], py = d[0];
        if (py < 0) { px = -px; py = -py; }
        x += px * o; y += py * o;
      }
      return [Math.min(Math.max(x, 24), 316), Math.min(Math.max(y, 16), 288)];
    }
    while (pcaG.firstChild) pcaG.removeChild(pcaG.firstChild);
    while (icaG.firstChild) icaG.removeChild(icaG.firstChild);
    while (pcaLabG.firstChild) pcaLabG.removeChild(pcaLabG.firstChild);
    while (icaLabG.firstChild) icaLabG.removeChild(icaLabG.firstChild);
    var r1 = reach(v);
    var pl = el('line', { x1: X(-v[0] * r1), y1: Y(-v[1] * r1), x2: X(v[0] * r1), y2: Y(v[1] * r1), 'class': 'mtd-s mtd-cr', style: 'stroke-width:2.6px', 'marker-start': 'url(#f2-arr-r)', 'marker-end': 'url(#f2-arr-r)' });
    pcaG.appendChild(pl);
    var pp = labPos([-v[0], -v[1]], r1, 1.18, 16);
    var plt = text(pp[0], pp[1], 'PCA', 'mtd-red');
    plt.setAttribute('style', 'font-size:14px;font-weight:400'); plt.setAttribute('text-anchor', 'middle');
    pcaLabG.appendChild(plt); pcaLab = plt;
    var rb = reach(e1), ro = reach(e2);
    icaG.appendChild(el('line', { x1: CX, y1: CY, x2: X(e1[0] * rb), y2: Y(e1[1] * rb), 'class': 'mtd-s mtd-c1', style: 'stroke-width:2.6px', 'marker-end': 'url(#f2-arr-b)' }));
    icaG.appendChild(el('line', { x1: CX, y1: CY, x2: X(e2[0] * ro), y2: Y(e2[1] * ro), 'class': 'mtd-s mtd-c2', style: 'stroke-width:2.6px', 'marker-end': 'url(#f2-arr-o)' }));
    var ip = labPos(e1, rb, 1.06);
    var ilt = text(ip[0], ip[1], 'ICA', '');
    ilt.setAttribute('style', 'font-size:14px;font-weight:400'); ilt.setAttribute('text-anchor', 'middle');
    icaLabG.appendChild(ilt); icaLab = ilt;
  }
  function applyMode() {
    pcaG.style.opacity = (mode === 'ica') ? 0.25 : 1;
    icaG.style.opacity = (mode === 'pca') ? 0.25 : 1;
    if (pcaLab) { pcaLab.style.opacity = 1; pcaLab.style.fill = (mode === 'ica') ? 'var(--fig-muted)' : ''; pcaLab.style.fontWeight = '400'; }
    if (icaLab) { icaLab.style.opacity = 1; icaLab.style.fill = (mode === 'pca') ? 'var(--fig-muted)' : ''; icaLab.style.fontWeight = '400'; }
    pcaBtn.setAttribute('aria-pressed', String(mode === 'pca'));
    icaBtn.setAttribute('aria-pressed', String(mode === 'ica'));
  }
  pcaBtn.addEventListener('click', function () { mode = (mode === 'pca') ? 'both' : 'pca'; applyMode(); cloudText(); });
  icaBtn.addEventListener('click', function () { mode = (mode === 'ica') ? 'both' : 'ica'; applyMode(); cloudText(); });
  var cval=document.getElementById('cloudShapeVal'), cread=document.getElementById('cloudRead');
  function cloudText(){ var v=+slider.value; if(cval)cval.textContent=String(v); if(cread)cread.textContent='Shape '+v+', edge angle '+Math.round(90-84*v/100)+' degrees, '+(mode==='both'?'both readings shown':mode==='pca'?'PCA reading lit, ICA dimmed':'ICA reading lit, PCA dimmed'); }
  slider.addEventListener('input', function(){draw();applyMode();cloudText();});
  draw(); applyMode(); cloudText();
})();
