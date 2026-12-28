
(function(){
  /* Walkthrough: fitting by likelihood. Refactored from the emPeakDemo peak
     curve code: draw(theta, prevTheta) draws one likelihood curve over
     theta with a bar at the theta being tried, and on step 3 the previous
     bar dimmed beside the current one. States S0..S3. */
  var svg = document.getElementById('emWalkSvg'); if (!svg) return;
  function plate(svgEl, id, W, H2) { var defs = SD.el('defs', {}, svgEl), grad = SD.el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); SD.el('stop', { offset: '0%', 'stop-color': 'var(--fig-panel)' }, grad); SD.el('stop', { offset: '100%', 'stop-color': 'var(--fig-blue-fill)' }, grad); SD.el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-blue-fill);stroke-width:1.2' }, svgEl); return SD.el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }, svgEl); }
  var root = plate(svg, 'f2-plate', 300, 572);
  var gData = SD.el('g', {}, root), gPlot = SD.el('g', {}, root);
  var X0 = 24, X1 = 290, PT = 136, PB = 244;
  function X(t){ return X0 + t * (X1 - X0); }
  function logL(t){ return 7 * Math.log(t) + 3 * Math.log(1 - t); }
  var S = 0, MAX = 3, timer = null, playing = false;
  var READOUTS = [
    'Seven heads and three tails are fixed. The only question left is which theta explains them best.',
    'Theta 0.40 scores the flips at 16% of the peak score.',
    'Theta 0.90 scores the flips at 22% of the peak score, better than 0.40 and still short of the top.',
    'The peak is theta 0.70, the share of heads, at 100% of the peak score.'
  ];
  var THETAS = [null, 0.4, 0.9, 0.7];
  var PREVS = [null, null, 0.4, null];
  function draw(){
    var t = THETAS[S], prev = PREVS[S];
    SD.clear(gData); SD.clear(gPlot);
    SD.txt('the flips, 7 heads and 3 tails', {x: 150, y: 16, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:400'}, gData);
    for (var k = 0; k < 10; k++) {
      var hd = k < 7, cx = 24 + k * 28, cy = 68;
      SD.el('circle', {cx: cx, cy: cy, r: 12, style: 'fill:' + (hd ? 'var(--fig-blue)' : 'var(--fig-panel)') + ';stroke:' + (hd ? 'var(--fig-blue)' : 'var(--fig-muted)') + ';stroke-width:1.5px'}, gData);
      SD.txt(hd ? 'H' : 'T', {x: cx, y: cy + 5, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:400;fill:' + (hd ? 'var(--fig-panel)' : 'var(--fig-muted)')}, gData);
    }
    var dim = (S === 0);
    var gCurve = SD.el('g', {}, gPlot); /* dim shapes only, labels keep full contrast */
    SD.el('line', {x1: X0, y1: PB, x2: X1, y2: PB, style: 'stroke:var(--fig-muted);stroke-width:1.5px'}, gCurve);
    SD.el('line', {x1: X0, y1: PT, x2: X1, y2: PT, style: 'stroke:var(--fig-teal);stroke-width:1.5px;stroke-dasharray:5 4' + (dim ? ';opacity:.35' : '')}, gCurve);
    SD.txt('peak', {x: X1, y: PT - 6, 'text-anchor': 'end', style: 'font-size:14px;fill:var(--fig-teal);font-weight:400'}, gCurve);
    var top = logL(0.7), d = '';
    for (var j = 0; j <= 196; j++) { var u = 0.01 + j * 0.005, v = Math.exp(logL(u) - top); d += (j ? ' L' : 'M') + X(u).toFixed(1) + ',' + (PB - (PB - PT) * v).toFixed(1); }
    SD.el('path', {d: d, style: 'fill:none;stroke:var(--fig-violet);stroke-width:3px' + (dim ? ';opacity:.35' : '')}, gCurve);
    function bar(th, opacity){
      var share = Math.exp(logL(th) - top), yb = PB - (PB - PT) * share;
      SD.el('rect', {x: X(th) - 5, y: yb, width: 10, height: Math.max(0, PB - yb), style: 'fill:var(--fig-violet);opacity:' + opacity}, gPlot);
      SD.el('circle', {cx: X(th), cy: yb, r: 5.5, style: 'fill:var(--fig-violet);opacity:' + opacity}, gPlot);
    }
    if (prev !== null) bar(prev, '.25');
    if (t !== null) { bar(t, '.55');
      var share = Math.exp(logL(t) - top), yb = PB - (PB - PT) * share;
      /* Near the peak the dashed peak line would strike through a label beside the dot, so the label goes above and left of the dot, clear of the line. */
      if (share > 0.9) SD.txt(t.toFixed(2), {x: X(t) - 10, y: yb - 8, 'text-anchor': 'end', style: 'font-size:14px;font-weight:400;fill:var(--fig-violet)'}, gPlot);
      else SD.txt(t.toFixed(2), {x: X(t) + 10, y: yb + 5, 'text-anchor': 'start', style: 'font-size:14px;font-weight:400;fill:var(--fig-violet)'}, gPlot); }
    [0, 0.5, 1].forEach(function(v){ SD.txt(String(v), {x: X(v), y: PB + 18, 'text-anchor': 'middle', style: 'font-size:14px'}, gPlot); });
    SD.txt('\u03b8', {x: X(0.75), y: PB + 18, 'text-anchor': 'middle', 'class': 'mvar', style: 'font-size:14px;font-style:italic'}, gPlot);
    SD.txt('likelihood share', {x: X0, y: PT - 6, style: 'font-size:14px;fill:var(--fig-violet)'}, gPlot);
    var out = document.getElementById('emWalkOut');
    if (out) out.textContent = READOUTS[S];
    var card = document.getElementById('emWalkEq');
    if (card) {
      var ix = (S === 3) ? 1 : 0;
      card.querySelectorAll('[data-eqline]').forEach(function(l){
        l.classList.toggle('eq-active', +l.getAttribute('data-eqline') === ix);
      });
    }
    document.getElementById('emWalkPrev').disabled = S === 0;
    document.getElementById('emWalkStep').disabled = S === MAX;
  }
  function stop(){ var was = playing; if (timer) { clearInterval(timer); timer = null; } playing = false; document.getElementById('emWalkPlay').textContent = 'Play'; var out = document.getElementById('emWalkOut'); if (out) out.setAttribute('aria-live', 'polite'); if (was) draw(); }
  document.getElementById('emWalkStep').addEventListener('click', function(){ stop(); if (S < MAX) { S++; draw(); } });
  document.getElementById('emWalkPrev').addEventListener('click', function(){ stop(); if (S > 0) { S--; draw(); } });
  document.getElementById('emWalkReset').addEventListener('click', function(){ stop(); S = 0; draw(); });
  document.getElementById('emWalkPlay').addEventListener('click', function(){
    if (timer) { stop(); return; }
    if (S >= MAX) S = 0;
    playing = true; this.textContent = 'Pause';
    /* Keep the live region quiet during Play, as on em-algorithm; stop() restores polite and announces the resting state. */
    var out = document.getElementById('emWalkOut'); if (out) out.setAttribute('aria-live', 'off');
    draw();
    timer = setInterval(function(){ if (S >= MAX) { stop(); return; } S++; draw(); if (S >= MAX) stop(); }, 3000);
  });
  var demoEl = document.getElementById('emWalkDemo');
  if (demoEl) demoEl.wtStep = function(ordinal){
    stop();
    S = Math.max(0, Math.min(MAX, Math.round(+ordinal || 0))); draw();
  };
  draw();
})();
