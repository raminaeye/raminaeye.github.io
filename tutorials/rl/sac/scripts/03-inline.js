
  /* SAC tool (Figure 6): the temperature sets how wide the actor's bell
     of torques stays; automatic tuning holds that width at the target
     entropy. The bell's centre and width are computed live as the best
     bell for the current alpha, minimizing the actor loss over a grid of
     centres and widths, exactly as sac_view.py does. */
  (function () {
    /* SAC-SOLVER-START */
    /* Quadrature over a standard normal (201 points, -5 to 5). */
    var SAC_ZN = 201, SAC_Z = [], SAC_W = [], SAC_WSUM = 0, SAC_ZI;
    for (SAC_ZI = 0; SAC_ZI < SAC_ZN; SAC_ZI++) {
      var SAC_ZV = -5 + 10 * SAC_ZI / (SAC_ZN - 1);
      SAC_Z.push(SAC_ZV);
      var SAC_WV = Math.exp(-SAC_ZV * SAC_ZV / 2);
      SAC_W.push(SAC_WV);
      SAC_WSUM += SAC_WV;
    }
    for (SAC_ZI = 0; SAC_ZI < SAC_ZN; SAC_ZI++) SAC_W[SAC_ZI] /= SAC_WSUM;
    /* Grid of centres (-1.5 to 1.5, 241) and widths (log-spaced 0.02 to 3, 160). */
    var SAC_MN = 241, SAC_SN = 160, SAC_MS = [], SAC_SS = [], SAC_MI, SAC_SI;
    for (SAC_MI = 0; SAC_MI < SAC_MN; SAC_MI++) SAC_MS.push(-1.5 + 3 * SAC_MI / (SAC_MN - 1));
    for (SAC_SI = 0; SAC_SI < SAC_SN; SAC_SI++) SAC_SS.push(Math.exp(Math.log(0.02) + (Math.log(3) - Math.log(0.02)) * SAC_SI / (SAC_SN - 1)));
    /* Illustrative critic: two humps at plus and minus 0.10, width 0.10. */
    function SAC_Q(x) {
      var d1 = (x + 0.10) / 0.10, d2 = (x - 0.10) / 0.10;
      return Math.exp(-d1 * d1) + Math.exp(-d2 * d2);
    }
    /* Precompute E[logp] and E[Q] once on the grid. */
    var SAC_EL = [], SAC_EQ = [], SAC_K;
    for (SAC_MI = 0; SAC_MI < SAC_MN; SAC_MI++) {
      SAC_EL.push([]); SAC_EQ.push([]);
      for (SAC_SI = 0; SAC_SI < SAC_SN; SAC_SI++) {
        var SAC_M = SAC_MS[SAC_MI], SAC_S = SAC_SS[SAC_SI], SAC_ELV = 0, SAC_EQV = 0;
        for (SAC_K = 0; SAC_K < SAC_ZN; SAC_K++) {
          var SAC_U = SAC_M + SAC_S * SAC_Z[SAC_K], SAC_A = Math.tanh(SAC_U);
          var SAC_LP = -0.5 * SAC_Z[SAC_K] * SAC_Z[SAC_K] - Math.log(SAC_S) - 0.5 * Math.log(2 * Math.PI) - Math.log(1 - SAC_A * SAC_A + 1e-9);
          SAC_ELV += SAC_LP * SAC_W[SAC_K];
          SAC_EQV += SAC_Q(SAC_A) * SAC_W[SAC_K];
        }
        SAC_EL[SAC_MI].push(SAC_ELV); SAC_EQ[SAC_MI].push(SAC_EQV);
      }
    }
    /* Best bell for one alpha: minimize alpha * E[logp] - E[Q]. Ties within
       1e-9 of the minimum keep the centre closest to the previous centre. */
    function SAC_BEST(alpha, prevM) {
      var bestV = Infinity, bi, bj;
      for (bi = 0; bi < SAC_MN; bi++) for (bj = 0; bj < SAC_SN; bj++) {
        var v = alpha * SAC_EL[bi][bj] - SAC_EQ[bi][bj];
        if (v < bestV) bestV = v;
      }
      var bestD = Infinity, bestM = prevM, bestS = SAC_SS[0];
      for (bi = 0; bi < SAC_MN; bi++) for (bj = 0; bj < SAC_SN; bj++) {
        var v2 = alpha * SAC_EL[bi][bj] - SAC_EQ[bi][bj];
        if (v2 <= bestV + 1e-9) {
          var d = Math.abs(SAC_MS[bi] - prevM);
          if (d < bestD) { bestD = d; bestM = SAC_MS[bi]; bestS = SAC_SS[bj]; }
        }
      }
      /* Entropy of the best bell: -E[logp] at its grid cell. */
      var mi = SAC_MS.indexOf(bestM), si = SAC_SS.indexOf(bestS);
      return { m: bestM, s: bestS, H: -SAC_EL[mi][si] };
    }
    /* SAC-SOLVER-END */
    var TARGET_H = -1; /* target entropy for this one-torque toy */
    var slider = document.getElementById('sacAlpha');
    var autoBox = document.getElementById('sacAuto');
    var plot = document.getElementById('sacPlot');
    var gauge = document.getElementById('sacGauge');
    var read = document.getElementById('sacRead');
    var pctx = plot.getContext('2d');
    function figTok(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
    var gctx = gauge.getContext('2d');
    var alpha = parseFloat(slider.value);
    var bell = SAC_BEST(alpha, 0);
    var prevM = bell.m;
    var SEEDS = [11, 23, 37, 58], seedIdx = 0;
    /* mulberry32, fixed seeds; the falling dots carry no claim. */
    function mulberry32(a) {
      return function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        var t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    var rng = mulberry32(SEEDS[seedIdx]);
    function randn() {
      var u1 = rng(), u2 = rng();
      if (u1 <= 0) u1 = 1e-12;
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    }
    var DOTS = [], DI;
    function seedDots() {
      rng = mulberry32(SEEDS[seedIdx]);
      DOTS = [];
      for (DI = 0; DI < 26; DI++) DOTS.push({ a: 0, y: 235 + rng() * 49, v: 20 + rng() * 14, on: false });
      DOTS.forEach(function (d) { d.a = Math.tanh(bell.m + bell.s * randn()); d.on = Math.abs(d.a) <= 1; });
    }
    seedDots();
    function bellDensity(a) {
      /* At the torque limits the density is zero: the unsquashed draw would
         have to be infinitely far out. Guard the 1 - a^2 divisor, which is
         exactly zero at a = +/-1. */
      if (a <= -1 || a >= 1) return 0;
      var at = Math.atanh(Math.max(-0.999999, Math.min(0.999999, a)));
      var z = (at - bell.m) / bell.s;
      return Math.exp(-0.5 * z * z) / (bell.s * (1 - a * a) * Math.sqrt(2 * Math.PI));
    }
    function readoutText(H) {
      if (H < TARGET_H - 0.15) return 'the bell is narrower than the target entropy asks for';
      if (H > TARGET_H + 0.15) return 'the bell is wider than the target entropy asks for';
      return 'at the width the target entropy asks for';
    }
    function drawPlot() {
      var W = plot.clientWidth, H = 300, dpr = window.devicePixelRatio || 1;
      if (plot.width !== Math.round(W * dpr) || plot.height !== Math.round(H * dpr)) {
        plot.width = Math.round(W * dpr); plot.height = Math.round(H * dpr);
      }
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pctx.clearRect(0, 0, W, H);
      function X(a) { return 6 + (a + 1) / 2 * (W - 12); }
      /* Critic region: y 8 to 120. */
      var QMAX = 1.0183, xi;
      pctx.beginPath();
      for (xi = 0; xi <= 120; xi++) {
        var ax = -1 + 2 * xi / 120, ay = 120 - SAC_Q(ax) / QMAX * 100;
        if (xi === 0) pctx.moveTo(X(ax), ay); else pctx.lineTo(X(ax), ay);
      }
      pctx.strokeStyle = figTok('--fig-ink'); pctx.lineWidth = 2; pctx.stroke();
      pctx.fillStyle = figTok('--fig-muted'); pctx.font = '14px sans-serif'; pctx.textAlign = 'left';
      pctx.fillText('critic score', 8, 20);
      /* Bell region: y 140 to 230. */
      var dmax = 0, di;
      for (di = 0; di <= 120; di++) dmax = Math.max(dmax, bellDensity(-1 + 2 * di / 120));
      pctx.beginPath();
      pctx.moveTo(X(-1), 230);
      for (di = 0; di <= 120; di++) {
        var bx = -1 + 2 * di / 120, by = 230 - bellDensity(bx) / dmax * 76;
        pctx.lineTo(X(bx), by);
      }
      pctx.lineTo(X(1), 230);
      pctx.closePath();
      pctx.fillStyle = figTok('--fig-amber-fill'); pctx.fill();
      pctx.beginPath();
      for (di = 0; di <= 120; di++) {
        var cx2 = -1 + 2 * di / 120, cy2 = 230 - bellDensity(cx2) / dmax * 76;
        if (di === 0) pctx.moveTo(X(cx2), cy2); else pctx.lineTo(X(cx2), cy2);
      }
      pctx.strokeStyle = figTok('--fig-amber'); pctx.lineWidth = 2; pctx.stroke();
      /* White halo so the bell's top edge can never strike through the label;
         the bell top is also capped at y=154, below the label row. */
      pctx.strokeStyle = figTok('--fig-bg'); pctx.lineWidth = 4;
      pctx.strokeText('actor\'s bell', 8, 152);
      pctx.fillStyle = figTok('--fig-muted'); pctx.fillText('actor\'s bell', 8, 152);
      /* Falling sampled dots, y 235 to 284. */
      pctx.fillStyle = figTok('--fig-ink');
      DOTS.forEach(function (d) {
        if (!d.on) return;
        pctx.beginPath(); pctx.arc(X(d.a), d.y, 3, 0, 2 * Math.PI); pctx.fill();
      });
      /* Axis. */
      pctx.strokeStyle = figTok('--fig-border'); pctx.lineWidth = 1;
      pctx.beginPath(); pctx.moveTo(6, 292); pctx.lineTo(W - 6, 292); pctx.stroke();
      pctx.fillStyle = figTok('--fig-muted'); pctx.textAlign = 'center';
      pctx.fillText('torque', W / 2, 299);
    }
    function drawGauge() {
      var W = 96, H = 300, dpr = window.devicePixelRatio || 1;
      if (gauge.width !== Math.round(W * dpr) || gauge.height !== Math.round(H * dpr)) {
        gauge.width = Math.round(W * dpr); gauge.height = Math.round(H * dpr);
      }
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gctx.clearRect(0, 0, W, H);
      function Y(h) { return (1 - h) / 4 * H; }
      /* Rail the marker travels on, from wide at the top to narrow at the bottom. */
      gctx.strokeStyle = figTok('--fig-muted'); gctx.lineWidth = 2;
      gctx.beginPath(); gctx.moveTo(16, 16); gctx.lineTo(16, 288); gctx.stroke();
      /* Target entropy band: -1.15 to -0.85. */
      gctx.fillStyle = figTok('--fig-teal-fill');
      gctx.fillRect(4, Y(-0.85), 24, Y(-1.15) - Y(-0.85));
      gctx.strokeStyle = figTok('--fig-teal'); gctx.lineWidth = 1;
      gctx.strokeRect(4, Y(-0.85), 24, Y(-1.15) - Y(-0.85));
      /* Marker at the current entropy. */
      var y = Y(Math.max(-3, Math.min(1, bell.H)));
      var inBand = bell.H >= -1.15 && bell.H <= -0.85;
      gctx.strokeStyle = inBand ? figTok('--fig-teal') : figTok('--fig-amber'); gctx.lineWidth = 2.5;
      gctx.beginPath(); gctx.moveTo(2, y); gctx.lineTo(34, y); gctx.stroke();
      gctx.fillStyle = figTok('--fig-muted'); gctx.font = '11px sans-serif'; gctx.textAlign = 'center';
      gctx.fillText('wide', W / 2, 12);
      gctx.fillText('narrow', W / 2, 296);
      gctx.font = '11px sans-serif'; gctx.textAlign = 'left';
      var bandY = Y(-1) + 3;
      gctx.fillText('target band', 36, bandY);
      /* When the marker sits in the band, its label would print on top of
         the band label, so the now label drops just below the band label. */
      var nowY = y + 3;
      if (inBand) nowY = Math.max(nowY, bandY + 12);
      gctx.fillText('now', 36, Math.max(14, Math.min(288, nowY)));
    }
    function draw() {
      bell = SAC_BEST(alpha, prevM);
      prevM = bell.m;
      read.textContent = readoutText(bell.H);
      drawPlot();
      drawGauge();
    }
    /* Automatic tuning: 60 damped steps of 0.2 in log alpha, capped at 0.5. */
    var autoTimer = null, autoStep = 0;
    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
      autoStep = 0;
      slider.disabled = false;
    }
    function startAuto() {
      stopAuto();
      slider.disabled = true;
      autoStep = 0;
      autoTimer = setInterval(function () {
        var la = Math.log(alpha);
        la -= 0.2 * (bell.H - TARGET_H);
        alpha = Math.min(0.5, Math.exp(la));
        slider.value = String(alpha);
        draw();
        autoStep++;
        if (autoStep >= 60) { autoBox.checked = false; stopAuto(); }
      }, 90);
    }
    autoBox.addEventListener('change', function () {
      if (autoBox.checked) startAuto(); else stopAuto();
    });
    slider.addEventListener('input', function () {
      if (autoBox.checked) return;
      alpha = parseFloat(slider.value);
      draw();
    });
    /* Falling dots: ambient motion, paused offscreen and still under
       reduced motion. */
    var visible = true, lastT = null, tickQueued = false;
    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var reduceMotion = !!(motionQuery && motionQuery.matches);
    function queueTick() {
      if (!tickQueued && !reduceMotion) { tickQueued = true; requestAnimationFrame(tick); }
    }
    function tick(t) {
      tickQueued = false;
      if (reduceMotion) return;
      queueTick();
      if (!visible || document.hidden) { lastT = t; return; }
      if (lastT === null) lastT = t;
      var dt = Math.min(0.1, (t - lastT) / 1000);
      lastT = t;
      var moved = false;
      DOTS.forEach(function (d) {
        d.y += d.v * dt;
        if (d.y > 284) { d.y = 235; d.a = Math.tanh(bell.m + bell.s * randn()); d.on = Math.abs(d.a) <= 1; }
        moved = true;
      });
      if (moved) drawPlot();
    }
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        reduceMotion = e.matches;
        if (!reduceMotion) { lastT = null; queueTick(); }
      });
    }
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { visible = en.isIntersecting; });
      });
      obs.observe(plot);
    }
    var sacRT = null;
    window.addEventListener('resize', function () {
      if (sacRT) clearTimeout(sacRT);
      sacRT = setTimeout(function () { drawPlot(); drawGauge(); }, 150);
    });
    /* Walkthrough stages, one per tool segment: the rest temperature, a
       raised temperature with the bell still on one region for the
       question, then the temperature where the bell covers both regions
       for the answer. No automatic tuning interval is started. */
    document.getElementById('sacTool').wtStep = function (ordinal) {
      var presets = ['0.03', '0.1', '0.15'];
      var n = Math.round(Number(ordinal));
      if (!isFinite(n)) n = 0;
      n = Math.max(0, Math.min(presets.length - 1, n));
      autoBox.checked = false; stopAuto();
      slider.value = presets[n];
      alpha = parseFloat(slider.value);
      prevM = 0; seedIdx = 0;
      draw(); seedDots(); drawPlot();
    };
    draw();
    if ('MutationObserver' in window) new MutationObserver(function () { drawPlot(); drawGauge(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    queueTick();
    /* Handle for the build gate: rerun sac_view.py against this solver. */
    window.__sacSolver = { best: SAC_BEST, Q: SAC_Q, targetH: TARGET_H };
  })();
  