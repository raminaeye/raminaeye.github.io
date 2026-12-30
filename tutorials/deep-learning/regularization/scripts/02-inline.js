
/* Shared helpers for the regularization series tools (2026-11-08). */
var RS = (function () {
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#2c3e50'; }
  function cv(c, W, H) {
    var d = Math.max(1, Math.min(2.5, window.devicePixelRatio || 1));
    c.width = Math.round(W * d); c.height = Math.round(H * d);
    var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.W = W; g.H = H;
    /* narrow screens: the canvas is scaled down, so labels get a size boost to stay readable */
    var k = (c.clientWidth || W) / W; g.k = k; g.fb = Math.max(1, Math.min(1.75, 0.85 / k)); return g;
  }
  function gauge(el, f) { if (el) el.style.width = (Math.max(0, Math.min(1, f)) * 100).toFixed(1) + '%'; }
  function txt(g, s, x, y, o) {
    o = o || {}; g.save(); var fs = Math.round((o.s || 14) * (g.fb || 1)), wt = o.b ? '700 ' : '';
    g.font = wt + fs + 'px sans-serif';
    /* o.maxw: shrink to fit a box; every label is also kept inside the canvas edges */
    if (o.maxw) while (fs > Math.max(9, Math.round(9.5 / (g.k || 1))) && g.measureText(s).width > o.maxw) { fs--; g.font = wt + fs + 'px sans-serif'; }
    var tw = g.measureText(s).width, al = o.a || 'left', L = al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x;
    var T = g.getTransform ? g.getTransform() : null;
    if (T && !o.free && T.b === 0 && T.c === 0) { var pd = 3 * T.a, dl = T.a * L + T.e, dr = T.a * (L + tw) + T.e, CW = g.canvas.width; if (dl < pd) x += (pd - dl) / T.a; else if (dr > CW - pd) x -= (dr - CW + pd) / T.a; }
    g.fillStyle = o.c || '#2c3e50'; g.textAlign = al; g.textBaseline = o.bl || 'middle';
    if (o.halo) { g.lineWidth = 4; g.strokeStyle = '#fff'; g.strokeText(s, x, y); }
    g.fillText(s, x, y); g.restore();
  }
  function box(g, x, y, w, h, o) {
    o = o || {}; g.save(); g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, o.r == null ? 8 : o.r); else g.rect(x, y, w, h);
    g.fillStyle = o.f || '#fbfcfd'; g.fill();
    if (o.s !== false) { g.lineWidth = o.lw || 1.6; g.strokeStyle = o.s || '#bdc3c7'; if (o.dash) g.setLineDash(o.dash); g.stroke(); }
    g.restore();
  }
  function arrow(g, x1, y1, x2, y2, c, lw) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 8; g.save(); g.strokeStyle = g.fillStyle = c || '#7f8c8d'; g.lineWidth = lw || 2;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - h * Math.cos(a) * .8, y2 - h * Math.sin(a) * .8); g.stroke();
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - h * Math.cos(a - .45), y2 - h * Math.sin(a - .45)); g.lineTo(x2 - h * Math.cos(a + .45), y2 - h * Math.sin(a + .45)); g.closePath(); g.fill(); g.restore();
  }
  /* Walkthrough: gdot buttons [data-step], Prev/Next (and optional Play/Reset), a readout and an eq-card whose lines light per step. */
  function walk(o) {
    var root = document.getElementById(o.id), n = o.text.length, s = 1, timer = null;
    var dots = root.querySelectorAll('.gdot'), card = document.getElementById(o.card);
    var out = root.querySelector('.tl-out'), prev = root.querySelector('[data-wt="prev"]'), next = root.querySelector('[data-wt="next"]');
    var play = root.querySelector('[data-wt="play"]'), reset = root.querySelector('[data-wt="reset"]');
    function show(k) {
      s = Math.max(1, Math.min(n, k));
      for (var i = 0; i < dots.length; i++) { var on = +dots[i].getAttribute('data-step') === s; dots[i].classList.toggle('active', on); dots[i].setAttribute('aria-pressed', on ? 'true' : 'false'); }
      if (prev) prev.disabled = s === 1; if (next) next.disabled = s === n;
      out.textContent = o.text[s - 1];
      var act = (o.eq && o.eq[s]) || [];
      if (card) card.querySelectorAll('[data-eqline]').forEach(function (e) { e.classList.toggle('eq-active', act.indexOf(+e.getAttribute('data-eqline')) >= 0); });
      o.draw(s);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } if (play) play.textContent = 'Play'; }
    for (var i = 0; i < dots.length; i++) dots[i].addEventListener('click', function () { stop(); show(+this.getAttribute('data-step')); });
    if (prev) prev.addEventListener('click', function () { stop(); show(s - 1); });
    if (next) next.addEventListener('click', function () { stop(); show(s + 1); });
    if (play) play.addEventListener('click', function () {
      if (timer) { stop(); return; }
      if (s === n) show(1); play.textContent = 'Pause';
      timer = setInterval(function () { if (s >= n) { stop(); return; } show(s + 1); }, 3000);
    });
    if (reset) reset.addEventListener('click', function () { stop(); show(1); });
    window.addEventListener('resize', function () { o.draw(s); });
    show(1);
    return { show: show, step: function () { return s; } };
  }
  /* A tiny seeded random source so every reader sees the same seeded data. */
  function rng(seed) { var t = seed >>> 0; return function () { t += 0x6D2B79F5; var r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  function gauss(R) { var u = R() || 1e-9, v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); }
  /* Self-healing animation loop: kick() restarts a dead chain. */
  function loop(step) {
    var on = false, last = 0;
    function f(t) { last = t; if (!on) return; if (step(t) === false) { on = false; return; } requestAnimationFrame(f); }
    return { kick: function () { if (on && performance.now() - last < 400) return; on = true; requestAnimationFrame(f); }, stop: function () { on = false; }, running: function () { return on; } };
  }
  return { css: css, cv: cv, gauge: gauge, txt: txt, box: box, arrow: arrow, walk: walk, rng: rng, gauss: gauss, loop: loop };
})();
/* Figure 2: regLoop walkthrough */
(function () {
  var c = document.getElementById('rlCv'); if (!c) return;
  var TXT = [
    'Every window, every epoch: the loader draws a fresh augmentation (mixup blends a pair here when used). Cleaning ran once, before training, the same on every split.',
    'Every batch: a balanced sampler, when used, draws rare windows more often.',
    'Every forward pass in training: dropout draws a fresh mask over the units.',
    'Every batch: class weights make a rare window\'s mistake cost more in the loss.',
    'Every step: backward, then the optimizer step, which with weight decay also shrinks the weights.',
    'Every epoch: a validation pass; keep the best weights so far and count patience for early stopping.',
    'After training: model.eval() turns dropout off, and evaluation uses clean, unaugmented windows.'
  ];
  var B = [
    { k: 'clean', t: 'clean', x: 6, y: 15, w: 108, h: 80, sub: 'before|training' },
    { k: 'load', t: 'loader', x: 140, y: 30, w: 100, h: 50, sub: 'augment' },
    { k: 'samp', t: 'sampler', x: 270, y: 30, w: 100, h: 50, sub: 'balance' },
    { k: 'model', t: 'model', x: 400, y: 30, w: 186, h: 50, sub: 'dropout' },
    { k: 'loss', t: 'loss', x: 400, y: 140, w: 186, h: 50, sub: 'class weights' },
    { k: 'step', t: 'backward + step', x: 140, y: 140, w: 230, h: 50, sub: 'weight decay' },
    { k: 'val', t: 'validation', x: 140, y: 250, w: 230, h: 50, sub: 'early stopping' },
    { k: 'eval', t: 'model.eval()', x: 400, y: 250, w: 186, h: 50, sub: 'dropout off' }
  ];
  var ACT = [['load', 'clean'], ['samp'], ['model'], ['loss'], ['step'], ['val'], ['eval']];
  function draw(s) {
    var g = RS.cv(c, 600, 360), on = ACT[s - 1];
    var A = '#7f8c8d';
    RS.arrow(g, 116, 55, 138, 55, A, 2); RS.arrow(g, 242, 55, 268, 55, A, 2); RS.arrow(g, 372, 55, 398, 55, A, 2);
    RS.arrow(g, 493, 82, 493, 138, A, 2); RS.arrow(g, 398, 165, 372, 165, A, 2);
    RS.arrow(g, 190, 138, 190, 82, A, 2); RS.arrow(g, 255, 192, 255, 248, A, 2); RS.arrow(g, 372, 275, 398, 275, A, 2);
    RS.txt(g, 'next batch', 196, 110, { s: 12, c: '#5d6d7e' });
    RS.txt(g, 'end of epoch', 262, 220, { s: 12, c: '#5d6d7e' });
    RS.txt(g, 'after training', 493, 232, { s: 12, c: '#5d6d7e', a: 'center' });
    B.forEach(function (b) {
      var hi = on.indexOf(b.k) >= 0, grey = b.k === 'clean';
      RS.box(g, b.x, b.y, b.w, b.h, { f: hi ? (grey ? '#eceff1' : '#d6eaf8') : (grey ? '#f4f6f7' : '#fbfcfd'), s: hi ? '#2471a3' : (grey ? '#d5d8dc' : '#bdc3c7'), lw: hi ? 3 : 1.4, dash: grey ? [5, 4] : null });
      var sl = b.sub.split('|');
      RS.txt(g, b.t, b.x + b.w / 2, b.y + (sl.length > 1 ? 16 : 14), { a: 'center', s: 15, c: grey && !hi ? '#5d6d7e' : '#2c3e50', maxw: b.w - 10 });
      sl.forEach(function (t, i) { RS.txt(g, t, b.x + b.w / 2, b.y + (sl.length > 1 ? 40 + 24 * i : 38), { a: 'center', s: 13, c: hi ? '#1a5276' : '#5d6d7e', maxw: b.w - 10 }); });
    });
    RS.txt(g, 'every split', 60, 110, { a: 'center', s: 12, c: '#5d6d7e' });
  }
  RS.walk({ id: 'regLoop', card: 'regLoopEq', text: TXT, draw: draw, eq: { 1: [2], 4: [1], 5: [1], 6: [3] } });
})();

/* Figure 3: regStrength, two remedies for the gap (closed-form curves) */
(function () {
  var c = document.getElementById('rsCv'); if (!c) return;
  var sp = document.getElementById('rsPen'), sd = document.getElementById('rsData'), gauge = document.getElementById('rsGauge'), read = document.getElementById('rsRead');
  var N = 80;
  /* model: train/val loss over epochs given penalty strength p and real data d */
  function curves(p, d) {
    var tr = [], va = [], floor = .2, over = 1.1 * (1 - d) * (1 - .85 * Math.min(1, p / .55)), under = Math.max(0, p - .45) * 1.15;
    for (var i = 0; i < N; i++) {
      var t = i / (N - 1), fit = .95 * Math.exp(-4 * t);
      var trv = floor + fit + under - .14 * over * t + .06 * d;
      var gap = .1 * (1 - d) + over * Math.pow(Math.max(0, t - .3), 1.4) + .14 * over * t;
      tr.push(trv); va.push(trv + gap);
    }
    return { tr: tr, va: va };
  }
  var cur = curves(+sp.value, +sd.value), tgt = cur;
  function draw() {
    var g = RS.cv(c, 600, 330), X0 = 50, X1 = 585, Y0 = 290, Y1 = 20, M = 2.0;
    function px(i) { return X0 + i / (N - 1) * (X1 - X0); }
    function py(v) { return Y0 - Math.min(1, v / M) * (Y0 - Y1); }
    g.fillStyle = 'rgba(192,57,43,0.10)'; g.beginPath();
    for (var i = 0; i < N; i++) { if (i) g.lineTo(px(i), py(cur.va[i])); else g.moveTo(px(i), py(cur.va[i])); }
    for (i = N - 1; i >= 0; i--) g.lineTo(px(i), py(cur.tr[i])); g.closePath(); g.fill();
    g.strokeStyle = '#7f8c8d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X0, Y1); g.lineTo(X0, Y0); g.lineTo(X1, Y0); g.stroke();
    [['tr', '#1f618d'], ['va', '#c0392b']].forEach(function (q) {
      g.strokeStyle = q[1]; g.lineWidth = 3.2; g.beginPath();
      for (var i = 0; i < N; i++) { if (i) g.lineTo(px(i), py(cur[q[0]][i])); else g.moveTo(px(i), py(cur[q[0]][i])); }
      g.stroke();
    });
    var b = 0; for (i = 1; i < N; i++) if (cur.va[i] < cur.va[b]) b = i;
    g.strokeStyle = '#7d6608'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(px(b), py(cur.va[b])); g.lineTo(px(b), Y0); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#7d6608'; g.beginPath(); g.arc(px(b), py(cur.va[b]), 6, 0, 6.2832); g.fill();
    RS.txt(g, 'stop here', Math.min(px(b) + 10, X1 - 70), py(cur.va[b]) - 16, { s: 15, c: '#7d6608', halo: 1 });
    RS.txt(g, 'epochs', (X0 + X1) / 2, Y0 + 24, { a: 'center', s: 15, c: '#5d6d7e' });
    g.save(); g.translate(30, (Y0 + Y1) / 2); g.rotate(-Math.PI / 2); RS.txt(g, 'loss', 0, 0, { a: 'center', s: 15, c: '#5d6d7e' }); g.restore();
    RS.gauge(gauge, (cur.va[N - 1] - .2) / 1.3);
    if (read) read.textContent = 'final validation loss ' + cur.va[N - 1].toFixed(2) + ', gap ' + (cur.va[N - 1] - cur.tr[N - 1]).toFixed(2) + ', stop at ' + Math.round(100 * b / (N - 1)) + ' percent of training';
  }
  var loop = RS.loop(function () {
    var done = true;
    ['tr', 'va'].forEach(function (k) { for (var i = 0; i < N; i++) { var d = tgt[k][i] - cur[k][i]; if (Math.abs(d) > .002) done = false; cur[k][i] += .12 * d; } });
    draw(); if (done) return false;
  });
  function upd() {
    tgt = curves(+sp.value, +sd.value); cur = { tr: cur.tr.slice(), va: cur.va.slice() };
    sp.setAttribute('aria-valuetext', 'penalty strength ' + Math.round(100 * +sp.value) + ' percent');
    sd.setAttribute('aria-valuetext', 'real recordings ' + Math.round(100 * +sd.value) + ' percent');
    loop.kick();
  }
  document.getElementById('regStrength').wtStep = function (ordinal) {
    var vals = [[0, 0.1], [0.3, 0.1], [0.9, 0.1]], v = vals[Math.max(0, Math.min(2, ordinal || 0))];
    sp.value = String(v[0]); sd.value = String(v[1]); upd();
  };
  sp.addEventListener('input', upd); sd.addEventListener('input', upd);
  window.addEventListener('resize', draw);
  upd(); draw();
})();
