
    (function () {
      var demo = document.getElementById('fitDemo');
      var playBtn = document.getElementById('fitPlay');
      var resetBtn = document.getElementById('fitReset');
      var cfBtn = document.getElementById('fitClosed');
      var lrSlider = document.getElementById('fitLr');
      var itSlider = document.getElementById('fitIter');
      var stats = document.getElementById('fitStats');
      var panels = document.getElementById('fitPanels');
      var costC = document.getElementById('fitCost');
      if (!panels || !panels.getContext || !costC || !costC.getContext) return;
      var ctx = panels.getContext('2d');
      var cctx = costC.getContext('2d');
      var W = panels.width, H = panels.height;
      var CW = costC.width, CH = costC.height;

      /* Seeded PRNG: same data on every load. */
      function mulberry32(a) {
        return function () {
          a |= 0; a = (a + 0x6D2B79F5) | 0;
          var t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      function randn(rng) {
        var u = 0, v = 0;
        while (u === 0) u = rng();
        while (v === 0) v = rng();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      }
      /* Synthetic two-feature setup stated on the page: y = 5*x1 + 2*x2 + 2, no noise. */
      var M = 300, X1 = [], X2 = [], Y = [], i;
      var drng = mulberry32(20261005);
      var x1bar = 0, x2bar = 0, ymin = Infinity, ymax = -Infinity;
      for (i = 0; i < M; i++) {
        var a = randn(drng), b2 = randn(drng);
        X1.push(a); X2.push(b2); Y.push(5 * a + 2 * b2 + 2);
        x1bar += a; x2bar += b2;
        if (Y[i] < ymin) ymin = Y[i];
        if (Y[i] > ymax) ymax = Y[i];
      }
      x1bar /= M; x2bar /= M;
      var ypad = (ymax - ymin) * 0.08;
      ymin -= ypad; ymax += ypad;
      var XR = 3.6;

      /* Closed form on the augmented [x1, x2, 1] system. */
      function invert3(m3) {
        var a = m3[0][0], b = m3[0][1], c = m3[0][2];
        var d = m3[1][0], e = m3[1][1], f = m3[1][2];
        var g = m3[2][0], h = m3[2][1], k = m3[2][2];
        var A = e * k - f * h, B = f * g - d * k, C = d * h - e * g;
        var det = a * A + b * B + c * C;
        if (!isFinite(det) || Math.abs(det) < 1e-12) return null;
        var s = 1 / det;
        return [
          [A * s, (c * h - b * k) * s, (b * f - c * e) * s],
          [B * s, (a * k - c * g) * s, (c * d - a * f) * s],
          [C * s, (b * g - a * h) * s, (a * e - b * d) * s]
        ];
      }
      var CF = (function () {
        var A = [[0,0,0],[0,0,0],[0,0,0]], cc = [0,0,0], r, j, k;
        for (i = 0; i < M; i++) {
          r = [X1[i], X2[i], 1];
          for (j = 0; j < 3; j++) {
            cc[j] += r[j] * Y[i];
            for (k = 0; k < 3; k++) A[j][k] += r[j] * r[k];
          }
        }
        var Ai = invert3(A);
        if (!Ai) return [5, 2, 2];
        return [Ai[0][0]*cc[0]+Ai[0][1]*cc[1]+Ai[0][2]*cc[2],
                Ai[1][0]*cc[0]+Ai[1][1]*cc[1]+Ai[1][2]*cc[2],
                Ai[2][0]*cc[0]+Ai[2][1]*cc[1]+Ai[2][2]*cc[2]];
      })();

      var S = null;
      /* restart: back to the same starting weights, keeping the slider
         settings (a slider move or a fresh Play after a finished, snapped or
         diverged walk). reset: also puts the sliders back to their defaults. */
      function restart() {
        stop();
        var it = parseInt(itSlider.value, 10);
        if (!isFinite(it)) it = 200;
        S = { w1: 0, w2: 0, b: 0,
              step: 0, iters: it,
              costs: [], steps: [], diverged: false, timer: null, z: new Array(M), closed: false, prev: null };
        S.start = { w1: S.w1, w2: S.w2, b: S.b };
        updateZ();
        S.costs.push(cost()); S.steps.push(0);
        refreshPreview();
        draw(); updateStats();
      }
      /* Result at rest (P36): run the whole walk at once and show where it
         ends; Play then replays it from zero weights. */
      function finishWalk() {
        var lr = lrFromSlider(), per = Math.max(1, Math.ceil(S.iters / TICKS)), ok = true;
        while (ok && S.step < S.iters) {
          var n = Math.min(per, S.iters - S.step);
          for (var k = 0; k < n; k++) { if (!gdStep(lr)) { ok = false; break; } }
          updateZ();
          S.costs.push(S.diverged ? Infinity : cost()); S.steps.push(S.step + (S.diverged ? 1 : 0));
        }
        draw(); updateStats();
      }
      function restAtEnd() { restart(); finishWalk(); }
      function reset() {
        stop();
        lrSlider.value = '42';
        itSlider.value = '200';
        restAtEnd();
      }
      function updateZ() {
        for (var i = 0; i < M; i++) S.z[i] = S.w1 * X1[i] + S.w2 * X2[i] + S.b;
      }
      function cost() {
        var s = 0, e;
        for (var i = 0; i < M; i++) { e = S.z[i] - Y[i]; s += e * e; }
        return s / (2 * M);
      }
      function gdStep(lr) {
        var g1 = 0, g2 = 0, gb = 0, e;
        for (var i = 0; i < M; i++) {
          e = (S.w1 * X1[i] + S.w2 * X2[i] + S.b) - Y[i];
          g1 += e * X1[i]; g2 += e * X2[i]; gb += e;
        }
        S.w1 -= lr * g1 / M; S.w2 -= lr * g2 / M; S.b -= lr * gb / M;
        if (!isFinite(S.w1 + S.w2 + S.b) ||
            Math.abs(S.w1) > 1e7 || Math.abs(S.w2) > 1e7 || Math.abs(S.b) > 1e7) {
          S.diverged = true;
          return false;
        }
        S.step++;
        return true;
      }
      function lrFromSlider() {
        var v = parseInt(lrSlider.value, 10);
        if (!isFinite(v)) v = 42;
        v = Math.min(100, Math.max(0, v));
        return Math.pow(10, -2 + v * 2.39794 / 100);
      }

      /* Pure preview simulation: run `steps` GD steps from (w1,w2,b) without
         touching the live state. Used for the at-rest preview. */
      function simPreview(w1, w2, b, lr, steps) {
        var i, t, e, path = [], s0;
        for (t = 0; t < steps; t++) {
          s0 = 0;
          for (i = 0; i < M; i++) { e = (w1 * X1[i] + w2 * X2[i] + b) - Y[i]; s0 += e * e; }
          path.push(s0 / (2 * M));
          var g1 = 0, g2 = 0, gb = 0;
          for (i = 0; i < M; i++) {
            e = (w1 * X1[i] + w2 * X2[i] + b) - Y[i];
            g1 += e * X1[i]; g2 += e * X2[i]; gb += e;
          }
          w1 -= lr * g1 / M; w2 -= lr * g2 / M; b -= lr * gb / M;
          if (!isFinite(w1 + w2 + b) ||
              Math.abs(w1) > 1e7 || Math.abs(w2) > 1e7 || Math.abs(b) > 1e7) {
            return { w1: w1, w2: w2, b: b, cost: Infinity, diverged: true };
          }
        }
        var s = 0;
        for (i = 0; i < M; i++) {
          e = (w1 * X1[i] + w2 * X2[i] + b) - Y[i];
          s += e * e;
        }
        path.push(s / (2 * M));
        return { w1: w1, w2: w2, b: b, cost: s / (2 * M), path: path, diverged: false };
      }
      function refreshPreview() {
        /* The preview is the whole walk from the starting weights at the
           current settings, so it stays fixed while the walk travels to it. */
        if (!S) return;
        S.prev = simPreview(S.start.w1, S.start.w2, S.start.b, lrFromSlider(), S.iters);
        /* Near the stability limit the walk oscillates instead of settling:
           the weights stay bounded so the 1e7 tripwire never fires, but the
           end cost lands far above the start. Drawing that as a dashed "end
           of walk" line would show a nonsense line with no warning, so treat
           it like a divergence and show the badge instead. */
        if (S.prev && !S.prev.diverged && isFinite(S.prev.cost) &&
            S.prev.cost > Math.max(1, S.costs[0]) * 4) {
          S.prev.diverged = true;
        }
      }

      /* ---- Play: 12 ticks, 800ms each, live GD per tick ---- */
      var TICKS = 12, TICK_MS = 800, STATS_EVERY = 3, tickN = 0, lastStatsT = 0, endT = null;
      function statsNow() { updateStats(); }
      /* Every Play readout text holds at least 2000 ms, final included:
         a stats change due sooner waits until 2100 ms after the last one. */
      function playStats(final) {
        var wait = 2100 - (performance.now() - lastStatsT);
        if (wait <= 0) { if (final) { playLabel(); if (stats) stats.setAttribute('aria-live', 'polite'); } statsNow(); return; }
        if (endT) return;
        endT = setTimeout(function () { endT = null; if (final) { playLabel(); if (stats) stats.setAttribute('aria-live', 'polite'); } statsNow(); }, wait);
      }
      function playLabel() { if (playBtn) playBtn.textContent = 'Play'; }
      /* deferLabel: the walk just finished; the button turns back to Play
         together with the final readout, not before it (P35). */
      function stop(deferLabel) {
        if (S && S.timer) { clearTimeout(S.timer); S.timer = null; }
        if (deferLabel) {
          /* walk finished: final readout and Play label wait out the hold */
          if (S && !S.diverged) { refreshPreview(); draw(); }
          playStats(true);
          return;
        }
        if (endT) { clearTimeout(endT); endT = null; }
        playLabel();
        if (stats) stats.setAttribute('aria-live', 'polite');
        if (S && !S.diverged) { refreshPreview(); draw(); }
        if (S) statsNow();
      }
      function tick() {
        if (!S || S.diverged || S.step >= S.iters) { stop(); draw(); updateStats(); return; }
        var lr = lrFromSlider();
        var per = Math.max(1, Math.ceil(S.iters / TICKS));
        var n = Math.min(per, S.iters - S.step), k, ok = true;
        for (k = 0; k < n; k++) { if (!gdStep(lr)) { ok = false; break; } }
        updateZ();
        S.costs.push(S.diverged ? Infinity : cost()); S.steps.push(S.step + (S.diverged ? 1 : 0));
        draw();
        tickN++;
        if (!ok || S.step >= S.iters) { stop(true); return; }
        if ((tickN - 1) % STATS_EVERY === 0) playStats();
        S.timer = setTimeout(tick, TICK_MS);
      }

      /* ---- drawing ---- */
      var SC = 1, FS = 12;
      function measure(c) {
        var cssW = c.clientWidth || c.width;
        SC = c.width / cssW;
        FS = Math.ceil(12 * SC);
      }
      function panelGeom(px) {
        var pw = (W - 3 * 10) / 2;
        var x0 = 10 + px * (pw + 10);
        return { x0: x0, pw: pw,
                 padL: 46 * SC, padR: 10 * SC, padT: 24 * SC, padB: 26 * SC };
      }
      function drawPanel(px, xs, wj, bEff, title, pv) {
        var g = panelGeom(px);
        var x0 = g.x0, pw = g.pw;
        var ix0 = x0 + g.padL, ix1 = x0 + pw - g.padR;
        var iy0 = g.padT, iy1 = H - g.padB;
        function X(x) { return ix0 + (x + XR) / (2 * XR) * (ix1 - ix0); }
        function Yp(y) { return iy1 - (y - ymin) / (ymax - ymin) * (iy1 - iy0); }
        ctx.save();
        ctx.beginPath(); ctx.rect(x0, 0, pw, H); ctx.clip();
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-panel').trim();
        ctx.fillRect(x0, 0, pw, H);
        /* gridlines */
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue-fill').trim(); ctx.lineWidth = Math.max(1, SC);
        var gx, gy;
        for (gx = -3; gx <= 3; gx += 3) {
          ctx.beginPath(); ctx.moveTo(X(gx), iy0); ctx.lineTo(X(gx), iy1); ctx.stroke();
        }
        for (gy = 0; gy < 3; gy++) {
          var yv = ymin + (ymax - ymin) * (gy + 0.5) / 3;
          ctx.beginPath(); ctx.moveTo(ix0, Yp(yv)); ctx.lineTo(ix1, Yp(yv)); ctx.stroke();
        }
        /* ground truth x markers */
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); /* y target row: the true targets */ ctx.lineWidth = Math.max(1, 1.4 * SC);
        var r = 3.2 * SC, i, px2, py2;
        ctx.beginPath();
        for (i = 0; i < M; i++) {
          px2 = X(xs[i]); py2 = Yp(Y[i]);
          ctx.moveTo(px2 - r, py2 - r); ctx.lineTo(px2 + r, py2 + r);
          ctx.moveTo(px2 + r, py2 - r); ctx.lineTo(px2 - r, py2 + r);
        }
        ctx.stroke();
        /* predicted dots */
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-bg').trim(); ctx.lineWidth = Math.max(1, SC);
        for (i = 0; i < M; i++) {
          px2 = X(xs[i]); py2 = Yp(S.z[i]);
          ctx.beginPath(); ctx.arc(px2, py2, 3.4 * SC, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
        }
        /* fitted line, endpoints clamped to the panel */
        var ya = wj * (-XR) + bEff, yb = wj * XR + bEff;
        ya = Math.min(ymax, Math.max(ymin, ya));
        yb = Math.min(ymax, Math.max(ymin, yb));
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim(); ctx.lineWidth = Math.max(2, 2.6 * SC);
        ctx.beginPath();
        ctx.moveTo(X(-XR), Yp(ya)); ctx.lineTo(X(XR), Yp(yb));
        ctx.stroke();
        /* P74 direct label on the fitted line, near its right end */
        ctx.save();
        ctx.font = '' + FS + 'px sans-serif'; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim();
        ctx.textAlign = 'right';
        var lyLab = iy1 - 4 * SC;
        ctx.textAlign = 'left';
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-bg').trim(); ctx.lineWidth = 4 * SC; ctx.lineJoin = 'round';
        ctx.textAlign = 'right'; ctx.strokeText('fitted line', ix1 - 4 * SC, lyLab);
        ctx.fillText('fitted line', ix1 - 4 * SC, lyLab);
        ctx.restore();
        /* at-rest preview: dashed line where the walk would end */
        if (pv && !pv.diverged) {
          var pya = Math.min(ymax, Math.max(ymin, pv.wj * (-XR) + pv.bEff));
          var pyb = Math.min(ymax, Math.max(ymin, pv.wj * XR + pv.bEff));
          ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim(); ctx.lineWidth = Math.max(1.5, 2 * SC);
          ctx.setLineDash([Math.round(7 * SC), Math.round(5 * SC)]);
          ctx.beginPath();
          ctx.moveTo(X(-XR), Yp(pya)); ctx.lineTo(X(XR), Yp(pyb));
          ctx.stroke();
          ctx.setLineDash([]);
        }
        /* axes */
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); ctx.lineWidth = Math.max(1, SC);
        ctx.beginPath();
        ctx.moveTo(ix0, iy0); ctx.lineTo(ix0, iy1); ctx.lineTo(ix1, iy1);
        ctx.stroke();
        /* labels */
        ctx.font = FS + 'px sans-serif'; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim();
        ctx.textAlign = 'center';
        for (gx = -3; gx <= 3; gx += 3) ctx.fillText(String(gx), X(gx), iy1 + 17 * SC);
        ctx.textAlign = 'right';
        for (gy = 0; gy < 3; gy++) {
          var yv2 = ymin + (ymax - ymin) * (gy + 0.5) / 3;
          ctx.fillText(yv2.toFixed(0), ix0 - 6 * SC, Yp(yv2) + 4 * SC);
        }
        /* axis names: y at the top of the y axis, the feature between the 0 and 3 ticks */
        ctx.font = 'italic bold ' + FS + 'px sans-serif'; /* axis names in their term colours (review m6): y the target grey, x1 and x2 the feature blue, as in the equations; see batch1-fw2/regression.md */
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); /* target row */
        ctx.textAlign = 'right';
        ctx.fillText('y', ix0 - 6 * SC, iy0 + 6 * SC);
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); /* x row */
        ctx.textAlign = 'center';
        ctx.fillText(title.split(' ')[1], X(1.5), iy1 + 17 * SC);
        ctx.textAlign = 'center'; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim();
        ctx.font = '' + FS + 'px sans-serif';
        ctx.fillText(title, x0 + pw / 2, 16 * SC);
        ctx.restore();
      }
      function draw() {
        measure(panels);
        ctx.clearRect(0, 0, W, H);
        /* The dashed preview is the end of the full walk from the start at
           the current settings: drawn at rest, during Play and after, so the
           walk travels to a destination the reader has already been shown. */
        var showPrev = !!(S.prev && !S.prev.diverged && !S.closed);
        var key = document.getElementById('fitEndKey');
        if (key) key.style.visibility = (showPrev && S.step < S.iters) ? 'visible' : 'hidden';
        var pv0 = showPrev ? { wj: S.prev.w1, bEff: S.prev.b + S.prev.w2 * x2bar } : null;
        var pv1 = showPrev ? { wj: S.prev.w2, bEff: S.prev.b + S.prev.w1 * x1bar } : null;
        drawPanel(0, X1, S.w1, S.b + S.w2 * x2bar, 'feature x1 vs y', pv0);
        drawPanel(1, X2, S.w2, S.b + S.w1 * x1bar, 'feature x2 vs y', pv1);
        drawCost(showPrev);
      }
      /* Axes (fix wave 2026-11-02, P42): step 0 to 400 (the iteration
         slider's max); cost from 1e1 down to one decade below the smallest
         cost of this walk and its preview, so no cost ever sits on a floor.
         The bottom is fixed for the whole walk at the current settings, so
         it does not move during Play. A blow-up leaves the top. */
      var C_HI = 1, X_MAX = 400;
      function costLo() {
        var m = Infinity, i, c, arrs = [S.costs, (S.prev && S.prev.path) || []];
        for (var a = 0; a < 2; a++) for (i = 0; i < arrs[a].length; i++) {
          c = arrs[a][i]; if (isFinite(c) && c > 0 && c < m) m = c;
        }
        var lo = -11;
        if (isFinite(m)) lo = Math.min(lo, Math.floor(Math.log10(m)) - 1);
        return Math.max(lo, -45);
      }
      function drawCost(showPrev) {
        var phoneH = (costC.clientWidth || CW) < 500 ? 290 : 190;
        if (costC.height !== phoneH) { costC.height = phoneH; CH = phoneH; }
        measure(costC);
        var padL = 50 * SC, padR = 12 * SC, padT = 22 * SC, padB = 38 * SC;
        cctx.clearRect(0, 0, CW, CH);
        cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue-fill').trim();
        cctx.fillRect(0, 0, CW, CH);
        var n = S.costs.length, i;
        var hi = C_HI, lo = costLo(), stride = 5; /* labeled ticks always step 5 decades, as the prose states */
        function CX(k) { return padL + Math.min(k, X_MAX) / X_MAX * (CW - padL - padR); }
        function CY(c) {
          var l = isFinite(c) ? Math.log10(Math.max(c, 1e-300)) : hi + 1;
          l = Math.max(lo, Math.min(hi + 0.6, l));
          return CH - padB - (l - lo) / (hi - lo) * (CH - padT - padB);
        }
        /* decade gridlines and labels; fewer when the range is long */
        cctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue-fill').trim(); cctx.lineWidth = Math.max(1, SC);
        cctx.font = FS + 'px sans-serif'; cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); cctx.textAlign = 'right';
        var p;
        for (p = lo; p <= hi; p++) {
          var yy = CY(Math.pow(10, p)), lab0 = (hi - p) % stride === 0;
          if (!lab0 && hi - lo > 15) continue;
          cctx.beginPath(); cctx.moveTo(padL, yy); cctx.lineTo(CW - padR, yy); cctx.stroke();
          if (lab0) cctx.fillText('1e' + p, padL - 6 * SC, yy + 4 * SC);
        }
        cctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); cctx.lineWidth = Math.max(1, SC);
        cctx.beginPath();
        cctx.moveTo(padL, padT); cctx.lineTo(padL, CH - padB); cctx.lineTo(CW - padR, CH - padB);
        cctx.stroke();
        cctx.textAlign = 'center';
        for (p = 0; p <= X_MAX; p += 200) cctx.fillText(String(p), CX(p), CH - padB + 15 * SC);
        cctx.save();
        cctx.beginPath(); cctx.rect(padL, padT - 8 * SC, CW - padL - padR, CH - padT - padB + 8 * SC); cctx.clip();
        /* the walk ahead at these settings: dashed, ending in a ring */
        if (showPrev && S.prev && S.prev.path) {
          var pp = S.prev.path;
          cctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim(); cctx.lineWidth = Math.max(1.5, 2 * SC);
          cctx.setLineDash([Math.round(7 * SC), Math.round(5 * SC)]);
          cctx.beginPath();
          for (i = 0; i < pp.length; i++) {
            if (i === 0) cctx.moveTo(CX(i), CY(pp[i])); else cctx.lineTo(CX(i), CY(pp[i]));
          }
          cctx.stroke();
          cctx.setLineDash([]);
        }
        /* the walk so far */
        cctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); cctx.lineWidth = Math.max(2, 2.4 * SC);
        cctx.beginPath();
        for (i = 0; i < n; i++) {
          var xx = CX(S.steps[i]), yy2 = CY(S.costs[i]);
          if (i === 0) cctx.moveTo(xx, yy2); else cctx.lineTo(xx, yy2);
        }
        cctx.stroke();
        cctx.restore();
        var ex = null, ey = null;
        if (showPrev && S.prev && S.prev.path) {
          ex = CX(S.prev.path.length - 1); ey = CY(S.prev.cost);
          cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-panel').trim(); cctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim(); cctx.lineWidth = Math.max(2, 2.2 * SC);
          cctx.beginPath(); cctx.arc(ex, ey, 5 * SC, 0, 2 * Math.PI); cctx.fill(); cctx.stroke();
        }
        /* P74 numbered markers: 1 at the start of the walk, 2 where it ends */
        function pmk(nm, mx, my) {
          cctx.save();
          cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); cctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-bg').trim(); cctx.lineWidth = 2 * SC;
          cctx.beginPath(); cctx.arc(mx, my, 10 * SC, 0, 2 * Math.PI); cctx.fill(); cctx.stroke();
          cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-panel').trim(); cctx.font = '' + FS + 'px sans-serif';
          cctx.textAlign = 'center'; cctx.textBaseline = 'middle';
          cctx.fillText(nm, mx, my + 0.5 * SC);
          cctx.restore();
        }
        var c0 = (S.costs.length ? S.costs[0] : (S.prev && S.prev.path ? S.prev.path[0] : null));
        if (c0 !== null && isFinite(c0)) pmk('1', CX(0) + 14 * SC, Math.min(CH - padB - 12 * SC, CY(c0) + 16 * SC));
        if (ex !== null) pmk('2', ex, Math.min(CH - padB - 12 * SC, ey + 20 * SC));

        /* title sits at the plot's top-right */
        cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); cctx.textAlign = 'right';
        cctx.font = '' + FS + 'px sans-serif';
        cctx.fillText('cost J (log scale)', CW - padR, 14 * SC);
        cctx.font = FS + 'px sans-serif'; cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim();
        cctx.textAlign = 'center';
        cctx.fillText('step', (padL + CW - padR) / 2, CH - 6 * SC);
        if (ex !== null) {
          var lab = 'walk ends', lw;
          cctx.font = '' + FS + 'px sans-serif'; lw = cctx.measureText(lab).width;
          cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim();
          var lx = ex + 9 * SC, ly = ey - 8 * SC;
          if (lx + lw > CW - padR) { lx = ex - 9 * SC - lw; }
          if (ly - FS < padT + 2 * SC) ly = ey + FS + 6 * SC;
          if (ly > CH - padB - 3 * SC) ly = ey - 8 * SC;
          cctx.textAlign = 'left';
          cctx.fillText(lab, lx, ly);
        }
        if (S.closed && S.costs.length === 2) {
          var sx = CX(1), sy = CY(S.costs[1]);
          cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-amber').trim(); cctx.beginPath(); cctx.arc(sx, sy, 5 * SC, 0, 2 * Math.PI); cctx.fill();
          cctx.font = '' + FS + 'px sans-serif'; cctx.textAlign = 'left';
          cctx.fillText('one solve', sx + 12 * SC, Math.max(padT + FS, sy - 14 * SC));
        }
        if (S.diverged) {
          cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim();
          var bw = 150 * SC, bh = 30 * SC;
          cctx.fillRect(CW / 2 - bw / 2, CH / 2 - bh / 2, bw, bh);
          cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-panel').trim(); cctx.textAlign = 'center';
          cctx.font = '' + Math.ceil(13 * SC) + 'px sans-serif';
          cctx.fillText('DIVERGED', CW / 2, CH / 2 + 5 * SC);
        } else if (S.prev && S.prev.diverged && !S.closed) {
          /* the current slider settings would diverge: say so */
          cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim();
          var bw2 = 200 * SC, bh2 = 30 * SC;
          cctx.fillRect(CW / 2 - bw2 / 2, CH / 2 - bh2 / 2, bw2, bh2);
          cctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-panel').trim(); cctx.textAlign = 'center';
          cctx.font = '' + Math.ceil(13 * SC) + 'px sans-serif';
          cctx.fillText('WOULD DIVERGE', CW / 2, CH / 2 + 5 * SC);
        }
      }
      function fmtJ(v) {
        if (!isFinite(v)) return 'diverged';
        if (v >= 1e6) return v.toExponential(2);
        return v >= 1e-4 ? v.toFixed(4) : v.toExponential(2);
      }
      function fmtW(v) {
        /* weights can blow up while diverging; raw 16-digit numbers are noise */
        if (!isFinite(v)) return 'diverged';
        var a = Math.abs(v);
        if (a >= 1e6 || (a > 0 && a < 1e-4)) return v.toExponential(2);
        return v.toFixed(4);
      }
      function syncSliderLabels() {
        var lr = lrFromSlider();
        var lv = document.getElementById('fitLrVal');
        var iv = document.getElementById('fitIterVal');
        if (lv) lv.textContent = lr.toFixed(3);
        if (iv) iv.textContent = String(itSlider.value);
        lrSlider.setAttribute('aria-valuetext', 'step size ' + lr.toFixed(3));
        itSlider.setAttribute('aria-valuetext', itSlider.value + ' iterations');
        if (playBtn) {
          var would = !!(S && S.prev && S.prev.diverged && !S.closed);
          playBtn.disabled = would;
          /* label set by play, stop and finish only */
        }
      }
      function updateStats() {
        var h, lr = lrFromSlider();
        syncSliderLabels();
        if (S.diverged || (S.prev && S.prev.diverged && !S.closed && S.step >= S.iters)) {
          h = '<span style="color:var(--fig-rose);font-weight:400">DIVERGED</span>' +
              ' at step size ' + lr.toFixed(3) + ' the steps overshoot the bottom and the cost grows without bound. Lower the step size or press Reset demo.';
        } else if (S.closed) {
          h = 'Closed form weights w1 = <strong>' + fmtW(S.w1) + '</strong>, w2 = <strong>' + fmtW(S.w2) +
              '</strong>, b = <strong>' + fmtW(S.b) + '</strong>; <var>\\(J\\)</var> = <strong>' + fmtJ(S.costs[S.costs.length - 1]) +
              '</strong>. ';
          if (S.prev && S.prev.diverged) {
            h += 'The walk at these settings diverges, so it never reaches these weights. Lower the step size to walk to the bottom.';
          } else if (S.prev && fmtW(S.prev.w1) === fmtW(S.w1) && fmtW(S.prev.w2) === fmtW(S.w2) && fmtW(S.prev.b) === fmtW(S.b)) {
            h += 'The walk at these settings ends at the same weights to the digits shown.';
          } else if (S.prev) {
            h += 'The walk at these settings ends short of them at w1 = <strong>' + fmtW(S.prev.w1) + '</strong>, w2 = <strong>' + fmtW(S.prev.w2) +
                 '</strong>, b = <strong>' + fmtW(S.prev.b) + '</strong> with cost <var>\\(J\\)</var> = <strong>' + fmtJ(S.prev.cost) + '</strong>.';
          }

        } else if (S.step >= S.iters) {
          h = 'Walk end, step ' + S.step + ' of ' + S.iters + ' at step size ' + lr.toFixed(3) +
              ': w1 = <strong>' + fmtW(S.w1) + '</strong>, w2 = <strong>' + fmtW(S.w2) + '</strong>, b = <strong>' + fmtW(S.b) +
              '</strong> ' + ((Math.abs(S.w1 - 5) < 0.001 && Math.abs(S.w2 - 2) < 0.001 && Math.abs(S.b - 2) < 0.001) ? 'at the bottom, marker <span class="pmk">2</span>,' : 'at the walk end, marker <span class="pmk">2</span>, still short of the bottom,') + ' with cost <var>\\(J\\)</var> = <strong>' + fmtJ(S.costs[S.costs.length - 1]) + '</strong>. Press Play to replay from zero weights.';
        } else {
          h = 'Step ' + S.step + ' of ' + S.iters + ' at step size ' + lr.toFixed(3) +
              ': w1 = <strong>' + fmtW(S.w1) + '</strong>, w2 = <strong>' + fmtW(S.w2) + '</strong>, b = <strong>' + fmtW(S.b) +
              '</strong>; <var>\\(J\\)</var> = <strong>' + fmtJ(S.costs[S.costs.length - 1]) + '</strong>.';
        }
        stats.innerHTML = h;
        if (window.siteMath) siteMath.typeset(stats);
        reserveFitStats();
        lastStatsT = performance.now();
      }

      /* Scroll-stability (2026-10-09): the stats line is tallest at rest (the
         "walk preview" suffix) and shrinks 73->49px at the first Play tick when
         the suffix drops, moving the page. The DIVERGED variant is taller
         still. Reserve the tallest variant's height. Follows the r3scroll
         reserve pattern. */
      function reserveFitStats() {
        var prev = stats.innerHTML, max = 0, i;
        var samples = [
          'Walk end, step 200 of 200 at step size 0.102: w1 = <strong>5.0000</strong>, w2 = <strong>2.0000</strong>, b = <strong>2.0000</strong>; <var>\\(J\\)</var> = <strong>5.33e-16</strong>. Press Play to replay from zero weights.',
          '<span style="color:var(--fig-rose);font-weight:400">DIVERGED</span> at step size 2.500 the steps overshoot the bottom and the cost grows without bound. Lower the step size or press Reset demo.'
        ];
        for (i = 0; i < samples.length; i++) {
          stats.innerHTML = samples[i];
          if (window.siteMath) siteMath.typeset(stats);
          max = Math.max(max, stats.getBoundingClientRect().height);
        }
        stats.innerHTML = prev;
        if (window.siteMath) siteMath.typeset(stats);
        stats.style.minHeight = Math.ceil(max) + 'px';
      }

      /* ---- events ---- */
      if (playBtn) {
        playBtn.addEventListener('click', function () {
          if (S.timer) { stop(); return; }
          if (demo) playScrollEnsure(demo);
          if (S.diverged || S.closed) restart();
          S.iters = parseInt(itSlider.value, 10) || 200;
          if (S.step >= S.iters) restart();
          if (S.step === 0) tickN = 0;
          if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            restart(); S.rmNote = true; finishWalk(); return;
          }
          playBtn.textContent = 'Pause';
          if (stats) stats.setAttribute('aria-live', 'off');
          /* Round 8: a paused walk resumes without firing an immediate step:
             re-arm the 2250ms schedule so the next tick lands a full tick
             after the resume click. Fresh starts keep their immediate first
             tick. */
          if (S.step > 0) {
            S.timer = setTimeout(tick, TICK_MS);
          } else {
            tick();
          }
        });
      }
      if (resetBtn) resetBtn.addEventListener('click', function () { reset(); });
      if (cfBtn) {
        cfBtn.addEventListener('click', function () {
          stop();
          S.w1 = CF[0]; S.w2 = CF[1]; S.b = CF[2];
          S.closed = true; S.step = S.iters; S.diverged = false;
          updateZ();
          /* one move: the cost drops from the start straight to the solve */
          S.costs = [S.costs[0], cost()]; S.steps = [0, 1];
          refreshPreview();
          draw(); updateStats();
        });
      }
      lrSlider.addEventListener('input', function () {
        var lr = lrFromSlider();
        /* a new rate means a new walk: restart from the start (also mid-run,
           so the cost curve never splices two rates together) */
        restAtEnd();
      });
      itSlider.addEventListener('input', function () {
        var v = parseInt(itSlider.value, 10);
        if (!isFinite(v)) v = 200;
        restAtEnd();
      });
      new MutationObserver(function(){ draw(); }).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
      reset();
      if (demo) demo.wtStep = function (ordinal) {
        var lo = +itSlider.min || 50, hi = +itSlider.max || lo, stepN = +itSlider.step || 10;
        itSlider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
        restAtEnd();
      };
    })();
    
