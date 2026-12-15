
(function () {
  var K = window.OPK;
  function Lx(x) { var a = 0.02 + 5 * (x + 1) * (x + 1), b = 0.12 + 0.12 * (x - 1.1) * (x - 1.1), m = Math.min(a, b), T = 0.04;
    return m - T * Math.log(Math.exp(-(a - m) / T) + Math.exp(-(b - m) / T)); }
  function dL(x) { return (Lx(x + 1e-4) - Lx(x - 1e-4)) / 2e-4; }

  var X0 = 20, X1 = 330, Y0 = 30, Y1 = 220;
  function X(x) { return X0 + (x + 2) / 4 * (X1 - X0); }
  function Y(l) { return Y1 - Math.min(1.1, l) / 1.1 * (Y1 - Y0); }
  var w = -0.92, rho = 0.18, g = dL(w), e = rho * (g > 0 ? 1 : -1), gs = dL(w + e), wn = w - 0.06 * gs;
  function draw(s) {
    var p = []; for (var i = 0; i <= 200; i++) { var x = -2 + 4 * i / 200; p.push([X(x), Y(Lx(x))]); }
    var h = K.pl(p, '#7f8c8d', 2.5);
    h += K.tx(X(-1), Y1 + 22, 'sharp basin', 15.5, 'middle', '#555') + K.tx(X(1.1), Y1 + 22, 'flat basin', 15.5, 'middle', '#555');
    h += K.ci(X(w), Y(Lx(w)), 7, '#2c3e50') + K.tx(X(w) - 10, Y(Lx(w)) + 4, 'w', 15.5, 'end', '#2c3e50', 1);
    function arrow(x1, y1, x2, y2, c) { return K.ln(x1, y1, x2, y2, c, 3) + K.edge(x2, y2, x1, y1, c); }
    if (s >= 0) h += arrow(X(w), Y(Lx(w)) - 14, X(w) + (g > 0 ? -40 : 40), Y(Lx(w)) - 14, '#c0392b');
    if (s >= 1) { h += K.ln(X(w), Y(Lx(w)), X(w + e), Y(Lx(w + e)), '#1f618d', 2.5, '5 4') + K.ci(X(w + e), Y(Lx(w + e)), 7, '#1f618d'); h += K.tx(X(w + e) + 10, Y(Lx(w + e)) + 4, 'w + \u03b5\u0302', 15.5, 'start', '#1f618d', 1); }
    if (s >= 2) h += arrow(X(w + e), Y(Lx(w + e)) - 14, X(w + e) + (gs > 0 ? -50 : 50), Y(Lx(w + e)) - 14, '#c0392b');
    if (s >= 3) h += K.ci(X(w), Y(Lx(w)), 10, 'none') + K.rc(X(w) - 12, Y(Lx(w)) - 12, 24, 24, 'none', '#2c3e50');
    if (s >= 4) { h += arrow(X(w), Y(Lx(w)) + 16, X(wn), Y(Lx(w)) + 16, '#7d3c98'); }
    return h;
  }
  window.OPWALK('samWalk', 5, draw, [
    'At the weights \\(w\\), read the gradient (red arrow, pointing downhill).',
    'Move a distance \\(\\rho\\) uphill, against the gradient&#8217;s downhill direction, to the estimated worst nearby point.',
    'Read the gradient again there. On the steep wall it is much stronger.',
    'Go back to \\(w\\). The weights themselves have not moved yet; only the gradient changed.',
    'Step from \\(w\\) with the second gradient. In a sharp basin it is a big kick, so SAM rarely settles there.'
  ], [0, 0, 1, 1, 2]);
})();
