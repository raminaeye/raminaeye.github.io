
  /* TD3 tool model (Figure 6, "One critic against twin critics").
     mulberry32 + Box-Muller normals as in ddpgt_toy.js; per round each
     critic's error is a fresh sum of six smooth random bumps over the torque,
     sized by the critic-error slider; the actor picks the peak of the curve
     it sees; the error at that peak is carried into the next round's target,
     discounted by 0.9. The left critic and the right panel's first critic
     share one random stream; the right panel's second critic has its own. */
  function td3Mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function td3MakeRng(seed) {
    var u = td3Mulberry32(seed * 2654435761 + 12345);
    var sp = null;
    return {
      uni: u,
      normal: function () {
        if (sp !== null) { var s = sp; sp = null; return s; }
        var a = 0;
        while (a === 0) a = u();
        var b = u();
        var r = Math.sqrt(-2 * Math.log(a));
        sp = r * Math.sin(2 * Math.PI * b);
        return r * Math.cos(2 * Math.PI * b);
      }
    };
  }
  var TD3_N = 201;
  var TD3_A = [];
  for (var td3i = 0; td3i < TD3_N; td3i++) TD3_A.push(-1 + 2 * td3i / (TD3_N - 1));
  var TD3_TRUE = TD3_A.map(function (a) { return 1 - Math.pow(a - 0.3, 2); });
  var TD3_TMAX = Math.max.apply(null, TD3_TRUE);
  var TD3_G = 0.9;
  var TD3_EPS = [0, 0.1, 0.15, 0.2, 0.25, 0.3];
  var TD3_SEEDS = [12, 13, 24, 29];
  function td3Bumps(r, eps) {
    var f = new Array(TD3_N).fill(0);
    for (var k = 0; k < 6; k++) {
      var c = -1 + 2 * r.uni(), w = 0.08 + 0.12 * r.uni(), h = r.normal();
      for (var i = 0; i < TD3_N; i++) f[i] += h * Math.exp(-Math.pow((TD3_A[i] - c) / w, 2));
    }
    return f.map(function (x) { return eps * x / 1.5; });
  }
  /* Run the model for one seed: eps is the critic error size, K the rounds.
     Returns the final peak errors (one critic, lower of two), the last round's
     bump arrays and the carried errors entering the last round, so the page
     can draw the curves the actor sees now. */
  function td3Run(eps, K, seed) {
    var r1 = td3MakeRng(seed), r2 = td3MakeRng(10000 + seed);
    var c1 = 0, c2 = 0, e1 = 0, e2 = 0, n1 = null, n2 = null, c1in = 0, c2in = 0;
    for (var k = 0; k < K; k++) {
      c1in = c1; c2in = c2;
      n1 = td3Bumps(r1, eps); n2 = td3Bumps(r2, eps);
      var m1 = -1e9, ml = -1e9;
      for (var i = 0; i < TD3_N; i++) {
        var q1 = TD3_TRUE[i] + c1 + n1[i];
        if (q1 > m1) m1 = q1;
        var ql = Math.min(TD3_TRUE[i] + c2 + n1[i], TD3_TRUE[i] + c2 + n2[i]);
        if (ql > ml) ml = ql;
      }
      e1 = m1 - TD3_TMAX; e2 = ml - TD3_TMAX;
      c1 = TD3_G * e1; c2 = TD3_G * e2;
    }
    return { e1: e1, e2: e2, n1: n1, n2: n2, c1: c1in, c2: c2in };
  }
  function td3Band(x, eps) {
    return x > 0.5 * eps ? 'above' : (x < -0.5 * eps ? 'below' : 'near');
  }
  /* TD3 tool UI */
  (function () {
    var YMIN = -1, YMAX = 3;
    var epsIdx = 2, K = 4, seedIdx = 0;
    var oneCv = document.getElementById('td3One');
    var twoCv = document.getElementById('td3Two');
    var readOne = document.getElementById('td3ReadOne');
    var readTwo = document.getElementById('td3ReadTwo');
    function tokF(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||'rgb(128,128,128)';}
    function tokF(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||'rgb(128,128,128)';}
    function tokF(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||'rgb(128,128,128)';}
    function drawPanel(cv, curves, peakIdx, barVal, band) {
      var dpr = window.devicePixelRatio || 1;
      var W = cv.clientWidth, H = cv.clientHeight;
      if (!W || !H) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var yTop = H * 0.06, yBot = H * 0.78;
      function Y(v) { return yBot - (v - YMIN) / (YMAX - YMIN) * (yBot - yTop); }
      function X(a) { return W * 0.06 + (a + 1) / 2 * W * 0.56; }
      var fs = Math.max(11, Math.min(14, W * 0.035));
      ctx.font = fs + 'px sans-serif';
      /* True-value line across the plot and bar zone. */
      ctx.strokeStyle = tokF('--sym-teal'); ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(X(-1), Y(1)); ctx.lineTo(W * 0.92, Y(1)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = tokF('--sym-teal'); ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('true value', X(-1), Y(1) - 4);
      /* Curves. */
      curves.forEach(function (cvv) {
        ctx.strokeStyle = cvv.color; ctx.lineWidth = cvv.width;
        if (cvv.dash) ctx.setLineDash([6, 4]);
        ctx.beginPath();
        for (var i = 0; i < TD3_N; i++) {
          var x = X(TD3_A[i]), y = Y(cvv.vals[i]);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke(); ctx.setLineDash([]);
      });
      /* Actor dot on the peak the actor sees. */
      var px = X(TD3_A[peakIdx]), py = Y(curves[curves.length - 1].vals[peakIdx]);
      ctx.fillStyle = tokF('--fig-ink'); ctx.beginPath(); ctx.arc(px, py, 6, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = tokF('--fig-bg'); ctx.beginPath(); ctx.arc(px, py, 2.5, 0, 2 * Math.PI); ctx.fill();
      /* Bar: the target after these rounds, beside the curves. */
      var bx = W * 0.73, bw = W * 0.10;
      var barColor = band === 'above' ? tokF('--sym-red') : (band === 'below' ? tokF('--sym-blue') : tokF('--sym-teal'));
      ctx.fillStyle = barColor;
      ctx.fillRect(bx, Y(barVal), bw, yBot - Y(barVal));
      ctx.strokeStyle = tokF('--fig-ink'); ctx.lineWidth = 1;
      ctx.strokeRect(bx, Y(barVal), bw, yBot - Y(barVal));
      ctx.fillStyle = tokF('--fig-ink'); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText('target after', bx + bw / 2, H * 0.84);
      ctx.fillText('these rounds', bx + bw / 2, H * 0.84 + fs + 2);
      ctx.fillStyle = tokF('--fig-muted'); ctx.textAlign = 'center';
      ctx.fillText('torque', W * 0.34, H * 0.88);
    }
    function draw() {
      var eps = TD3_EPS[epsIdx];
      var seed = TD3_SEEDS[seedIdx];
      var r = td3Run(eps, K, seed);
      var q1 = [], qa = [], qb = [], ql = [];
      for (var i = 0; i < TD3_N; i++) {
        q1.push(TD3_TRUE[i] + r.c1 + r.n1[i]);
        qa.push(TD3_TRUE[i] + r.c2 + r.n1[i]);
        qb.push(TD3_TRUE[i] + r.c2 + r.n2[i]);
        ql.push(Math.min(qa[i], qb[i]));
      }
      var p1 = 0, pl = 0;
      for (var j = 0; j < TD3_N; j++) {
        if (q1[j] > q1[p1]) p1 = j;
        if (ql[j] > ql[pl]) pl = j;
      }
      var b1 = td3Band(r.e1, eps), b2 = td3Band(r.e2, eps);
      drawPanel(oneCv, [
        { vals: TD3_TRUE, color: tokF('--sym-teal'), width: 2, dash: true },
        { vals: q1, color: tokF('--sym-orange'), width: 2 }
      ], p1, TD3_TMAX + r.e1, b1);
      drawPanel(twoCv, [
        { vals: TD3_TRUE, color: tokF('--sym-teal'), width: 2, dash: true },
        { vals: qa, color: tokF('--sym-orange'), width: 1.5 },
        { vals: qb, color: tokF('--sym-blue'), width: 1.5 },
        { vals: ql, color: tokF('--sym-violet'), width: 2.5 }
      ], pl, TD3_TMAX + r.e2, b2);
      readOne.textContent = 'this target sits ' + b1 + ' the true value';
      readTwo.textContent = 'this target sits ' + b2 + ' the true value';
    }
    document.getElementById('tdErr').addEventListener('input', function () {
      epsIdx = parseInt(this.value, 10); draw();
    });
    document.getElementById('tdK').addEventListener('input', function () {
      K = parseInt(this.value, 10); draw();
    });
    document.getElementById('tdNew').addEventListener('click', function () {
      seedIdx = (seedIdx + 1) % TD3_SEEDS.length; draw();
    });
    var td3RT = null;
    window.addEventListener('resize', function () {
      if (td3RT) clearTimeout(td3RT);
      td3RT = setTimeout(draw, 150);
    });
    if ('MutationObserver' in window) new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if ('MutationObserver' in window) new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if ('MutationObserver' in window) new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    /* Walkthrough stages, one per tool segment: the rest sliders, no
       critic error for the question so both bars sit near the true
       value, then the highest error and rounds for the answer so the
       one-critic bar lifts while the lower-of-two bar stays near. */
    document.getElementById('td3Tool').wtStep = function (ordinal) {
      var presets = [[2, 4], [0, 4], [5, 8]];
      var n = Math.round(Number(ordinal));
      if (!isFinite(n)) n = 0;
      n = Math.max(0, Math.min(presets.length - 1, n));
      epsIdx = presets[n][0]; K = presets[n][1]; seedIdx = 0;
      document.getElementById('tdErr').value = String(epsIdx);
      document.getElementById('tdK').value = String(K);
      draw();
    };
    draw();
  })();
  