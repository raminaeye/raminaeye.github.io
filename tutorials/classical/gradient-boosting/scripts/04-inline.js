
/* W3: fitting what is left, 1D, squared error. */
(function () {
  var cv = document.getElementById('gwCv'), out = document.getElementById('gwOut');
  var prev = document.getElementById('gwPrev'), next = document.getElementById('gwNext');
  if (!cv || !out || !window.TL) return;
  var D = TL.har(61, 26, 0.05), X = D.X.map(function (x) { return [x[0]]; }), y = D.y.slice(), N = y.length, NU = 0.5;
  var F0 = y.reduce(function (a, b) { return a + b; }, 0) / N;
  function fitRound(F) { var r = y.map(function (v, i) { return v - F[i]; }); var t = GBT.fit(X, r, null, 1, 3); return { r: r, t: t }; }
  var F = [], T = [], R = [], cur = []; for (var i = 0; i < N; i++) cur.push(F0);
  F.push(cur.slice());
  for (var m = 0; m < 30; m++) {
    var fr = fitRound(cur); R.push(fr.r); T.push(fr.t);
    cur = cur.map(function (v, i) { return v + NU * GBT.pred(fr.t, X[i]); }); F.push(cur.slice());
  }
  function Fat(m, x) { var v = F0; for (var k = 0; k < m; k++) v += NU * GBT.pred(T[k], [x]); return v; }
  var W = 600, H = 470, step = 1;
  var P = { x0: 20, x1: 580, y0: 44, y1: 290 }, S = { x0: 20, x1: 580, y0: 380, y1: 460 };
  function px(x) { return P.x0 + x * (P.x1 - P.x0); }
  function py(v) { return P.y1 - (v + 0.15) / 1.3 * (P.y1 - P.y0); }
  function sy(v) { return (S.y0 + S.y1) / 2 - v * (S.y1 - S.y0) / 2.2; }
  var dots = Array.prototype.slice.call(document.querySelectorAll('#gbWalk .gdot'));
  function txt(ctx, s, x, y, o) {
    o = o || {}; var size = o.s || 16;
    ctx.font = (o.w || 400) + ' ' + size + 'px sans-serif';
    while (o.max && size > 9 && ctx.measureText(s).width > o.max) {
      size -= 0.5; ctx.font = (o.w || 400) + ' ' + size + 'px sans-serif';
    }
    ctx.fillStyle = o.c || TL.tok('--fig-ink'); ctx.textAlign = o.a || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y);
  }
  function curve(ctx, m, col, wdt) {
    ctx.strokeStyle = col; ctx.lineWidth = wdt * Math.sqrt(ctx._k); ctx.beginPath();
    for (var k = 0; k <= 300; k++) { var x = k / 300, Y = py(Fat(m, x)); if (k) ctx.lineTo(px(x), Y); else ctx.moveTo(px(x), Y); }
    ctx.stroke();
  }
  function draw() {
    var ctx = TL.canvasFit(cv, W, H); ctx.fillStyle = TL.tok('--fig-bg'); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = TL.tok('--fig-grid'); ctx.lineWidth = 1; [0, 1].forEach(function (v) { ctx.beginPath(); ctx.moveTo(P.x0, py(v)); ctx.lineTo(P.x1, py(v)); ctx.stroke(); });
    txt(ctx, 'moving', P.x1, py(1) - 8, { a: 'right', s: 14, c: TL.tok('--fig-muted') }); txt(ctx, 'still', P.x1, py(0) + 26, { a: 'right', s: 14, c: TL.tok('--fig-muted') });
    var m = step === 1 ? 0 : step <= 3 ? 0 : step === 4 ? 1 : step === 5 ? 2 : 30;
    var showR = step >= 2;
    for (var i = 0; i < N; i++) {
      var X0 = px(X[i][0]), ytrue = py(y[i]);
      if (showR) {
        var base = (step === 4 ? F[1] : step === 5 ? F[2] : step === 6 ? F[30] : F[0])[i];
        ctx.strokeStyle = y[i] - base > 0 ? TL.tok('--fig-rose') : TL.tok('--fig-violet'); ctx.lineWidth = 3 * Math.sqrt(ctx._k);
        ctx.beginPath(); ctx.moveTo(X0, py(base)); ctx.lineTo(X0, ytrue); ctx.stroke();
      }
    }
    if (step === 4 || step === 5) curve(ctx, step - 4, TL.tok('--fig-muted'), 2.5);
    curve(ctx, m, TL.tok('--fig-blue'), 4);
    for (i = 0; i < N; i++) TL.point(ctx, { x0: px(X[i][0]), x1: px(X[i][0]) + 1, y0: py(y[i]), y1: py(y[i]) + 1 }, [0, 1], y[i], { r: 5 });
    txt(ctx, m === 0 ? 'first guess' : (step === 6 ? 'many rounds later' : 'after round ' + (m === 1 ? 'one' : 'two')), P.x0, 28, { c: TL.tok('--fig-blue'), w: 400, max: 560 });
    txt(ctx, 'shake \u2192', (P.x0 + P.x1) / 2, P.y1 + 34, { a: 'center', s: 15 });
    /* strip: the tree's step */
    ctx.strokeStyle = TL.tok('--fig-muted'); ctx.lineWidth = 1; ctx.strokeRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0);
    ctx.beginPath(); ctx.moveTo(S.x0, sy(0)); ctx.lineTo(S.x1, sy(0)); ctx.stroke();
    var tk = step === 3 || step === 4 ? 0 : step === 5 ? 1 : step === 6 ? 29 : -1;
    if (tk >= 0) {
      ctx.strokeStyle = TL.tok('--fig-teal'); ctx.lineWidth = 4 * Math.sqrt(ctx._k); ctx.beginPath();
      for (var k = 0; k <= 300; k++) { var x = k / 300, Y = sy(GBT.pred(T[tk], [x])); if (k) ctx.lineTo(px(x), Y); else ctx.moveTo(px(x), Y); }
      ctx.stroke();
      txt(ctx, step === 6 ? 'latest tree, now tiny' : 'small tree on the sticks', S.x0, S.y0 - 8, { c: TL.tok('--fig-teal'), w: 400, s: 15, max: 560 });
    } else txt(ctx, 'no tree yet', S.x0, S.y0 - 8, { c: TL.tok('--fig-muted'), s: 15, max: 560 });
  }
  var OUT = [
    'The first guess is one constant for every window. On these 26 synthetic windows, 13 moving and 13 still, the mean label is 0.5, so moving windows are under-called and still ones over-called.',
    'Each residual stick runs from the guess to the truth. Moving sticks are +0.5 and still sticks are -0.5 at the start, red where the guess is too low and purple where it is too high.',
    'A one-split tree with at least 3 windows per leaf is fitted to the sticks. Each leaf states its mean stick, positive on one side of the cut and negative on the other.',
    'The guess moves one half of the way toward the tree step, the learning rate here, and gray is the old guess. Most sticks shorten, though a window the step pushes the wrong way gets a longer stick.',
    'Round two: new sticks from the new guess, a new small tree, another partial step.',
    'After 30 rounds the guess is a staircase that hugs the windows, the sticks are short, and each new tree adds little.'
  ];
  /* The walk steps name lines on the real cards above the demo, the
     multi-card shape pca uses. The old single walk card lines were, in
     order, first guess, residual, downhill, tree fit, shrunken update,
     final model. Line numbers here are positions inside each card, so
     gbEqUpdate lines 0 and 1 are its shrunken update and final model
     lines, whose data-eqline values are 2 and 3. Step 2 spans two cards. */
  var EQ = [
    [['gbEqResid', 0]],
    [['gbEqResid', 1], ['gbEqStep', 1]],
    [['gbEqTree', 0]],
    [['gbEqUpdate', 0]],
    [['gbEqUpdate', 0]],
    [['gbEqUpdate', 1]]
  ];
  var GB_CARDS = ['gbEqResid', 'gbEqStep', 'gbEqTree', 'gbEqUpdate'];
  function syncEq(targets) {
    GB_CARDS.forEach(function (id) {
      var card = document.getElementById(id); if (!card) return;
      var lines = [];
      targets.forEach(function (t) { if (t[0] === id) lines.push(t[1]); });
      if (!lines.length) lines = [-1];
      card.classList.toggle('eq-stepped', true);
      var ls = card.querySelectorAll('.eq-line'), ws = card.querySelectorAll('.eq-why');
      for (var i = 0; i < ls.length; i++) ls[i].classList.toggle('eq-active', lines.indexOf(i) >= 0);
      for (var j = 0; j < ws.length; j++) ws[j].classList.toggle('eq-active', lines.indexOf(parseInt(ws[j].getAttribute('data-eqline'), 10)) >= 0);
    });
  }
  function render(n) {
    step = n; draw(); out.textContent = OUT[n - 1];
    dots.forEach(function (d) { var on = +d.getAttribute('data-step') === n; d.classList.toggle('active', on); if (on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    prev.disabled = n === 1; next.disabled = n === 6; syncEq(EQ[n - 1]);
  }
  dots.forEach(function (d) { d.addEventListener('click', function () { render(+d.getAttribute('data-step')); }); });
  prev.addEventListener('click', function () { if (step > 1) render(step - 1); });
  next.addEventListener('click', function () { if (step < 6) render(step + 1); });
  var demoEl = document.getElementById('gbWalk');
  if (demoEl) demoEl.wtStep = function (ordinal) {
    render(Math.max(1, Math.min(6, (Math.round(ordinal) || 0) + 1)));
  };
    if (window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('resize', draw);
  render(1);
})();
