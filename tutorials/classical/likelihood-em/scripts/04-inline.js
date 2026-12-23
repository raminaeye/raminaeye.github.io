
(function(){
  /* T1: likelihood curve for 7/10 or 70/100, scaled to its own peak. */
  var svg = document.getElementById('emPeakSvg'); if (!svg) return;
  function plate(svgEl, id, W, H2) { var defs = SD.el('defs', {}, svgEl), grad = SD.el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); SD.el('stop', { offset: '0%', 'stop-color': 'var(--fig-panel)' }, grad); SD.el('stop', { offset: '100%', 'stop-color': 'var(--fig-blue-fill)' }, grad); SD.el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-blue-fill);stroke-width:1.2' }, svgEl); return SD.el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }, svgEl); }
  var root = plate(svg, 'f3-plate', 300, 572);
  var th = document.getElementById('emTheta'), N = 10;
  var gData = SD.el('g', {}, root), gPlot = SD.el('g', {}, root);
  var X0 = 24, X1 = 290, PT = 136, PB = 244;
  function X(t){ return X0 + t * (X1 - X0); }
  function logL(t, n){ var h = 0.7 * n; return h * Math.log(t) + (n - h) * Math.log(1 - t); }
  function draw(){
    var t = +th.value, n = N, h = Math.round(0.7 * n);
    SD.clear(gData); SD.clear(gPlot);
    SD.txt(n === 10 ? '10 flips, 7 heads and 3 tails' : '100 flips, 70 heads and 30 tails', {x: 150, y: 16, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:400'}, gData);
    if (n === 10) {
      for (var k = 0; k < 10; k++) {
        var hd = k < h, cx = 24 + k * 28, cy = 68;
        SD.el('circle', {cx: cx, cy: cy, r: 12, style: 'fill:' + (hd ? 'var(--fig-blue)' : 'var(--fig-panel)') + ';stroke:' + (hd ? 'var(--fig-blue)' : 'var(--fig-muted)') + ';stroke-width:1.5px'}, gData);
        SD.txt(hd ? 'H' : 'T', {x: cx, y: cy + 5, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:400;fill:' + (hd ? 'var(--fig-panel)' : 'var(--fig-muted)')}, gData);
      }
    } else {
      for (k = 0; k < 100; k++) {
        var hd2 = (k % 10) < 7;
        SD.el('circle', {cx: 101 + (k % 10) * 11, cy: 30 + Math.floor(k / 10) * 8.6, r: 3.6, style: 'fill:' + (hd2 ? 'var(--fig-blue)' : 'var(--fig-muted)')}, gData);
      }
    }
    SD.el('line', {x1: X0, y1: PB, x2: X1, y2: PB, style: 'stroke:var(--fig-muted);stroke-width:1.5px'}, gPlot);
    SD.el('line', {x1: X0, y1: PT, x2: X1, y2: PT, style: 'stroke:var(--fig-teal);stroke-width:1.5px;stroke-dasharray:5 4'}, gPlot);
    SD.txt('peak at 0.70', {x: X1, y: PT - 6, 'text-anchor': 'end', style: 'font-size:14px;fill:var(--fig-teal);font-weight:400'}, gPlot);
    var top = logL(0.7, n), d = '';
    for (k = 0; k <= 196; k++) { var u = 0.01 + k * 0.005, v = Math.exp(logL(u, n) - top); d += (k ? ' L' : 'M') + X(u).toFixed(1) + ',' + (PB - (PB - PT) * v).toFixed(1); }
    SD.el('path', {d: d, style: 'fill:none;stroke:var(--fig-violet);stroke-width:3px'}, gPlot);
    var share = Math.exp(logL(t, n) - top), yb = PB - (PB - PT) * share;
    SD.el('rect', {x: X(t) - 5, y: yb, width: 10, height: Math.max(0, PB - yb), style: 'fill:var(--fig-violet);opacity:.55'}, gPlot);
    SD.el('circle', {cx: X(t), cy: yb, r: 5.5, style: 'fill:var(--fig-violet)'}, gPlot);
    [0, 0.5, 1].forEach(function(v){ SD.txt(String(v), {x: X(v), y: PB + 18, 'text-anchor': 'middle', style: 'font-size:14px'}, gPlot); });
    SD.txt('θ', {x: X(0.75), y: PB + 18, 'text-anchor': 'middle', 'class': 'mvar', style: 'font-size:14px;font-style:italic'}, gPlot);
    SD.txt('likelihood share', {x: X0, y: PT - 6, style: 'font-size:14px;fill:var(--fig-violet)'}, gPlot);
    var pct = share * 100, s = pct >= 1 ? Math.round(pct) + '%' : (pct >= 0.1 ? pct.toFixed(1) + '%' : 'under 0.1%');
    var pk = document.getElementById('emPeakOut');
    th.setAttribute('aria-valuetext', 'theta ' + t.toFixed(2));
    pk.innerHTML = 'theta <strong>' + t.toFixed(2) + '</strong> on ' + n + ' flips with ' + h + ' heads. The flips score <strong>' + s + '</strong> of the peak at theta 0.70.';
  }
  th.addEventListener('input', draw);
  svg.parentNode.querySelectorAll('.seg button').forEach(function(b){
    b.addEventListener('click', function(){ svg.parentNode.querySelectorAll('.seg button').forEach(function(c){ c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); }); N = +b.getAttribute('data-n'); draw(); });
  });
  draw();
})();
