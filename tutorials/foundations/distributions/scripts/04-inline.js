
/* Figure 6 walkthrough: chances to one draw. Six steps, full diagram every step. */
(function(){
  var svg = document.getElementById('dwSvg'); if (!svg) return;
  function plate(svgEl, id, W, H2) { var defs = SD.el('defs', {}, svgEl), grad = SD.el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); SD.el('stop', { offset: '0%', 'stop-color': '#ffffff' }, grad); SD.el('stop', { offset: '100%', 'stop-color': '#fbfcfd' }, grad); SD.el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:#e2e8f0;stroke-width:1.2' }, svgEl); return SD.el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }, svgEl); }
  var root = plate(svg, 'f6-plate', 340, 502);
  var W = ["mat", "floor", "sofa", "rug", "bed"], P = [0.41,0.25,0.16,0.11,0.07], U = 0.52, Q = 0.9;
  var BLUE = '#1f618d', PU = '#7d3c98', INK = '#2c3e50';
  var X0 = 20, L = 300, SY = 150, SH = 28, KY = 226, step = 0, raf = 0;
  var g = {}; ['bars','links','strip','ticks','u','pick','keep'].forEach(function(k){ g[k] = SD.el('g', {}, root); });
  var cx = W.map(function(w, i){ return 50 + i * 60; });
  var ends = [], acc = 0; P.forEach(function(p){ acc += p; ends.push(acc); });
  SD.txt('chances', {x: 6, y: 16, style: 'font-size:13px;fill:#5d6d7e'}, g.bars);
  var bars = P.map(function(p, i){ var h = p / P[0] * 70; var r = SD.el('rect', {x: cx[i] - 16, y: 92 - h, width: 32, height: h, style: 'fill:' + BLUE + ';opacity:.85'}, g.bars); SD.txt(W[i], {x: cx[i], y: 110, 'text-anchor': 'middle', style: 'font-size:13px'}, g.bars); return r; });
  var segs = P.map(function(p, i){ var a = i ? ends[i - 1] : 0; return SD.el('rect', {x: X0 + a * L, y: SY, width: p * L, height: SH, style: 'fill:' + BLUE + ';opacity:' + (0.95 - i * 0.15) + ';stroke:#fff;stroke-width:1.5px'}, g.strip); });
  P.forEach(function(p, i){ var a = i ? ends[i - 1] : 0; SD.txt(W[i], {x: X0 + (a + p / 2) * L, y: SY + SH + (i % 2 ? 26 : 15), 'text-anchor': 'middle', style: 'font-size:13px'}, g.strip); });
  SD.txt('strip of length one', {x: X0, y: SY - 8, style: 'font-size:13px;fill:#5d6d7e'}, g.strip);
  P.forEach(function(p, i){ var a = i ? ends[i - 1] : 0; SD.el('line', {x1: cx[i], y1: 96, x2: X0 + (a + p / 2) * L, y2: SY - 2, style: 'stroke:#95a5a6;stroke-width:1.4px;stroke-dasharray:4 3'}, g.links); });
  ends.forEach(function(e){ SD.el('line', {x1: X0 + e * L, y1: SY - 6, x2: X0 + e * L, y2: SY + SH + 4, style: 'stroke:' + INK + ';stroke-width:2.5px'}, g.ticks); });
  SD.txt('running totals', {x: X0 + L, y: SY - 8, 'text-anchor': 'end', style: 'font-size:13px;font-weight:600;fill:' + INK}, g.ticks);
  var mk = SD.el('polygon', {style: 'fill:' + PU}, g.u), mkl = SD.txt('u', {'text-anchor': 'middle', style: 'font-size:15px;font-weight:700;font-style:italic;fill:' + PU}, g.u);
  var k = 0; while (ends[k] < U) k++;
  var pickA = k ? ends[k - 1] : 0;
  SD.el('rect', {x: X0 + pickA * L, y: SY - 3, width: P[k] * L, height: SH + 6, style: 'fill:none;stroke:' + PU + ';stroke-width:3.5px'}, g.pick);
  SD.el('rect', {x: cx[k] - 19, y: 92 - P[k] / P[0] * 70 - 3, width: 38, height: P[k] / P[0] * 70 + 6, style: 'fill:none;stroke:' + PU + ';stroke-width:3px'}, g.pick);
  SD.el('rect', {x: X0, y: KY, width: Q * L, height: 22, style: 'fill:#117864;stroke:#fff;stroke-width:1.5px'}, g.keep);
  SD.el('rect', {x: X0 + Q * L, y: KY, width: (1 - Q) * L, height: 22, style: 'fill:#95a5a6;stroke:#fff;stroke-width:1.5px'}, g.keep);
  SD.txt('keep 0.9', {x: X0 + Q * L / 2, y: KY + 16, 'text-anchor': 'middle', style: 'font-size:13px;font-weight:700;fill:#fff'}, g.keep);
  SD.txt('drop 0.1', {x: X0 + L, y: KY - 2, 'text-anchor': 'end', style: 'font-size:13px'}, g.keep);
  var kmk = SD.el('polygon', {style: 'fill:' + PU}, g.keep);
  var kx = X0 + 0.37 * L; kmk.setAttribute('points', (kx - 7) + ',' + (KY - 12) + ' ' + (kx + 7) + ',' + (KY - 12) + ' ' + kx + ',' + (KY - 1));
  var READ = ['The model gives each next word a chance: mat 0.41, floor 0.25, sofa 0.16, rug 0.11, bed 0.07. Below the strip sits a second strip, keep and drop, explained at the last step.',
    'Laid end to end, the chances fill a strip of length one; each segment is as wide as its bar. The keep and drop strip below waits its turn.',
    'The running totals mark where each segment ends: 0.41, 0.66, 0.82, 0.93, then the whole strip at one.',
    'Drop a point u anywhere on the strip, every spot equally likely. This time it lands at 0.52.',
    'The segment under u is the draw: 0.52 sits between 0.41 and 0.66, so floor this time. Mat wins more often, because its segment is wider.',
    'With two segments, keep with chance 0.9 and drop with chance 0.1, a fresh point at 0.37 lands in keep: one dropout keep-mask draw, kept this time.'];
  var ON = [['bars'], ['bars','links','strip'], ['strip','ticks'], ['strip','u'], ['strip','u','pick','bars'], ['keep']];
  function place(y){ var x = X0 + U * L; mk.setAttribute('points', (x - 8) + ',' + (y - 14) + ' ' + (x + 8) + ',' + (y - 14) + ' ' + x + ',' + y); mkl.setAttribute('x', x); mkl.setAttribute('y', y - 18); }
  function drop(){ cancelAnimationFrame(raf); if (SD.reduced()) { place(SY - 1); return; } var t0 = null; function f(t){ if (t0 === null) t0 = t; var a = Math.min(1, (t - t0) / 600); place(SY - 60 + 59 * a * a); if (a < 1) raf = requestAnimationFrame(f); } place(SY - 60); raf = requestAnimationFrame(f); }
  var back = document.getElementById('dwBack'), next = document.getElementById('dwNext'), reset = document.getElementById('dwReset');
  var dots = Array.prototype.slice.call(document.querySelectorAll('#dwDemo .ps-dot'));
  var card = document.getElementById('dwEq'), LINE = [0, 0, 1, 2, 3, 4];
  function show(){
    Object.keys(g).forEach(function(n){ var on = ON[step].indexOf(n) >= 0, seen = (n === 'bars' || n === 'strip' || n === 'keep') || (n === 'links' && step >= 1) || (n === 'ticks' && step >= 2) || (n === 'u' && (step === 3 || step === 4)) || (n === 'pick' && step === 4); g[n].setAttribute('class', on ? '' : 'dw-dim'); g[n].style.display = seen ? '' : 'none'; });
    if (step === 3 || step === 4) { if (step === 3) drop(); else place(SY - 1); } else place(SY - 1);
    document.getElementById('dwRead').textContent = READ[step];
    back.disabled = step === 0; reset.disabled = step === 0; next.disabled = step === 5;
    dots.forEach(function(d){ var on = +d.getAttribute('data-s') === step; d.classList.toggle('active', on); if (on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    if (card) card.querySelectorAll('.eq-line,.eq-why-part').forEach(function(e){ e.classList.toggle('eq-active', +e.getAttribute('data-eqline') === LINE[step]); });
  }
  back.addEventListener('click', function(){ if (step > 0) { step--; show(); } });
  next.addEventListener('click', function(){ if (step < 5) { step++; show(); } });
  reset.addEventListener('click', function(){ step = 0; show(); });
  dots.forEach(function(d){ d.addEventListener('click', function(){ step = +d.getAttribute('data-s'); show(); }); });
  /* Narration steps, idempotent and clamped: ordinal 0 to 5 maps to the six stepper states. */
  var dwDemoEl = document.getElementById('dwDemo');
  if (dwDemoEl) dwDemoEl.wtStep = function (ordinal) {
    var n = Number(ordinal);
    if (!isFinite(n)) return;
    n = Math.max(0, Math.min(5, Math.round(n)));
    if (n === step) return;
    step = n; show();
  };
  show();
})();
