
    (function () {
      var A = 406.4, EA = 0.34, B = 410.7, EB = 0.28;
      function splitND(C, r) { return [Math.sqrt(C * r / 6), Math.sqrt(C / (6 * r))]; }
      function lossND(N, D) { return 1.69 + A * Math.pow(N, -EA) + B * Math.pow(D, -EB); }
      var sSlider = document.getElementById('slChinSplit');
      var sVal = document.getElementById('slChinSplitVal');
      var statsEl = document.getElementById('slChinStats');
      var playBtn = document.getElementById('slChinPlay');
      /* recheck1 F6: the mid-run label is 'Pause' site-wide; 'Pause' is
         wider than 'Play', so reserve the widest label's border-box width up
         front or the row reflows on the label swap. Follows the Round 5/6 pattern. */
      (function () {
        if (!playBtn) return;
        var prev = playBtn.textContent, max = 0;
        ['Play', 'Pause'].forEach(function (t) {
          playBtn.textContent = t;
          max = Math.max(max, playBtn.getBoundingClientRect().width);
        });
        playBtn.textContent = prev;
        /* Buttons are border-box in this UA stylesheet, so minWidth floors the
           measured border-box width directly. */
        playBtn.style.minWidth = Math.ceil(max) + 'px';
      })();
      var cv = document.getElementById('slChinCanvas');
      var ctx = cv.getContext('2d');
      var PAD = { l: 58, r: 14, t: 14, b: 42 };
      var FS = 15; /* coordinates are CSS pixels, so 15px renders 15px effective */
      var playing = false, playTimer = null;
      var endHold = false;
      var CHIN_C = 1e23; /* budget fixed at 1e23 FLOPs */

      function fmtC(C) {
        var e = Math.floor(Math.log10(C) + 1e-9);
        return (C / Math.pow(10, e)).toFixed(2) + 'e' + e;
      }
      function fmtBig(v) {
        if (v >= 1e12) { return (v / 1e12).toFixed(1) + 'T'; }
        if (v >= 1e9) { return (v / 1e9).toFixed(1) + 'B'; }
        if (v >= 1e6) { return (v / 1e6).toFixed(1) + 'M'; }
        return v.toFixed(0);
      }
      function fmtR(r) {
        if (r >= 10) { return r.toFixed(0); }
        if (r >= 1) { return r.toFixed(1); }
        if (r >= 0.01) { return r.toFixed(3); }
        return r.toPrecision(1);
      }

      function draw() {
        var dpr = window.devicePixelRatio || 1;
        var w = cv.clientWidth, h = cv.clientHeight;
        if (!w || !h) { return; }
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        var C = CHIN_C;
        var logr = -parseFloat(sSlider.value);
        var r = Math.pow(10, logr);
        var i, k;
        var xs = [], ys = [];
        for (i = 0; i <= 160; i++) {
          var lr = -4 + 5 * i / 160, rr = Math.pow(10, lr);
          var nd = splitND(C, rr);
          xs.push(lr); ys.push(lossND(nd[0], nd[1]));
        }
        var ymin = Math.min.apply(null, ys), ymax = Math.max.apply(null, ys);
        var pad = (ymax - ymin) * 0.1; ymin -= pad * 3; ymax += pad;
        var bestL = 1e9, bestLogr = 0;
        for (k = 0; k <= 400; k++) {
          var lr2 = -4 + 5 * k / 400, rr2 = Math.pow(10, lr2);
          var nd2 = splitND(C, rr2), L2 = lossND(nd2[0], nd2[1]);
          if (L2 < bestL) { bestL = L2; bestLogr = lr2; }
        }
        var lr0 = bestLogr;
        for (k = -100; k <= 100; k++) {
          var lr3 = lr0 + k * 0.000125, nd3 = splitND(C, Math.pow(10, lr3)), L3 = lossND(nd3[0], nd3[1]);
          if (L3 < bestL) { bestL = L3; bestLogr = lr3; }
        }
        /* measurement-driven layout: left pad fits the widest y-tick label */
        ctx.font = FS + 'px sans-serif';
        var yTickLabs = [];
        for (i = 0; i <= 4; i++) { yTickLabs.push((ymin + (ymax - ymin) * i / 4).toFixed(2)); }
        var tickW = 0;
        yTickLabs.forEach(function (s) { tickW = Math.max(tickW, ctx.measureText(s).width); });
        PAD.l = Math.ceil(10 + FS + 6 + tickW + 6);
        var xTitleMain = 'tokens per parameter', xTitleSub = '(log scale)';
        var twoLine = ctx.measureText(xTitleMain + ' ' + xTitleSub).width > (w - PAD.l - PAD.r);
        PAD.b = twoLine ? 68 : 42;
        /* X domain padded by 0.25 on each side (-4 to 1 becomes -4.25 to
           1.25), so the your-split marker and the optimum diamond sit fully
           inside the plot at either end of the slider. */
        /* lx is log10(N/D); the axis runs in tokens per parameter, so flip it */
        var X = function (lx) { return PAD.l + (1.25 - lx) / 5.5 * (w - PAD.l - PAD.r); };
        var Y = function (l) { return h - PAD.b - (l - ymin) / (ymax - ymin) * (h - PAD.t - PAD.b); };
        ctx.strokeStyle = '#e8eaed'; ctx.lineWidth = 1;
        ctx.fillStyle = '#888'; ctx.textAlign = 'right';
        for (i = 0; i <= 4; i++) {
          var ty = ymin + (ymax - ymin) * i / 4, gy = Y(ty);
          ctx.beginPath(); ctx.moveTo(PAD.l, gy); ctx.lineTo(w - PAD.r, gy); ctx.stroke();
          ctx.fillText(yTickLabs[i], PAD.l - 6, gy + 4);
        }
        ctx.textAlign = 'center';
        var ticks = [[1, '0.1'], [0, '1'], [-1, '10'], [-2, '100'], [-3, '1000'], [-4, '10000']];
        ticks.forEach(function (t) { ctx.fillText(t[1], X(t[0]), h - PAD.b + 18); });
        /* axis title, drawn after the grid: two-line fallback when the title is wider than the plot */
        ctx.fillStyle = '#555';
        var xcx0 = (PAD.l + w - PAD.r) / 2;
        if (twoLine) {
          ctx.fillText(xTitleMain, xcx0, h - 26);
          ctx.fillText(xTitleSub, xcx0, h - 10);
        } else {
          ctx.fillText(xTitleMain + ' ' + xTitleSub, xcx0, h - 6);
        }
        ctx.save();
        ctx.translate(10 + FS / 2, (PAD.t + h - PAD.b) / 2); ctx.rotate(-Math.PI / 2);
        ctx.fillText('predicted loss', 0, 0);
        ctx.restore();
        /* data marks clipped to the plot rect so they can never cover the tick labels */
        ctx.save();
        ctx.beginPath(); ctx.rect(PAD.l, PAD.t, w - PAD.l - PAD.r, h - PAD.t - PAD.b); ctx.clip();
        ctx.strokeStyle = '#2471a3'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (i = 0; i < xs.length; i++) {
          var px = X(xs[i]), py = Y(ys[i]);
          if (i === 0) { ctx.moveTo(px, py); } else { ctx.lineTo(px, py); }
        }
        ctx.stroke();
        var nd0 = splitND(C, r), L0 = lossND(nd0[0], nd0[1]);
        var ox = X(bestLogr), oy = Y(bestL);
        ctx.fillStyle = '#d4a017';
        ctx.beginPath();
        ctx.moveTo(ox, oy - 8); ctx.lineTo(ox + 8, oy); ctx.lineTo(ox, oy + 8); ctx.lineTo(ox - 8, oy);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.save(); ctx.font = FS + 'px sans-serif'; ctx.fillStyle = '#9a7d0a';
        var bestLab = 'best near ' + Math.round(1 / Math.pow(10, bestLogr)) + ' tokens per parameter';
        var blw = ctx.measureText(bestLab).width;
        ctx.textAlign = 'left';
        /* keep the label clear of the red your-split line: centred under the
           optimum unless the line would cross it, then pushed to the far side */
        var mx = X(logr), my = Y(L0);
        function placeLab(wd) {
          var x = Math.max(PAD.l + 4, Math.min(ox - wd / 2, w - PAD.r - wd - 2));
          if (mx > x - 6 && mx < x + wd + 6) {
            x = (mx - 8 - wd >= PAD.l + 4) ? mx - 8 - wd : mx + 8;
            if (x + wd > w - PAD.r - 2) { return null; }
          }
          return x;
        }
        var labLines = [bestLab], blx = placeLab(blw);
        if (blx === null) {
          /* too wide beside the line: two lines, then place again */
          labLines = ['best near ' + Math.round(1 / Math.pow(10, bestLogr)), 'tokens per parameter'];
          blw = Math.max(ctx.measureText(labLines[0]).width, ctx.measureText(labLines[1]).width);
          blx = placeLab(blw);
          if (blx === null) { blx = PAD.l + 4; }
        }
        labLines.forEach(function (t, j) { ctx.fillText(t, blx, oy + 26 + j * (FS + 3)); });
        ctx.restore();
        ctx.strokeStyle = '#c0392b'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(mx, PAD.t); ctx.lineTo(mx, h - PAD.b); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#c0392b';
        ctx.beginPath(); ctx.arc(mx, my, 6, 0, 2 * Math.PI); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(mx, my, 6, 0, 2 * Math.PI); ctx.stroke();
        ctx.restore();
        var t1 = A * Math.pow(nd0[0], -EA), t2 = B * Math.pow(nd0[1], -EB);
        var pen = L0 - bestL, penPct = 100 * pen / bestL;
        sVal.textContent = fmtR(Math.pow(10, parseFloat(sSlider.value)));
        sSlider.setAttribute('aria-valuetext', fmtR(Math.pow(10, parseFloat(sSlider.value))) + ' tokens per parameter');
        statsEl.innerHTML = playing ? 'Sweeping the split\u2026' :
          (penPct < 0.05 ? 'at the best split' : '<strong>+' + penPct.toFixed(1) + '%</strong> above the best split');
        reserveSlChinStats();
      }

      /* Scroll-stability (2026-10-09): the stats line wraps to different
         heights at 390px as the N/D sweep changes the formatted numbers
         (130<->104px); without a reserve the div breathed mid-Play, moving
         the page. Reserve the tallest variant's height. Follows the r3scroll
         reserve pattern. */
      function reserveSlChinStats() {
        var prev = statsEl.innerHTML, max = 0, i;
        var worst = '<strong>+123.4%</strong> above the best split';
        var worst2 = 'Sweeping the split\u2026';
        var samples = [prev, worst, worst2];
        for (i = 0; i < samples.length; i++) {
          statsEl.innerHTML = samples[i];
          max = Math.max(max, statsEl.getBoundingClientRect().height);
        }
        statsEl.innerHTML = prev;
        statsEl.style.minHeight = Math.ceil(max) + 'px';
      }

      var paused = false;
      function stopPlay(hideMs) {
        playing = false; playBtn.textContent = 'Play';
        if (playTimer) { clearTimeout(playTimer); playTimer = null; }
        endHold = false;
      }
      playBtn.addEventListener('click', function () {
        if (playing) { stopPlay(2000); paused = true; return; }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { sSlider.value = '4'; draw(); return; }
        playing = true; playBtn.textContent = 'Pause';
        if (!paused) { sSlider.value = '-1'; }
        paused = false;
        draw();
        playScrollEnsure(document.getElementById('slChin'));
        /* Play: sweep the N/D split from -1 toward the param-heavy end (4)
           in 1-dex steps, 3000ms per stop (5 stops, 15s on a fresh run). */
        function slcSchedule() {
          playTimer = setTimeout(function () {
            var v = Math.round((parseFloat(sSlider.value) + 1) * 100) / 100;
            var done = v >= 4;
            if (done) { v = 4; }
            sSlider.value = v.toFixed(2);
            draw();
            if (done) {
              /* Hold the last stop one full tick before stopping, so the last step holds its dwell like every other. */
              if (endHold) { stopPlay(2000); draw(); return; }
              endHold = true;
            }
            slcSchedule();
          }, 3000);
        }
        slcSchedule();
      });
      sSlider.addEventListener('input', function () { stopPlay(600); draw(); });
      document.getElementById('slChinReset').addEventListener('click', function () {
        stopPlay(600);
        sSlider.value = '0';
        draw();
      });
      window.addEventListener('resize', draw);
      document.getElementById('slChin').wtStep = function (ordinal) { sSlider.value = String(Math.max(-1, Math.min(4, -1 + (ordinal | 0)))); draw(); };
      draw();
    })();
    