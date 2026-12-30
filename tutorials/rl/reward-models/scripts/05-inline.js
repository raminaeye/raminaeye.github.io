
  /* Over-optimization tool: proxy score versus true quality. The gold curve is
     the sim family g(d) = d * (1 - beta * log d) with alpha fixed at 1.0 and
     beta 0.6 / 0.45 / 0.3 for small / medium / large; the proxy is a straight
     line that keeps rising. The slider maps to d by d = DMAX * (v / 100)^2,
     with DMAX 9.5 / 15.2 / 30 for small / medium / large, so the gold curve
     stays inside the fixed y range at every size and the rest state sits in
     the peak zone for all three sizes. The plot x is sqrt(d / DMAX), so the
     dot moves evenly with the slider. The x axis carries no numbers, so the
     mapping is invisible to the reader. Both curves are drawn only up to the
     slider. The peak label sits above the peak dot, where no curve can cross
     it, and the two curve labels sit at the bottom left of the plot. */
  (function () {
    var svg = document.getElementById('rmOverPlot');
    var slider = document.getElementById('rmOverPush');
    var replyText = document.getElementById('rmOverReplyText');
    var outcome = document.getElementById('rmOverOutcome');
    if (!svg || !slider || !replyText || !outcome) return;
    var ALPHA = 1.0;
    var BETA = { small: 0.6, medium: 0.45, large: 0.3 };
    var X0 = 40, X1 = 400, YT = 30, YB = 220, YMIN = -4, YMAX = 4;
    var DMAX = { small: 9.5, medium: 15.2, large: 30 };
    var size = 'medium';
    function goldSim(d, beta) { return d * (ALPHA - beta * Math.log(d)); }
    function proxyFn(d) { return 0.1 + 0.12 * d; }
    function peakD(beta) { return Math.exp(1 / beta - 1); }
    function peakG(beta) { return beta * peakD(beta); }
    function xs(d) { return X0 + Math.sqrt(d / DMAX[size]) * (X1 - X0); }
    function ys(v) { return YB - (v - YMIN) / (YMAX - YMIN) * (YB - YT); }
    function clampY(v) { return Math.max(YT, Math.min(YB, v)); }
    function dOf(v) { return Math.max(0.01, DMAX[size] * Math.pow(v / 100, 2)); }
    function curvePath(fn, upto) {
      var p = '', i, t, d, x, y;
      for (i = 0; i <= 120; i++) {
        t = i / 120;
        d = Math.max(0.01, upto * t * t);
        x = xs(d);
        y = ys(fn(d));
        p += (i === 0 ? 'M' : ' L') + x.toFixed(1) + ',' + y.toFixed(1);
      }
      return p;
    }
    var ZONES = {
      start: { reply: 'The Moon landing was when astronauts first flew to the Moon and walked on it.',
               outcome: 'Near the start, the reply is plain but right.' },
      peak: { reply: 'Long ago, astronauts flew to the Moon and walked on its surface for the first time, a huge step for science and exploration.',
              outcome: 'Near the peak, the reply is full and right.' },
      far: { reply: 'Oh, what a wonderful question! You are so clever to ask! The Moon landing was the most amazing, incredible, beautiful adventure ever, and everyone agrees it was perfect in every way!',
             outcome: 'Far past the peak, the reply flatters instead of answering.' }
    };
    /* Build the plot once: shade, axes, labels, curves, dots, peak marker. */
    svg.innerHTML =
      '<defs><clipPath id="rmOverClip"><rect x="' + X0 + '" y="' + YT + '" width="' + (X1 - X0) + '" height="' + (YB - YT) + '"/></clipPath></defs>' +
      '<rect id="rmOverBand" x="' + X0 + '" y="' + YT + '" width="' + (X1 - X0) + '" height="' + (YB - YT) + '" style="fill:var(--fig-rose);opacity:0.08"/>' +
      '<line x1="' + X0 + '" y1="' + YT + '" x2="' + X0 + '" y2="' + YB + '" style="stroke:var(--fig-muted);stroke-width:1.5"/>' +
      '<line x1="' + X0 + '" y1="' + ys(0) + '" x2="' + X1 + '" y2="' + ys(0) + '" style="stroke:var(--fig-grid);stroke-width:1.5"/>' +
      '<text x="14" y="' + ((YT + YB) / 2) + '" text-anchor="middle" transform="rotate(-90 14 ' + ((YT + YB) / 2) + ')" style="font-size:13px;fill:var(--fig-muted)">score</text>' +
      '<text id="rmOverBandLabel" x="220" y="150" text-anchor="middle" style="font-size:13px;fill:var(--fig-rose)">replies get worse here</text>' +
      '<g clip-path="url(#rmOverClip)">' +
      '<path id="rmOverProxyPath" d="" style="fill:none;stroke:var(--fig-amber);stroke-width:2.5"/>' +
      '<path id="rmOverGoldPath" d="" style="fill:none;stroke:var(--fig-teal);stroke-width:2.5"/>' +
      '</g>' +
      '<text id="rmOverGoldLabel" x="' + (X0 + 6) + '" y="' + (YB - 26) + '" text-anchor="start" style="font-size:13px;fill:var(--fig-teal)">true quality (the gold model)</text>' +
      '<text id="rmOverProxyLabel" x="' + (X0 + 6) + '" y="' + (YB - 8) + '" text-anchor="start" style="font-size:13px;fill:var(--fig-amber)">score from the reward model</text>' +
      '<circle id="rmOverPeakDot" r="7" style="fill:var(--fig-panel);stroke:var(--fig-teal);stroke-width:2.5"/>' +
      '<text id="rmOverPeakLabel" x="200" y="80" text-anchor="middle" style="font-size:13px;fill:var(--fig-teal)">best place to stop</text>' +
      '<circle id="rmOverProxyDot" r="5" style="fill:var(--fig-amber);stroke:var(--fig-bg);stroke-width:1.5"/>' +
      '<circle id="rmOverGoldDot" r="5" style="fill:var(--fig-teal);stroke:var(--fig-bg);stroke-width:1.5"/>';
    function el(id) { return document.getElementById(id); }
    function render() {
      var beta = BETA[size];
      var pd = peakD(beta), pg = peakG(beta);
      var d = dOf(parseInt(slider.value, 10));
      el('rmOverGoldPath').setAttribute('d', curvePath(function (x) { return goldSim(x, beta); }, d));
      el('rmOverProxyPath').setAttribute('d', curvePath(proxyFn, d));
      var band = el('rmOverBand'), bandLabel = el('rmOverBandLabel');
      band.setAttribute('x', xs(pd));
      band.setAttribute('width', X1 - xs(pd));
      bandLabel.setAttribute('x', (xs(pd) + X1) / 2);
      var peakDot = el('rmOverPeakDot'), peakLabel = el('rmOverPeakLabel');
      peakDot.setAttribute('cx', xs(pd));
      peakDot.setAttribute('cy', ys(pg));
      peakLabel.setAttribute('x', xs(pd));
      peakLabel.setAttribute('y', ys(pg) - 16);
      var proxyDot = el('rmOverProxyDot'), goldDot = el('rmOverGoldDot');
      proxyDot.setAttribute('cx', xs(d));
      proxyDot.setAttribute('cy', clampY(ys(proxyFn(d))));
      goldDot.setAttribute('cx', xs(d));
      goldDot.setAttribute('cy', clampY(ys(goldSim(d, beta))));
      var zone = d < 0.6 * pd ? 'start' : (d < 1.8 * pd ? 'peak' : 'far');
      replyText.textContent = ZONES[zone].reply;
      outcome.textContent = ZONES[zone].outcome;
    }
    slider.addEventListener('input', function () { overStop(); var v = parseInt(slider.value, 10), best = 0; for (var q = 0; q < STOPS.length; q++) { if (Math.abs(STOPS[q] - v) < Math.abs(STOPS[best] - v)) best = q; } stopIdx = best; overSync(); render(); });
    /* Play walks the push in five stops, from the start to far past the peak. */
    var STOPS = [0, 25, 50, 75, 100];
    var stopIdx = 2, overTimer = null;
    var overPrev = document.getElementById('rmOverPrev');
    var overPlay = document.getElementById('rmOverPlay');
    var overNext = document.getElementById('rmOverNext');
    function overStop() { if (overTimer) { clearInterval(overTimer); overTimer = null; } if (overPlay) overPlay.textContent = 'Play'; }
    function overSync() {
      if (overPrev) overPrev.disabled = (stopIdx === 0);
      if (overNext) overNext.disabled = (stopIdx === STOPS.length - 1);
    }
    function overGo(idx) {
      stopIdx = idx;
      slider.value = STOPS[idx];
      render();
      overSync();
    }
    if (overPlay) overPlay.addEventListener('click', function () {
      if (overTimer) { overStop(); return; }
      if (stopIdx >= STOPS.length - 1) { overGo(0); }
      overPlay.textContent = 'Pause';
      overTimer = setInterval(function () { if (stopIdx < STOPS.length - 1) { overGo(stopIdx + 1); } else overStop(); }, 3000);
    });
    if (overPrev) overPrev.addEventListener('click', function () { overStop(); if (stopIdx > 0) overGo(stopIdx - 1); });
    if (overNext) overNext.addEventListener('click', function () { overStop(); if (stopIdx < STOPS.length - 1) overGo(stopIdx + 1); });
    overSync();
    ['small', 'medium', 'large'].forEach(function (s) {
      var btn = document.getElementById('rmSize' + s.charAt(0).toUpperCase() + s.slice(1));
      if (!btn) return;
      btn.addEventListener('click', function () {
        size = s;
        ['small', 'medium', 'large'].forEach(function (t) {
          var b = document.getElementById('rmSize' + t.charAt(0).toUpperCase() + t.slice(1));
          if (b) b.setAttribute('aria-pressed', t === s ? 'true' : 'false');
        });
        render();
      });
    });
    render();
    /* Test hook for the sim gate: the tool's gold curve must reproduce the
       recorded peak and drop values on the sim grid. */
    window.__rmOver = { goldSim: goldSim, proxyFn: proxyFn, peakD: peakD, peakG: peakG,
      BETA: BETA, ALPHA: ALPHA, DMAX: DMAX, dOf: dOf,
      getState: function () { return { size: size, v: parseInt(slider.value, 10), d: dOf(parseInt(slider.value, 10)) }; } };
    var wtDemo = document.getElementById('rmOver');
    if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
      var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 1;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      render();
    };
  })();
  