
(function () {
  var fig = document.getElementById('budgetTool'); if (!fig) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, String(a[k])); p.appendChild(e); return e; }
  /* Cost model (plan 9.1, never printed): one stage, C channels in and out, multiply-adds per pixel in units of C^2.
     5x5 conv 25 (1 layer); 3x3 conv 9 (1 layer); Inception module with GoogLeNet 3a's branch proportions about 2.70
     (2 layers deep); bottleneck with inner width C/4 about 1.06 (3 layers deep). Budget 25 to 100 C^2 per pixel.
     Layers on a log axis from 0.5 to 1,000. */
  var COLS = [
    { name: 'alexnet', cost: 25, lpb: 1, x: 84, col: 'var(--fig-muted)' },
    { name: 'vgg', cost: 9, lpb: 1, x: 168, col: 'var(--fig-blue)' },
    { cost: 0.25 + 0.375 + 9 * 0.375 * 0.5 + 0.0625 + 25 * 0.0625 * 0.125 + 0.125, lpb: 2, x: 252, col: 'var(--fig-teal)', inc: true, name: 'inception' },
    { name: 'bottleneck', cost: 0.25 + 9 / 16 + 0.25, lpb: 3, x: 336, col: 'var(--fig-amber)' }];
  var TOP = 44, FLOOR = 238, LMIN = 0.5, LMAX = 1000, CW = 52;
  function y(layers) { return FLOOR - (Math.log(layers / LMIN) / Math.log(LMAX / LMIN)) * (FLOOR - TOP); }
  function layersAt(c, budget) { return Math.max(1, Math.floor(budget / c.cost + 1e-9)) * c.lpb; }
  var gG = fig.querySelector('.bt-grid'), gC = fig.querySelector('.bt-cols'), gT = fig.querySelector('.bt-tiles');
  function cy(layers) { return 356 - (Math.log(Math.max(1, layers)) / Math.log(300)) * 64; }
  var cmark = el('line', { y1: 292, y2: 356, style: 'stroke:var(--fig-muted);stroke-width:1.5px' }, gT);
  [1, 10, 100, 1000].forEach(function (L) { el('line', { x1: 44, x2: 372, y1: y(L), y2: y(L), 'class': 'bt-gl' }, gG);
    var t = el('text', { x: 34, y: y(L) + 4, 'text-anchor': 'end', 'class': 'mtd-sub bt-tick' }, gG); t.textContent = String(L); });
  var sl = fig.querySelector('#btSlider'), rd = fig.querySelector('.bt-read'), bv = fig.querySelector('#btVal');
  COLS.forEach(function (c) {
    c.g = el('g', { id: 'budgetFig-' + c.name }, gC);
    if (c.inc) { c.parts = [0, 1, 2, 3].map(function (b) { return el('rect', { x: c.x - CW / 2 + b * 14, width: 11, rx: 3, 'class': 'bt-col', style: 'fill:' + c.col }, c.g); }); }
    else c.parts = [el('rect', { x: c.x - CW / 2, width: CW, rx: 5, 'class': 'bt-col', style: 'fill:' + c.col }, c.g)];
    c.bd = el('g', {}, c.g); c.lab = el('text', { x: c.x, 'text-anchor': 'middle', 'class': 'mtd-sub', style: 'font-size:15px;font-weight:400;fill:var(--fig-ink)' }, c.g);
    var y0 = y(layersAt(c, 25));
    el('rect', { x: c.x - CW / 2 - 3, y: y0, width: CW + 6, rx: 5, height: FLOOR - y0, 'class': 'bt-ghost' }, c.g);
    var d = '';
    for (var i = 0; i <= 30; i++) { var b = 25 + 75 * i / 30;
      d += (i === 0 ? 'M' : 'L') + (64 + 296 * i / 30).toFixed(1) + ' ' + cy(layersAt(c, b)).toFixed(1); }
    el('path', { d: d, fill: 'none', style: 'stroke:' + c.col + ';stroke-width:2.5px' }, gT);
    c.cdot = el('circle', { r: 4, style: 'fill:' + c.col + ';stroke:var(--fig-bg);stroke-width:1.5px' }, gT);
  });
  var READ = ['Low budget: the 5\u00d75 design affords one layer; cheaper blocks already stack deeper.',
    'More budget: every column grows and the order holds. Cheaper blocks buy more layers.',
    'High budget: bottlenecks stack tallest by far; the 5\u00d75 design stays shallow.'];
  function draw() {
    var budget = 25 + 75 * (+sl.value) / 100, band = +sl.value < 34 ? 0 : +sl.value < 67 ? 1 : 2;
    sl.setAttribute('aria-valuetext', ['low budget', 'medium budget', 'high budget'][band] + ', ' + sl.value + ' percent');
    if (bv) bv.textContent = sl.value + ' percent';
    COLS.forEach(function (c) {
      var blocks = Math.max(1, Math.floor(budget / c.cost + 1e-9)), layers = blocks * c.lpb, top = y(layers);
      c.parts.forEach(function (r) { r.setAttribute('y', top); r.setAttribute('height', FLOOR - top); }); c.lab.setAttribute('y', top - 8); c.lab.textContent = String(layers); c.layers = layers;
      while (c.bd.firstChild) c.bd.removeChild(c.bd.firstChild);
      var prev = FLOOR;
      for (var b = 1; b < blocks; b++) { var yb = y(b * c.lpb); if (prev - yb >= 3) { el('line', { x1: c.x - CW / 2, x2: c.x + CW / 2, y1: yb, y2: yb, 'class': 'bt-bd' }, c.bd); prev = yb; } }
    });
    var mx = 64 + 296 * (budget - 25) / 75;
    cmark.setAttribute('x1', mx); cmark.setAttribute('x2', mx);
    COLS.forEach(function (c) { c.cdot.setAttribute('cx', mx); c.cdot.setAttribute('cy', cy(c.layers)); });
    rd.textContent = READ[band] + ' Layers bought: 5x5 ' + COLS[0].layers + ', VGG ' + COLS[1].layers + ', Inception ' + COLS[2].layers + ', bottleneck ' + COLS[3].layers + '.';
  }
  sl.addEventListener('input', draw);
  fig.wtStep = function (ordinal) {
    var stages = [0, 47, 100];
    sl.value = String(stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))]);
    draw();
  };
  draw();
})();
