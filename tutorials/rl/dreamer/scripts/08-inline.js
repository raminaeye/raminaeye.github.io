/* Figure 4: rounds of real play drive model error down and walker
   return up. Illustrative exponential curves, marker and readout
   recomputed from the same formulas on every slider move. */
(function () {
  var slider = document.getElementById('drCycleRounds');
  var canvas = document.getElementById('drCycleCanvas');
  if (!slider || !canvas) return;
  var out = document.getElementById('drCycleRoundsOut');
  var read = document.getElementById('drCycleRead');
  var live = document.getElementById('drCycleLive');
  var maxRounds = 20;

  function modelError(r) { return 100 * Math.exp(-0.18 * r); }
  function walkerReturn(r) { return 100 * (1 - Math.exp(-0.12 * r)); }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function draw() {
    var r = parseFloat(slider.value);
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var ink = cssVar('--fig-ink'), muted = cssVar('--fig-muted'), grid = cssVar('--fig-grid');
    var violet = cssVar('--fig-violet'), teal = cssVar('--fig-teal'), amber = cssVar('--fig-amber');
    ctx.clearRect(0, 0, w, h);
    var left = 14, right = w - 14, top = 26, base = h - 36;
    var pw = right - left, ph = base - top;
    function X(rounds) { return left + pw * rounds / maxRounds; }
    function Y(v) { return base - ph * v / 100; }
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      ctx.beginPath(); ctx.moveTo(left, base - f * ph); ctx.lineTo(right, base - f * ph); ctx.stroke();
    });
    /* Shaded return earned up to the chosen round. */
    ctx.beginPath(); ctx.moveTo(X(0), base);
    for (var s = 0; s <= r; s += 0.25) ctx.lineTo(X(s), Y(walkerReturn(s)));
    ctx.lineTo(X(r), base); ctx.closePath();
    ctx.globalAlpha = 0.16; ctx.fillStyle = teal; ctx.fill(); ctx.globalAlpha = 1;
    function curve(fn, color) {
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath();
      for (var x = 0; x <= maxRounds; x += 0.25) {
        if (x === 0) ctx.moveTo(X(x), Y(fn(x))); else ctx.lineTo(X(x), Y(fn(x)));
      }
      ctx.stroke();
    }
    curve(modelError, violet);
    curve(walkerReturn, teal);
    /* Marker at the chosen round, straight line touching both curves. */
    ctx.strokeStyle = amber; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(X(r), top); ctx.lineTo(X(r), base); ctx.stroke();
    [[modelError(r), violet], [walkerReturn(r), teal]].forEach(function (pt) {
      ctx.beginPath(); ctx.arc(X(r), Y(pt[0]), 6, 0, 2 * Math.PI);
      ctx.fillStyle = pt[1]; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke();
    });
    ctx.font = '600 14px sans-serif';
    ctx.fillStyle = violet; ctx.textAlign = 'left';
    ctx.fillText('model error', left + 2, top - 8);
    ctx.fillStyle = teal; ctx.textAlign = 'right';
    ctx.fillText('walker return', right - 2, top - 8);
    ctx.strokeStyle = muted; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(left, base); ctx.lineTo(right, base); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('rounds of real play', left + pw / 2, base + 22);
    out.textContent = String(r);
    var msg = 'After ' + r + (r === 1 ? ' round' : ' rounds') + ', model error is ' +
      Math.round(modelError(r)) + ' and walker return is ' + Math.round(walkerReturn(r)) +
      ', in illustrative units.';
    if (r === 0) msg += ' No real episode is stored yet, so there is nothing to imagine from.';
    else if (walkerReturn(r) > modelError(r)) msg += ' The return now stands above the error, so imagined practice is paying off in real play.';
    else msg += ' The model is still learning faster than the walker is improving.';
    read.textContent = msg;
    live.textContent = msg;
  }

  slider.addEventListener('input', draw);
  window.addEventListener('resize', draw);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  draw();
})();
