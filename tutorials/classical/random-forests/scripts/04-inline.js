
/* W2: building a three-tree forest. */
(function () {
  var cv = document.getElementById('rwCv'), out = document.getElementById('rwOut');
  var prev = document.getElementById('rwPrev'), next = document.getElementById('rwNext');
  if (!cv || !out || !window.TL) return;
  var D = TL.har(17, 44, 0.06), N = D.X.length, r = TL.rng(23);
  var S = [], T = [];
  for (var t = 0; t < 3; t++) {
    var idx = [], cnt = []; for (var i = 0; i < N; i++) cnt.push(0);
    for (i = 0; i < N; i++) { var j = Math.floor(r() * N); idx.push(j); cnt[j]++; }
    S.push(cnt); T.push(TL.tree(D.X, D.y, idx, { maxDepth: 4, mtry: 1, rnd: r }));
  }
  /* a window left out by some trees but not all, with an out-of-bag vote */
  var pick = 0;
  for (i = 0; i < N; i++) { var o = S.filter(function (c) { return c[i] === 0; }).length; if (o === 2) { pick = i; break; } if (o === 1) pick = i; }
  var NEW = [0.55, 0.47];
  var W = 600, H = 470, step = 1;
  var dots = Array.prototype.slice.call(document.querySelectorAll('#rfWalk .gdot'));
  function call(tr, x) { return TL.prob(tr, x) >= 0.5 ? 1 : 0; }
  function panel(ctx, F, k, opt) {
    opt = opt || {};
    if (k != null) TL.shade(ctx, F, function (x) { return call(T[k], x); }, opt.cells || 60);
    for (var i = 0; i < N; i++) {
      if (opt.boot) {
        var c = S[0][i];
        TL.point(ctx, F, D.X[i], D.y[i], { r: c === 0 ? 5 : 4 + 2.6 * (c - 1) + 1, hollow: c === 0 });
      } else TL.point(ctx, F, D.X[i], D.y[i], { r: opt.r || 5, ring: opt.ring === i });
    }
    ctx.strokeStyle = TL.col().muted; ctx.lineWidth = 1.2; ctx.strokeRect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0);
  }
  function star(ctx, F, x) {
    var X = TL.px(F, x[0]), Y = TL.py(F, x[1]);
    ctx.fillStyle = TL.col().amber; ctx.strokeStyle = TL.col().ink; ctx.lineWidth = 2; ctx.beginPath();
    for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 4.5 : 11; ctx.lineTo(X + rr * Math.cos(a), Y + rr * Math.sin(a)); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function text(ctx, s, x, y, o) {
    o = o || {}; var size = o.s || 17;
    ctx.font = (o.w || 400) + ' ' + size + 'px sans-serif';
    /* Shrink to fit: canvas fonts scale up on narrow screens, so a label
       that fits at desktop width can clip its chip or panel at phone width. */
    while (o.max && size > 9 && ctx.measureText(s).width > o.max) {
      size -= 0.5; ctx.font = (o.w || 400) + ' ' + size + 'px sans-serif';
    }
    ctx.fillStyle = o.c || TL.col().ink;
    ctx.textAlign = o.a || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y);
  }
  function voteBar(ctx, y, calls, label, names) {
    var x0 = 40, w = 520, n = calls.length, ones = calls.filter(function (c) { return c === 1; }).length;
    text(ctx, label, x0, y - 10, { s: 16, max: w });
    for (var k = 0; k < n; k++) {
      ctx.fillStyle = calls[k] === 1 ? TL.col().blue : TL.col().amber; ctx.fillRect(x0 + k * w / n, y, w / n - 4, 30);
      ctx.strokeStyle = TL.col().ink; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + k * w / n, y, w / n - 4, 30);
      text(ctx, (names ? names[k] + ' ' : '') + (calls[k] === 1 ? 'moving' : 'still'), x0 + k * w / n + (w / n - 4) / 2, y + 21, { a: 'center', c: TL.col().bg, s: 15, w: 400, max: w / n - 16 });
    }
    ctx.strokeStyle = TL.col().ink; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(x0 + w / 2, y - 6); ctx.lineTo(x0 + w / 2, y + 36); ctx.stroke(); ctx.setLineDash([]);
    return ones * 2 > n ? 'moving' : 'still';
  }
  function draw() {
    var ctx = TL.canvasFit(cv, W, H);
    ctx.fillStyle = TL.col().bg; ctx.fillRect(0, 0, W, H);
    var big = { x0: 40, x1: 560, y0: 34, y1: 420 };
    if (step === 1) { text(ctx, 'training windows', 40, 26, { max: 520 }); panel(ctx, big, null); }
    if (step === 2) { text(ctx, 'tree 1\u2019s sample', 40, 26, { max: 520 }); panel(ctx, big, null, { boot: true }); }
    if (step === 3) {
      text(ctx, 'tree 1 grows', 40, 26, { max: 520 });
      panel(ctx, big, 0, { cells: 80 });
      var n = T[0];
      if (!n.leaf) {
        ctx.strokeStyle = TL.col().ink; ctx.lineWidth = 4; ctx.beginPath();
        if (n.f === 0) { ctx.moveTo(TL.px(big, n.thr), big.y0); ctx.lineTo(TL.px(big, n.thr), big.y1); }
        else { ctx.moveTo(big.x0, TL.py(big, n.thr)); ctx.lineTo(big.x1, TL.py(big, n.thr)); }
        ctx.stroke();
        var lab = 'root offered: ' + (n.f === 0 ? 'shake' : 'tilt');
        ctx.font = '400 16px sans-serif'; var tw = ctx.measureText(lab).width;
        ctx.fillStyle = TL.col().bg; ctx.fillRect(big.x0 + 6, big.y1 - 30, tw + 12, 24);
        text(ctx, lab, big.x0 + 12, big.y1 - 12, { s: 16, w: 400 });
      }
    }
    if (step >= 4) {
      var th = [];
      for (var k = 0; k < 3; k++) {
        var F = { x0: 14 + k * 196, x1: 14 + k * 196 + 180, y0: 34, y1: 214 };
        th.push(F);
        var dim = step === 6 && S[k][pick] > 0;
        panel(ctx, F, k, { r: 3.4, cells: 50, ring: step === 6 ? pick : null });
        if (step === 5) star(ctx, F, NEW);
        if (dim) { ctx.fillStyle = TL.tokA('--fig-bg', [248, 250, 252], 0.72); ctx.fillRect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0); text(ctx, 'saw it', (F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2 + 6, { a: 'center', s: 16, w: 400 }); }
        text(ctx, 'tree ' + (k + 1), (F.x0 + F.x1) / 2, 26, { a: 'center', max: 180 });
      }
      if (step === 4) {
        text(ctx, 'three samples,', 40, 290, { s: 17, w: 400, max: 520 });
        text(ctx, 'three different boundaries', 40, 330, { s: 17, w: 400, max: 520 });
      }
      if (step === 5) {
        var calls = T.map(function (tr) { return call(tr, NEW); });
        var v = voteBar(ctx, 290, calls, 'calls on the new window (star)', ['tree 1', 'tree 2', 'tree 3']);
        text(ctx, 'forest says: ' + v, 40, 380, { s: 18, w: 400, max: 520 });
      }
      if (step === 6) {
        var oc = [], onames = []; for (k = 0; k < 3; k++) if (S[k][pick] === 0) { oc.push(call(T[k], D.X[pick])); onames.push('tree ' + (k + 1)); }
        var vv = voteBar(ctx, 290, oc, 'trees that left out the ringed window', onames);
        var truth = D.y[pick] === 1 ? 'moving' : 'still';
        text(ctx, 'out-of-bag call: ' + vv, 40, 380, { s: 18, w: 400, max: 520 });
        text(ctx, 'truth: ' + truth + (vv === truth ? ', graded right' : ', graded wrong'), 40, 425, { s: 17, w: 400, max: 520 });
      }
    }
    if (step <= 3) { ctx.font = '400 15px sans-serif'; ctx.fillStyle = TL.col().ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('shake \u2192', 300, 428); ctx.save(); ctx.translate(34, 227); ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'bottom'; ctx.fillText('tilt \u2192', 0, 0); ctx.restore(); }
  }
  var OUT = [
    'The training windows: 44 synthetic windows, 18 moving as blue circles and 26 still as orange squares. Shake runs across and tilt runs up.',
    'Tree 1 bootstrap sample, the same size as the data. Larger dots were drawn more than once and hollow ones were left out, which the out-of-bag section explains.',
    'Tree 1 grows on its sample to depth at most 4. At each split one feature is drawn at random and the best cut on it is kept. Of the 44 windows, 16 were drawn once, 11 were drawn again, and 17 were left out.',
    'Two more trees, each from its own sample and its own feature draws, so each boundary is jagged in a different place.',
    'A new window at shake 0.55 and tilt 0.47 arrives. Two trees call it moving and one calls it still, so the majority answer is moving.',
    'A window is graded only by the trees whose sample left it out. That vote is its out-of-bag call.'
  ];
  var EQ = [[], [], [], [], [0, 1], []];
  function syncEq(lines) {
    var card = document.getElementById('rfEqWalk'); if (!card) return;
    var stepped = lines.length > 0;
    card.classList.toggle('eq-stepped', stepped);
    var ls = card.querySelectorAll('.eq-line'), ws = card.querySelectorAll('.eq-why');
    for (var i = 0; i < ls.length; i++) ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
    for (var j = 0; j < ws.length; j++) ws[j].classList.toggle('eq-active', stepped && lines.indexOf(parseInt(ws[j].getAttribute('data-eqline'), 10)) >= 0);
  }
  function render(n) {
    step = n; draw(); out.textContent = OUT[n - 1];
    dots.forEach(function (d) { var on = +d.getAttribute('data-step') === n; d.classList.toggle('active', on); if (on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    prev.disabled = n === 1; next.disabled = n === 6; syncEq(EQ[n - 1]);
  }
  dots.forEach(function (d) { d.addEventListener('click', function () { render(+d.getAttribute('data-step')); }); });
  prev.addEventListener('click', function () { if (step > 1) render(step - 1); });
  next.addEventListener('click', function () { if (step < 6) render(step + 1); });
  var demoEl = document.getElementById('rfWalk');
  if (demoEl) demoEl.wtStep = function (ordinal) {
    render(Math.max(1, Math.min(6, (Math.round(ordinal) || 0) + 1)));
  };
  cv.setAttribute('data-theme-canvas', 'adaptive');
  window.addEventListener('resize', draw);
  TL.onTheme(draw);
  render(1);
})();
