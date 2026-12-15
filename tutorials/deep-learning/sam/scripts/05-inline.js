
(function () {
  var svg = document.getElementById('smSvg'); if (!svg) return;
  var K = window.OPK, sl = document.getElementById('smRho'), rd = document.getElementById('smRead');
  function Lx(x) { var a = 0.02 + 5 * (x + 1) * (x + 1), b = 0.12 + 0.12 * (x - 1.1) * (x - 1.1), m = Math.min(a, b), T = 0.04;
    return m - T * Math.log(Math.exp(-(a - m) / T) + Math.exp(-(b - m) / T)); }
  function dL(x) { return (Lx(x + 1e-4) - Lx(x - 1e-4)) / 2e-4; }

  var X0 = 20, X1 = 330, Y0 = 20, Y1 = 230, w = -0.75;
  function X(x) { return X0 + (x + 2) / 4 * (X1 - X0); }
  function iX(px) { return (px - X0) / (X1 - X0) * 4 - 2; }
  function Y(l) { return Y1 - Math.min(1.15, l) / 1.15 * (Y1 - Y0); }
  function score(x, r) { var best = Lx(x), bx = x; for (var k = 0; k <= 40; k++) { var z = x - r + 2 * r * k / 40, l = Lx(z); if (l > best) { best = l; bx = z; } } return [best, bx]; }
  function draw() {
    var r = parseFloat(sl.value), h = '', p = [], q = [], minS = [1e9, 0], minL = [1e9, 0];
    var rv = document.getElementById('smRhoVal'); if (rv) rv.textContent = r < 0.02 ? 'none' : r < 0.15 ? 'small' : r < 0.35 ? 'medium' : 'large';
    for (var i = 0; i <= 160; i++) {
      var x = -2 + 4 * i / 160, l = Lx(x), s = score(x, r)[0];
      p.push([X(x), Y(l)]); q.push([X(x), Y(s)]);
      if (s < minS[0]) minS = [s, x]; if (l < minL[0]) minL = [l, x];
    }
    var sc = score(w, r);
    h += '<rect x="' + K.n(X(w - r)) + '" y="' + Y0 + '" width="' + K.n(Math.max(1, X(w + r) - X(w - r))) + '" height="' + (Y1 - Y0) + '" style="fill:#a04000;fill-opacity:.10;stroke:none"/>';
    h += K.pl(p, '#2c3e50', 3) + K.pl(q, '#a04000', 2.6, '7 5');
    h += K.ln(X(w - r), Y(sc[0]), X(w + r), Y(sc[0]), '#a04000', 2);
    h += K.ci(X(sc[1]), Y(sc[0]), 6, '#a04000');
    h += '<circle cx="' + K.n(X(w)) + '" cy="' + K.n(Y(Lx(w))) + '" r="11" style="fill:#1f618d;stroke:#fff;stroke-width:2px;cursor:grab"/>';
    h += K.tx(X(-1), Y1 + 22, 'sharp basin', 15.5, 'middle', '#555') + K.tx(X(1.1), Y1 + 22, 'flat basin', 15.5, 'middle', '#555');
    h += K.ln(X0, 262, X0 + 22, 262, '#2c3e50', 3) + K.tx(X0 + 26, 273, 'loss', 15.5, 'start', '#2c3e50');
    h += K.ln(X0 + 80, 262, X0 + 102, 262, '#a04000', 2.6, '7 5') + K.tx(X0 + 106, 273, 'SAM&#8217;s score', 15.5, 'start', '#a04000');
    svg.innerHTML = h;
    var where = minS[1] > 0 ? 'the flat basin' : 'the sharp basin';
    rd.innerHTML = 'SAM&#8217;s score is lowest in: <strong>' + where + '</strong>. The plain loss is lowest in the sharp basin.';
  }
  var drag = false;
  function at(ev) { var b = svg.getBoundingClientRect(), px = (ev.clientX - b.left) / b.width * 340; w = Math.max(-1.9, Math.min(1.9, iX(px))); draw(); }
  svg.addEventListener('pointerdown', function (ev) { drag = true; svg.setPointerCapture && svg.setPointerCapture(ev.pointerId); at(ev); });
  svg.addEventListener('pointermove', function (ev) { if (drag) at(ev); });
  svg.addEventListener('pointerup', function () { drag = false; });
  svg.addEventListener('pointercancel', function () { drag = false; });
  svg.setAttribute('tabindex', '0');
  svg.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { w = Math.max(-1.9, Math.min(1.9, w + (ev.key === 'ArrowRight' ? 0.05 : -0.05))); draw(); ev.preventDefault(); } });
  sl.addEventListener('input', draw);
  draw();
})();
