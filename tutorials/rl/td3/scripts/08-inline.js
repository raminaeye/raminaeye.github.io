/* Figure 5: repeated slow blend from the end of one TD3 update.
   Illustrative live copy held still, slow copy starts from none of it.
   After k blends the slow share is 1 - (1 - tau)^k, the same rule the
   readout recomputes at the marked point. */
(function () {
  var slider = document.getElementById('td3BlendShare');
  var canvas = document.getElementById('td3BlendCanvas');
  if (!slider || !canvas) return;
  var out = document.getElementById('td3BlendShareOut');
  var read = document.getElementById('td3BlendRead');
  var live = document.getElementById('td3BlendLive');
  var updates = 40;
  var marked = 20;

  function share(tau, k) { return 1 - Math.pow(1 - tau, k); }
  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function draw() {
    var tau = parseFloat(slider.value);
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var ink = cssVar('--fig-ink'), muted = cssVar('--fig-muted'), grid = cssVar('--fig-grid');
    var amber = cssVar('--fig-amber'), violet = cssVar('--fig-violet'), teal = cssVar('--fig-teal');
    ctx.clearRect(0, 0, w, h);
    var x0 = 14, x1 = w - 14, yTop = 34, yBase = h - 34;
    function X(k) { return x0 + (x1 - x0) * k / updates; }
    function Y(s) { return yBase - (yBase - yTop) * s; }
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach(function (f) {
      ctx.beginPath(); ctx.moveTo(x0, Y(f)); ctx.lineTo(x1, Y(f)); ctx.stroke();
    });
    /* Live copy: full share, dashed. */
    ctx.strokeStyle = amber; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(x0, Y(1)); ctx.lineTo(x1, Y(1)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = amber; ctx.font = '13px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('live copy', x1 - 2, Y(1) - 8);
    /* Slow copy curve. */
    ctx.strokeStyle = violet; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (var k = 0; k <= updates; k++) {
      if (k === 0) ctx.moveTo(X(k), Y(share(tau, k)));
      else ctx.lineTo(X(k), Y(share(tau, k)));
    }
    ctx.stroke();
    /* Marked point and its guide down to the axis. */
    var sMark = share(tau, marked);
    ctx.strokeStyle = teal; ctx.lineWidth = 1.4; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(X(marked), Y(sMark)); ctx.lineTo(X(marked), yBase); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = teal;
    ctx.beginPath(); ctx.arc(X(marked), Y(sMark), 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = violet; ctx.font = '13px sans-serif'; ctx.textAlign = 'left';
    var labelX = Math.min(X(marked) + 10, x1 - 74);
    var labelY = sMark > 0.85 ? Y(sMark) + 24 : Math.max(Y(sMark) - 16, yTop + 4);
    ctx.fillText('slow copy', labelX, labelY);
    /* Axes and labels. */
    ctx.strokeStyle = muted; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x0, yBase); ctx.lineTo(x1, yBase); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0, yBase); ctx.lineTo(x0, yTop - 8); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('share of the live copy', x0 + 8, yTop - 18);
    ctx.textAlign = 'right';
    ctx.fillText('updates', x1, yBase + 22);
    ctx.fillStyle = ink;
    out.textContent = tau.toFixed(2);
    var pct = Math.round(sMark * 100);
    var msg = 'After ' + marked + ' blends the slow copy holds ' + pct +
      '% of the live copy and still lags by ' + (100 - pct) +
      '%, from share = 1 - (1 - ' + tau.toFixed(2) + ')^' + marked + '.';
    if (tau === 0) msg += ' With no blend it never moves.';
    else if (tau >= 0.3) msg += ' That fast, the target chases every update.';
    else msg += ' Small shares keep the target steady while it catches up.';
    read.textContent = msg;
    live.textContent = msg;
  }

  slider.addEventListener('input', draw);
  window.addEventListener('resize', draw);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  draw();
})();
