
(function () {
  var K = window.OPK, CX = 120, CY = 130, R = 60;
  var g = [150, -62];
  function draw(s) {
    var h = '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" style="fill:#a04000;fill-opacity:.07;stroke:#a04000;stroke-width:2px;stroke-dasharray:6 4"/>';
    h += K.tx(CX - R - 4, CY - R + 4, 'length \u03c4', 15.5, 'start', '#a04000', 1);
    h += K.ci(CX, CY, 4, '#2c3e50');
    var L = Math.sqrt(g[0] * g[0] + g[1] * g[1]), f = s >= 2 ? R / L : 1;
    var tx = CX + g[0] * f, ty = CY + g[1] * f;
    if (s >= 2) h += K.ln(CX, CY, CX + g[0], CY + g[1], '#c0392b', 2, '5 4');
    h += K.ln(CX, CY, tx, ty, '#c0392b', 3.5) + K.edge(tx, ty, CX, CY, '#c0392b');
    if (s === 0) h += K.tx(CX + g[0] + 6, CY + g[1] - 6, 'gradient', 15.5, 'start', '#c0392b', 1);
    if (s === 1) h += K.ln(CX, CY + 40, CX + L, CY + 40, '#2c3e50', 2) + K.tx(CX + L, CY + 62, 'longer than \u03c4', 15.5, 'end', '#2c3e50', 1);
    if (s >= 2) h += K.tx(tx + 8, ty + 18, 'same direction', 15.5, 'start', '#c0392b', 1);
    if (s >= 3) h += K.ln(CX, CY, CX - (tx - CX) * 0.9, CY - (ty - CY) * 0.9, '#7d3c98', 3) + K.edge(CX - (tx - CX) * 0.9, CY - (ty - CY) * 0.9, CX, CY, '#7d3c98') + K.tx(CX - (tx - CX) * 0.9 - 6, CY - (ty - CY) * 0.9 - 8, 'step', 15.5, 'end', '#7d3c98', 1);
    return h;
  }
  window.OPWALK('clipWalk', 4, draw, [
    'After <code>backward()</code>, one bad batch has produced a very long gradient.',
    'Measure its global length and compare it with \\(\\tau\\): it is longer.',
    'Scale every coordinate by the same factor, so the arrow ends on the circle of radius \\(\\tau\\). The direction does not change.',
    'The optimizer steps against the capped gradient, a normal-size step in the same direction.'
  ], [0, 0, 1, 1]);
})();
