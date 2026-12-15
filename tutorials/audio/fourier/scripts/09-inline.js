
(function () {
  var FS = 1000, F1 = 100, F2 = 104, step = 3, pad = false, sl = document.getElementById('res-t'), btn = document.getElementById('res-pad');
  function rec(T) {   /* the T-second record of the two tones */
    var N = Math.round(T * FS), x = new Float64Array(N), n;
    for (n = 0; n < N; n++) x[n] = Math.cos(2 * Math.PI * F1 * n / FS) + Math.cos(2 * Math.PI * F2 * n / FS);
    return x;
  }
  function amp(x, f) {   /* 2|X(f)|/N of the record, at any frequency f */
    var N = x.length, re = 0, im = 0, n, a;
    for (n = 0; n < N; n++) { a = 2 * Math.PI * f * n / FS; re += x[n] * Math.cos(a); im -= x[n] * Math.sin(a); }
    return 2 * Math.hypot(re, im) / N;
  }
  function peaks(v) {    /* local maxima above half the largest value */
    var mx = Math.max.apply(null, v), out = [], i;
    for (i = 1; i < v.length - 1; i++) if (v[i] >= v[i - 1] && v[i] > v[i + 1] && v[i] > 0.5 * mx) out.push(i);
    return out;
  }
  function draw() {
    var T = step * 0.05, x = rec(T), N = x.length, df = FS / N, M = pad ? 8 * N : N, g = AUI.setup(document.getElementById('res-cv'), 220), c = g.ctx;
    var F = AUI.frame(g, { l: 34, r: 10, t: 26, b: 24 }, [80, 125], [0, 1.6]), q, k, f, v;
    AUI.axes(g, F, 'Hz', '');
    [80, 90, 100, 110, 120].forEach(function (u) { AUI.tick(g, F, F.X(u), String(u)); });
    [0, 0.5, 1, 1.5].forEach(function (u) { AUI.tick(g, F, F.Y(u), String(u), true); });
    c.save(); c.setLineDash([5, 4]); c.strokeStyle = '#6c7a7d'; c.lineWidth = 1.2;
    [F1, F2].forEach(function (u) { c.beginPath(); c.moveTo(F.X(u), F.t); c.lineTo(F.X(u), F.b); c.stroke(); }); c.restore();
    fw3Mark(c, 1, F.X(F1) - 13, F.t + 4);   /* fix wave 12: 4 px clear of the dashed line and the top label (fix wave 14: 1 px lower, 4 px under the label's descenders) */
    /* the curve at every frequency, 0.1 Hz apart: the count of peaks comes from this drawn curve */
    var cv = [], cx = [], cy = [];
    for (q = 0; q <= 450; q++) { f = 80 + q / 10; v = amp(x, f); cv.push(v); cx.push(F.X(f)); cy.push(F.Y(Math.min(1.6, v))); }
    AUI.path(g, cx, cy, '#6c7a7d', 1.3);
    /* the bins on top: N bins, or 8N with zero-padding */
    var dv = [], dx = [], dy = [];
    for (k = Math.ceil(80 * M / FS - 1e-9); k * FS / M <= 125 + 1e-9; k++) { f = k * FS / M; v = amp(x, f); dv.push(v); dx.push(F.X(f)); dy.push(F.Y(Math.min(1.6, v))); }
    c.fillStyle = '#a3540f';
    for (k = 0; k < dx.length; k++) { c.beginPath(); c.arc(dx[k], dy[k], pad ? 2.2 : 3.8, 0, 2 * Math.PI); c.fill(); }
    AUI.label(g, pad ? '8 dots per bin, same gray curve' : 'dots are the bins on the gray curve', F.l + 4, 14, '#a3540f', 'left', true);
    var pc = peaks(cv), two = pc.length >= 2, top = 0;
    for (q = 1; q < cv.length; q++) if (cv[q] > cv[top]) top = q;
    var dotsTwo = peaks(dv).length >= 2;
    /* fix wave 12: marker 2 sits beside the gray curve right of 110 Hz, at the spot nearest the curve that keeps
       6 px from every curve point and dot, inside the plot and above the axis (never on a dashed tone line) */
    var best = null, bx, by, dd, gap, q2;
    for (bx = F.r - 11; bx >= F.X(110) + 11; bx -= 3) for (by = F.t + 11; by <= F.b - 14; by += 3) {
      gap = 1e9;
      for (q2 = 0; q2 < cx.length; q2++) { dd = Math.hypot(cx[q2] - bx, cy[q2] - by) - 9; if (dd < gap) gap = dd; }
      for (q2 = 0; q2 < dx.length; q2++) { dd = Math.hypot(dx[q2] - bx, dy[q2] - by) - 9 - (pad ? 2.2 : 3.8); if (dd < gap) gap = dd; }
      if (gap >= 6 && (!best || gap < best[2])) best = [bx, by, gap];
    }
    if (!best) best = [F.r - 11, F.t + 11];
    fw3Mark(c, 2, best[0], best[1]);
    var tail;
    if (two) tail = ': the tones are apart.' + (pad ? ' The extra dots trace the same curve.' : dotsTwo ? ' The bins show the dip too.' : ' The bins miss the dip; zero-padding draws it.');
    else tail = ': the record is too short' + (pad ? ', and the extra dots trace the same single peak.' : ' to tell the tones apart.');
    document.getElementById('res-read').innerHTML = '<span class="mk" aria-label="marker 2">2</span>The curve has <strong>' + (two ? 'two peaks' : 'one peak') + '</strong>' + tail;
    btn.classList.toggle('on', pad); btn.setAttribute('aria-pressed', pad ? 'true' : 'false');
  }
  sl.addEventListener('input', function () { var u = parseInt(sl.value, 10); step = u >= 2 && u <= 20 ? u : 3; draw(); });
  btn.addEventListener('click', function () { pad = !pad; draw(); });
  AUI.onResize(draw); draw();
})();
