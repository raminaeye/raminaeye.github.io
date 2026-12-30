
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
/* Beta(a, a) draws through two gamma draws (Marsaglia and Tsang). */
function mxGamma(a, R) {
  if (a < 1) { return mxGamma(a + 1, R) * Math.pow(R() || 1e-12, 1 / a); }
  var d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) { var x = RS.gauss(R), v = 1 + c * x; if (v <= 0) continue; v = v * v * v; var u = R(); if (Math.log(u || 1e-12) < .5 * x * x + d - d * v + d * Math.log(v)) return d * v; }
}
function mxBeta(a, R) { var x = mxGamma(a, R), y = mxGamma(a, R); return x / (x + y || 1); }

/* Figure 1: mixStep walkthrough */
(function () {
  var c = document.getElementById('msCv'); if (!c) return;
  var TXT = [
    'Take a batch of keyword spectrograms, each with a one-hot label bar: all "yes" or all "no".',
    'Draw one share for the whole batch from the Beta shape; here it lands mostly on the first example.',
    'Shuffle the batch to give every example a partner; some partners share its word, some do not.',
    'Blend each input with its partner by the share: mostly the first spectrogram, a little of the second.',
    'Blend the label bars by the same share, so a "yes" mixed with a "no" asks for mostly yes, partly no.',
    'Forward the blends, score each against both labels weighted by the share, and backpropagate.'
  ];
  var words = ['yes', 'no', 'yes', 'no'], perm = [1, 0, 2, 3], lam = .72;
  function spec(g, x, y, w, h, kind, alpha) {
    var R = RS.rng(kind === 'yes' ? 3 : 8);
    for (var i = 0; i < 12; i++) for (var j = 0; j < 8; j++) {
      var v = .15 + .2 * R(); if (kind === 'yes' ? (j < 4 && i > 2 && i < 10) : (j > 3 && i > 1 && i < 8)) v += .55;
      g.globalAlpha = alpha == null ? 1 : alpha; g.fillStyle = 'rgb(' + Math.round(248 - 205 * v) + ',' + Math.round(248 - 150 * v) + ',' + Math.round(252 - 70 * v) + ')';
      g.fillRect(x + i * w / 12, y + h - (j + 1) * h / 8, w / 12 + .4, h / 8 + .4);
    }
    g.globalAlpha = 1; g.strokeStyle = '#bdc3c7'; g.lineWidth = 1; g.strokeRect(x, y, w, h);
  }
  function bar(g, x, y, w, share, hi) {
    var tc = RS.css('--sym-target');
    RS.box(g, x, y, w, 12, { f: '#eef1f4', s: false, r: 3 });
    g.fillStyle = '#1f618d'; g.fillRect(x, y, w * share, 12); g.fillStyle = '#ca6f1e'; g.fillRect(x + w * share, y, w * (1 - share), 12);
    if (hi) { g.lineWidth = 2.5; g.strokeStyle = tc; g.strokeRect(x - 1, y - 1, w + 2, 14); }
  }
  function draw(s) {
    var g = RS.cv(c, 600, 330), share = RS.css('--sym-reward');
    RS.txt(g, 'batch', 14, 46, { s: 15, c: s === 1 ? '#2471a3' : '#2c3e50', maxw: 90 });
    RS.txt(g, 'partner', 14, 136, { s: 15, c: s === 3 ? '#2471a3' : '#2c3e50', maxw: 90 });
    for (var k = 0; k < 4; k++) {
      var x = 110 + k * 82, wi = words[k], wj = words[perm[k]];
      spec(g, x, 20, 70, 48, wi); bar(g, x, 74, 70, wi === 'yes' ? 1 : 0, false);
      RS.txt(g, wi, x + 35, 100, { a: 'center', s: 15 });
      if (s >= 3) { spec(g, x, 112, 70, 48, wj); bar(g, x, 166, 70, wj === 'yes' ? 1 : 0, false); RS.txt(g, wj, x + 35, 192, { a: 'center', s: 15 }); }
      else { RS.box(g, x, 112, 70, 48, { f: '#f4f6f7', s: '#e1e4e8', r: 3 }); }
      if (s >= 4) {
        spec(g, x, 220, 70, 48, wi, 1); spec(g, x, 220, 70, 48, wj, 1 - lam);
        RS.box(g, x, 220, 70, 48, { f: 'rgba(0,0,0,0)', s: s === 4 ? '#2471a3' : '#bdc3c7', lw: s === 4 ? 2.5 : 1, r: 0 });
        if (s >= 5) { var ys = (wi === 'yes' ? lam : 0) + (wj === 'yes' ? 1 - lam : 0); bar(g, x, 274, 70, ys, s === 5); }
      }
    }
    RS.txt(g, 'blend', 14, 244, { s: 15, c: s >= 4 ? '#2471a3' : '#5d6d7e', maxw: 90 });
    /* Beta shape and the draw */
    var bx = 470, by = 20, bw = 116, bh = 70;
    RS.box(g, bx, by, bw, bh + 22, { f: '#fff', s: s === 2 ? '#2471a3' : '#e1e4e8', lw: s === 2 ? 2.5 : 1 });
    g.beginPath(); for (var i = 1; i < 60; i++) { var u = i / 60, d = Math.pow(u * (1 - u), -.6) * .25; var yy = by + bh - Math.min(bh - 6, d * 22); if (i > 1) g.lineTo(bx + 4 + u * (bw - 8), yy); else g.moveTo(bx + 4 + u * (bw - 8), yy); }
    g.lineWidth = 2; g.strokeStyle = '#7f8c8d'; g.stroke();
    RS.txt(g, 'Beta shape', bx + bw / 2, by + bh + 12, { a: 'center', s: 15, c: '#5d6d7e' });
    if (s >= 2) { var px = bx + 4 + lam * (bw - 8); g.strokeStyle = share; g.lineWidth = 3; g.beginPath(); g.moveTo(px, by + 6); g.lineTo(px, by + bh); g.stroke(); RS.txt(g, 'share', px, by + 12, { a: 'center', s: 15, c: share, halo: 1 }); }
    /* model and loss */
    var on6 = s === 6;
    RS.box(g, 452, 220, 140, 40, { f: on6 ? '#d6eaf8' : '#fbfcfd', s: on6 ? '#2471a3' : '#bdc3c7', lw: on6 ? 2.5 : 1.4 });
    RS.txt(g, 'model', 522, 240, { a: 'center', s: 15, b: on6 ? 1 : 0, maxw: 130 });
    RS.box(g, 452, 274, 140, 40, { f: on6 ? '#fdedec' : '#fbfcfd', s: on6 ? '#c0392b' : '#bdc3c7', lw: on6 ? 2.5 : 1.4 });
    RS.txt(g, 'two-term loss', 522, 294, { a: 'center', s: 15, b: on6 ? 1 : 0, maxw: 130 });
    if (on6) RS.arrow(g, 449, 244, 430, 244, '#c0392b', 2.4);
    RS.txt(g, 'yes', 14, 300, { s: 15, c: '#1f618d' }); RS.txt(g, 'no', 70, 300, { s: 15, c: '#935116' });
  }
  RS.walk({ id: 'mixStep', card: 'mixStepEq', text: TXT, draw: draw, eq: { 2: [0], 4: [1], 5: [2], 6: [3] } });
})();

/* Figure 2: mixTool, a tiny spotter trained in the page */
(function () {
  var c = document.getElementById('mtCv'); if (!c) return;
  var sl = document.getElementById('mtA'), btn = document.getElementById('mtPlay'), gauge = document.getElementById('mtGauge'), val = document.getElementById('mtAVal');
  function showVal() { var a = alpha(), w = a < .05 ? 'no mixup' : a < .5 ? 'blends mostly one example' : a < 1.2 ? 'shares spread out' : 'shares near half'; if (val) val.textContent = '= ' + a.toFixed(2); sl.setAttribute('aria-valuetext', 'alpha ' + a.toFixed(2) + ', ' + w); }
  var H = 8;
  function init(R) { var m = { W1: [], b1: [], W2: [], b2: 0 }; for (var k = 0; k < H; k++) { m.W1.push(RS.gauss(R)); m.b1.push(RS.gauss(R)); m.W2.push(.5 * RS.gauss(R)); } return m; }
  function fwd(m, x) { var z = m.b2, h = []; for (var k = 0; k < H; k++) { h[k] = Math.tanh(m.W1[k] * x + m.b1[k]); z += m.W2[k] * h[k]; } return { p: 1 / (1 + Math.exp(-z)), h: h }; }
  function alpha() { var v = +sl.value; return 2 * v * v; }
  var last = { lam: 1, x: 0, y: 0 };
  /* x = 0 is the "yes" recording, x = 1 the "no" recording; the target is the "no" share */
  function train(m, a, steps, R) {
    for (var t = 0; t < steps; t++) {
      var n = 16, xs = [], ys = [], k, i;
      for (i = 0; i < n; i++) { var y = R() < .5 ? 0 : 1; ys.push(y); xs.push(y + .08 * RS.gauss(R)); }
      if (a > .005) {
        var lam = mxBeta(a, R), pj = [], xm = [], ym = [];
        for (i = 0; i < n; i++) pj.push(Math.floor(R() * n));
        for (i = 0; i < n; i++) { xm.push(lam * xs[i] + (1 - lam) * xs[pj[i]]); ym.push(lam * ys[i] + (1 - lam) * ys[pj[i]]); }
        xs = xm; ys = ym; last = { lam: lam, x: xs[0], y: ys[0] };
      } else last = { lam: 1, x: xs[0], y: ys[0] };
      var gW1 = new Array(H).fill(0), gb1 = new Array(H).fill(0), gW2 = new Array(H).fill(0), gb2 = 0;
      for (i = 0; i < n; i++) {
        var f = fwd(m, xs[i]), e = (f.p - ys[i]) / n; gb2 += e;
        for (k = 0; k < H; k++) { gW2[k] += e * f.h[k]; var gh = e * m.W2[k] * (1 - f.h[k] * f.h[k]); gW1[k] += gh * xs[i]; gb1[k] += gh; }
      }
      for (k = 0; k < H; k++) { m.W1[k] -= .5 * gW1[k]; m.b1[k] -= .5 * gb1[k]; m.W2[k] -= .5 * gW2[k]; }
      m.b2 -= .5 * gb2;
    }
  }
  var ghost = init(RS.rng(4)); train(ghost, 0, 6000, RS.rng(5));
  var rr = RS.rng(9), model = init(RS.rng(4)); train(model, alpha(), 6000, rr);
  var since = 1e9, playing = false;
  function gradual(m) { var mx = 0, prev = 1 - fwd(m, 0).p; for (var i = 1; i <= 40; i++) { var q = 1 - fwd(m, i / 40).p; mx = Math.max(mx, Math.abs(q - prev) * 40); prev = q; } return Math.max(0, Math.min(1, (6 - mx) / 4.8)); }
  function draw() {
    var g = RS.cv(c, 600, 400), wc = '#117a65', sc = RS.css('--sym-reward'), a = alpha();
    /* top strip: the current blend and its target, and the Beta shape */
    RS.txt(g, 'this draw', 20, 16, { s: 15 });
    var share = last.lam, R = RS.rng(3);
    for (var i = 0; i < 18; i++) for (var j = 0; j < 8; j++) {
      var yv = (j < 4 && i > 3 && i < 15) ? .6 : 0, nv = (j > 3 && i > 2 && i < 12) ? .6 : 0, base = .15 + .15 * R();
      var mixNo = Math.max(0, Math.min(1, last.y)), v = base + (1 - mixNo) * yv + mixNo * nv;
      g.fillStyle = 'rgb(' + Math.round(248 - 205 * v) + ',' + Math.round(248 - 150 * v) + ',' + Math.round(252 - 70 * v) + ')';
      g.fillRect(20 + i * 10, 28 + (7 - j) * 8, 10.4, 8.4);
    }
    g.strokeStyle = '#bdc3c7'; g.strokeRect(20, 28, 180, 64);
    RS.txt(g, 'target', 214, 44, { s: 15 });
    RS.box(g, 214, 58, 150, 14, { f: '#eef1f4', s: false, r: 3 });
    var py = 1 - Math.max(0, Math.min(1, last.y)); g.fillStyle = '#1f618d'; g.fillRect(214, 58, 150 * py, 14); g.fillStyle = '#ca6f1e'; g.fillRect(214 + 150 * py, 58, 150 * (1 - py), 14);
    RS.txt(g, 'yes', 214, 86, { s: 15, c: '#1f618d' }); RS.txt(g, 'no', 364, 86, { s: 15, c: '#935116', a: 'right' });
    var bx = 400, by = 22, bw = 180, bh = 62;
    RS.box(g, bx, by, bw, bh + 10, { f: '#fff', s: '#e1e4e8' });
    if (a > .005) {
      g.beginPath(); var lg = function (u) { return (a - 1) * Math.log(u * (1 - u)); }, mx = -1e9, k;
      for (k = 1; k < 60; k++) mx = Math.max(mx, lg(k / 60));
      for (k = 1; k < 60; k++) { var u = k / 60, d = Math.exp(lg(u) - mx), yy = by + bh - (bh - 10) * d; if (k > 1) g.lineTo(bx + 6 + u * (bw - 12), yy); else g.moveTo(bx + 6 + u * (bw - 12), yy); }
      g.lineWidth = 2; g.strokeStyle = sc; g.stroke();
    } else {
      g.lineWidth = 3; g.strokeStyle = sc; g.beginPath(); g.moveTo(bx + 7, by + 10); g.lineTo(bx + 7, by + bh); g.moveTo(bx + bw - 7, by + 10); g.lineTo(bx + bw - 7, by + bh); g.stroke();
    }
    RS.txt(g, 'share drawn from', bx + bw / 2, by + bh + 22, { a: 'center', s: 15, c: '#5d6d7e' });
    /* main panel */
    var X0 = 60, X1 = 580, Y0 = 370, Y1 = 140;
    g.strokeStyle = '#7f8c8d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X0, Y1); g.lineTo(X0, Y0); g.lineTo(X1, Y0); g.stroke();
    g.save(); g.setLineDash([3, 4]); g.strokeStyle = '#d5d8dc'; g.beginPath(); g.moveTo(X0, (Y0 + Y1) / 2); g.lineTo(X1, (Y0 + Y1) / 2); g.stroke(); g.restore();
    function curve(m, col, dash, lw) {
      g.save(); if (dash) g.setLineDash([7, 5]); g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      for (var i = 0; i <= 80; i++) { var x = i / 80, q = 1 - fwd(m, x).p, px = X0 + x * (X1 - X0), pyy = Y0 - q * (Y0 - Y1); if (i) g.lineTo(px, pyy); else g.moveTo(px, pyy); }
      g.stroke(); g.restore();
    }
    curve(ghost, '#2c3e50', true, 2.2); curve(model, wc, false, 3.5);
    RS.txt(g, '"yes" recording', X0, Y0 + 18, { s: 15, c: '#1f618d' });
    RS.txt(g, '"no" recording', X1, Y0 + 18, { s: 15, c: '#935116', a: 'right' });
    RS.txt(g, 'sure', X0 - 8, Y1, { a: 'right', s: 15, c: '#5d6d7e' });
    RS.txt(g, 'yes', X0 - 8, Y1 + 16, { a: 'right', s: 15, c: '#5d6d7e' });
    RS.txt(g, 'sure', X0 - 8, Y0 - 16, { a: 'right', s: 15, c: '#5d6d7e' });
    RS.txt(g, 'no', X0 - 8, Y0, { a: 'right', s: 15, c: '#5d6d7e' });
    RS.txt(g, '"yes" confidence', X0 + 6, Y1 - 12, { s: 15 });
    RS.gauge(gauge, gradual(model));
  }
  var loop = RS.loop(function () { train(model, alpha(), 40, rr); since += 40; draw(); if (!playing && since > 6000) { btn.textContent = 'Play'; return false; } });
  sl.addEventListener('input', function () { showVal(); since = 0; loop.kick(); });
  var tool = document.getElementById('mixTool');
  if (tool) tool.wtStep = function (ordinal) { sl.value = String(Math.max(0, Math.min(4, ordinal | 0)) / 4); showVal(); since = 0; loop.kick(); draw(); };
  btn.addEventListener('click', function () { playing = !playing; btn.textContent = playing ? 'Pause' : 'Play'; if (playing) { since = 0; loop.kick(); } else { loop.stop(); draw(); } });
  window.addEventListener('resize', draw);
  showVal(); draw();
})();
