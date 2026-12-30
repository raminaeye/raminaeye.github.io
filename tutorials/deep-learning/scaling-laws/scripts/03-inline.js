
    (function () {
      var Ns = [1e3, 1e4, 1e5, 1e6, 1e7];
      var Ls = [1.56325, 1.52000, 1.50632, 1.50200, 1.50063];
      var slider = document.getElementById('slLinfRange');
      var valEl = document.getElementById('slLinfVal');
      var statsEl = document.getElementById('slLinfStats');
      var meterFill = document.getElementById('slLinfMeterFill');
      var playBtn = document.getElementById('slLinfPlay');
      var cv = document.getElementById('slLinfCanvas');
      var ctx = cv.getContext('2d');
      var PAD = { l: 56, r: 14, t: 14, b: 42 };
      var FS = 15; /* coordinates are CSS pixels, so 15px renders 15px effective */
      var playing = false, playTimer = null;
      var endHold = false;
      function reserveLinf() {
        var prev = statsEl.innerHTML, max = 0;
        ['fitted \\(\\alpha\\) <strong>0.47</strong>', 'Raising the guess\u2026',
         'The guess is above the loss of every run, so it cannot be the irreducible loss.',
         'The guess is above the loss of 3 runs, so it cannot be the irreducible loss.'].forEach(function (t) {
          statsEl.innerHTML = t; if (window.siteMath) siteMath.typeset(statsEl); max = Math.max(max, statsEl.getBoundingClientRect().height);
        });
        statsEl.innerHTML = prev; if (window.siteMath) siteMath.typeset(statsEl); statsEl.style.minHeight = Math.ceil(max) + 'px';
      }

      function draw() {
        var dpr = window.devicePixelRatio || 1;
        var w = cv.clientWidth, h = cv.clientHeight;
        if (!w || !h) { return; }
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        var g = parseFloat(slider.value);
        var xs = [], ys = [];
        var i;
        for (i = 0; i < Ns.length; i++) {
          var gap = Ls[i] - g;
          if (gap > 0) { xs.push(Math.log10(Ns[i])); ys.push(Math.log10(gap)); }
        }
        valEl.textContent = g.toFixed(2);
        slider.setAttribute('aria-valuetext', 'guessed irreducible loss ' + g.toFixed(2));
        ctx.font = FS + 'px sans-serif';
        var dropped = [];
        for (i = 0; i < Ns.length; i++) { if (Ls[i] - g <= 0) { dropped.push(Math.log10(Ns[i])); } }
        /* a line through two points is always straight, so the meter and
           the fit need at least three usable runs */
        var fittable = xs.length >= 3;
        var n = xs.length, mx = 0, my = 0;
        for (i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
        if (n) { mx /= n; my /= n; }
        var sxy = 0, sxx = 0, syy = 0;
        for (i = 0; i < n; i++) {
          sxy += (xs[i] - mx) * (ys[i] - my);
          sxx += (xs[i] - mx) * (xs[i] - mx);
          syy += (ys[i] - my) * (ys[i] - my);
        }
        var slope = fittable ? sxy / sxx : 0;
        var icept = my - slope * mx;
        var r = fittable ? sxy / Math.sqrt(sxx * syy) : 0;
        var ar = Math.abs(r);
        var ymin, ymax, pad;
        if (fittable) {
          ymin = Math.min.apply(null, ys); ymax = Math.max.apply(null, ys);
          pad = Math.max((ymax - ymin) * 0.15, 0.05);
          ymin -= pad; ymax += pad;
        } else {
          /* fewer than two runs left: keep a fixed frame so the surviving
             run and the dropped runs stay on screen */
          ymin = -4.0; ymax = -1.0;
        }
        /* dropped runs sit on a lane under the plot, so reserve room for it */
        var laneH = dropped.length ? 30 : 0;
        /* measurement-driven layout: left pad fits the y-title lane plus the widest tick label */
        /* recheck1 F4: ticks name the true gap, not its log: whole decades as
           10 to a power when two or more fit, else five values in plain numbers */
        var yTickVals = [], kLo = Math.ceil(ymin - 1e-9), kHi = Math.floor(ymax + 1e-9);
        var yExp = kHi - kLo >= 1, smallF = Math.round(FS * 0.75) + 'px sans-serif';
        if (yExp) { for (i = kLo; i <= kHi; i++) { yTickVals.push(i); } }
        else { for (i = 0; i <= 4; i++) { yTickVals.push(ymin + (ymax - ymin) * i / 4); } }
        function gapLab(v) { var t = Math.pow(10, v); return t >= 0.1 ? t.toFixed(2) : t.toPrecision(2); }
        function expLab(k) { return String(k).replace('-', '\u2212'); }
        function tickWd(v) {
          if (!yExp) { return ctx.measureText(gapLab(v)).width; }
          var w1 = ctx.measureText('10').width; ctx.font = smallF;
          var w2 = ctx.measureText(expLab(v)).width; ctx.font = FS + 'px sans-serif';
          return w1 + w2;
        }
        var tickW = 0;
        yTickVals.forEach(function (v) { tickW = Math.max(tickW, tickWd(v)); });
        PAD.l = Math.ceil(10 + FS + 6 + tickW + 6);
        var xTitleMain = 'dataset size', xTitleSub = '(log scale)';
        var twoLine = ctx.measureText(xTitleMain + ' ' + xTitleSub).width > (w - PAD.l - PAD.r);
        PAD.b = (twoLine ? 54 : 42) + laneH;
        var yTitleX = 10 + FS / 2;
        /* X domain padded by 0.2 on each side (3 to 7 becomes 2.8 to 7.2),
           so the leftmost and rightmost runs sit fully inside the plot
           instead of half outside, cut by the axes edges. */
        var X = function (lx) { return PAD.l + (lx - 2.8) / 4.4 * (w - PAD.l - PAD.r); };
        var Y = function (ly) { return h - PAD.b - (ly - ymin) / (ymax - ymin) * (h - PAD.t - PAD.b); };
        var tickY = h - PAD.b + 18 + laneH;
        ctx.strokeStyle = '#e8eaed'; ctx.lineWidth = 1;
        ctx.fillStyle = '#888'; ctx.textAlign = 'right';
        for (i = 0; i < yTickVals.length; i++) {
          var tyy = yTickVals[i];
          var gy = Y(tyy);
          ctx.beginPath(); ctx.moveTo(PAD.l, gy); ctx.lineTo(w - PAD.r, gy); ctx.stroke();
          if (!yExp) { ctx.fillText(gapLab(tyy), PAD.l - 6, gy + 4); continue; }
          ctx.font = smallF; var ew = ctx.measureText(expLab(tyy)).width;
          ctx.fillText(expLab(tyy), PAD.l - 6, gy + 4 - FS * 0.45);
          ctx.font = FS + 'px sans-serif'; ctx.fillText('10', PAD.l - 6 - ew, gy + 4);
        }
        ctx.textAlign = 'center';
        var xe = [3, 4, 5, 6, 7];
        xe.forEach(function (xe2, ii) {
          ctx.save(); ctx.textAlign = 'left';
          var f0 = ctx.font, w1 = ctx.measureText('10').width;
          ctx.font = Math.round(FS * 0.75) + 'px sans-serif';
          var w2 = ctx.measureText(String(xe2)).width, x0 = X(xe2) - (w1 + w2) / 2;
          ctx.fillText(String(xe2), x0 + w1, tickY - FS * 0.45);
          ctx.font = f0; ctx.fillText('10', x0, tickY); ctx.restore();
        });
        /* axis titles, drawn after the grid: two-line fallback when the title is wider than the plot */
        ctx.fillStyle = '#555';
        var xcx0 = (PAD.l + w - PAD.r) / 2;
        if (twoLine) {
          ctx.fillText(xTitleMain, xcx0, h - 26);
          ctx.fillText(xTitleSub, xcx0, h - 10);
        } else {
          ctx.fillText(xTitleMain + ' ' + xTitleSub, xcx0, h - 6);
        }
        ctx.save();
        ctx.translate(yTitleX, (PAD.t + h - PAD.b) / 2); ctx.rotate(-Math.PI / 2);
        ctx.fillText('loss above guess', 0, 0);
        ctx.restore();
        /* data marks clipped to the plot rect so they can never cover the tick labels */
        ctx.save();
        ctx.beginPath(); ctx.rect(PAD.l, PAD.t, w - PAD.l - PAD.r, h - PAD.t - PAD.b); ctx.clip();
        if (fittable) {
          ctx.strokeStyle = '#5d6d7e'; ctx.setLineDash([7, 5]); ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(X(3), Y(slope * 3 + icept));
          ctx.lineTo(X(7), Y(slope * 7 + icept));
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = '#2471a3';
        for (i = 0; i < n; i++) {
          ctx.beginPath(); ctx.arc(X(xs[i]), Y(ys[i]), 5, 0, 2 * Math.PI); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(X(xs[i]), Y(ys[i]), 5, 0, 2 * Math.PI); ctx.stroke();
        }
        ctx.restore();
        /* dropped runs: hollow red rings on a lane below the plot, at their
           own data size, because L minus the guess is zero or negative and
           has no log */
        if (dropped.length) {
          var laneY = h - PAD.b + 16;
          ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
          dropped.forEach(function (lx) {
            ctx.beginPath(); ctx.arc(X(lx), laneY, 5, 0, 2 * Math.PI); ctx.stroke();
          });
          ctx.fillStyle = '#c0392b'; ctx.font = FS + 'px sans-serif';
          var lab = 'loss below the guess';
          var lw = ctx.measureText(lab).width;
          var lx0 = X(Math.min.apply(null, dropped)) - 10 - lw;
          ctx.textAlign = 'left';
          if (lx0 >= PAD.l) {
            /* room left of the first dropped run: label on the lane */
            ctx.fillText(lab, lx0, laneY + 4);
          } else {
            /* most runs dropped: label inside the plot, top right, where the
               dropped (largest) data sizes would have been */
            ctx.textAlign = 'right';
            ctx.fillText(lab + ' \u2193', w - PAD.r - 6, PAD.t + 16);
          }
        }
        meterFill.style.width = (ar * 100).toFixed(1) + '%';
        if (fittable) {
          statsEl.innerHTML = playing ? 'Raising the guess\u2026' : 'straightness <strong>' + Math.round(ar * 100) + '%</strong>, fitted \\(\\alpha\\) <strong>' + (-slope).toFixed(2).replace('-', '\u2212') + '</strong>';
          if (window.siteMath) siteMath.typeset(statsEl);
        } else {
          statsEl.innerHTML = xs.length === 0 ? 'The guess is above the loss of every run, so it cannot be the irreducible loss.' :
            'The guess is above the loss of ' + (5 - xs.length) + ' runs, so it cannot be the irreducible loss.';
        }
      }

      var paused = false;
      function stopPlay(hideMs) {
        playing = false; playBtn.textContent = 'Play';
        if (playTimer) { clearTimeout(playTimer); playTimer = null; }
        endHold = false;
      }
      playBtn.addEventListener('click', function () {
        if (playing) { stopPlay(2000); paused = true; return; }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { slider.value = '1.50'; draw(); return; }
        playing = true; playBtn.textContent = 'Pause';
        if (!paused) { slider.value = '1.30'; }
        paused = false; draw();
        playScrollEnsure(document.getElementById('slLinf'));
        /* Play: sweep the guessed floor up to the true floor 1.50 and stop
           there, on the perfectly straight fit, starting from 1.30 in 0.04 steps,
           3000ms per stop (5 stops, 15s on a fresh run). Guesses past 1.50 drop runs onto the
           red lane; that state stays reachable by hand with the slider. */
        function sllSchedule() {
          playTimer = setTimeout(function () {
            var v = Math.round((parseFloat(slider.value) + 0.04) * 100) / 100;
            var done = v >= 1.50;
            if (done) { v = 1.50; }
            slider.value = v.toFixed(2);
            draw();
            if (done) {
              /* Hold the last stop one full tick before stopping, so the last step holds its dwell like every other. */
              if (endHold) { stopPlay(2000); draw(); return; }
              endHold = true;
            }
            sllSchedule();
          }, 3000);
        }
        sllSchedule();
      });
      slider.addEventListener('input', function () { stopPlay(600); draw(); });
      document.getElementById('slLinfReset').addEventListener('click', function () {
        stopPlay(600);
        slider.value = '1.40';
        draw();
      });
      window.addEventListener('resize', function () { reserveLinf(); draw(); });
      document.getElementById('slLinf').wtStep = function (ordinal) { slider.value = Math.max(1.30, Math.min(1.70, 1.30 + 0.04 * (ordinal | 0))).toFixed(2); draw(); };
      reserveLinf();
      draw();
    })();
    