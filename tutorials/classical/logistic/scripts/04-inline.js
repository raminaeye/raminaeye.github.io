
    (function () {
      var L = window.lrShared;
      var thrSlider = document.getElementById('sqThr');
      var stats = document.getElementById('sqStats');
      var scatter = document.getElementById('sqScatter');
      var sigC = document.getElementById('sqSig');
      if (!L || !scatter || !scatter.getContext || !sigC || !sigC.getContext) return;
      var PX = L.PX, PY = L.PY, PC = L.PC, WB = L.WB,
          NAMES = L.NAMES, COLS = L.CLASSCOL,
          sigmoid = L.sigmoid, boundarySeg = L.boundarySeg;
      var ctx = scatter.getContext('2d');
      var sctx = sigC.getContext('2d');
      var W = scatter.width, H = scatter.height;
      var SW = sigC.width, SH = sigC.height;
      var M = PX.length;

      var S = { cls: 1, t: 0.5, pick: 0 };
      var PICKS = [0, 4, 6]; /* the game-only, hockey and windows posts */
      var classBtns = [document.getElementById('sqC0'), document.getElementById('sqC1'), document.getElementById('sqC2')];

      function thr() {
        var v = parseFloat(thrSlider.value);
        if (!isFinite(v)) v = 0.5;
        return Math.min(0.9, Math.max(0.1, v));
      }
      function logit(t) { return Math.log(t / (1 - t)); }

      var SC = 1, FS = 12;
      function measure(c) {
        var cssW = c.clientWidth || c.width;
        SC = c.width / cssW;
        FS = Math.ceil(12 * SC);
      }

      function draw() {
        measure(scatter);
        var bd = L.bounds;
        var padL = 46 * SC, padR = 12 * SC,
            padT = 12 * SC, padB = 48 * SC;
        function X(x) { return padL + (x - bd.x0) / (bd.x1 - bd.x0) * (W - padL - padR); }
        function Yp(y) { return H - padB - (y - bd.y0) / (bd.y1 - bd.y0) * (H - padT - padB); }
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-panel').trim(); ctx.fillRect(0, 0, W, H);
        /* gridlines */
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue-fill').trim(); ctx.lineWidth = Math.max(1, SC);
        var gx, gy;
        for (gx = Math.ceil(bd.x0); gx <= bd.x1; gx++) {
          ctx.beginPath(); ctx.moveTo(X(gx), padT); ctx.lineTo(X(gx), H - padB); ctx.stroke();
        }
        for (gy = Math.ceil(bd.y0); gy <= bd.y1; gy++) {
          ctx.beginPath(); ctx.moveTo(padL, Yp(gy)); ctx.lineTo(W - padR, Yp(gy)); ctx.stroke();
        }
        var t = S.t, cc;
        /* points: every post in its true group colour; filled when called hockey
           (p >= t), hollow in its colour when called windows.x; the picked post circled in ink */
        /* the boundary at t */
        var seg = boundarySeg(1, t);
        if (seg) {
          ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); ctx.lineWidth = Math.max(2, 2.8 * SC);
          ctx.beginPath(); ctx.moveTo(X(seg[0][0]), Yp(seg[0][1])); ctx.lineTo(X(seg[1][0]), Yp(seg[1][1])); ctx.stroke();
        }
        var k, p, cx, cy;
        for (k = 0; k < M; k++) {
          p = sigmoid(WB[1][0] * PX[k] + WB[1][1] * PY[k] + WB[1][2]);
          cx = X(PX[k]); cy = Yp(PY[k]);
          if (p >= t) {
            ctx.fillStyle = COLS[PC[k]];
            ctx.beginPath(); ctx.arc(cx, cy, 7 * SC, 0, 2 * Math.PI); ctx.fill();
          } else {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-panel').trim(); ctx.strokeStyle = COLS[PC[k]]; ctx.lineWidth = Math.max(2, 2.6 * SC);
            ctx.beginPath(); ctx.arc(cx, cy, 6 * SC, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
          }
          if (k === PICKS[S.pick]) {
            ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); ctx.lineWidth = Math.max(1.5, 2 * SC);
            ctx.beginPath(); ctx.arc(cx, cy, 12 * SC, 0, 2 * Math.PI); ctx.stroke();
          }
        }
        /* axes */
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); ctx.lineWidth = Math.max(1, SC);
        ctx.beginPath();
        ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
        ctx.stroke();
        ctx.font = FS + 'px sans-serif'; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim();
        ctx.textAlign = 'center';
        for (gx = Math.ceil(bd.x0); gx <= bd.x1; gx++) ctx.fillText(String(gx), X(gx), H - padB + 17 * SC);
        ctx.textAlign = 'right';
        for (gy = Math.ceil(bd.y0); gy <= bd.y1; gy++) ctx.fillText(String(gy), padL - 6 * SC, Yp(gy) + 4 * SC);
        ctx.textAlign = 'center'; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim();
        ctx.fillText('window count x1', (padL + W - padR) / 2, H - 8 * SC);
        ctx.save();
        ctx.translate(13 * SC, (padT + H - padB) / 2); ctx.rotate(-Math.PI / 2);
        ctx.fillText('game count x2', 0, 0);
        ctx.restore();
        drawSig(t);
      }

      function drawSig(t) {
        /* Give the canvas a real aspect ratio instead of the fixed 720x180
           buffer: on narrow screens the SC-scaled padding ate the whole
           plot height and the y-tick labels stacked into a jumble. */
        var targetH = Math.round(sigC.width * 0.37);
        if (sigC.height !== targetH) { sigC.height = targetH; SH = targetH; }
        measure(sigC);
        var padL = 46 * SC, padR = 12 * SC, padT = 12 * SC, padB = 44 * SC;
        var Z = 6;
        function X(z) { return padL + (z + Z) / (2 * Z) * (SW - padL - padR); }
        function Yp(v) { return SH - padB - v * (SH - padT - padB); }
        sctx.clearRect(0, 0, SW, SH);
        sctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue-fill').trim(); sctx.fillRect(0, 0, SW, SH);
        sctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue-fill').trim(); sctx.lineWidth = Math.max(1, SC);
        var q;
        var yTicks = sigC.clientWidth >= 520 ? [0, 1, 2, 3, 4] : [0, 2, 4];
        for (q = 0; q < yTicks.length; q++) {
          sctx.beginPath(); sctx.moveTo(padL, Yp(yTicks[q] / 4)); sctx.lineTo(SW - padR, Yp(yTicks[q] / 4)); sctx.stroke();
        }
        /* sigmoid curve */
        sctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-blue').trim(); sctx.lineWidth = Math.max(2, 2.4 * SC);
        sctx.beginPath();
        var i, z, first = true;
        for (i = 0; i <= 240; i++) {
          z = -Z + 2 * Z * i / 240;
          if (first) { sctx.moveTo(X(z), Yp(sigmoid(z))); first = false; }
          else sctx.lineTo(X(z), Yp(sigmoid(z)));
        }
        sctx.stroke();
        /* threshold line + marker at (logit(t), t) */
        var lt = logit(t);
        sctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim(); /* threshold t, page-local red as the cards */ sctx.lineWidth = Math.max(1, 1.6 * SC);
        sctx.setLineDash([Math.round(6 * SC), Math.round(5 * SC)]);
        sctx.beginPath(); sctx.moveTo(padL, Yp(t)); sctx.lineTo(SW - padR, Yp(t)); sctx.stroke();
        sctx.setLineDash([]);
        sctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-rose').trim();
        sctx.beginPath(); sctx.arc(X(lt), Yp(t), Math.max(3, 4.5 * SC), 0, 2 * Math.PI); sctx.fill();
        /* name the dashed line where it is drawn: above it while there is
           room, below it near the top (the curve is far from the right end) */
        sctx.font = '' + FS + 'px sans-serif'; sctx.textAlign = 'right';
        sctx.fillText('threshold t', SW - padR - 4 * SC, t <= 0.6 ? Yp(t) - 7 * SC : Yp(t) + 17 * SC);
        sctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim(); sctx.lineWidth = Math.max(1, SC);
        sctx.beginPath();
        sctx.moveTo(padL, padT); sctx.lineTo(padL, SH - padB); sctx.lineTo(SW - padR, SH - padB);
        sctx.stroke();
        sctx.font = FS + 'px sans-serif'; sctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim();
        sctx.textAlign = 'center';
        for (q = -6; q <= 6; q += 3) sctx.fillText(String(q), X(q), SH - padB + 17 * SC);
        sctx.textAlign = 'right';
        for (q = 0; q < yTicks.length; q++) sctx.fillText((yTicks[q] / 4).toFixed(2), padL - 6 * SC, Yp(yTicks[q] / 4) + 4 * SC);
        sctx.textAlign = 'center'; sctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fig-muted').trim();
        sctx.fillText('w1\u00b7x1 + w2\u00b7x2 + b', (padL + SW - padR) / 2, SH - 10 * SC);
        if (sigC.clientWidth >= 520) {
          sctx.save();
          sctx.translate(13 * SC, (padT + SH - padB) / 2); sctx.rotate(-Math.PI / 2);
          sctx.fillText('sigma(z)', 0, 0);
          sctx.restore();
        }
      }

      function updateStats() {
        var t = S.t, hy = 0, fy = 0, k, p;
        for (k = 0; k < M; k++) {
          p = sigmoid(WB[1][0] * PX[k] + WB[1][1] * PY[k] + WB[1][2]);
          if (p >= t) { if (PC[k] === 1) hy++; else fy++; }
        }
        var q = PICKS[S.pick];
        var zq = WB[1][0] * PX[q] + WB[1][1] * PY[q] + WB[1][2];
        var pq = sigmoid(zq);
        var tv = document.getElementById('sqThrVal');
        if (tv) tv.textContent = t.toFixed(2);
        thrSlider.setAttribute('aria-valuetext', 'threshold ' + t.toFixed(2));
        stats.innerHTML = 'Threshold <strong>' + t.toFixed(2) + '</strong>. Picked post counts window ' + PX[q] +
          ' and game ' + PY[q] + ', score ' + zq.toFixed(3) + ', chance of hockey <strong>' + pq.toFixed(3) +
          '</strong>, called <strong>' + (pq >= t ? 'hockey' : 'windows') + '</strong>.' +
          '<br>' + hy + ' of 5 hockey posts called hockey; ' + fy + ' of 5 windows posts wrongly called hockey.';
      }

      function setPick(j) {
        S.pick = j;
        for (var i = 0; i < 3; i++) {
          if (classBtns[i]) { classBtns[i].classList.toggle('active', i === j); classBtns[i].setAttribute('aria-pressed', i === j ? 'true' : 'false'); }
        }
        draw(); updateStats();
      }
      classBtns.forEach(function (btn, j) {
        if (btn) btn.addEventListener('click', function () { setPick(j); });
      });
      thrSlider.addEventListener('input', function () {
        S.t = thr();
        draw(); updateStats();
      });
      /* Narration stages, idempotent: 0 rest, 1 low threshold, 2 high
         threshold, 3 and 4 the other picked posts at the rest threshold. */
      var sqDemoEl = document.getElementById('sqDemo');
      if (sqDemoEl) sqDemoEl.wtStep = function (ordinal) {
        var stages = [[0.5, 0], [0.1, 0], [0.9, 0], [0.5, 1], [0.5, 2]];
        var st = stages[Math.max(0, Math.min(stages.length - 1, Math.round(ordinal)))];
        thrSlider.value = String(st[0]); S.t = st[0]; setPick(st[1]);
      };
      new MutationObserver(function(){ draw(); }).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
      setPick(0);
    })();
    
