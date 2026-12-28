
/* Figure 4: multiplicative update stepper. Numbers from build-nmf/nmf_data.out (squared error, W0 and H0 of Figure 3). */
(function () {
  var S = [
    { W: [[1, 0.5], [1, 0.5], [0.5, 1], [0.5, 1]], H: [[1, 1, 1], [1, 1, 1]], R: [[1.5, 1.5, 1.5], [1.5, 1.5, 1.5], [1.5, 1.5, 1.5], [1.5, 1.5, 1.5]], c: 11.0, t: 'Start: a rough guess' },
    { W: [[1, 0.5], [1, 0.5], [0.5, 1], [0.5, 1]], H: [[0.667, 0.333, 1], [0.333, 0.667, 1]], R: [[0.833, 0.667, 1.5], [0.833, 0.667, 1.5], [0.667, 0.833, 1.5], [0.667, 0.833, 1.5]], c: 5.56, t: 'After updating <var>\\(H\\)</var>, the error falls' },
    { W: [[1.463, 0.6], [0.732, 0.3], [0.3, 0.732], [0.6, 1.463]], H: [[0.667, 0.333, 1], [0.333, 0.667, 1]], R: [[1.176, 0.888, 2.063], [0.588, 0.444, 1.032], [0.444, 0.588, 1.032], [0.888, 1.176, 2.063]], c: 3.68, t: 'After updating <var>\\(W\\)</var>, it falls again' },
    { W: [[1, 0.002], [0.5, 0.001], [0.001, 0.5], [0.002, 1]], H: [[2, 0, 1.996], [0, 2, 1.996]], R: [[2, 0.004, 2], [1, 0.002, 1], [0.002, 1, 1], [0.004, 2, 2]], c: 0.00004, t: 'After many rounds of updating <var>\\(H\\)</var> and <var>\\(W\\)</var>, the error is about 0; templates scaled to the same peak' },
    { W: [[1, 1], [0.5, 0.5], [0.5, 0.5], [1, 1]], H: [[0.5, 0.5, 1], [0.5, 0.5, 1]], R: [[1, 1, 2], [0.5, 0.5, 1], [0.5, 0.5, 1], [1, 1, 2]], c: 5.0, t: 'Separate run from identical templates: <var>\\(W\\)</var> gets stuck, so the bar jumps back up (templates scaled to the same peak)' }
  ];
  var NS = 'http://www.w3.org/2000/svg', step = 0;
  var svg = document.getElementById('muSvg'), bar = document.getElementById('muBar'), lab = document.getElementById('muLab');
  var back = document.getElementById('muBack'), next = document.getElementById('muNext'), reset = document.getElementById('muReset');
  var dots = Array.prototype.slice.call(document.querySelectorAll('#muDemo .ps-dot'));
  var card = document.getElementById('eqUpdate');
  if (!svg || !bar) return;
  function el(n, a, txt) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (txt !== undefined) e.textContent = txt; return e; }
  function plate(svgEl, id, W, H2) { var defs = el('defs', {}), grad = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }); grad.appendChild(el('stop', { offset: '0%', style: 'stop-color:var(--fig-panel)' })); grad.appendChild(el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' })); defs.appendChild(grad); svgEl.appendChild(defs); svgEl.appendChild(el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' })); var root = el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }); svgEl.appendChild(root); return root; }
  function f2(v) { var s = (Math.round(v * 100) / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, ''); return s === '-0' ? '0' : s; }
  function cellg(g, x, y, w, h, col, a, v) {
    g.appendChild(el('rect', { x: x, y: y, width: w, height: h, 'class': 'nmf-cell', style: 'fill:' + col + ';fill-opacity:' + a.toFixed(2) }));
    /* P87: cells are shaded by value, with no numbers */
  }
  var B = 'var(--fig-blue)', O = 'var(--fig-amber)', G = 'var(--fig-muted)', cw = 40, ch = 30;
  function draw() {
    var s = S[step], i, j;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var root = plate(svg, 'f4-plate', 380, 286);
    root.appendChild(el('text', { x: 44, y: 20, 'text-anchor': 'middle', style: 'font-size:17px;font-weight:400' }, 'W'));
    root.appendChild(el('text', { x: 162, y: 50, 'text-anchor': 'middle', style: 'font-size:17px;font-weight:400' }, 'H'));
    root.appendChild(el('text', { x: 312, y: 20, 'text-anchor': 'middle', style: 'font-size:17px;font-weight:400' }, 'W H'));
    root.appendChild(el('text', { x: 238, y: 96, 'text-anchor': 'middle', style: 'font-size:20px' }, '='));
    for (i = 0; i < 4; i++) for (j = 0; j < 2; j++) cellg(root, 4 + j * cw, 30 + (3 - i) * ch, cw, ch, j ? O : B, 0.1 + 0.42 * Math.min(s.W[i][j], 2), s.W[i][j]);
    for (i = 0; i < 2; i++) for (j = 0; j < 3; j++) cellg(root, 102 + j * cw, 60 + i * ch, cw, ch, i ? O : B, 0.1 + 0.35 * Math.min(s.H[i][j], 2), s.H[i][j]);
    for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) cellg(root, 252 + j * cw, 30 + (3 - i) * ch, cw, ch, G, 0.12 + 0.36 * Math.min(s.R[i][j], 2.1), s.R[i][j]);
    while (bar.firstChild) bar.removeChild(bar.firstChild);
    var broot = plate(bar, 'f4-bar-plate', 380, 109);
    var X0 = 20, X1 = 360, sc = (X1 - X0) / 11;
    broot.appendChild(el('rect', { x: X0, y: 24, width: X1 - X0, height: 12, rx: 3, 'class': 'mtd-barbg' }));
    var wv = Math.max(s.c * sc, 2);
    broot.appendChild(el('rect', { x: X0, y: 24, width: wv, height: 12, rx: 3, 'class': 'mtd-bar' + (step === 4 ? ' nmf-bad' : '') }));
    [0, 3.68, 5.56, 11].forEach(function (t) { broot.appendChild(el('line', { x1: X0 + t * sc, y1: 21, x2: X0 + t * sc, y2: 39, 'class': 'mtd-zero' })); });
    var cx = Math.max(34, Math.min(X1 - 14, X0 + wv)), txt = step === 3 ? 'about 0' : s.c.toFixed(s.c === 11 ? 1 : 2).replace(/\.00$/, '.0');
    broot.appendChild(el('text', { x: X0, y: 16, 'text-anchor': 'start', style: 'font-size:17px;font-weight:400' }, 'squared error'));
    broot.appendChild(el('text', { x: X1, y: 16, 'text-anchor': 'end', style: 'font-size:17px;font-weight:400' }, txt));   /* P87: the bar length is the outcome */
    lab.innerHTML = s.t + '. Squared error ' + (step===3 ? 'about 0' : s.c.toFixed(2)) + '.'; if (window.siteMath) siteMath.typeset(lab);
    back.disabled = step === 0; reset.disabled = step === 0; next.disabled = step === 4;
    dots.forEach(function (d) { var on = +d.getAttribute('data-s') === step; d.classList.toggle('active', on); if (on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    if (card) {
      var act = { 0: true, 1: true };
      card.querySelectorAll('.eq-line,.eq-why').forEach(function (e) { e.classList.toggle('eq-active', !!act[+e.getAttribute('data-eqline')]); });
      card.querySelectorAll('.eq-item').forEach(function (e) {
        var on = e.getAttribute('data-lines').split(',').some(function (n) { return act[+n]; });
        e.classList.toggle('eq-active', on);
      });
      /* P88: highlight the matrix each step's text names: H after the H update, W after the W update, both for many rounds, W (the templates) for the stuck run */
      var hl = [[], ['H'], ['W'], ['H', 'W'], ['W']][step];
      (function (card, keys) { card.querySelectorAll('.eqt').forEach(function (e) { var k = e.querySelector('[data-k]') || e; k = k.getAttribute('data-k'); e.classList.toggle('eqt-active', keys.indexOf(k) >= 0); }); })(card, hl);
    }
  }
  back.addEventListener('click', function () { if (step > 0) { step--; draw(); } });
  next.addEventListener('click', function () { if (step < 4) { step++; draw(); } });
  reset.addEventListener('click', function () { step = 0; draw(); });
  dots.forEach(function (d) { d.addEventListener('click', function () { step = +d.getAttribute('data-s'); draw(); }); });
  var demoEl = document.getElementById('muDemo');
  if (demoEl) demoEl.wtStep = function(ordinal){
    step = Math.max(0, Math.min(4, Math.round(+ordinal || 0))); draw();
  };
  document.addEventListener('sitemath:ready', draw);
  draw();
})();
