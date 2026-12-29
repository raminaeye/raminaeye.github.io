/* Figure 1: one real step teaches once, and each remembered step
   replayed from memory teaches once more, so after x real steps the
   score has had x real updates and n times x remembered updates. */
(function () {
  var slider = document.getElementById('dynaLoopReplay');
  var canvas = document.getElementById('dynaLoopCanvas');
  if (!slider || !canvas) return;
  var out = document.getElementById('dynaLoopReplayOut');
  var read = document.getElementById('dynaLoopRead');
  var live = document.getElementById('dynaLoopLive');
  var realSteps = 10, yMax = 110;

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function draw() {
    var n = parseInt(slider.value, 10);
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var ink = cssVar('--fig-ink'), muted = cssVar('--fig-muted'), grid = cssVar('--fig-grid');
    var teal = cssVar('--fig-teal'), violet = cssVar('--fig-violet');
    ctx.clearRect(0, 0, w, h);
    var left = 44, right = w - 18, top = 28, base = h - 34;
    function X(x) { return left + (right - left) * x / realSteps; }
    function Y(y) { return base - (base - top) * y / yMax; }
    /* Gridlines and tick labels on a fixed scale, so the slider
       visibly steepens the upper line instead of rescaling it. */
    ctx.font = '12px sans-serif';
    [0, 50, 100].forEach(function (y) {
      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(left, Y(y)); ctx.lineTo(right, Y(y)); ctx.stroke();
      ctx.fillStyle = muted; ctx.textAlign = 'right';
      ctx.fillText(String(y), left - 7, Y(y) + 4);
    });
    [0, 5, 10].forEach(function (x) {
      ctx.fillStyle = muted; ctx.textAlign = 'center';
      ctx.fillText(String(x), X(x), base + 19);
    });
    ctx.fillStyle = ink; ctx.font = '600 13px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('score updates', left, 16);
    ctx.textAlign = 'right';
    ctx.fillText('real steps', right, h - 2);
    /* Shaded gap between the lines: the remembered teaching. */
    ctx.beginPath();
    ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(realSteps), Y((1 + n) * realSteps));
    ctx.lineTo(X(realSteps), Y(realSteps)); ctx.closePath();
    ctx.globalAlpha = 0.18; ctx.fillStyle = violet; ctx.fill(); ctx.globalAlpha = 1;
    /* Real only line. */
    ctx.strokeStyle = teal; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(realSteps), Y(realSteps)); ctx.stroke();
    /* Real plus remembered line, dashed like the remembered steps. */
    ctx.strokeStyle = violet; ctx.lineWidth = 3; ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(realSteps), Y((1 + n) * realSteps)); ctx.stroke();
    ctx.setLineDash([]);
    [[realSteps, realSteps, teal], [realSteps, (1 + n) * realSteps, violet]].forEach(function (p) {
      ctx.fillStyle = p[2];
      ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 4.5, 0, 2 * Math.PI); ctx.fill();
    });
    ctx.font = '600 13px sans-serif';
    ctx.fillStyle = teal; ctx.textAlign = 'center';
    ctx.fillText('real only', X(7), Y(7) + 17);
    ctx.fillStyle = violet; ctx.textAlign = 'right';
    ctx.fillText('real + remembered', right, 16);
    out.textContent = String(n);
    var remembered = n * realSteps, total = (1 + n) * realSteps;
    var msg = 'After ' + realSteps + ' real steps: ' + realSteps + ' real updates + ' +
      remembered + ' remembered updates = ' + total + ' score updates.';
    msg += n === 0 ? ' Each real step teaches only once.'
      : ' Each real step teaches ' + (1 + n) + ' times.';
    read.textContent = msg;
    live.textContent = msg;
  }

  slider.addEventListener('input', draw);
  window.addEventListener('resize', draw);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  draw();
})();
