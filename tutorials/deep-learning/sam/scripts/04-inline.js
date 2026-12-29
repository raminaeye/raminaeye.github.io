
(function () {
  var K = window.OPK;
  function Lx(x) { var a = 0.02 + 5 * (x + 1) * (x + 1), b = 0.12 + 0.12 * (x - 1.1) * (x - 1.1), m = Math.min(a, b), T = 0.04;
    return m - T * Math.log(Math.exp(-(a - m) / T) + Math.exp(-(b - m) / T)); }
  function dL(x) { return (Lx(x + 1e-4) - Lx(x - 1e-4)) / 2e-4; }

  var X0 = 35, X1 = 365, Y0 = 35, Y1 = 206;
  function X(x) { return X0 + (x + 2) / 4 * (X1 - X0); }
  function Y(l) { return Y1 - Math.min(1.1, l) / 1.1 * (Y1 - Y0); }
  var w = -0.92, rho = 0.18, g = dL(w), e = rho * (g > 0 ? 1 : -1), gs = dL(w + e), wn = w - 0.06 * gs;
  function draw(s) {
    var p = []; for (var i = 0; i <= 200; i++) { var x = -2 + 4 * i / 200; p.push([X(x), Y(Lx(x))]); }
    var h = '<defs>'
      + '<marker id="f2-arr-rose" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:var(--fig-rose);stroke:none"/></marker>'
      + '<marker id="f2-arr-violet" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:var(--fig-violet);stroke:none"/></marker></defs>'
      + '<rect x="1" y="1" width="398" height="248" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/>'
      + '<rect x="22" y="22" width="355" height="198" rx="12" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1.2px"/>';
    h += K.pl(p, 'var(--fig-muted)', 2.5);
    h += K.tx(X(-1), Y1 + 19, 'sharp basin', 15, 'middle', 'var(--fig-muted)') + K.tx(X(1.1), Y1 + 19, 'flat basin', 15, 'middle', 'var(--fig-muted)');
    h += K.ci(X(w), Y(Lx(w)), 5, 'var(--fig-ink)') + K.tx(X(w) - 9, Y(Lx(w)) + 5, 'w', 15, 'end', 'var(--fig-ink)');
    function arrow(x1, y1, x2, y2, c, mk) { return '<line x1="' + K.n(x1) + '" y1="' + K.n(y1) + '" x2="' + K.n(x2) + '" y2="' + K.n(y2) + '" style="stroke:' + c + ';stroke-width:2.2px" marker-end="url(#' + mk + ')"/>'; }
    if (s >= 0) h += arrow(X(w), Y(Lx(w)) - 15, X(w) + (g > 0 ? -40 : 40), Y(Lx(w)) - 15, 'var(--fig-rose)', 'f2-arr-rose');
    if (s >= 1) { h += K.ln(X(w), Y(Lx(w)), X(w + e), Y(Lx(w + e)), 'var(--fig-blue)', 2.2, '5 4') + K.ci(X(w + e), Y(Lx(w + e)), 5, 'var(--fig-blue)'); h += K.tx(X(w + e) + 9, Y(Lx(w + e)) + 5, 'w + \u03b5\u0302', 15, 'start', 'var(--fig-blue)'); }
    if (s >= 2) h += arrow(X(w + e), Y(Lx(w + e)) - 15, X(w + e) + (gs > 0 ? -50 : 50), Y(Lx(w + e)) - 15, 'var(--fig-rose)', 'f2-arr-rose');
    if (s >= 3) h += K.ci(X(w), Y(Lx(w)), 7, 'none') + K.rc(X(w) - 9, Y(Lx(w)) - 9, 18, 18, 'none', 'var(--fig-ink)');
    if (s >= 4) { h += arrow(X(w), Y(Lx(w)) + 15, X(wn), Y(Lx(w)) + 15, 'var(--fig-violet)', 'f2-arr-violet'); }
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
