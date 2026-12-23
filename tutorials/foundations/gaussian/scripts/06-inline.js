
(function(){
  /* Slice tool: speech S ~ N(0, xi), noise D ~ N(0, 1), heard Y = S + D. fixed standard-normal pairs.
     The bell on the right is S given the heard value in the band: mean G*Y, spread sqrt(xi/(1+xi)), G = xi/(1+xi). */
  var svg = document.getElementById('slSvg'); if (!svg) return;
  function plate(svgEl, id, W, H2) { var defs = SD.el('defs', {}, svgEl), grad = SD.el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); SD.el('stop', { offset: '0%', style: 'stop-color:var(--fig-bg)' }, grad); SD.el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' }, grad); SD.el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' }, svgEl); return SD.el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }, svgEl); }
  var root = plate(svg, 'f9-plate', 300, 664);
  var STOPS = [0.1, 0.2, 1/3, 0.5, 1, 2, 3, 5];
  var r = SD.rng(5), U = [], V = [];
  function gauss(){ var a = r() || 1e-9, b = r(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); }
  for (var i = 0; i < 400; i++) { U.push(gauss()); V.push(gauss()); }
  var PX = 4, PY = 4, PW = 236, PH = 236, SX = 248, SW = 48, LIM = 6;
  function sx(x){ return PX + (x + LIM) / (2 * LIM) * PW; }
  function sy(y){ return PY + (LIM - y) / (2 * LIM) * PH; }
  SD.el('rect', {x: PX, y: PY, width: PW, height: PH, style: 'fill:var(--fig-panel);stroke:var(--fig-grid)'}, root);
  SD.el('line', {x1: PX, y1: sy(0), x2: PX + PW, y2: sy(0), style: 'stroke:var(--fig-grid);stroke-width:1px'}, root);
  SD.el('line', {x1: sx(0), y1: PY, x2: sx(0), y2: PY + PH, style: 'stroke:var(--fig-grid);stroke-width:1px'}, root);
  var band = SD.el('rect', {id: 'fig-9-band', y: PY, height: PH, style: 'fill:var(--fig-violet);opacity:.10'}, root);
  var cp = SD.el('clipPath', {id: 'f9-clip'}, SD.el('defs', {}, svg)); SD.el('rect', {x: PX, y: PY, width: PW, height: PH}, cp);
  var g = SD.el('g', {id: 'fig-9-cloud', 'clip-path': 'url(#f9-clip)'}, root);
  var pts = []; for (i = 0; i < 400; i++) pts.push(SD.el('circle', {r: 2.4}, g));
  var slope = SD.el('line', {id: 'fig-9-slope', style: 'stroke:var(--fig-violet);stroke-width:2.5px;stroke-dasharray:6 4'}, g);
  SD.el('rect', {x: SX, y: PY, width: SW, height: PH, style: 'fill:var(--fig-panel);stroke:var(--fig-grid)'}, root);
  var marg = SD.el('path', {id: 'fig-9-before-bell', style: 'fill:none;stroke:var(--fig-muted);stroke-width:2.5px'}, root);
  var cond = SD.el('path', {id: 'fig-9-given-bell', style: 'fill:var(--fig-violet);fill-opacity:.18;stroke:var(--fig-violet);stroke-width:3px'}, root);
  SD.txt('heard Y, drag across', {id: 'fig-9-heard-axis', x: PX + PW / 2, y: PY + PH + 46, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:400;fill:var(--fig-ink)'}, root);
  SD.txt('\u2191 speech S', {id: 'fig-9-speech-axis', x: PX + 6, y: PY + 18, style: 'font-size:11px;font-weight:400;fill:var(--fig-muted)'}, root);
  SD.txt('speech S', {id: 'fig-9-speech-side', x: 296, y: PY + PH + 26, 'text-anchor': 'end', style: 'font-size:11px;font-weight:400;fill:var(--fig-ink)'}, root);
  SD.txt('gray, before hearing', {id: 'fig-9-gray-label', x: 2, y: PY + PH + 66, style: 'font-size:11px;font-weight:400;fill:var(--fig-muted)'}, root);
  SD.txt('purple, given Y', {id: 'fig-9-purple-label', x: 298, y: PY + PH + 66, 'text-anchor': 'end', style: 'font-size:11px;font-weight:400;fill:var(--fig-violet)'}, root);
  var handle = SD.el('polygon', {id: 'fig-9-handle', style: 'fill:var(--fig-violet);touch-action:none', 'class': 'tl-handle', tabindex: '0', role: 'slider',
    'aria-label': 'Heard value. Left and right arrow keys move it, Home and End jump to its ends.', 'aria-valuemin': '-4', 'aria-valuemax': '4'}, root);
  var xi = document.getElementById('slXi'), Y0 = 2.0, HALF = 0.3;
  function curve(mu, sd){
    var d = '';
    for (var k = 0; k <= 100; k++) { var y = -LIM + k * (2 * LIM / 100); var w = Math.exp(-0.5 * Math.pow((y - mu) / sd, 2)) * (SW - 6); if (w < 1.5) continue; d += (d ? ' L' : 'M') + (SX + 2 + w).toFixed(1) + ',' + sy(y).toFixed(1); }
    return d;
  }
  function draw(){
    var q = STOPS[+xi.value], G = q / (1 + q), sp = Math.sqrt(q / (1 + q)), a = Math.sqrt(q);
    band.setAttribute('x', sx(Y0 - HALF)); band.setAttribute('width', sx(Y0 + HALF) - sx(Y0 - HALF));
    for (var k = 0; k < 400; k++) {
      var s = a * U[k], y = s + V[k], inB = Math.abs(y - Y0) <= HALF;
      pts[k].setAttribute('cx', sx(y).toFixed(1)); pts[k].setAttribute('cy', sy(s).toFixed(1));
      var off = Math.abs(y) > LIM - 0.13 || Math.abs(s) > LIM - 0.13; /* a dot past the plot range is hidden, so none leaves the frame */
      pts[k].setAttribute('style', (inB ? 'fill:var(--fig-violet)' : 'fill:var(--fig-blue);opacity:.28') + (off ? ';display:none' : ''));
    }
    slope.setAttribute('x1', sx(-LIM)); slope.setAttribute('y1', sy(-LIM * G)); slope.setAttribute('x2', sx(LIM)); slope.setAttribute('y2', sy(LIM * G));
    marg.setAttribute('d', curve(0, a)); cond.setAttribute('d', curve(G * Y0, sp));
    var hx = sx(Y0); handle.setAttribute('points', hx + ',' + (PY + PH - 1) + ' ' + (hx - 7) + ',' + (PY + PH + 10) + ' ' + (hx + 7) + ',' + (PY + PH + 10));
    var qTxt = (Math.round(q * 100) / 100).toString();
    handle.setAttribute('aria-valuenow', Y0.toFixed(1));
    handle.setAttribute('aria-valuetext', 'heard value ' + Y0.toFixed(1) + ', guess ' + (G * Y0).toFixed(2));
    xi.setAttribute('aria-valuetext', 'speech-to-noise ratio ' + qTxt + ', Wiener gain ' + G.toFixed(2));
    var read = document.getElementById('slRead');
    if (read) read.textContent = 'ratio ' + qTxt + ', speech power ' + qTxt + ', noise power 1, gain ' + G.toFixed(2) +
      ', heard ' + Y0.toFixed(1) + ', guess ' + (G * Y0).toFixed(2) + ', remaining spread ' + sp.toFixed(2) + '.';
  }
  function setY(evt){
    var b = svg.getBoundingClientRect(), vx = ((evt.clientX - b.left) / b.width * 640 - 20) * 300 / 600;
    var y = (vx - PX) / PW * 2 * LIM - LIM; Y0 = Math.round(Math.max(-4, Math.min(4, y)) * 10) / 10; draw();
  }
  var dragging = false;
  svg.style.touchAction = 'pan-y'; svg.style.cursor = 'ew-resize';
  svg.addEventListener('pointerdown', function(e){ dragging = true; svg.setPointerCapture(e.pointerId); setY(e); });
  svg.addEventListener('pointermove', function(e){ if (dragging) setY(e); });
  svg.addEventListener('pointerup', function(){ dragging = false; });
  svg.addEventListener('pointercancel', function(){ dragging = false; });
  /* touch-action is ignored on SVG child shapes, so a drag that starts on the handle stops the page scrolling here */
  handle.addEventListener('touchstart', function(e){ e.preventDefault(); }, {passive: false});
  handle.addEventListener('keydown', function(ev){
    if (ev.key === 'ArrowLeft') Y0 = Math.max(-4, Math.round((Y0 - 0.1) * 10) / 10);
    else if (ev.key === 'ArrowRight') Y0 = Math.min(4, Math.round((Y0 + 0.1) * 10) / 10);
    else if (ev.key === 'Home') Y0 = -4;
    else if (ev.key === 'End') Y0 = 4;
    else return;
    ev.preventDefault(); draw();
  });
  xi.addEventListener('input', draw);
  var slDemoEl = document.getElementById('slDemo');
  if (slDemoEl) slDemoEl.wtStep = function (ordinal) {
    xi.value = String(Math.max(0, Math.min(STOPS.length - 1, Math.round(ordinal))));
    Y0 = 2.0; draw();
  };
  draw();
})();
