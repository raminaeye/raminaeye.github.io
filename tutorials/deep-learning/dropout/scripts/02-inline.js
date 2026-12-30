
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
      timer = setInterval(function () { if (s >= n) { stop(); return; } show(s + 1); }, 1700);
    });
    if (reset) reset.addEventListener('click', function () { stop(); show(1); });
    window.addEventListener('resize', function () { o.draw(s); });
    root.wtStep = function (ordinal) { stop(); show((ordinal | 0) + 1); };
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
/* Figure 2: dropStep walkthrough */
(function () {
  var c = document.getElementById('dsCv'); if (!c) return;
  var A = [.55, .8, .4, .7, .6, .35, .75, .5], DROP = [1, 5, 7], KEEP = 1 / (1 - DROP.length / A.length);
  var TXT = [
    'Activations arrive from the layer below, one bar per unit, and add up to the total on the right.',
    'Draw the mask: one weighted coin per unit. On this pass a few coins land on drop.',
    'Apply the mask: dropped units send nothing, so the total falls short of the dashed mark.',
    'Rescale: the kept units are divided by the keep chance and grow, so the total comes back to about the dashed mark.',
    'Backward pass: the gradient flows back only through the kept units, so only their weights learn on this pass.',
    'Evaluation: no mask and no rescale. Every unit is on and the total sits on the dashed mark, as line 3 promises.'
  ];
  function draw(s) {
    var g = RS.cv(c, 600, 300), base = 220, w = RS.css('--sym-layerout'), pc = RS.css('--sym-prob'), gr = RS.css('--sym-grad');
    var full = 0, tot = 0, ux = 505, uy = 120;
    if (s === 6) RS.box(g, 14, 6, 372, 250, { f: '#e8f6f3', s: '#117a65', lw: 2.5, r: 10 });
    for (var i = 0; i < A.length; i++) {
      var x = 30 + i * 44, d = DROP.indexOf(i) >= 0 && s >= 2 && s <= 5, v = A[i];
      full += v;
      var shown = (d && s >= 3) ? 0 : (s >= 4 && s <= 5 ? v * KEEP : v);
      tot += shown;
      if (shown > 0) {
        g.save(); g.strokeStyle = (s === 5) ? gr : '#aab7b8'; g.lineWidth = (s === 5) ? 2.4 : 1.2;
        g.beginPath(); g.moveTo(x + 14, base - shown * 100); g.lineTo(ux - 26, uy); g.stroke(); g.restore();
        if (s === 5) RS.arrow(g, x + 14 + (ux - 26 - x - 14) * .55, base - shown * 100 + (uy - base + shown * 100) * .55, x + 14 + (ux - 26 - x - 14) * .35, base - shown * 100 + (uy - base + shown * 100) * .35, gr, 2.4);
      }
      if (shown > 0) { g.fillStyle = w; g.fillRect(x, base - shown * 100, 28, shown * 100); }
      else { g.fillStyle = '#d5d8dc'; g.fillRect(x, base - 10, 28, 10); }
      if (s >= 4 && s <= 5 && shown > 0) { g.save(); g.setLineDash([4, 3]); g.strokeStyle = '#2c3e50'; g.strokeRect(x, base - v * 100, 28, v * 100); g.restore(); }
      if (s >= 2 && s <= 5) {
        g.save(); g.beginPath(); g.arc(x + 14, 30, 13, 0, 6.283); g.fillStyle = d ? '#eaeded' : '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = pc; g.stroke();
        g.strokeStyle = d ? '#7f8c8d' : pc; g.lineWidth = 3; g.beginPath();
        if (d) { g.moveTo(x + 8, 24); g.lineTo(x + 20, 36); g.moveTo(x + 20, 24); g.lineTo(x + 8, 36); } else { g.moveTo(x + 7, 31); g.lineTo(x + 12, 36); g.lineTo(x + 21, 25); }
        g.stroke(); g.restore();
      }
      if (s === 6) {
        g.save(); g.beginPath(); g.arc(x + 14, 30, 13, 0, 6.283); g.fillStyle = '#117a65'; g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 7, 31); g.lineTo(x + 12, 36); g.lineTo(x + 21, 25); g.stroke(); g.restore();
      }
    }
    g.strokeStyle = '#7f8c8d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(22, base); g.lineTo(380, base); g.stroke();
    RS.txt(g, s >= 2 && s <= 5 ? 'mask coins' : (s === 6 ? 'evaluation: every unit on' : 'training: units of one layer'), 200, s >= 2 ? 62 : 50, { a: 'center', s: 16, c: s === 6 ? '#117a65' : '#5d6d7e', b: s === 6 ? 1 : 0 });
    RS.txt(g, 'activations', 200, 246, { a: 'center', s: 16, c: '#5d6d7e' });
    g.beginPath(); g.arc(ux, uy, 26, 0, 6.283); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#2c3e50'; g.stroke();
    RS.txt(g, 'next', ux, uy, { a: 'center', s: 15, b: 1, maxw: 46 });
    var bx = 430, bw = 150, by = 200, sc = bw / (full * 1.25);
    RS.box(g, bx, by, bw, 22, { f: '#eef1f4', s: false, r: 6 });
    g.fillStyle = s === 3 ? '#b2babb' : w; g.fillRect(bx, by, Math.min(bw, tot * sc), 22);
    if (s === 6) { g.save(); g.lineWidth = 3; g.strokeStyle = '#117a65'; g.strokeRect(bx - 3, by - 3, full * sc + 6, 28); g.restore(); }
    g.save(); g.setLineDash([5, 4]); g.strokeStyle = '#2c3e50'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx + full * sc, by - 8); g.lineTo(bx + full * sc, by + 30); g.stroke(); g.restore();
    RS.txt(g, 'total into next', bx + bw / 2, by + 46, { a: 'center', s: 15, c: '#5d6d7e' });
  }
  RS.walk({ id: 'dropStep', card: 'dropStepEq', text: TXT, draw: draw, eq: { 2: [0], 3: [1], 4: [1], 5: [1], 6: [2] } });
})();

/* Figure 3: dropSpread, a tiny model trained in the page */
(function () {
  var c = document.getElementById('dsTool'); if (!c) return;
  var slider = document.getElementById('dsP'), btn = document.getElementById('dsPlay'), gauge = document.getElementById('dsGauge');
  var K = 11, N = 60, R = RS.rng(7);
  function make(n, train) {
    var X = [], Y = [];
    for (var i = 0; i < n; i++) {
      var y = R() < .5 ? -1 : 1, x = [];
      x.push((train ? y : (R() < .5 ? -1 : 1)) + .15 * RS.gauss(R));
      for (var k = 1; k < K; k++) x.push(.5 * y + RS.gauss(R));
      X.push(x); Y.push(y);
    }
    return { X: X, Y: Y };
  }
  var T = make(N, true), probe = make(1, false).X[0];
  function train(w, p, steps, rr) {
    var keep = 1 - p;
    for (var t = 0; t < steps; t++) {
      var gw = new Array(K).fill(0);
      for (var b = 0; b < 8; b++) {
        var i = Math.floor(rr() * N), x = T.X[i], z = 0, m = [];
        for (var k = 0; k < K; k++) { m[k] = (rr() >= p) ? 1 / keep : 0; z += m[k] * x[k] * w[k]; }
        var e = z - T.Y[i];
        for (k = 0; k < K; k++) gw[k] += m[k] * x[k] * e;
      }
      for (k = 0; k < K; k++) w[k] -= .02 * gw[k] / 8;
    }
  }
  var ghost = new Array(K).fill(0), w = new Array(K).fill(0), rr = RS.rng(11);
  train(ghost, 0, 9000, RS.rng(3));
  train(w, +slider.value, 9000, rr);
  var passes = [], sinceChange = 1e9, playing = false;
  function pass() {
    var p = +slider.value, z = 0;
    for (var k = 0; k < K; k++) z += (rr() >= p ? 1 / (1 - p) : 0) * probe[k] * w[k];
    passes.push(z); if (passes.length > 90) passes.shift();
  }
  for (var i = 0; i < 90; i++) pass();
  function spread(v) {
    var s = 0, H = 0, k; for (k = 0; k < K; k++) s += Math.abs(v[k]);
    for (k = 0; k < K; k++) { var q = Math.abs(v[k]) / (s || 1); if (q > 0) H -= q * Math.log(q); }
    return Math.max(0, Math.min(1, (H / Math.log(K) - .35) / .6));
  }
  function draw() {
    var g = RS.cv(c, 600, 420), wc = RS.css('--sym-w'), pc = RS.css('--sym-prob');
    var ox = 470, oy = 145, wmax = 0, k;
    for (k = 0; k < K; k++) wmax = Math.max(wmax, Math.abs(ghost[k]), Math.abs(w[k]));
    var ys = []; for (k = 0; k < K; k++) ys.push(k === 0 ? 30 : 62 + (k - 1) * 22.5);
    for (k = 0; k < K; k++) {
      g.save(); g.lineCap = 'round';
      g.strokeStyle = '#d5d8dc'; g.lineWidth = 1 + 22 * Math.abs(ghost[k]) / wmax; g.beginPath(); g.moveTo(150, ys[k]); g.lineTo(ox - 40, oy); g.stroke();
      g.strokeStyle = wc; g.lineWidth = .8 + 22 * Math.abs(w[k]) / wmax; g.beginPath(); g.moveTo(150, ys[k]); g.lineTo(ox - 40, oy); g.stroke();
      g.restore();
      g.beginPath(); g.arc(150, ys[k], 9, 0, 6.283); g.fillStyle = k === 0 ? '#fdebd0' : '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = k === 0 ? '#a04000' : '#2c3e50'; g.stroke();
    }
    RS.txt(g, 'shortcut', 124, ys[0], { a: 'right', s: 19, b: 1, c: '#a04000' });
    RS.txt(g, 'noisy', 124, 150, { a: 'right', s: 19, b: 1 });
    RS.txt(g, 'views', 124, 178, { a: 'right', s: 19, b: 1 });
    g.beginPath(); g.arc(ox, oy, 40, 0, 6.283); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#2c3e50'; g.stroke();
    RS.txt(g, 'score', ox, oy, { a: 'center', s: 17, b: 1, maxw: 70 });
    /* strip: masked passes for one new recording */
    var top = 316, h = 84, x0 = 40, x1 = 585, full = 0; for (k = 0; k < K; k++) full += probe[k] * w[k];
    var lo = Math.min(full, -1.5), hi = Math.max(full, 1.5); passes.forEach(function (z) { lo = Math.min(lo, z); hi = Math.max(hi, z); });
    var Y = function (z) { return top + h - (z - lo) / (hi - lo) * h; };
    RS.box(g, x0 - 8, top - 8, x1 - x0 + 16, h + 16, { f: '#fbfcfd', s: '#e1e4e8', r: 6 });
    g.save(); g.setLineDash([6, 4]); g.strokeStyle = '#2c3e50'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, Y(full)); g.lineTo(x1, Y(full)); g.stroke(); g.restore();
    var avg = 0; g.save(); g.strokeStyle = wc; g.lineWidth = 2.5; g.beginPath();
    passes.forEach(function (z, i) {
      var x = x0 + i * (x1 - x0) / 89; avg += (z - avg) / (i + 1);
      g.fillStyle = pc; g.globalAlpha = .55; g.fillRect(x - 2.5, Y(z) - 2.5, 5, 5); g.globalAlpha = 1;
      if (i === 0) g.moveTo(x, Y(avg)); else g.lineTo(x, Y(avg));
    });
    g.stroke(); g.restore();
    RS.txt(g, 'one recording, many passes', x0, top - 20, { s: 14, c: '#5d6d7e' });
    /* the dashed line's name sits above the strip, never on the dots */
    g.save(); g.font = '700 ' + Math.round(15 * g.fb) + 'px sans-serif'; var fw = g.measureText('full network').width; g.restore();
    g.save(); g.setLineDash([6, 4]); g.strokeStyle = '#2c3e50'; g.lineWidth = 2; g.beginPath(); g.moveTo(x1 - fw - 36, top - 20); g.lineTo(x1 - fw - 8, top - 20); g.stroke(); g.restore();
    RS.txt(g, 'full network', x1, top - 20, { a: 'right', s: 15, b: 1 });
    RS.txt(g, 'running average', x0 + 4, top + h + 2, { s: 15, b: 1, c: wc, halo: 1, bl: 'bottom' });
    RS.gauge(gauge, spread(w));
  }
  var loop = RS.loop(function () {
    train(w, +slider.value, 35, rr); pass(); pass(); sinceChange += 35; draw();
    if (!playing && sinceChange > 9000) { btn.textContent = 'Play'; return false; }
  });
  function ariaP() { var v = document.getElementById('dsPVal'); if (v) v.textContent = '= ' + (+slider.value).toFixed(2); slider.setAttribute('aria-valuetext', 'drop chance ' + (+slider.value).toFixed(2) + (+slider.value === 0 ? ', no dropout, weight piles on the shortcut' : +slider.value < 0.4 ? ', light dropout' : ', strong dropout, weight spreads across units')); }
  slider.addEventListener('input', function () { ariaP(); sinceChange = 0; passes = []; for (var i = 0; i < 20; i++) pass(); loop.kick(); });
  var spread = document.getElementById('dropSpread');
  if (spread) spread.wtStep = function (o) { slider.value = [0, 0.25, 0.5, 0.7][Math.max(0, Math.min(3, o | 0))]; slider.dispatchEvent(new Event('input', { bubbles: true })); };
  ariaP();
  btn.addEventListener('click', function () {
    playing = !playing; btn.textContent = playing ? 'Pause' : 'Play';
    if (playing) { sinceChange = 0; loop.kick(); } else { loop.stop(); draw(); }
  });
  window.addEventListener('resize', draw);
  draw();
})();

/* Figure 1 needs no script. */
