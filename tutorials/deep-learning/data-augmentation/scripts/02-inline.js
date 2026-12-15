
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
    show(1);
    return { show: show, step: function () { return s; } };
  }
  /* A tiny seeded random source so every reader sees the same illustrative data. */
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
/* Shared: an illustrative log-mel spectrogram of one keyword */
var SPEC = (function () {
  var NT = 60, NF = 32, R = RS.rng(21), E = [];
  for (var i = 0; i < NT; i++) {
    E.push([]);
    for (var j = 0; j < NF; j++) {
      var word = i >= 16 && i <= 44, v = .12 + .12 * R();
      if (word) {
        var u = (i - 16) / 28, env = Math.sin(Math.PI * u);
        v += env * (.62 * Math.exp(-Math.pow(j - 7 - 4 * Math.sin(u * 5), 2) / 12) + .4 * Math.exp(-Math.pow(j - 17 - 3 * u, 2) / 10) + .18 * R() * (j < 26));
      }
      E[i].push(Math.min(1, v));
    }
  }
  var WORD = { t0: 16, t1: 44, f0: 2, f1: 24 };
  function col(v) { return 'rgb(' + Math.round(248 - 205 * v) + ',' + Math.round(248 - 150 * v) + ',' + Math.round(252 - 70 * v) + ')'; }
  function draw(g, x, y, w, h, masks, o) {
    o = o || {}; var cw = w / NT, ch = h / NF;
    for (var i = 0; i < NT; i++) for (var j = 0; j < NF; j++) { g.fillStyle = col(E[i][j]); g.fillRect(x + i * cw, y + h - (j + 1) * ch, cw + .5, ch + .5); }
    (masks || []).forEach(function (m) {
      g.fillStyle = '#c8ced3';
      if (m.k === 'f') g.fillRect(x, y + h - (m.a + m.n) * ch, w, m.n * ch); else g.fillRect(x + m.a * cw, y, m.n * cw, h);
    });
    if (o.outline) { g.save(); g.setLineDash([6, 4]); g.lineWidth = 2.5; g.strokeStyle = '#a04000'; g.strokeRect(x + WORD.t0 * cw, y + h - WORD.f1 * ch, (WORD.t1 - WORD.t0 + 1) * cw, (WORD.f1 - WORD.f0) * ch); g.restore(); }
    g.lineWidth = 1; g.strokeStyle = '#bdc3c7'; g.strokeRect(x, y, w, h);
  }
  /* fraction of the word's energy that survives the masks */
  function survive(masks) {
    var tot = 0, kept = 0;
    for (var i = WORD.t0; i <= WORD.t1; i++) for (var j = WORD.f0; j < WORD.f1; j++) {
      var e = E[i][j] - .2; if (e <= 0) continue; tot += e;
      var hit = masks.some(function (m) { return m.k === 'f' ? (j >= m.a && j < m.a + m.n) : (i >= m.a && i < m.a + m.n); });
      if (!hit) kept += e;
    }
    return kept / tot;
  }
  /* draw masks per line 1 and line 2 of the card; the cap rho limits time masks to a share of the utterance */
  function masks(size, num, R) {
    var F = Math.round(size * NF * .5), Tm = Math.round(size * NT * .5), rho = .2, out = [];
    for (var k = 0; k < num; k++) {
      var f = Math.floor(R() * (F + 1)); out.push({ k: 'f', a: Math.floor(R() * (NF - f)), n: f });
      var t = Math.floor(R() * (Math.min(Tm, Math.floor(rho * NT)) + 1)); out.push({ k: 't', a: Math.floor(R() * (NT - t)), n: t });
    }
    return out;
  }
  return { draw: draw, survive: survive, masks: masks, NT: NT, NF: NF };
})();

/* Figure 2: static schematic */
(function () {
  var c = document.getElementById('specFigCv'); if (!c) return;
  function draw() {
    var g = RS.cv(c, 520, 250);
    SPEC.draw(g, 60, 14, 440, 196, [{ k: 'f', a: 13, n: 5 }, { k: 't', a: 30, n: 7 }]);
    var cw = 440 / SPEC.NT, ch = 196 / SPEC.NF;
    RS.txt(g, 'frequency mask', 492, 14 + 196 - 15.5 * ch, { a: 'right', s: 16, b: 1 });
    RS.txt(g, 'time', 60 + 33.5 * cw, 34, { a: 'center', s: 16, b: 1 }); RS.txt(g, 'mask', 60 + 33.5 * cw, 54, { a: 'center', s: 16, b: 1 });
    RS.txt(g, 'time', 280, 232, { a: 'center', s: 15, c: '#5d6d7e' });
    RS.txt(g, 'mel', 50, 112, { a: 'right', s: 15, c: '#5d6d7e' });
  }
  window.addEventListener('resize', draw); draw();
})();

/* Figure 3: augStep walkthrough */
(function () {
  var c = document.getElementById('asCv'); if (!c) return;
  var TXT = [
    'Load one recorded example and its label from the dataset, already cleaned upstream.',
    'Draw fresh transform settings for this load: an angle and a shift for the wristband, mask positions for the speech.',
    'Edit the wristband window: rotate and jitter it. The label passes through unchanged.',
    'Mask the spectrogram: a band and a stretch go blank. The label is still the same word.',
    'The edited copies join a batch and go to the model, scored against their original labels.',
    'Next epoch: the same example loads again and gets different settings, so the model sees a new copy.'
  ];
  var boxes = [['clean', 8, 40, 80], ['dataset', 104, 40, 90], ['loader', 210, 40, 80], ['transform', 306, 40, 110], ['batch', 432, 40, 70], ['model', 518, 40, 74]];
  function wave(g, x, y, w, h, phase, amp) {
    g.beginPath(); for (var i = 0; i <= 60; i++) { var u = i / 60, v = Math.sin(u * 14 + phase) * Math.exp(-Math.pow(u - .5, 2) * 6) * amp; if (i) g.lineTo(x + u * w, y + h / 2 - v * h / 2); else g.moveTo(x + u * w, y + h / 2 - v * h / 2); }
    g.lineWidth = 2; g.strokeStyle = RS.css('--sym-x'); g.stroke();
  }
  function draw(s) {
    var g = RS.cv(c, 600, 320), act = { 1: [1, 2], 2: [3], 3: [3], 4: [3], 5: [4, 5], 6: [2, 3] }[s];
    /* light the part of the full objective this step touches (a background, never an underline) */
    var key = { 1: [], 2: ['avg'], 3: ['avg', 'loss'], 4: ['avg', 'loss'], 5: ['loss'], 6: ['avg'] }[s];
    document.querySelectorAll('#augStepEq [data-k]').forEach(function (e) { e.classList.toggle('wk-on', key.indexOf(e.getAttribute('data-k')) >= 0); });
    boxes.forEach(function (b, i) {
      var on = act.indexOf(i) >= 0, grey = i === 0;
      RS.box(g, b[1], b[2], b[3], 46, { f: grey ? '#eef1f4' : (on ? '#d6eaf8' : '#fbfcfd'), s: on ? '#2471a3' : '#bdc3c7', lw: on ? 2.5 : 1.4 });
      RS.txt(g, b[0], b[1] + b[3] / 2, b[2] + 23, { a: 'center', s: 15, b: on ? 1 : 0, c: grey ? '#7f8c8d' : '#2c3e50', maxw: b[3] - 8 });
      if (i < boxes.length - 1) RS.arrow(g, b[1] + b[3] + 2, 63, boxes[i + 1][1] - 3, 63, '#95a5a6', 1.6);
    });
    RS.txt(g, 'every split', 48, 104, { a: 'center', s: 13, c: '#7f8c8d' });
    RS.txt(g, 'training only', 361, 104, { a: 'center', s: 13, c: '#2471a3', b: 1 });
    /* example panels */
    var y = 130, rng = RS.rng(s === 6 ? 99 : 5);
    RS.box(g, 20, y, 270, 150, { f: '#fff', s: '#e1e4e8' }); RS.box(g, 310, y, 270, 150, { f: '#fff', s: '#e1e4e8' });
    RS.txt(g, 'wristband window', 155, y + 18, { a: 'center', s: 15, b: 1 });
    RS.txt(g, 'spoken keyword', 445, y + 18, { a: 'center', s: 15, b: 1 });
    var ph = (s >= 3) ? (s === 6 ? 2.4 : 1.1) : 0, amp = (s >= 3) ? (s === 6 ? .75 : .9) : 1;
    wave(g, 36, y + 34, 238, 76, s >= 3 ? ph : 0, s >= 3 ? amp : 1);
    if (s === 2) RS.txt(g, 'angle, shift drawn', 155, y + 164, { a: 'center', s: 14, c: '#a04000', b: 1 });
    var m = s >= 4 ? (s === 6 ? [{ k: 'f', a: 20, n: 5 }, { k: 't', a: 12, n: 8 }] : [{ k: 'f', a: 9, n: 5 }, { k: 't', a: 33, n: 7 }]) : [];
    if (s === 3) m = [];
    SPEC.draw(g, 326, y + 32, 238, 80, m);
    if (s === 2) RS.txt(g, 'mask spots drawn', 445, y + 164, { a: 'center', s: 14, c: '#a04000', b: 1 });
    var lab = RS.css('--sym-target');
    [155, 445].forEach(function (x, i) {
      var tag = i === 0 ? 'label: fist' : 'label: "yes"';
      RS.box(g, x - 60, y + 116, 120, 26, { f: (s === 3 && i === 0) || (s === 4 && i === 1) ? '#fef5e7' : '#f4f6f7', s: lab, lw: (s === 3 && i === 0) || (s === 4 && i === 1) ? 2.5 : 1 });
      RS.txt(g, tag, x, y + 129, { a: 'center', s: 14, b: 1, c: '#2c3e50' });
    });
    if (s === 6) RS.txt(g, 'same example, new copy', 300, 304, { a: 'center', s: 15, b: 1, c: '#2471a3' });
    if (s === 5) RS.txt(g, 'both copies go into one batch', 300, 304, { a: 'center', s: 15, b: 1, c: '#2471a3' });
  }
  RS.walk({ id: 'augStep', card: 'augStepEq', text: TXT, draw: draw, eq: { 2: [0], 3: [0, 1], 4: [0, 1], 5: [1], 6: [0] } });
})();

/* Figure 4: specTool */
(function () {
  var c = document.getElementById('stCv'); if (!c) return;
  var sz = document.getElementById('stSize'), nm = document.getElementById('stNum'), btn = document.getElementById('stPlay'), gauge = document.getElementById('stGauge');
  var R = RS.rng(31), strip = [], timer = null;
  function newCopy() { var m = SPEC.masks(+sz.value, +nm.value, R); strip.push(m); if (strip.length > 4) strip.shift(); }
  function draw() {
    var g = RS.cv(c, 600, 330), cur = strip[strip.length - 1];
    RS.txt(g, 'this epoch', 20, 14, { s: 15, b: 1 });
    SPEC.draw(g, 20, 26, 560, 190, cur, { outline: 1 });
    RS.txt(g, 'word', 20 + 16 * 560 / SPEC.NT + 4, 26 + 190 - 24 * 190 / SPEC.NF - 10, { s: 14, b: 1, c: '#a04000', halo: 1 });
    RS.txt(g, 'recent copies', 20, 236, { s: 15, b: 1 });
    for (var i = 0; i < 4; i++) {
      var m = strip[strip.length - 4 + i], x = 20 + i * 142;
      if (!m) { RS.box(g, x, 248, 132, 72, { f: '#f4f6f7', s: '#e1e4e8', r: 3 }); continue; }
      SPEC.draw(g, x, 248, 132, 72, m, { outline: 1 });
    }
    RS.gauge(gauge, SPEC.survive(cur));
  }
  function regen(n) { strip = []; for (var i = 0; i < n; i++) newCopy(); draw(); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } btn.textContent = 'Play'; }
  sz.addEventListener('input', function () { regen(4); });
  nm.addEventListener('input', function () { regen(4); });
  btn.addEventListener('click', function () {
    if (timer) { stop(); return; }
    btn.textContent = 'Pause'; newCopy(); draw();
    timer = setInterval(function () { newCopy(); draw(); }, 1100);
  });
  window.addEventListener('resize', draw);
  regen(4);
})();
