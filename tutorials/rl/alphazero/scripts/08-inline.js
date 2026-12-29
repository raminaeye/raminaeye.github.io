/* Figure 1: network prior bars become search visit shares.
   Illustrative four-move position run through the PUCT rule from
   Equation 3, so the exploration weight visibly reshapes the bars. */
(function () {
  var slider = document.getElementById('azLoopExplore');
  var canvas = document.getElementById('azLoopCanvas');
  if (!slider || !canvas) return;
  var out = document.getElementById('azLoopExploreOut');
  var read = document.getElementById('azLoopRead');
  var live = document.getElementById('azLoopLive');
  var moves = ['A', 'B', 'C', 'D'];
  var prior = [0.42, 0.28, 0.18, 0.12];
  var leafValue = [0.55, 0.75, 0.30, 0.05];
  var sims = 200;

  function simulate(c) {
    var visits = [0, 0, 0, 0], score = [0, 0, 0, 0], total = 0, i, a, best, val;
    for (var t = 0; t < sims; t++) {
      a = 0; best = -Infinity;
      for (i = 0; i < 4; i++) {
        val = score[i] + c * prior[i] * Math.sqrt(total + 1) / (1 + visits[i]);
        if (val > best) { best = val; a = i; }
      }
      visits[a]++; total++;
      score[a] += (leafValue[a] - score[a]) / visits[a];
    }
    return visits;
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function panel(ctx, x, y, w, h, title, values, color, ink, muted, grid) {
    var base = y + h, slot = w / 4, bw = Math.min(44, slot * 0.58), i, bh;
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      ctx.beginPath(); ctx.moveTo(x, base - f * h); ctx.lineTo(x + w, base - f * h); ctx.stroke();
    });
    ctx.fillStyle = ink; ctx.font = '600 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(title, x + w / 2, y - 10);
    for (i = 0; i < 4; i++) {
      bh = Math.max(2, values[i] * h);
      ctx.fillStyle = color;
      ctx.fillRect(x + slot * i + (slot - bw) / 2, base - bh, bw, bh);
      ctx.fillStyle = muted; ctx.font = '13px sans-serif';
      ctx.fillText(moves[i], x + slot * i + slot / 2, base + 19);
    }
    ctx.strokeStyle = muted; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + w, base); ctx.stroke();
  }

  function draw() {
    var c = parseFloat(slider.value);
    var visits = simulate(c);
    var shares = visits.map(function (n) { return n / sims; });
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var ink = cssVar('--fig-ink'), muted = cssVar('--fig-muted'), grid = cssVar('--fig-grid');
    var blue = cssVar('--fig-blue'), teal = cssVar('--fig-teal');
    ctx.clearRect(0, 0, w, h);
    var top = 30, plotH = h - top - 34, gap = 46;
    var pw = (w - gap - 16) / 2;
    panel(ctx, 8, top, pw, plotH, 'network prior', prior, blue, ink, muted, grid);
    panel(ctx, 8 + pw + gap, top, pw, plotH, 'visit share', shares, teal, ink, muted, grid);
    /* Straight arrow from the prior panel to the visit panel, head
       touching the second panel edge. */
    var ax0 = 8 + pw + 6, ax1 = 8 + pw + gap, ay = top + plotH / 2;
    ctx.strokeStyle = teal; ctx.fillStyle = teal; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ax0, ay); ctx.lineTo(ax1 - 9, ay); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax1, ay); ctx.lineTo(ax1 - 10, ay - 5); ctx.lineTo(ax1 - 10, ay + 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = muted; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('search', 8 + pw + gap / 2, ay - 12);
    var topMove = shares.indexOf(Math.max.apply(null, shares));
    out.textContent = c.toFixed(1);
    var msg = 'Move ' + moves[topMove] + ' takes ' + Math.round(shares[topMove] * 100) +
      '% of the visits, so the search plays move ' + moves[topMove] + '.';
    if (c === 0) msg += ' It never tried the better move B.';
    else if (topMove === 1 && shares[2] + shares[3] > 0.08) msg += ' Weak moves are taking a growing share.';
    else if (topMove === 1) msg += ' The search found the better move the prior ranked second.';
    read.textContent = msg;
    live.textContent = msg;
  }

  slider.addEventListener('input', draw);
  window.addEventListener('resize', draw);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  draw();
})();
