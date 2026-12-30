
    (function () {
      var svg = document.getElementById('mtSvg'), muB = document.getElementById('mtMu'), muV = document.getElementById('mtMuVal'), aB = document.getElementById('mtA'), aV = document.getElementById('mtAVal'), kB = document.getElementById('mtKind'), rd = document.getElementById('mtRead');
      if (!svg) return; var K = window.OPK, mu = 0.9, al = 0.05, kind = 'mom';
      var AL = [0.01, 0.02, 0.05, 0.1, 0.13, 0.15, 0.19, 0.25], NM = { mom: 'Momentum', nag: 'Nesterov' }, XC = 8;
      function run(k, mu, a) {
        var p = [-3.5, 5], v = [0, 0], out = [p.slice()];
        for (var t = 0; t < 60; t++) {
          var q = k === 'nag' ? [p[0] - a * mu * v[0], p[1] - a * mu * v[1]] : p;
          var g = [10 * q[0], 0.4 * q[1]];
          for (var i = 0; i < 2; i++) { v[i] = mu * v[i] + g[i]; p[i] -= a * v[i]; }
          out.push(p.slice());
          if (Math.abs(p[0]) > 1e6) break;
        }
        return out;
      }
      /* fix wave 5: exact test on the steep axis (curvature 10); the swings grow when a root of the step's recurrence exceeds 1 */
      function rad(k, mu, a) {
        var c = 1 - 10 * a, T = k === 'nag' ? (1 + mu) * c : 1 + mu - 10 * a, D = k === 'nag' ? mu * c : mu, d = T * T - 4 * D;
        return d >= 0 ? Math.max(Math.abs((T + Math.sqrt(d)) / 2), Math.abs((T - Math.sqrt(d)) / 2)) : Math.sqrt(D);
      }
      function diverges(k, mu, a) { return rad(k, mu, a) > 1 + 1e-6; }
      function exitAt(p) { for (var i = 0; i < p.length; i++) if (Math.abs(p[i][0]) > XC) return i; return -1; }
      function draw() {
        mu = parseFloat(muB.value); muV.textContent = mu.toFixed(2); muB.setAttribute('aria-valuetext', 'momentum factor ' + mu.toFixed(2));
        al = AL[parseInt(aB.value, 10)]; aV.textContent = al.toFixed(2); aB.setAttribute('aria-valuetext', 'learning rate ' + al.toFixed(2)); K.seg(kB, kind);
        var X0 = 12, X1 = 330, Y0 = 12, Y1 = 262, h = '';
        var other = kind === 'mom' ? 'nag' : 'mom', COL = { mom: 'var(--fig-violet)', nag: 'var(--fig-rose)' };
        var po = run(other, mu, al), pc = run(kind, mu, al), eo = exitAt(po), ec = exitAt(pc);
        var dc = diverges(kind, mu, al), dO = diverges(other, mu, al);
        /* the view grows to hold both paths up to |x| 8; a diverging path is cut where it leaves (review C minor 5, fix wave 5) */
        var bx = [-4.2, 4.2], by = [-5.6, 5.6];
        [[po, eo], [pc, ec]].forEach(function (z) { z[0].slice(0, z[1] < 0 ? z[0].length : z[1]).forEach(function (q) { bx[0] = Math.min(bx[0], q[0] - 0.2); bx[1] = Math.max(bx[1], q[0] + 0.2); by[0] = Math.min(by[0], q[1] - 0.3); by[1] = Math.max(by[1], q[1] + 0.3); }); });
        function X(x) { return X0 + (x - bx[0]) / (bx[1] - bx[0]) * (X1 - X0); }
        function Y(y) { return Y1 - (y - by[0]) / (by[1] - by[0]) * (Y1 - Y0); }
        function vis(p, e) {
          var pts = p.slice(0, e < 0 ? p.length : e).map(function (q) { return [X(q[0]), Y(q[1])]; });
          if (e > 0) { var a = p[e - 1], b = p[e], lim = b[0] > 0 ? bx[1] : bx[0], f = (lim - a[0]) / (b[0] - a[0]); pts.push([X(lim), Y(a[1] + f * (b[1] - a[1]))]); }
          return pts;
        }
        function cut(pts, col, lab, bold) {
          var z = pts[pts.length - 1], w = pts[pts.length - 2], right = z[0] > (X0 + X1) / 2, t = right ? lab + ' \u2192' : '\u2190 ' + lab;
          /* opt-polish (R10 4.2): the word takes the corner on the exit side (bottom, then top) that the drawn paths cross least;
             when every corner is crossed it sits on a white plate, so no path runs through its letters */
          var tw = t.length * 8 + 4, bxL = right ? X1 - 6 - tw : X0 + 6, best = null;
          function crosses(y0, y1) {
            var c = 0, sx = X(-3.5), sy = Y(5);
            if (sx > bxL - 9 && sx < bxL + tw + 9 && sy > y0 - 9 && sy < y1 + 9) c += 100;
            [vo, vc].forEach(function (pp) { for (var i = 1; i < pp.length; i++) for (var j = 0; j <= 12; j++) {
              var u = j / 12, x = pp[i - 1][0] + u * (pp[i][0] - pp[i - 1][0]), y = pp[i - 1][1] + u * (pp[i][1] - pp[i - 1][1]);
              if (x > bxL - 3 && x < bxL + tw + 3 && y > y0 - 3 && y < y1 + 3) { c++; break; } } });
            return c;
          }
          [Y1 - 8, Y0 + 20].forEach(function (yb) { var c = crosses(yb - 14, yb + 4); if (!best || c < best[1]) best = [yb, c]; });
          var plate = best[1] > 0 ? K.rc(bxL - 4, best[0] - 16, tw + 8, 23, 'var(--fig-bg)', 'var(--fig-grid)') : '';
          return K.edge(z[0], z[1], w[0], w[1], col) + plate + K.tx(right ? X1 - 6 : X0 + 6, best[0], t, 14, right ? 'end' : 'start', col, bold);
        }
        h += '<defs><clipPath id="mtClip"><rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '"/></clipPath></defs>';
        h += K.rc(X0, Y0, X1 - X0, Y1 - Y0, 'var(--fig-panel)', 'var(--fig-grid)');
        [2, 8, 20, 45, 80].forEach(function (c) { h += K.ell(X, Y, c, 'mtClip'); });
        h += K.ln(X(0), Y0, X(0), Y1, 'var(--fig-muted)', 1, '3 3');
        h += K.tx(X0 + 6, Y1 - 8, 'y, flat direction', 15.5, 'start', 'var(--fig-muted)');
        h += K.tx(X1 - 6, Y1 - 8, 'x, steep direction', 15.5, 'end', 'var(--fig-muted)');
        var vo = vis(po, eo), vc = vis(pc, ec);
        /* O4: the comparison path at half strength so it reads at 360 */
        h += K.pl(vo, COL[other], 2.4, null, 0.5, 'mtClip');
        h += K.pl(vc, COL[kind], 2.8, null, 0.95, 'mtClip');
        h += K.ci(X(-3.5), Y(5), 5.5, 'var(--fig-ink)') + K.ci(X(0), Y(0), 4, 'var(--fig-ink)');
        if (eo > 0 && !(ec > 0)) h += cut(vo, COL[other], NM[other] + ' diverges', 0);
        if (ec > 0) h += cut(vc, COL[kind], 'diverges', 1);
        var mx = 0, mi = 0, yEnd = pc[pc.length - 1][1];
        if (!dc) {
          pc.forEach(function (q, i) { if (q[0] > mx) { mx = q[0]; mi = i; } });
          if (mx < 0.005) mx = 0;
          if (mx > 0) { h += K.ci(X(mx), Y(pc[mi][1]), 6, COL[kind]) + K.mk(Math.min(X(mx) + 16, X1 - 12), Y(pc[mi][1]) - 14, 2); }
          /* marker 1 on the plot too, at the path's end, so the legend line points at something (recheck-3 R7 2) */
          h += '<circle cx="' + K.n(X(pc[60][0])) + '" cy="' + K.n(Y(yEnd)) + '" r="6" style="fill:var(--fig-bg);stroke:' + COL[kind] + ';stroke-width:2.5px"/>' + K.mk(X(pc[60][0]) - 16, Y(yEnd) - 14, 1);
          /* the y readout sits in the legend strip, under the plot, so no path can cross it (recheck-2 R4 O4) */
          h += K.mk(24, 309, 1) + K.tx(40, 314, 'y after the run is ' + (Math.abs(yEnd) < 0.1 ? 'nearly settled' : Math.abs(yEnd) < 1 ? 'still on its way' : 'still far off'), 14, 'start', 'var(--fig-ink)');
        } else h += K.tx(16, 314, ec > 0 ? 'x leaves the plot' : 'x swings grow every step', 14, 'start', COL[kind], 1);
        h += K.rc(16, 280, 14, 14, COL[kind]) + K.tx(35, 292, NM[kind], 14, 'start', COL[kind], 1);
        h += '<g style="opacity:0.5">' + K.ln(140, 287, 156, 287, COL[other], 2.5) + '</g>' + K.tx(161, 292, NM[other] + ', faint', 14, 'start', 'var(--fig-muted)');
        h += K.tx(16, 340, 'the full run; dashed line marks the minimum', 15.5, 'start', 'var(--fig-muted)');
        svg.innerHTML = h;
        var L = 5 * pc[pc.length - 1][0] * pc[pc.length - 1][0] + 0.2 * yEnd * yEnd, tail = dO && !dc ? ' ' + NM[other] + ' diverges.' : '', stuck = !dc && rad(kind, mu, al) > 1 - 1e-6;
        /* worded loss: nearly at the minimum, most of the way down, or still high with the flat axis crawling */
        var lossWords = L < 0.01 ? 'the loss nearly reaches the minimum' : L < 0.1 ? 'the loss falls most of the way' : 'the loss stays high, the flat axis still crawling';
        rd.innerHTML = dc ? 'This run diverges; ' + (ec > 0 ? '<var>x</var> leaves the plot.' : 'the swings in <var>x</var> grow every step.') + (dO ? '' : ' ' + NM[other] + ' does not.')
          : mu === 0 ? 'With no momentum this is plain SGD; ' + lossWords + '.'
          : stuck ? '<var>x</var> keeps swinging past the minimum and never settles.' + tail
          : (mx > 0 ? '<var>x</var> overshoots past the minimum and comes back; ' + lossWords + '.' + tail
          : '<var>x</var> never crosses the minimum; ' + lossWords + '.' + tail);
        if (!dc) rd.innerHTML += ' The overshoot reaches <var>x</var> = ' + mx.toFixed(2) + ' and <var>y</var> ends at ' + yEnd.toFixed(2) + '.';
        if (window.siteMath) siteMath.typeset(rd);
      }
      document.getElementById('optMomTool').wtStep = function (ordinal) { var v = [['mom', '0.9', '2'], ['nag', '0.9', '2'], ['nag', '0.9', '7']][Math.max(0, Math.min(2, ordinal || 0))]; kind = v[0]; muB.value = v[1]; aB.value = v[2]; draw(); };
      muB.addEventListener('input', draw); aB.addEventListener('input', draw);
      Array.prototype.forEach.call(kB.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { kind = b.getAttribute('data-v'); draw(); }); });
      draw();
    })();
    