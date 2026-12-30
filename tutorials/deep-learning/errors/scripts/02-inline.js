
    (function () {
      var capSlider = document.getElementById('capSlider');
      var dataSlider = document.getElementById('dataSlider');
      var capVal = document.getElementById('capVal');
      var dataVal = document.getElementById('dataVal');
      var stats = document.getElementById('bvStats');
      var canvas = document.getElementById('bvCanvas');
      var canvas2 = document.getElementById('bvCanvas2');
      var ctx = canvas.getContext('2d');

      /* Toy model, bounded by construction: both errors live between the
         label-noise floor and a saturating overfitting wall, so no slider
         combination can push an error past 100 or off any axis.
         train: falls toward the floor as capacity grows.
         test: train plus a capacity-over-data penalty that rises steeply
         while the model can still memorize, then levels off once it has
         memorized everything there is to memorize. */
      var FLOOR = 0.2;
      function trainErr(cap) { return 8 / cap + FLOOR; }
      function testErr(cap, data) { return trainErr(cap) + 30 * cap / (4 * data + cap); }
      function sweetSpot(data) { return 4 * data / (Math.sqrt(15 * data) - 1); }

      var XMIN = 1, XMAX = 100;
      /* fixed y axis (0 to 30%) for every slider state: an auto-scaled
         axis redrew a similar-looking curve at every dataset size and hid
         the sinking. 30 covers the largest test error (data 1, capacity 100). */
      function yScale() { return { top: 30, labels: [0, 5, 10, 15, 20, 25, 30] }; }
      function fmtTick(v) { return (Math.round(v * 10) / 10).toString(); }
      var FS = 15; /* coordinates are CSS pixels, so 15px renders 15px effective */

      function draw() {
        var cap = parseFloat(capSlider.value);
        var data = parseFloat(dataSlider.value);
        capVal.textContent = capSlider.value;
        dataVal.textContent = dataSlider.value;

        var dpr = window.devicePixelRatio || 1;
        var w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) { return; }
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        var scale = yScale();
        var YMAX = scale.top;

        /* measurement-driven layout: left pad fits the y-title lane plus the widest tick label */
        ctx.font = FS + 'px sans-serif';
        var yTickLabels = scale.labels.map(fmtTick);
        var tickW = 0;
        yTickLabels.forEach(function (s) { tickW = Math.max(tickW, ctx.measureText(s).width); });
        var padL = Math.ceil(10 + FS + 6 + tickW + 6), padR = 12, padT = FS + 2, padB = Math.ceil(2 * FS + 14);
        var plotW = w - padL - padR, plotH = h - padT - padB;
        var yTitleX = 10 + FS / 2;

        function X(c) { return padL + (c - XMIN) / (XMAX - XMIN) * plotW; }
        function Y(e) { return h - padB - e / YMAX * plotH; }

        /* gridlines and axes */
        ctx.strokeStyle = '#e8eaed'; ctx.lineWidth = 1;
        ctx.fillStyle = '#888'; ctx.textAlign = 'right';
        yTickLabels.forEach(function (s) {
          var gy = Y(parseFloat(s));
          ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(w - padR, gy); ctx.stroke();
          ctx.fillText(s, padL - 6, gy + 4);
        });
        ctx.textAlign = 'center';
        [1, 25, 50, 75, 100].forEach(function (t) {
          ctx.fillText(String(t), X(t), h - padB + FS + 4);
        });
        ctx.fillStyle = '#555';
        ctx.fillText('model capacity', (padL + w - padR) / 2, h - 4);
        ctx.save();
        ctx.translate(yTitleX, (padT + h - padB) / 2); ctx.rotate(-Math.PI / 2);
        ctx.fillText('error (%)', 0, 0);
        ctx.restore();
        ctx.strokeStyle = '#555'; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, padT); ctx.lineTo(padL, h - padB); ctx.lineTo(w - padR, h - padB);
        ctx.stroke();

        /* the label-noise floor: the line both curves sink toward and
           neither can cross; the line is drawn under the curves, its
           label after them (see below) */
        ctx.strokeStyle = '#7f8c8d'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(padL, Y(FLOOR)); ctx.lineTo(w - padR, Y(FLOOR)); ctx.stroke();
        ctx.setLineDash([]);

        /* curves, clipped to the plot rect */
        function plotTrain() {
          ctx.save();
          ctx.beginPath(); ctx.rect(padL, padT, plotW, plotH); ctx.clip();
          ctx.strokeStyle = '#2980b9'; ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (var i = 0; i <= 240; i++) {
            var c = XMIN + (XMAX - XMIN) * i / 240;
            var px = X(c), py = Y(trainErr(c));
            if (i === 0) { ctx.moveTo(px, py); } else { ctx.lineTo(px, py); }
          }
          ctx.stroke();
          ctx.restore();
        }
        /* test curve: the model is bounded and the axis auto-scales, so the
           whole curve always fits; drawn as one clipped polyline */
        function plotTest() {
          ctx.save();
          ctx.beginPath(); ctx.rect(padL, padT, plotW, plotH); ctx.clip();
          ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 5]);
          ctx.beginPath();
          for (var i = 0; i <= 240; i++) {
            var c = XMIN + (XMAX - XMIN) * i / 240;
            var px = X(c), py = Y(testErr(c, data));
            if (i === 0) { ctx.moveTo(px, py); } else { ctx.lineTo(px, py); }
          }
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        plotTrain();
        plotTest();

        /* labels are placed first as rects, so the capacity line can leave a
           gap behind any label it crosses and no two labels can overlap */
        var rects = [];
        function halo(txt, x, y, col, bold) {
          ctx.font = (bold ? 'bold ' : '') + FS + 'px sans-serif'; ctx.textAlign = 'left';
          ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.lineJoin = 'round';
          ctx.strokeText(txt, x, y);
          ctx.fillStyle = col; ctx.fillText(txt, x, y);
        }
        function tw(txt, bold) { ctx.font = (bold ? 'bold ' : '') + FS + 'px sans-serif'; return ctx.measureText(txt).width; }
        /* does a curve pass through the rect (x, y top, w, h)? */
        function curveHit(r) {
          for (var bi = 0; bi <= 16; bi++) {
            var bpx = r.x + r.w * bi / 16;
            if (bpx < padL || bpx > w - padR) { continue; }
            var bc = XMIN + (bpx - padL) / plotW * (XMAX - XMIN);
            var bty = Y(testErr(bc, data)), bby = Y(trainErr(bc));
            if ((bty > r.y - 3 && bty < r.y + r.h + 3) || (bby > r.y - 3 && bby < r.y + r.h + 3)) { return true; }
          }
          return false;
        }
        function rectHit(r) {
          for (var i = 0; i < rects.length; i++) {
            var q = rects[i];
            if (r.x < q.x + q.w + 4 && q.x < r.x + r.w + 4 && r.y < q.y + q.h + 2 && q.y < r.y + r.h + 2) { return true; }
          }
          return false;
        }
        var floorY = Y(FLOOR);
        /* floor label at the right, where the train curve has settled onto
           the floor; train label one row above it; test label above its end */
        var flab = 'irreducible error', fW = tw(flab, false);
        var rF = { x: padL + 10, y: floorY - 6 - FS, w: fW, h: FS + 3, t: flab, c: '#7f8c8d', b: false };
        rects.push(rF);
        var trW = tw('train error', false);
        var rTr = { x: w - padR - 2 - trW, y: rF.y, w: trW, h: FS + 3, t: 'train error', c: '#2980b9', b: false };
        rects.push(rTr);
        var teW = tw('test error', false);
        /* above the curve's right end; below it when the end is near the top */
        var teY = Y(testErr(XMAX, data)) - 8 - FS;
        if (teY < padT + 2) { teY = Y(testErr(XMAX, data)) + 8; }
        if (teY + FS + 3 > rTr.y - 6) { teY = rTr.y - FS - 10; }
        var rTe = { x: w - padR - 2 - teW, y: teY, w: teW, h: FS + 3, t: 'test error', c: '#c0392b', b: false };
        rects.push(rTe);

        var cxd = X(cap);
        rects.push({ x: cxd - 6, y: Y(trainErr(cap)) - 6, w: 12, h: 12, dot: true });
        rects.push({ x: cxd - 6, y: Y(testErr(cap, data)) - 6, w: 12, h: 12, dot: true });
        /* sweet spot: first candidate spot clear of curves, labels and edges */
        var ss = Math.max(XMIN, sweetSpot(data));
        var ssx = X(ss), ssy = Y(testErr(ss, data));
        var ssLabel = 'lowest test error', ssW = tw(ssLabel, false);
        var cands = [[10, -8 - FS], [-10 - ssW, -8 - FS], [10, -24 - FS], [-ssW / 2, -14 - FS],
                     [10, -40 - FS], [10, 8], [-ssW / 2, -30 - FS], [-ssW / 2, -46 - FS], [10, -56 - FS]];
        var rS = null;
        for (var ci = 0; ci < cands.length && !rS; ci++) {
          var r = { x: ssx + cands[ci][0], y: ssy + cands[ci][1], w: ssW, h: FS + 3 };
          if (r.x < padL + 2 || r.x + r.w > w - padR || r.y < padT || r.y + r.h > floorY - 2) { continue; }
          if (curveHit(r) || rectHit(r)) { continue; }
          rS = r;
        }
        if (!rS) { rS = { x: Math.min(ssx + 10, w - padR - ssW), y: Math.max(padT, ssy - 8 - FS), w: ssW, h: FS + 3 }; }
        rS.t = ssLabel; rS.c = '#2c3e50'; rS.b = false;
        rects.push(rS);

        /* current capacity marker: solid grey, broken behind any label */
        var cx = X(cap);
        ctx.strokeStyle = '#5d6d7e'; ctx.lineWidth = 2;
        var gaps = rects.filter(function (q) { return cx > q.x - 3 && cx < q.x + q.w + 3; })
          .filter(function (q) { return !q.dot; }).map(function (q) { return [q.y - 2, q.y + q.h + 2]; }).sort(function (u, v) { return u[0] - v[0]; });
        var yy0 = padT;
        ctx.beginPath();
        gaps.forEach(function (g) { if (g[0] > yy0) { ctx.moveTo(cx, yy0); ctx.lineTo(cx, g[0]); } yy0 = Math.max(yy0, g[1]); });
        if (yy0 < h - padB) { ctx.moveTo(cx, yy0); ctx.lineTo(cx, h - padB); }
        ctx.stroke();
        var te = trainErr(cap), tse = testErr(cap, data);
        [[Y(te), '#2980b9'], [Y(tse), '#c0392b']].forEach(function (p) {
          ctx.fillStyle = p[1]; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, p[0], 5.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
        });

        /* sweet spot dot on the test curve minimum */
        ctx.fillStyle = '#c0392b';
        ctx.beginPath(); ctx.arc(ssx, ssy, 5, 0, 2 * Math.PI); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ssx, ssy, 5, 0, 2 * Math.PI); ctx.stroke();
        /* a short leader when the sweet-spot label had to sit away from its dot */
        var lx = Math.max(rS.x, Math.min(ssx, rS.x + rS.w)), ly = (ssy < rS.y) ? rS.y : rS.y + rS.h;
        if (Math.hypot(lx - ssx, ly - ssy) > 22) {
          ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(ssx, ssy); ctx.lineTo(lx, ly); ctx.stroke();
        }

        rects.forEach(function (q) { if (!q.dot) halo(q.t, q.x, q.y + FS, q.c, q.b); });
        draw2(cap, data);

        stats.innerHTML = 'at the <span class="bv-g">grey lines</span>: test sits ' + (tse - te).toFixed(2) + ' points above train';
      }


      /* second view: error against dataset size at the chosen capacity */
      function draw2(cap, data) {
        if (!canvas2) return;
        var c2 = canvas2.getContext('2d');
        var dpr = window.devicePixelRatio || 1;
        var w = canvas2.clientWidth, h = canvas2.clientHeight;
        if (!w || !h) return;
        canvas2.width = Math.round(w * dpr); canvas2.height = Math.round(h * dpr);
        c2.setTransform(dpr, 0, 0, dpr, 0, 0); c2.clearRect(0, 0, w, h);
        c2.font = FS + 'px sans-serif';
        var labels = [0, 10, 20, 30], tickW = c2.measureText('30').width;
        var padL = Math.ceil(10 + FS + 6 + tickW + 6), padR = 12, padT = FS + 2, padB = Math.ceil(2 * FS + 14);
        var plotW = w - padL - padR, plotH = h - padT - padB;
        function X(d) { return padL + (d - 1) / 99 * plotW; }
        function Y(e) { return h - padB - e / 30 * plotH; }
        c2.strokeStyle = '#e8eaed'; c2.lineWidth = 1; c2.fillStyle = '#888'; c2.textAlign = 'right';
        labels.forEach(function (v) { c2.beginPath(); c2.moveTo(padL, Y(v)); c2.lineTo(w - padR, Y(v)); c2.stroke(); c2.fillText(String(v), padL - 6, Y(v) + 4); });
        c2.textAlign = 'center';
        [1, 25, 50, 75, 100].forEach(function (t) { c2.fillText(String(t), X(t), h - padB + FS + 4); });
        c2.fillStyle = '#555'; c2.fillText('dataset size', (padL + w - padR) / 2, h - 4);
        c2.save(); c2.translate(10 + FS / 2, (padT + h - padB) / 2); c2.rotate(-Math.PI / 2); c2.fillText('error (%)', 0, 0); c2.restore();
        c2.strokeStyle = '#555'; c2.beginPath(); c2.moveTo(padL, padT); c2.lineTo(padL, h - padB); c2.lineTo(w - padR, h - padB); c2.stroke();
        c2.strokeStyle = '#7f8c8d'; c2.lineWidth = 1.5; c2.setLineDash([6, 4]);
        c2.beginPath(); c2.moveTo(padL, Y(FLOOR)); c2.lineTo(w - padR, Y(FLOOR)); c2.stroke(); c2.setLineDash([]);
        c2.save(); c2.beginPath(); c2.rect(padL, padT, plotW, plotH); c2.clip();
        c2.strokeStyle = '#2980b9'; c2.lineWidth = 2.5;
        c2.beginPath(); c2.moveTo(X(1), Y(trainErr(cap))); c2.lineTo(X(100), Y(trainErr(cap))); c2.stroke();
        c2.strokeStyle = '#c0392b'; c2.setLineDash([8, 5]); c2.beginPath();
        for (var i = 0; i <= 200; i++) { var d = 1 + 99 * i / 200; if (i) c2.lineTo(X(d), Y(testErr(cap, d))); else c2.moveTo(X(d), Y(testErr(cap, d))); }
        c2.stroke(); c2.setLineDash([]); c2.restore();
        var gx = X(data);
        c2.strokeStyle = '#5d6d7e'; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(gx, padT); c2.lineTo(gx, h - padB); c2.stroke();
        [[Y(trainErr(cap)), '#2980b9'], [Y(testErr(cap, data)), '#c0392b']].forEach(function (p) {
          c2.fillStyle = p[1]; c2.strokeStyle = '#ffffff'; c2.lineWidth = 2;
          c2.beginPath(); c2.arc(gx, p[0], 5.5, 0, 2 * Math.PI); c2.fill(); c2.stroke();
        });
      }

      var playBtn = document.getElementById('bvPlay');
      var bvTimer = null, bvPlaying = false;
      var endHold = false;
      var BV_DATA_START = 10, BV_DATA_STEP = 5, BV_TICK_MS = 3000;

      function bvStop(hideMs) {
        if (bvTimer) { clearTimeout(bvTimer); bvTimer = null; }
        bvPlaying = false;
        endHold = false;
        playBtn.textContent = 'Play';
        playBtn.classList.remove('active');
      }

      function bvTick() {
        var data = parseFloat(dataSlider.value) + BV_DATA_STEP;
        if (data >= 100) { data = 100; }
        dataSlider.value = String(data);
        draw();
        if (data >= 100) {
          /* Hold the 100 state one full tick before stopping, so the last step holds its dwell like every other. */
          if (endHold) { bvStop(2000); return; }
          endHold = true;
        }
      }

      playBtn.addEventListener('click', function () {
        if (bvPlaying) { bvStop(2000); return; }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          dataSlider.value = '100'; draw(); return;
        }
        if (parseFloat(dataSlider.value) >= 100) { dataSlider.value = String(BV_DATA_START); draw(); }
        bvPlaying = true;
        endHold = false;
        playBtn.textContent = 'Pause';
        playBtn.classList.add('active');
        playScrollEnsure(document.getElementById('bvToy'));
        function bvSchedule() {
          bvTimer = setTimeout(function () {
            bvTick();
            if (bvTimer) bvSchedule();
          }, BV_TICK_MS);
        }
        bvSchedule();
      });

      capSlider.addEventListener('input', function () { bvStop(600); draw(); });
      dataSlider.addEventListener('input', function () { bvStop(600); draw(); });
      document.getElementById('bvReset').addEventListener('click', function () {
        bvStop(600);
        capSlider.value = '20';
        dataSlider.value = '30';
        draw();
      });
      var rt = null;
      window.addEventListener('resize', function () {
        if (rt) { clearTimeout(rt); }
        rt = setTimeout(draw, 120);
      });
      var bvEl = document.getElementById('bvToy');
      if (bvEl) bvEl.wtStep = function(o){ var vals = [10, 30, 100]; dataSlider.value = String(vals[Math.max(0, Math.min(2, o || 0))]); draw(); };
      draw();
    })();
    