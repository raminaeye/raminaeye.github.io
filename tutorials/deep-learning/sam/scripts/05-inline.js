
(function () {
  var svg = document.getElementById('smSvg'); if (!svg) return;
  var K = window.OPK, sl = document.getElementById('smRho'), rd = document.getElementById('smRead');
  function Lx(x) { var a = 0.02 + 5 * (x + 1) * (x + 1), b = 0.12 + 0.12 * (x - 1.1) * (x - 1.1), m = Math.min(a, b), T = 0.04;
    return m - T * Math.log(Math.exp(-(a - m) / T) + Math.exp(-(b - m) / T)); }
  function dL(x) { return (Lx(x + 1e-4) - Lx(x - 1e-4)) / 2e-4; }

  var X0 = 35, X1 = 365, Y0 = 30, Y1 = 206, w = -0.75;
  function X(x) { return X0 + (x + 2) / 4 * (X1 - X0); }
  function iX(px) { return (px - X0) / (X1 - X0) * 4 - 2; }
  function Y(l) { return Y1 - Math.min(1.15, l) / 1.15 * (Y1 - Y0); }
  function score(x, r) { var best = Lx(x), bx = x; for (var k = 0; k <= 40; k++) { var z = x - r + 2 * r * k / 40, l = Lx(z); if (l > best) { best = l; bx = z; } } return [best, bx]; }
  function draw() {
    var r = parseFloat(sl.value), h = '', p = [], q = [], minS = [1e9, 0], minL = [1e9, 0];
    var rv = document.getElementById('smRhoVal'); if (rv) rv.textContent = (r < 0.02 ? 'none' : r < 0.15 ? 'small' : r < 0.35 ? 'medium' : 'large') + ', ' + r.toFixed(2);
    for (var i = 0; i <= 160; i++) {
      var x = -2 + 4 * i / 160, l = Lx(x), s = score(x, r)[0];
      p.push([X(x), Y(l)]); q.push([X(x), Y(s)]);
      if (s < minS[0]) minS = [s, x]; if (l < minL[0]) minL = [l, x];
    }
    var sc = score(w, r);
    h += '<rect x="1" y="1" width="398" height="261" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/>'
      + '<rect x="22" y="20" width="355" height="198" rx="12" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1.2px"/>'
      + '<rect x="' + K.n(X(w - r)) + '" y="' + Y0 + '" width="' + K.n(Math.max(1, X(w + r) - X(w - r))) + '" height="' + (Y1 - Y0) + '" rx="8" style="fill:var(--fig-amber-fill);stroke:var(--fig-amber);stroke-width:1.2px;stroke-dasharray:5 4"/>';
    h += K.ar(p.concat(q.slice().reverse()), 'var(--fig-amber)', 0.18);
    h += K.pl(p, 'var(--fig-ink)', 2.5) + K.pl(q, 'var(--fig-amber)', 2.5, '7 5');
    h += K.ci(X(minL[1]), Y(minL[0]), 5, 'var(--fig-ink)');
    h += '<circle cx="' + K.n(X(minS[1])) + '" cy="' + K.n(Y(minS[0])) + '" r="8" style="fill:none;stroke:var(--fig-amber);stroke-width:2.5px"/>';
    function haloTx(x, y, s, c) {
      return '<text x="' + K.n(x) + '" y="' + K.n(y) + '" text-anchor="middle" style="font-size:15px;font-weight:400;fill:' + c + ';stroke:var(--fig-panel);stroke-width:4px;paint-order:stroke">' + s + '</text>';
    }
    if ((minS[1] > 0) === (minL[1] > 0)) {
      h += haloTx(X(minL[1]), Y(minS[0]) - 16, 'lowest loss and score', 'var(--fig-amber)');
    } else {
      h += haloTx(X(minL[1]) - 42, Y(minL[0]) - 14, 'lowest loss', 'var(--fig-ink)');
      h += haloTx(X(minS[1]), Y(minS[0]) - 16, 'lowest score', 'var(--fig-amber)');
    }
    h += K.ln(X(w - r), Y(sc[0]), X(w + r), Y(sc[0]), 'var(--fig-amber)', 2);
    h += K.ci(X(sc[1]), Y(sc[0]), 5, 'var(--fig-amber)');
    h += '<circle cx="' + K.n(X(w)) + '" cy="' + K.n(Y(Lx(w))) + '" r="8" style="fill:var(--fig-blue);stroke:var(--fig-bg);stroke-width:2.2px;cursor:grab"/>';
    h += K.tx(X(-1), Y1 + 19, 'sharp basin', 15, 'middle', 'var(--fig-muted)') + K.tx(X(1.1), Y1 + 19, 'flat basin', 15, 'middle', 'var(--fig-muted)');
    h += K.ln(X0, 241, X0 + 18, 241, 'var(--fig-ink)', 2.5) + K.tx(X0 + 24, 246, 'loss', 15, 'start', 'var(--fig-ink)');
    h += K.ln(X0 + 72, 241, X0 + 90, 241, 'var(--fig-amber)', 2.5, '7 5') + K.tx(X0 + 96, 246, 'SAM&#8217;s score', 15, 'start', 'var(--fig-amber)');
    h += '<rect x="' + (X0 + 198) + '" y="234" width="18" height="12" style="fill:var(--fig-amber);fill-opacity:0.18;stroke:none"/>'
      + K.tx(X0 + 222, 246, 'gap is sharpness', 15, 'start', 'var(--fig-amber)');
    svg.innerHTML = h;
    var where = minS[1] > 0 ? 'the flat basin' : 'the sharp basin';
    var gap = sc[0] - Lx(w), gapWord = gap < 0.01 ? 'almost no' : gap < 0.08 ? 'a small' : 'a large';
    rd.innerHTML = 'SAM&#8217;s score is lowest in: <strong>' + where + '</strong>. The plain loss is lowest in the sharp basin. At the blue dot the gap is ' + gapWord + ' sharpness.';
  }
  var drag = false;
  function at(ev) { var b = svg.getBoundingClientRect(), px = (ev.clientX - b.left) / b.width * 400; w = Math.max(-1.9, Math.min(1.9, iX(px))); draw(); }
  svg.addEventListener('pointerdown', function (ev) { drag = true; svg.setPointerCapture && svg.setPointerCapture(ev.pointerId); at(ev); });
  svg.addEventListener('pointermove', function (ev) { if (drag) at(ev); });
  svg.addEventListener('pointerup', function () { drag = false; });
  svg.addEventListener('pointercancel', function () { drag = false; });
  svg.setAttribute('tabindex', '0');
  svg.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { w = Math.max(-1.9, Math.min(1.9, w + (ev.key === 'ArrowRight' ? 0.05 : -0.05))); draw(); ev.preventDefault(); } });
  var root = document.getElementById('optSamTool');
  if (root) root.wtStep = function (o) { sl.value = [0, 0.15, 0.3, 0.5][Math.max(0, Math.min(3, o | 0))]; draw(); };
  sl.addEventListener('input', draw);
  draw();
})();
