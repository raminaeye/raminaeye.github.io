
    (function () {
      var LINF = 1.5, KK = 2.0, ALPHA = 0.05;
      function lossAt(C) { return LINF + KK * Math.pow(C, -ALPHA); }
      var slider = document.getElementById('slBudgetRange');
      var valEl = document.getElementById('slBudgetVal');
      var statsEl = document.getElementById('slBudgetStats');
      var playBtn = document.getElementById('slBudgetPlay');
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
      var cv = document.getElementById('slBudgetCanvas');
      var ctx = cv.getContext('2d');
      var logMode = true;
      var PAD = { l: 58, r: 14, t: 14, b: 42 };
      var FS = 15; /* coordinates are CSS pixels, so 15px renders 15px effective */
      var playing = false, playTimer = null;
      var endHold = false;

      function powLabel(e, x, y) {
        ctx.save(); ctx.textAlign = 'left';
        var f = ctx.font, w1 = ctx.measureText('10').width;
        ctx.font = Math.round(FS * 0.75) + 'px sans-serif';
        var w2 = ctx.measureText(String(e)).width;
        var x0 = x - (w1 + w2) / 2;
        ctx.fillText(String(e), x0 + w1, y - FS * 0.45);
        ctx.font = f; ctx.fillText('10', x0, y);
        ctx.restore();
      }

      function draw() {
        var dpr = window.devicePixelRatio || 1;
        var w = cv.clientWidth, h = cv.clientHeight;
        if (!w || !h) { return; }
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        var logC = parseFloat(slider.value);
        var C = Math.pow(10, logC);
        var X, Y, e, i;
        ctx.font = FS + 'px sans-serif';
        /* measurement-driven layout: left pad fits the y-title lane plus the widest tick label */
        var tickLabels = ['0.25', '0.20', '0.15', '0.12'];
        var tickW = 0;
        tickLabels.forEach(function (s) { tickW = Math.max(tickW, ctx.measureText(s).width); });
        PAD.l = Math.ceil(10 + FS + 6 + tickW + 6);
        var xTitleMain = 'compute budget, FLOPs';
        var xTitleSub = '(log scale)';
        var xTitle = xTitleMain + ' ' + xTitleSub;
        var twoLine = ctx.measureText(xTitle).width > (w - PAD.l - PAD.r);
        PAD.b = twoLine ? 68 : 42;
        var yTitleX = 10 + FS / 2;
        /* axis titles, drawn after the grid: two-line fallback when the title is wider than the plot */
        function drawAxisTitles(yLabel) {
          ctx.fillStyle = '#555'; ctx.textAlign = 'center';
          var cx0 = (PAD.l + w - PAD.r) / 2;
          if (twoLine) {
            ctx.fillText(xTitleMain, cx0, h - 24);
            ctx.fillText(xTitleSub, cx0, h - 8);
          } else {
            ctx.fillText(xTitle, cx0, h - 6);
          }
          ctx.save();
          ctx.translate(yTitleX, (PAD.t + h - PAD.b) / 2); ctx.rotate(-Math.PI / 2);
          ctx.fillText(yLabel, 0, 0);
          ctx.restore();
        }
        if (logMode) {
          var yHi = Math.log10(0.26), yLo = Math.log10(0.12);
          X = function (c) { return PAD.l + (Math.log10(c) - 18) / 6 * (w - PAD.l - PAD.r); };
          Y = function (g) { return PAD.t + (yHi - Math.log10(g)) / (yHi - yLo) * (h - PAD.t - PAD.b); };
          ctx.strokeStyle = '#e8eaed'; ctx.lineWidth = 1;
          for (e = 18; e <= 24; e++) {
            var gx = X(Math.pow(10, e));
            ctx.beginPath(); ctx.moveTo(gx, PAD.t); ctx.lineTo(gx, h - PAD.b); ctx.stroke();
          }
          var gaps = [0.25, 0.2, 0.15, 0.12];
          ctx.fillStyle = '#888'; ctx.textAlign = 'right';
          gaps.forEach(function (g) {
            var gy = Y(g);
            ctx.beginPath(); ctx.moveTo(PAD.l, gy); ctx.lineTo(w - PAD.r, gy); ctx.stroke();
            ctx.fillText(g.toFixed(2), PAD.l - 6, gy + 4);
          });
          ctx.textAlign = 'center';
          for (e = 18; e <= 24; e += 2) { powLabel(e, X(Math.pow(10, e)), h - PAD.b + 18); }
          drawAxisTitles('loss above floor');
          /* the power-law line, clipped to the plot rect */
          ctx.save();
          ctx.beginPath(); ctx.rect(PAD.l, PAD.t, w - PAD.l - PAD.r, h - PAD.t - PAD.b); ctx.clip();
          ctx.strokeStyle = '#2471a3'; ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (i = 0; i <= 200; i++) {
            var cc = Math.pow(10, 18 + 6 * i / 200);
            var px = X(cc), py = Y(KK * Math.pow(cc, -ALPHA));
            if (i === 0) { ctx.moveTo(px, py); } else { ctx.lineTo(px, py); }
          }
          ctx.stroke();
          ctx.restore();
          var mx = X(C), my = Y(KK * Math.pow(C, -ALPHA));
          ctx.strokeStyle = '#c0392b'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(mx, PAD.t); ctx.lineTo(mx, h - PAD.b); ctx.stroke();
          ctx.setLineDash([]);
          /* the 10x point and the drop it buys, drawn on the line */
          if (logC + 1 <= 24.0001) {
            var tx = X(C * 10), ty = Y(KK * Math.pow(C * 10, -ALPHA));
            ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(tx, my); ctx.lineTo(tx, ty); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(tx, ty, 6, 0, 2 * Math.PI); ctx.fill();
            ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(tx, ty, 6, 0, 2 * Math.PI); ctx.stroke();
          }
          ctx.fillStyle = '#c0392b';
          ctx.beginPath(); ctx.arc(mx, my, 6, 0, 2 * Math.PI); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(mx, my, 6, 0, 2 * Math.PI); ctx.stroke();
        }
        var L = lossAt(C);
        var L10 = lossAt(C * 10);
        valEl.innerHTML = '10<sup>' + logC + '</sup>';
        slider.setAttribute('aria-valuetext', '10 to the power ' + logC + ' FLOPs');
        if (playing) { statsEl.innerHTML = 'Sweeping the budget\u2026'; return; }
        statsEl.innerHTML = 'loss <strong>' + L.toFixed(3) + '</strong>, 10\u00d7 more compute falls <strong>' + (L - L10).toFixed(3) + '</strong>';
      }

      var paused = false;
      function stopPlay(hideMs) {
        playing = false; playBtn.textContent = 'Play';
        if (playTimer) { clearTimeout(playTimer); playTimer = null; }
        endHold = false;
      }
      playBtn.addEventListener('click', function () {
        if (playing) { stopPlay(2000); paused = true; return; }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { slider.value = '23'; draw(); return; }
        playing = true; playBtn.textContent = 'Pause';
        /* Play sweeps the whole range, one power of ten per stop, holding each
           stop 3000 ms because the budget label changes (P33). */
        if (!paused) { slider.value = '18'; }
        paused = false;
        draw();
        playScrollEnsure(document.getElementById('slBudget'));
        function slbSchedule() {
          playTimer = setTimeout(function () {
            var v = parseFloat(slider.value) + 1;
            var done = v >= 23;
            if (done) { v = 23; }
            slider.value = String(v);
            draw();
            if (done) {
              /* Hold the last stop one full tick before stopping, so the last step holds its dwell like every other. */
              if (endHold) { stopPlay(2000); draw(); return; }
              endHold = true;
            }
            slbSchedule();
          }, 3000);
        }
        slbSchedule();
      });
      function setFromEvent(ev) {
        var r = cv.getBoundingClientRect();
        var frac = (ev.clientX - r.left - PAD.l) / (cv.clientWidth - PAD.l - PAD.r);
        frac = Math.max(0, Math.min(1, frac));
        var logC = 18 + 6 * frac;
        slider.value = String(Math.round(Math.max(18, Math.min(23, logC))));
        draw();
      }
      var dragging = false;
      cv.addEventListener('pointerdown', function (ev) { dragging = true; try { cv.setPointerCapture(ev.pointerId); } catch (err) {} setFromEvent(ev); });
      cv.addEventListener('pointermove', function (ev) { if (dragging) { setFromEvent(ev); } });
      cv.addEventListener('pointerup', function () { dragging = false; });
      cv.addEventListener('pointercancel', function () { dragging = false; });
      slider.addEventListener('input', function () { stopPlay(600); draw(); });
      document.getElementById('slBudgetReset').addEventListener('click', function () {
        stopPlay(600);
        slider.value = '20';
        draw();
      });
      window.addEventListener('resize', draw);
      document.getElementById('slBudget').wtStep = function (ordinal) { slider.value = String(Math.max(18, Math.min(23, 18 + (ordinal | 0)))); draw(); };
      draw();
    })();
    