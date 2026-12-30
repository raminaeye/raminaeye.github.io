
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
    g.fillStyle = o.c || css('--fig-ink'); g.textAlign = al; g.textBaseline = o.bl || 'middle';
    if (o.halo) { g.lineWidth = 4; g.strokeStyle = css('--fig-panel'); g.strokeText(s, x, y); }
    g.fillText(s, x, y); g.restore();
  }
  function box(g, x, y, w, h, o) {
    o = o || {}; g.save(); g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, o.r == null ? 8 : o.r); else g.rect(x, y, w, h);
    g.fillStyle = o.f || css('--fig-panel'); g.fill();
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
      timer = setInterval(function () { if (s >= n) { stop(); return; } show(s + 1); }, 1700);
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
/* Figure 3: penStep walkthrough */
(function () {
  var c = document.getElementById('psCv'); if (!c) return;
  var TXT = [
    'The data gradient arrives: on its own, the step would move this weak weight only a little.',
    'L2 adds a pull back toward zero, proportional to the weight, so a small weight is pulled gently.',
    'The combined L2 step: the weight shrinks a little, and the pull shrinks with it.',
    'L1 instead pushes with the same force at any size, so the small weight is pushed as hard as a big one.',
    'Stop at zero: the shrink would carry the weight past zero, so the proximal step parks it exactly on zero.',
    'After many steps: the L2 weight is small but not zero; the L1 weight sits exactly at zero.'
  ];
  function draw(s) {
    var g = RS.cv(c, 600, 300), wc = RS.css('--sym-w'), lc = RS.css('--sym-lambda'), gc = RS.css('--sym-grad');
    var X = function (w) { return 300 + w * 220; }, ly = 215;
    /* cost curves above */
    var l1 = s >= 4 && s <= 5, both = s === 6;
    g.save(); g.lineWidth = 3;
    g.strokeStyle = (l1 || both) ? '#1f618d' : '#d5d8dc'; g.beginPath(); g.moveTo(X(-1.2), 40); g.lineTo(X(0), 140); g.lineTo(X(1.2), 40); g.stroke();
    g.strokeStyle = (!l1 || both) ? '#ca6f1e' : '#f5cba7'; g.beginPath();
    for (var i = 0; i <= 60; i++) { var w = -1.2 + i * 2.4 / 60, y = 140 - 100 * w * w / 1.44; if (i) g.lineTo(X(w), y); else g.moveTo(X(w), y); } g.stroke(); g.restore();
    RS.txt(g, 'L1 cost', X(-1.18), 32, { s: 15, c: '#1f618d' });
    RS.txt(g, 'L2 cost', X(1.18), 32, { s: 15, c: '#ca6f1e', a: 'right' });
    /* number line */
    g.strokeStyle = '#7f8c8d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(40, ly); g.lineTo(560, ly); g.stroke();
    g.beginPath(); g.moveTo(X(0), ly - 8); g.lineTo(X(0), ly + 8); g.stroke();
    RS.txt(g, 'zero', X(0), ly + 26, { a: 'center', s: 15, c: '#5d6d7e' });
    RS.txt(g, 'weight', 556, ly + 26, { a: 'right', s: 15, c: '#5d6d7e' });
    var w0 = .32, wNow = w0, dataStep = -.05;
    function dot(w, col, lab, yo) {
      g.beginPath(); g.arc(X(w), ly, 9, 0, 6.283); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
      if (lab) RS.txt(g, lab, X(w), ly - 22 - (yo || 0), { a: 'center', s: 15, c: col, halo: 1 });
    }
    if (s <= 3) {
      if (s >= 1) RS.arrow(g, X(w0), ly + 50, X(w0 + dataStep), ly + 50, gc, 3);
      RS.txt(g, 'data step', X(w0 + dataStep) - 8, ly + 50, { a: 'right', s: 15, c: gc });
      if (s >= 2) { RS.arrow(g, X(w0), ly + 74, X(w0 - .45 * w0), ly + 74, lc, 3); RS.txt(g, 'L2 pull', X(w0 - .45 * w0) - 8, ly + 74, { a: 'right', s: 15, c: lc }); }
      if (s === 3) { wNow = w0 + dataStep - .45 * w0; g.globalAlpha = .35; dot(w0, wc); g.globalAlpha = 1; }
      dot(wNow, wc, s === 3 ? 'shrunk' : 'weight');
    } else if (s <= 5) {
      RS.arrow(g, X(w0), ly + 50, X(w0 + dataStep), ly + 50, gc, 3);
      RS.txt(g, 'data step', X(w0 + dataStep) - 8, ly + 50, { a: 'right', s: 15, c: gc });
      var push = s === 4 ? .2 : .42;
      RS.arrow(g, X(w0), ly + 74, X(w0 - push), ly + 74, lc, 3);
      RS.txt(g, s === 4 ? 'L1 push' : 'shrink would cross zero', X(w0 - push) - 8, ly + 74, { a: 'right', s: 15, c: lc });
      if (s === 5) { g.save(); g.setLineDash([5, 4]); g.strokeStyle = lc; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), ly - 40); g.lineTo(X(0), ly + 88); g.stroke(); g.restore(); g.globalAlpha = .35; dot(w0, wc); g.globalAlpha = 1; dot(0, wc, 'parked at zero'); }
      else dot(w0, wc, 'weight');
    } else {
      dot(.09, '#ca6f1e', 'L2: small', 0);
      dot(0, '#1f618d', 'L1: zero', 22);
      RS.txt(g, 'after many steps', 300, ly + 60, { a: 'center', s: 15 });
    }
  }
  var penWalk = RS.walk({ id: 'penStep', card: 'penStepEq', text: TXT, draw: draw, eq: { 2: [0], 3: [0, 2], 4: [1], 5: [2, 3], 6: [0, 3] } });
  document.getElementById('penStep').wtStep = function (ordinal) { penWalk.show([1, 3, 5][Math.max(0, Math.min(2, ordinal || 0))]); };
})();

/* Figure 4: penGeo, the weight plane */
(function () {
  var c = document.getElementById('pgCv'); if (!c) return;
  var sl = document.getElementById('pgLam'), b1 = document.getElementById('pgL1'), b2 = document.getElementById('pgL2'), out = document.getElementById('pgOut');
  var WS = [1.55, .45], H = [[1, .25], [.25, 1.3]], mode = 'L1';
  var w = WS.slice(), path = [], target = null;
  function grad(v) { var d0 = v[0] - WS[0], d1 = v[1] - WS[1]; return [H[0][0] * d0 + H[0][1] * d1, H[1][0] * d0 + H[1][1] * d1]; }
  function lam() { return 1.9 * (+sl.value); }
  function stepOnce(v) {
    var g = grad(v), eta = .12, L = lam(), u = [v[0] - eta * g[0], v[1] - eta * g[1]];
    if (mode === 'L1') return u.map(function (x) { return Math.sign(x) * Math.max(Math.abs(x) - eta * L, 0); });
    return [u[0] - eta * L * v[0], u[1] - eta * L * v[1]];
  }
  function solve() { var v = WS.slice(); for (var i = 0; i < 4000; i++) v = stepOnce(v); return v; }
  var P = { x0: 40, y0: 345, sc: 145 };
  /* one scale on both axes, so the L2 circle is a circle and the L1 diamond is square */
  function px(v) { return [P.x0 + v[0] * P.sc, P.y0 - v[1] * P.sc]; }
  function loss(v) { var d0 = v[0] - WS[0], d1 = v[1] - WS[1]; return .5 * (H[0][0] * d0 * d0 + 2 * H[0][1] * d0 * d1 + H[1][1] * d1 * d1); }
  function draw() {
    var g = RS.cv(c, 600, 380), wc = RS.css('--sym-w'), lc = RS.css('--sym-lambda');
    var shapeCol = mode === 'L1' ? '#e67e22' : '#2980b9';
    g.save(); g.beginPath(); g.rect(10, 10, 400, 360); g.clip();
    /* loss rings */
    var sol = target, Ls = loss(sol);
    [.04, .16, .36, .64, Ls].forEach(function (lev, k) {
      if (lev <= 0) return;
      g.beginPath();
      for (var t = 0; t <= 80; t++) {
        var a = t / 80 * 6.2832, d = [Math.cos(a), Math.sin(a)], q = .5 * (H[0][0] * d[0] * d[0] + 2 * H[0][1] * d[0] * d[1] + H[1][1] * d[1] * d[1]), r = Math.sqrt(lev / q);
        var p = px([WS[0] + r * d[0], WS[1] + r * d[1]]); if (t) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]);
      }
      g.lineWidth = k === 4 ? 2 : 1.3; g.strokeStyle = k === 4 ? '#7f8c8d' : '#bdc3c7'; g.stroke();
    });
    /* axes */
    g.strokeStyle = '#7f8c8d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(P.x0, 20); g.lineTo(P.x0, P.y0); g.lineTo(400, P.y0); g.stroke();
    /* constraint shape through the solution */
    var r1 = Math.abs(sol[0]) + Math.abs(sol[1]), r2 = Math.hypot(sol[0], sol[1]);
    g.beginPath();
    if (mode === 'L1') { [[r1, 0], [0, r1], [-r1, 0], [0, -r1]].forEach(function (v, i) { var p = px(v); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
    else { for (var t = 0; t <= 80; t++) { var a = t / 80 * 6.2832, p = px([r2 * Math.cos(a), r2 * Math.sin(a)]); if (t) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } }
    g.fillStyle = mode === 'L1' ? 'rgba(230,126,34,0.10)' : 'rgba(41,128,185,0.10)'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = shapeCol; g.stroke();
    /* best fit, path, dot */
    var b = px(WS); g.beginPath(); g.arc(b[0], b[1], 6, 0, 6.283); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#7f8c8d'; g.stroke();
    RS.txt(g, 'best fit', b[0], b[1] - 18, { a: 'center', s: 15, c: '#5d6d7e', halo: 1 });
    g.strokeStyle = wc; g.lineWidth = 2; g.beginPath(); path.forEach(function (v, i) { var p = px(v); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
    var d = px(w); g.beginPath(); g.arc(d[0], d[1], 8, 0, 6.283); g.fillStyle = wc; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
    g.restore();
    RS.txt(g, 'signal weight', 400, P.y0 + 18, { a: 'right', s: 15 });
    g.save(); g.translate(P.x0 - 16, 30); g.rotate(-Math.PI / 2); RS.txt(g, 'noise weight', -2, 0, { a: 'right', s: 15 }); g.restore();
    /* weight bars */
    var bx = 440, bw = 54, base = 300, top = 60, mx = WS[0];
    [['signal', w[0]], ['noise', w[1]]].forEach(function (q, i) {
      var x = bx + i * 80, h = Math.abs(q[1]) / mx * (base - top);
      RS.box(g, x, top, bw, base - top, { f: '#f4f6f7', s: false, r: 4 });
      var full = Math.abs(WS[i]) / mx * (base - top);
      g.save(); g.setLineDash([4, 3]); g.strokeStyle = '#7f8c8d'; g.strokeRect(x, base - full, bw, full); g.restore();
      g.fillStyle = wc; g.fillRect(x, base - h, bw, h);
      if (Math.abs(q[1]) < 1e-9) RS.txt(g, 'zero', x + bw / 2, base - 14, { a: 'center', s: 15, c: '#c0392b' });
      RS.txt(g, q[0], x + bw / 2, base + 20, { a: 'center', s: 15 });
    });
    RS.txt(g, 'dashed: no penalty', bx + 67, 40, { a: 'center', s: 15, c: '#5d6d7e' });
    var z0 = Math.abs(target[0]) < 1e-9, z1 = Math.abs(target[1]) < 1e-9, L = lam();
    out.textContent = L === 0 ? 'No penalty: the weights sit on the best fit.' :
      (z0 && z1) ? 'Both weights are zero: the penalty is so strong the detector has nothing left, so it underfits.' :
      z1 ? 'The noise weight is exactly zero; the signal weight still does the work.' :
      mode === 'L2' ? 'Both weights shrink, and neither reaches zero.' : 'Both weights shrink; raise the strength and the noise weight hits zero first.';
    out.textContent += ' Signal weight ' + target[0].toFixed(2) + ', noise weight ' + target[1].toFixed(2) + '.';
    sl.setAttribute('aria-valuetext', 'penalty strength ' + Math.round(100 * +sl.value) + ' percent');
  }
  var loop = RS.loop(function () {
    for (var k = 0; k < 2; k++) { w = stepOnce(w); path.push(w.slice()); }
    draw();
    if (Math.hypot(w[0] - target[0], w[1] - target[1]) < 1e-4) { w = target.slice(); draw(); return false; }
  });
  function restart(fromStart) { target = solve(); if (fromStart) { w = WS.slice(); } path = [w.slice()]; loop.kick(); }
  function setMode(m) { mode = m; b1.setAttribute('aria-pressed', m === 'L1'); b2.setAttribute('aria-pressed', m === 'L2'); restart(true); }
  b1.addEventListener('click', function () { setMode('L1'); });
  b2.addEventListener('click', function () { setMode('L2'); });
  document.getElementById('penGeo').wtStep = function (ordinal) { var v = [['L1', 0.1], ['L1', 0.5], ['L2', 0.5]][Math.max(0, Math.min(2, ordinal || 0))]; sl.value = String(v[1]); setMode(v[0]); };
  sl.addEventListener('input', function () { restart(false); });
  window.addEventListener('resize', draw);
  target = solve(); w = target.slice(); path = [WS.slice()]; var v = WS.slice(); for (var i = 0; i < 400; i++) { v = stepOnce(v); path.push(v.slice()); }
  draw();
})();
