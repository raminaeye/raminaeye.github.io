/* Figure 6: the training loss as a sum over imagined steps.
   Illustrative per-step losses follow the Equation 3 sums: value and
   move-chance terms from step 0, reward terms from step 1, each term
   growing a little with depth as the model feeds on its own summary.
   The slider sets how many steps the unroll checks. */
(function () {
  var slider = document.getElementById('muWalkK');
  var canvas = document.getElementById('muWalkCanvas');
  if (!slider || !canvas) return;
  var out = document.getElementById('muWalkKOut');
  var read = document.getElementById('muWalkRead');
  var live = document.getElementById('muWalkLive');
  var maxK = 8;

  function parts(k) {
    return {
      reward: k === 0 ? 0 : 0.16 + 0.07 * k,
      value: 0.30 + 0.09 * k,
      policy: 0.24 + 0.06 * k
    };
  }

  function totalLoss(K) {
    var sum = 0, k, p;
    for (k = 0; k <= K; k++) {
      p = parts(k);
      sum += p.reward + p.value + p.policy;
    }
    return sum;
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function draw() {
    var K = parseInt(slider.value, 10);
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var ink = cssVar('--fig-ink'), muted = cssVar('--fig-muted'), grid = cssVar('--fig-grid');
    var amber = cssVar('--fig-amber'), blue = cssVar('--fig-blue'), violet = cssVar('--fig-violet');
    ctx.clearRect(0, 0, w, h);
    var top = 34, base = h - 36, plotH = base - top;
    var left = 10, plotW = w - left - 10;
    var slots = maxK + 1, slot = plotW / slots, bw = Math.min(52, slot * 0.62);
    var maxTotal = 0, k, p;
    for (k = 0; k <= maxK; k++) {
      p = parts(k);
      maxTotal = Math.max(maxTotal, p.reward + p.value + p.policy);
    }
    var scale = plotH / (maxTotal * 1.12);
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var y = base - f * plotH;
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(left + plotW, y); ctx.stroke();
    });
    ctx.fillStyle = ink; ctx.font = '600 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('loss at each imagined step', w / 2, 18);
    for (k = 0; k <= maxK; k++) {
      p = parts(k);
      var x = left + slot * k + (slot - bw) / 2;
      var y = base;
      ctx.globalAlpha = k <= K ? 1 : 0.18;
      [[p.reward, amber], [p.value, blue], [p.policy, violet]].forEach(function (seg) {
        var sh = seg[0] * scale;
        if (sh > 0) {
          ctx.fillStyle = seg[1];
          ctx.fillRect(x, y - sh, bw, sh);
          y -= sh;
        }
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = k <= K ? ink : muted; ctx.font = '13px sans-serif';
      ctx.fillText(String(k), x + bw / 2, base + 20);
    }
    ctx.strokeStyle = muted; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(left, base); ctx.lineTo(left + plotW, base); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = '13px sans-serif';
    ctx.fillText('imagined step', w / 2, h - 2);
    out.textContent = K + (K === 1 ? ' step' : ' steps');
    var msg = 'Checking ' + (K + 1) + ' bars, step 0 to step ' + K +
      ', the total loss is ' + totalLoss(K).toFixed(2) + ' illustrative units.';
    if (K === 1) msg += ' Only the first imagined move is checked.';
    else if (K >= 7) msg += ' The deepest bars are the tallest, because misses compound.';
    else msg += ' Each extra step adds a taller bar to the sum.';
    read.textContent = msg;
    live.textContent = msg;
  }

  slider.addEventListener('input', draw);
  window.addEventListener('resize', draw);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  draw();
})();
