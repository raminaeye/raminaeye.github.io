
(function () {
  var K = window.OPK, CX = 137.5, CY = 128.125, R = 70;
  var g = [170, -70];
  function arrow(x1, y1, x2, y2, c, mk, w, d) {
    return '<line x1="' + K.n(x1) + '" y1="' + K.n(y1) + '" x2="' + K.n(x2) + '" y2="' + K.n(y2) + '" style="stroke:' + c + ';stroke-width:' + w + 'px' + (d ? ';stroke-dasharray:' + d : '') + '" marker-end="url(#' + mk + ')"/>';
  }
  function draw(s) {
    var h = '<defs>'
      + '<marker id="f2-arr-rose" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:var(--fig-rose);stroke:none"/></marker>'
      + '<marker id="f2-arr-violet" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:var(--fig-violet);stroke:none"/></marker></defs>'
      + '<rect x="1" y="1" width="398" height="248" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/>'
      + '<rect x="22.5" y="22.5" width="355" height="205" rx="12" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1.2px"/>';
    h += '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" style="fill:var(--fig-amber-fill);stroke:var(--fig-amber);stroke-width:2px;stroke-dasharray:6 4"/>';
    h += K.tx(CX - R - 2.5, CY - R - 5.625, 'length \u03c4', 15, 'start', 'var(--fig-amber)');
    var L = Math.sqrt(g[0] * g[0] + g[1] * g[1]), f = s >= 2 ? R / L : 1;
    var tx = CX + g[0] * f, ty = CY + g[1] * f;
    if (s >= 2) h += K.ln(CX, CY, CX + g[0], CY + g[1], 'var(--fig-rose)', 2, '5 4');
    h += arrow(CX, CY, tx, ty, 'var(--fig-rose)', 'f2-arr-rose', 2.8);
    h += K.ci(CX, CY, 5, 'var(--fig-ink)');
    if (s === 0) h += K.tx(371.5, CY + g[1] - 3.75, 'gradient', 15, 'end', 'var(--fig-rose)');
    if (s === 1) {
      h += K.ln(CX, CY + 46.875, CX + L, CY + 46.875, 'var(--fig-ink)', 2);
      h += K.ln(CX + R, CY + 41.875, CX + R, CY + 51.875, 'var(--fig-amber)', 2.2);
      h += K.tx(CX + L, CY + 65, 'longer than \u03c4', 15, 'end', 'var(--fig-ink)');
    }
    if (s >= 2) h += K.tx(tx + 6.25, ty + 16, 'same direction', 15, 'start', 'var(--fig-rose)');
    if (s >= 3) {
      var sx = CX - (tx - CX) * 0.9, sy = CY - (ty - CY) * 0.9;
      h += arrow(CX, CY, sx, sy, 'var(--fig-violet)', 'f2-arr-violet', 2.8);
      h += K.tx(sx - 14, sy - 10, 'step', 15, 'end', 'var(--fig-violet)');
    }
    return h;
  }
  window.OPWALK('clipWalk', 4, draw, [
    'After <code>backward()</code>, one bad batch has produced a very long gradient.',
    'Measure its global length and compare it with \\(\\tau\\): it is longer.',
    'Scale every coordinate by the same factor, so the arrow ends on the circle of radius \\(\\tau\\). The direction does not change.',
    'The optimizer steps against the capped gradient, a normal-size step in the same direction.'
  ], [0, 0, 1, 1]);
})();
