
/* Figure 8: FastICA stepper. Steps from scratch/rev2_numbers.out (kurtosis form, start w = (1, 0)). */
(function () {
  var Z = [[1.4115, -0.0879, 0.0879, -1.4115], [-0.0879, -1.4115, 1.4115, 0.0879]], W = [[1, 0], [-0.9927, -0.1203], [0.9177, 0.3972], [-0.7721, -0.6355], [0.7497, 0.6618]], step = 0, NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('faSvg'), bars = document.getElementById('faBars'), lab = document.getElementById('faAng');
  var back = document.getElementById('faBack'), next = document.getElementById('faNext'), reset = document.getElementById('faReset');
  var dots = Array.prototype.slice.call(document.querySelectorAll('#faDemo .ps-dot'));
  var card = document.getElementById('eqFast');
  if (!svg || !bars) return;
  var C = 130, S = 90 / Math.SQRT2;
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function plate(svgEl, id, W, H2) { var defs = el('defs', {}), grad = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }); grad.appendChild(el('stop', { offset: '0%', style: 'stop-color:var(--fig-panel)' })); grad.appendChild(el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' })); defs.appendChild(grad); svgEl.appendChild(defs); svgEl.appendChild(el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' })); var root = el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }); svgEl.appendChild(root); return root; }
  function ang(w) { var a = Math.atan2(w[1], w[0]) * 180 / Math.PI; a = ((a % 180) + 180) % 180; return a; }
  function line(a, L, cls) { var r = a * Math.PI / 180; return el('line', { x1: C - L * Math.cos(r), y1: C + L * Math.sin(r), x2: C + L * Math.cos(r), y2: C - L * Math.sin(r), 'class': cls }); }
  function draw() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var root = plate(svg, 'f8-plate', 260, 640);
    root.appendChild(el('circle', { cx: C, cy: C, r: 90, 'class': 'mtd-guide', style: 'fill:none' }));
    root.appendChild(line(41.44, 122, 'fa-tgt2')); root.appendChild(line(131.44, 122, 'fa-tgt1'));
    for (var k = 0; k < step; k++) root.appendChild(line(ang(W[k]), 112, 'fa-old'));
    var w = W[step], a = ang(w), done = step === 4, r = a * Math.PI / 180;
    var ar = 30, p = 'M ' + (C + ar) + ' ' + C + ' A ' + ar + ' ' + ar + ' 0 0 0 ' + (C + ar * Math.cos(r)) + ' ' + (C - ar * Math.sin(r));
    if (a > 0.5) root.appendChild(el('path', { d: p, 'class': 'fa-arc' }));
    var mdefs = el('defs', {});
    [['fa-arr', 'var(--fig-ink)'], ['fa-arr-done', 'var(--fig-teal)']].forEach(function (q) { var mk = el('marker', { id: q[0], viewBox: '0 0 10 10', refX: 8.6, refY: 5, markerWidth: 12, markerHeight: 12, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }); mk.appendChild(el('path', { d: 'M 1 1.5 L 9 5 L 1 8.5 z', style: 'fill:' + q[1] + ';stroke:none' })); mdefs.appendChild(mk); });
    root.appendChild(mdefs);
    var wline = line(a, 118, 'fa-w' + (done ? ' done' : '')); wline.setAttribute('marker-end', 'url(#' + (done ? 'fa-arr-done' : 'fa-arr') + ')'); root.appendChild(wline);
    var t = Math.atan2(w[1], w[0]), hx = C + 118 * Math.cos(t), hy = C - 118 * Math.sin(t), h = 11;
    var bx = hx - h * Math.cos(t), by = hy + h * Math.sin(t);
    var dx = Math.cos(t), dy = -Math.sin(t), nx = -dy, ny = dx; if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    var tx = hx + 6 * dx + 16 * nx, ty = hy + 6 * dy + 16 * ny;
    var wl = el('text', { x: Math.max(10, Math.min(250, tx)), y: Math.max(16, Math.min(252, ty + 5)), 'text-anchor': 'middle', style: 'font-size:15px;font-weight:400;font-style:italic' }); wl.textContent = 'w'; root.appendChild(wl);
    for (var i = 0; i < 4; i++) {
      var px = C + Z[0][i] * S, py = C - Z[1][i] * S;
      root.appendChild(el('circle', { cx: px, cy: py, r: 6, 'class': 'ica-gdot' }));
      var tl = el('text', { x: px + (Z[0][i] >= 0 ? 10 : -10), y: py + (Z[1][i] >= 0 ? -8 : 18), 'text-anchor': 'middle', style: 'font-size:13px' }); tl.textContent = String(i + 1); root.appendChild(tl);
    }
    while (bars.firstChild) bars.removeChild(bars.firstChild);
    var broot = plate(bars, 'f8-bars-plate', 340, 287);
    var zeroY = 60;
    broot.appendChild(el('line', { x1: 44, y1: zeroY, x2: 332, y2: zeroY, 'class': 'mtd-zero' }));
    [['+1.5', 20], ['0', zeroY + 5], ['-1.5', 104]].forEach(function (q) {
      var ax = el('text', { x: 40, y: q[1], 'text-anchor': 'end', 'class': 'fa-bar-lab' }); ax.textContent = q[0]; broot.appendChild(ax);
    });
    var cap = el('text', { x: 188, y: 14, 'text-anchor': 'middle', 'class': 'fa-bar-lab' }); cap.textContent = 'output y'; broot.appendChild(cap);
    for (var j = 0; j < 4; j++) {
      var y = w[0] * Z[0][j] + w[1] * Z[1][j], hgt = Math.abs(y) / 1.5 * 42, cx = 84 + j * 70;
      broot.appendChild(el('rect', { x: cx - 22, y: y >= 0 ? zeroY - hgt : zeroY, width: 44, height: Math.max(hgt, 2), 'class': 'fa-bar' + (done ? ' done' : '') }));
      var vt = el('text', { x: cx, y: y >= 0 ? zeroY - hgt - 5 : zeroY + hgt + 16, 'text-anchor': 'middle', 'class': 'fa-bar-val' }); vt.textContent = y.toFixed(2); broot.appendChild(vt);
      var pt = el('text', { x: cx, y: 134, 'text-anchor': 'middle', 'class': 'fa-bar-lab' }); pt.textContent = 'point ' + (j + 1); broot.appendChild(pt);
    }
    var ys=[0,1,2,3].map(function(j){return (w[0]*Z[0][j]+w[1]*Z[1][j]).toFixed(2);});
    var my=ys.reduce(function(a,b){return a+ +b;},0)/4, vy=ys.reduce(function(a,b){return a+(b-my)*(b-my);},0)/4, qy=ys.reduce(function(a,b){return a+Math.pow(b-my,4);},0)/4;
    lab.textContent = 'Step '+step+' of 4, angle '+a.toFixed(1)+' degrees, outputs '+ys.join(', ')+', kurtosis '+(qy/(vy*vy)-3).toFixed(2)+'. '+(done ? 'The line sits on a source.' : 'The line turns toward a source.')+(w[0] < 0 ? ' w flipped sign here, so the arrow points opposite the line angle and every output sign flips. The line, printed angle and kurtosis are unchanged.' : '');
    back.disabled = step === 0; reset.disabled = step === 0; next.disabled = step === 4;
    dots.forEach(function (d) { var on = +d.getAttribute('data-s') === step; d.classList.toggle('active', on); if (on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    if (card) {
      var act = { 0: true, 1: true };
      card.querySelectorAll('.eq-line,.eq-why').forEach(function (e) { e.classList.toggle('eq-active', !!act[+e.getAttribute('data-eqline')]); });
      card.querySelectorAll('.eq-item').forEach(function (e) {
        var on = e.getAttribute('data-lines').split(',').some(function (n) { return act[+n]; });
        e.classList.toggle('eq-active', on);
      });
    }
  }
  back.addEventListener('click', function () { if (step > 0) { step--; draw(); } });
  next.addEventListener('click', function () { if (step < 4) { step++; draw(); } });
  reset.addEventListener('click', function () { step = 0; draw(); });
  dots.forEach(function (d) { d.addEventListener('click', function () { step = +d.getAttribute('data-s'); draw(); }); });
  var demoEl = document.getElementById('faDemo');
  if (demoEl) demoEl.wtStep = function(ordinal){
    step = Math.max(0, Math.min(4, Math.round(+ordinal || 0))); draw();
  };
  draw();
})();
