
/* Figure 2 walkthrough: build the bell from one value. Words on the axis, never numbers. */
(function(){
  var svg = document.getElementById('gwSvg'); if (!svg) return;
  function plate(svgEl, id, W, H2) { var defs = SD.el('defs', {}, svgEl), grad = SD.el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); SD.el('stop', { offset: '0%', style: 'stop-color:var(--fig-bg)' }, grad); SD.el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' }, grad); SD.el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' }, svgEl); return SD.el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }, svgEl); }
  var root = plate(svg, 'f2-plate', 340, 456);
  var BLUE = 'var(--fig-blue)', OR = 'var(--fig-amber)', PU = 'var(--fig-violet)', INK = 'var(--fig-ink)';
  var C = 150, S = 46, Y0 = 176, X = 1.4, step = 0;
  function px(r){ return C + r * S; }
  function path(f, a, b){ var d = ''; for (var i = 0; i <= 120; i++) { var r = a + (b - a) * i / 120, y = f(r); if (y === null) continue; d += (d ? ' L' : 'M') + px(r).toFixed(1) + ',' + y.toFixed(1); } return d; }
  var g = {}; ['axis','dist','units','para','bell','area'].forEach(function(k){ g[k] = SD.el('g', {id: 'fig-2-' + k}, root); });
  SD.el('line', {x1: 6, y1: Y0, x2: 334, y2: Y0, style: 'stroke:var(--fig-muted);stroke-width:1.5px'}, g.axis);
  SD.el('line', {x1: C, y1: Y0 - 6, x2: C, y2: Y0 + 6, style: 'stroke:' + BLUE + ';stroke-width:3px'}, g.axis);
  var cl = SD.txt('centre', {x: C, y: Y0 + 24, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:' + BLUE}, g.axis);
  SD.el('circle', {cx: px(X), cy: Y0, r: 6, style: 'fill:' + OR}, g.axis);
  SD.txt('x', {x: px(X), y: Y0 + 24, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;font-style:italic;fill:' + OR}, g.axis);
  var mk = SD.el('marker', {id: 'f2-arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse'}, SD.el('defs', {}, svg));
  SD.el('path', {d: 'M 1 1.5 L 9 5 L 1 8.5 z', style: 'fill:' + OR + ';stroke:none'}, mk);
  SD.el('line', {x1: C, y1: Y0 - 14, x2: px(X), y2: Y0 - 14, 'marker-end': 'url(#f2-arr)', style: 'stroke:' + OR + ';stroke-width:2.5px'}, g.dist);
  SD.txt('distance from centre', {x: (C + px(X)) / 2 + 4, y: Y0 - 22, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:' + OR}, g.dist);
  [-2, -1, 1, 2].forEach(function(k){ SD.el('line', {x1: px(k), y1: Y0 - 5, x2: px(k), y2: Y0 + 5, style: 'stroke:' + INK + ';stroke-width:2px'}, g.units); });
  SD.txt('one σ', {x: px(1) - 2, y: Y0 + 42, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:' + INK}, g.units);
  SD.txt('two σ', {x: px(2) + 8, y: Y0 + 42, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:' + INK}, g.units);
  SD.txt('one σ', {x: px(-1), y: Y0 + 42, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:' + INK}, g.units);
  SD.txt('two σ', {x: px(-2) - 8, y: Y0 + 42, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:' + INK}, g.units);
  SD.txt('r, in spreads', {x: px(X) + 14, y: Y0 - 36, 'text-anchor': 'start', style: 'font-size:11.5px;font-weight:400;fill:' + PU + ';stroke:var(--fig-bg);stroke-width:2.5px;paint-order:stroke'}, g.units);
  var H = 130;
  SD.el('path', {d: path(function(r){ var y = Y0 - r * r / 2 * 34; return y < 10 ? null : y; }, -3.2, 3.6), style: 'fill:none;stroke:' + PU + ';stroke-width:3px'}, g.para);
  SD.txt('r squared', {x: 22, y: 22, 'text-anchor': 'start', style: 'font-size:11.5px;font-weight:400;fill:' + PU}, g.para);
  SD.el('path', {d: path(function(r){ return Y0 - Math.exp(-r * r / 2) * H; }, -3.2, 3.9), style: 'fill:none;stroke:' + BLUE + ';stroke-width:3px;stroke-dasharray:6 4'}, g.bell);
  SD.txt('bell shape', {x: px(-2.2), y: Y0 - 50, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:' + BLUE + ';stroke:var(--fig-bg);stroke-width:2.5px;paint-order:stroke'}, g.bell);
  var H2 = 92;
  SD.el('path', {d: path(function(r){ return Y0 - Math.exp(-r * r / 2) * H2; }, -3.2, 3.9) + ' L' + px(3.9) + ',' + Y0 + ' L' + px(-3.2) + ',' + Y0 + ' Z', style: 'fill:' + BLUE + ';fill-opacity:.22;stroke:' + BLUE + ';stroke-width:3px'}, g.area);
  SD.txt('area one', {x: C, y: Y0 - 30, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:' + INK}, g.area);
  var hit = SD.el('line', {style: 'stroke:' + OR + ';stroke-width:1.6px;stroke-dasharray:3 3'}, root);
  var hp = SD.el('circle', {r: 5.5, style: 'fill:' + OR}, root);
  var READ = ['A value x and the centre of its bell.',
    'Subtract the centre: what matters is how far x sits from it.',
    'Divide by the spread: the axis is now counted in spreads, so every bell shares one scale. This value sits at 1.4 spreads.',
    'Square it: a parabola, the same on both sides, growing fast away from the centre.',
    'Take the exponential of minus half of it: the growing parabola becomes a falling bell.',
    'Scale by the front factor: the bell settles lower so its shaded area is one.'];
  var SHOW = [['axis'], ['axis','dist'], ['axis','dist','units'], ['axis','units','para'], ['axis','units','para','bell'], ['axis','units','area']];
  var back = document.getElementById('gwBack'), next = document.getElementById('gwNext'), reset = document.getElementById('gwReset');
  var dots = Array.prototype.slice.call(document.querySelectorAll('#gwDemo .ps-dot')), card = document.getElementById('gwEq');
  function show(){
    Object.keys(g).forEach(function(n){ var i = SHOW[step].indexOf(n); g[n].style.display = i >= 0 ? '' : 'none'; g[n].setAttribute('class', (n === 'para' && step === 4) ? 'gw-dim' : ''); });
    var y = null;
    if (step === 3) y = Y0 - X * X / 2 * 34; else if (step === 4) y = Y0 - Math.exp(-X * X / 2) * H; else if (step === 5) y = Y0 - Math.exp(-X * X / 2) * H2;
    if (y === null) { hit.style.display = 'none'; hp.style.display = 'none'; } else { hit.style.display = ''; hp.style.display = ''; hit.setAttribute('x1', px(X)); hit.setAttribute('x2', px(X)); hit.setAttribute('y1', Y0); hit.setAttribute('y2', y); hp.setAttribute('cx', px(X)); hp.setAttribute('cy', y); }
    document.getElementById('gwRead').textContent = READ[step];
    back.disabled = step === 0; reset.disabled = step === 0; next.disabled = step === 5;
    dots.forEach(function(d){ var on = +d.getAttribute('data-s') === step; d.classList.toggle('active', on); if (on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    if (card) card.querySelectorAll('.eq-line,.eq-why-part').forEach(function(e){ e.classList.toggle('eq-active', +e.getAttribute('data-eqline') === step); });
  }
  back.addEventListener('click', function(){ if (step > 0) { step--; show(); } });
  next.addEventListener('click', function(){ if (step < 5) { step++; show(); } });
  reset.addEventListener('click', function(){ step = 0; show(); });
  dots.forEach(function(d){ d.addEventListener('click', function(){ step = +d.getAttribute('data-s'); show(); }); });
  var gwDemoEl = document.getElementById('gwDemo');
  if (gwDemoEl) gwDemoEl.wtStep = function (ordinal) { step = Math.max(0, Math.min(5, Math.round(ordinal))); show(); };
  show();
})();
