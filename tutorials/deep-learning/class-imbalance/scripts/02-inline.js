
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
    o = o || {}; g.save(); var fs = Math.round((o.s || 15) * (g.fb || 1)), wt = o.b ? '700 ' : '';
    g.font = wt + fs + 'px sans-serif';
    /* o.maxw: shrink to fit a box; every label is also kept inside the canvas edges */
    if (o.maxw) while (fs > Math.max(9, Math.round(9.5 / (g.k || 1))) && g.measureText(s).width > o.maxw) { fs--; g.font = wt + fs + 'px sans-serif'; }
    var tw = g.measureText(s).width, al = o.a || 'left', L = al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x;
    var T = g.getTransform ? g.getTransform() : null;
    if (T && !o.free && T.b === 0 && T.c === 0) { var pd = 3 * T.a, dl = T.a * L + T.e, dr = T.a * (L + tw) + T.e, CW = g.canvas.width; if (dl < pd) x += (pd - dl) / T.a; else if (dr > CW - pd) x -= (dr - CW + pd) / T.a; }
    g.fillStyle = o.c || RS.css('--fig-ink'); g.textAlign = al; g.textBaseline = o.bl || 'middle';
    if (o.halo) { g.lineWidth = 4; g.strokeStyle = RS.css('--fig-bg'); g.strokeText(s, x, y); }
    g.fillText(s, x, y); g.restore();
  }
  function box(g, x, y, w, h, o) {
    o = o || {}; g.save(); g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, o.r == null ? 8 : o.r); else g.rect(x, y, w, h);
    g.fillStyle = o.f || RS.css('--fig-panel'); g.fill();
    if (o.s !== false) { g.lineWidth = o.lw || 1.6; g.strokeStyle = o.s || RS.css('--fig-border'); if (o.dash) g.setLineDash(o.dash); g.stroke(); }
    g.restore();
  }
  function arrow(g, x1, y1, x2, y2, c, lw) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 8; g.save(); g.strokeStyle = g.fillStyle = c || RS.css('--fig-muted'); g.lineWidth = lw || 2;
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
    window.addEventListener('resize', function () { o.draw(s); }); window.addEventListener('site-theme-change', function () { o.draw(s); });
    show(1);
    return { show: show, step: function () { return s; } };
  }
  /* A tiny seeded random source so every reader sees the same data. */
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
/* Figure 3: weightTool, the old regImb tool with gauges instead of counts */
(function () {
  var C = [[-0.31, 0.69], [-1.15, -0.69], [-1.16, 0.29], [-0.97, 0.69], [-0.65, -0.78], [-0.48, 0.81], [-1.4, -0.05], [1.86, 0.68], [0.03, -1.08], [0.56, -0.2], [1.52, -0.46], [0.59, -0.95], [0.7, 0.67], [0.98, 1.08], [-0.74, 0.64], [1.97, 1.45], [-1.09, 1.13], [-0.45, 1.0], [0.09, -1.18], [2.69, -1.12], [-0.14, 0.25], [0.8, 0.13], [1.91, 0.86], [-1.08, 1.62], [0.83, 0.61], [0.7, -0.18], [0.4, 0.05], [-0.17, 0.4], [-0.72, 0.11], [-1.88, -0.14], [1.3, -0.24], [-1.04, -0.95], [0.59, -0.95], [-0.76, 0.62], [-0.8, -2.26], [0.6, 0.81], [0.65, 0.37], [-0.91, 0.94], [2.36, -1.17], [0.69, -0.87], [0.68, -0.12], [-0.11, -0.34], [0.44, -0.52], [-0.3, 0.02], [2.29, 0.33], [1.97, -0.4], [0.85, 1.06], [1.57, 0.26], [0.17, -0.25], [0.43, 0.56], [-0.11, 0.18], [-0.8, 1.82], [-0.09, 0.47], [-0.9, 1.84], [1.57, -0.29], [-0.55, 0.94], [-0.55, -0.8], [1.89, -0.32], [0.48, -0.35], [0.47, -0.61]];
  var R = [[2.6,2.2],[2.1,1.7],[1.7,1.1],[1.2,1.5],[0.9,0.7],[0.4,1.2]];
  var cv = document.getElementById('imbCanvas'); if (!cv) return;
  var slider = document.getElementById('imbW'), gC = document.getElementById('imbCaught'), gF = document.getElementById('imbFlagged');
  var X0 = -2.4, X1 = 3.2, Y0 = -2.6, Y1 = 2.8, fit = null;
  function doFit(w) {
    var a = 0, b = 0, c = 0, it, k, n = C.length + R.length * w;
    for (it = 0; it < 3000; it++) {
      var ga = 0, gb = 0, gc = 0, p, e;
      for (k = 0; k < C.length; k++) { p = 1 / (1 + Math.exp(-(a * C[k][0] + b * C[k][1] + c))); ga += p * C[k][0]; gb += p * C[k][1]; gc += p; }
      for (k = 0; k < R.length; k++) { p = 1 / (1 + Math.exp(-(a * R[k][0] + b * R[k][1] + c))); e = w * (p - 1); ga += e * R[k][0]; gb += e * R[k][1]; gc += e; }
      a -= ga / n; b -= gb / n; c -= gc / n;
    }
    return [a, b, c];
  }
  function pos(pt) { return fit[0] * pt[0] + fit[1] * pt[1] + fit[2] > 0; }
  function draw() {
    var w = Math.min(cv.parentNode.clientWidth || 340, 400), h = Math.round(w * 0.82), dpr = window.devicePixelRatio || 1;
    cv.style.display = 'block'; cv.style.margin = '0 auto'; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    function sx(x) { return (x - X0) / (X1 - X0) * w; }
    function sy(y) { return h - (y - Y0) / (Y1 - Y0) * h; }
    var a = fit[0], b = fit[1], c = fit[2];
    var corners = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], poly = [], i;
    for (i = 0; i < 4; i++) {
      var P1 = corners[i], P2 = corners[(i + 1) % 4];
      var f1 = a * P1[0] + b * P1[1] + c, f2 = a * P2[0] + b * P2[1] + c;
      if (f1 > 0) poly.push(P1);
      if ((f1 > 0) !== (f2 > 0)) { var t = f1 / (f1 - f2); poly.push([P1[0] + t * (P2[0] - P1[0]), P1[1] + t * (P2[1] - P1[1])]); }
    }
    ctx.strokeStyle = RS.css('--fig-border'); ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
    if (poly.length > 2) {
      ctx.fillStyle = 'rgba(192,57,43,0.10)'; ctx.beginPath(); ctx.moveTo(sx(poly[0][0]), sy(poly[0][1]));
      for (i = 1; i < poly.length; i++) ctx.lineTo(sx(poly[i][0]), sy(poly[i][1]));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = RS.css('--fig-rose'); ctx.lineWidth = 2.5; ctx.beginPath();
      var edge = []; for (i = 0; i < poly.length; i++) { var q = poly[i]; if (Math.abs(a * q[0] + b * q[1] + c) < 1e-9) edge.push(q); }
      if (edge.length === 2) { ctx.moveTo(sx(edge[0][0]), sy(edge[0][1])); ctx.lineTo(sx(edge[1][0]), sy(edge[1][1])); ctx.stroke(); }
    }
    var flagged = 0, caught = 0;
    C.forEach(function (p) {
      var on = pos(p); if (on) flagged++;
      ctx.fillStyle = RS.css('--fig-muted'); ctx.beginPath(); ctx.arc(sx(p[0]), sy(p[1]), 5, 0, 6.2832); ctx.fill();
      if (on) { ctx.strokeStyle = RS.css('--fig-rose'); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(sx(p[0]), sy(p[1]), 8, 0, 6.2832); ctx.stroke(); }
    });
    R.forEach(function (p) {
      var on = pos(p); if (on) caught++;
      ctx.fillStyle = RS.css('--fig-blue'); ctx.beginPath(); ctx.arc(sx(p[0]), sy(p[1]), 7, 0, 6.2832); ctx.fill();
      if (on) { ctx.strokeStyle = RS.css('--fig-teal'); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx(p[0]), sy(p[1]), 11, 0, 6.2832); ctx.stroke(); }
    });
    RS.gauge(gC, caught / R.length); RS.gauge(gF, flagged / C.length);
    slider.setAttribute('aria-valuetext', 'rare-class weight ' + slider.value);
    document.getElementById('imbOut').textContent = 'Weight ' + slider.value + ' catches ' + caught + ' of ' + R.length + ' rare windows and flags ' + flagged + ' of ' + C.length + ' common ones.';
  }
  function update() { fit = doFit(parseInt(slider.value, 10)); draw(); }
  document.getElementById('weightTool').wtStep = function (ordinal) { slider.value = String([1, 4, 10][Math.max(0, Math.min(2, ordinal || 0))]); update(); };
  slider.addEventListener('input', update);
  window.addEventListener('resize', function () { if (fit) draw(); }); window.addEventListener('site-theme-change', function () { if (fit) draw(); });
  update();
})();

/* Figure 4: fixStep walkthrough */
(function () {
  var c = document.getElementById('fsCv'); if (!c) return;
  var TXT = [
    'One rare gesture window in a training set that is almost all rest. Left alone, its loss is lost in the crowd.',
    'Data fix: SMOTE adds new gesture windows between this one and its nearest gesture neighbours, before training.',
    'Batch fix: a balanced sampler draws gesture windows far more often, so each batch holds roughly equal classes.',
    'Loss fix: a class weight makes this window\'s mistake cost more than a rest window\'s.',
    'Focal loss: easy rest windows the model already gets right shrink toward nothing; the hard ones keep their loss.',
    'After training, move the cutoff on validation data: lower it to catch more gestures, at the price of more false alarms.'
  ];
  var rare = [4, 15, 27];
  function draw(s) {
    /* stage names sit above their rows so no label is covered; steps 2 to 4 are alternatives, so each shows only its own fix */
    var g = RS.cv(c, 600, 330), xc = RS.css('--fig-blue'), sm = RS.css('--sym-xint'), red = RS.css('--fig-rose');
    function stage(lbl, y, on) { RS.txt(g, lbl, 14, y, { s: 15, c: on ? RS.css('--fig-blue') : RS.css('--fig-ink') }); }
    stage('training set', 12, s <= 2);
    for (var i = 0; i < 32; i++) {
      var isR = rare.indexOf(i) >= 0, hi = i === 15 && s === 1;
      RS.box(g, 14 + i * 14.5, 26, 11, 26, { f: isR ? xc : RS.css('--fig-muted'), s: hi ? RS.css('--fig-amber') : false, lw: 3, r: 2 });
    }
    if (s === 2) {
      [9, 21].forEach(function (k) { RS.box(g, 14 + k * 14.5, 55, 11, 14, { f: sm, s: false, r: 2 }); });
      RS.txt(g, 'new from SMOTE', 590, 62, { s: 15, c: sm, a: 'right' });
    }
    stage('one batch', 88, s === 3);
    var bt = s === 3 ? [1, 0, 1, 0, 1, 0, 1, 0] : [0, 0, 0, 0, 0, 0, 0, 0];
    for (i = 0; i < 8; i++) RS.box(g, 14 + i * 30, 100, 24, 30, { f: bt[i] ? xc : RS.css('--fig-muted'), s: false, r: 3 });
    if (s === 3) RS.txt(g, 'balanced sampler', 270, 115, { s: 15, c: RS.css('--fig-blue') });
    stage('loss share', 158, s === 4 || s === 5);
    var easyW = s === 5 ? .12 : 1, rareW = s === 4 ? 6 : (s === 5 ? 3 : 1), tot = 24 * easyW + 3 * rareW;
    var bw = 572, x0 = 14, eW = bw * 24 * easyW / tot;
    RS.box(g, x0, 172, eW, 26, { f: RS.css('--fig-muted'), s: false, r: 0 }); RS.box(g, x0 + eW, 172, bw - eW, 26, { f: xc, s: false, r: 0 });
    RS.txt(g, 'rest windows', x0 + 4, 212, { s: 15, c: RS.css('--fig-muted') });
    RS.txt(g, 'gesture windows', x0 + bw, 212, { s: 15, c: xc, a: 'right' });
    if (s === 4) RS.txt(g, 'class weight', x0 + bw, 158, { s: 15, c: RS.css('--fig-blue'), a: 'right' });
    if (s === 5) RS.txt(g, 'easy ones shrink', x0 + bw, 158, { s: 15, c: RS.css('--sym-temp'), a: 'right' });
    stage('decision', 240, s === 6);
    var ax0 = 40, ax1 = 560, ay = 270;
    g.strokeStyle = RS.css('--fig-muted'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax0, ay); g.lineTo(ax1, ay); g.stroke();
    RS.txt(g, 'gesture probability', ax1, 314, { a: 'right', s: 15, c: RS.css('--fig-muted') });
    var pts = [.05, .1, .14, .2, .26, .31, .37, .44, .52], gp = [.35, .58, .8];
    pts.forEach(function (p) { g.fillStyle = RS.css('--fig-muted'); g.beginPath(); g.arc(ax0 + p * (ax1 - ax0), ay - 10, 5, 0, 6.2832); g.fill(); });
    gp.forEach(function (p) { g.fillStyle = xc; g.beginPath(); g.arc(ax0 + p * (ax1 - ax0), ay + 12, 6, 0, 6.2832); g.fill(); });
    var cut = s === 6 ? .32 : .5, cx = ax0 + cut * (ax1 - ax0);
    g.strokeStyle = red; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, ay - 22); g.lineTo(cx, ay + 24); g.stroke();
    RS.txt(g, 'cutoff', cx, 314, { a: 'center', s: 15, c: red });
    if (s === 6) RS.arrow(g, ax0 + .5 * (ax1 - ax0), ay - 28, cx + 6, ay - 28, red, 2.2);
  }
  var fixWalk = RS.walk({ id: 'fixStep', card: 'fixStepEq', text: TXT, draw: draw, eq: { 2: [0], 4: [1], 5: [2] } });
  document.getElementById('fixStep').wtStep = function (ordinal) { fixWalk.show([1, 4, 6][Math.max(0, Math.min(2, ordinal || 0))]); };
})();

/* Figure 5: focalTool */
(function () {
  var c = document.getElementById('ftCv'); if (!c) return;
  var sg = document.getElementById('ftG'), sa = document.getElementById('ftA');
  var R = RS.rng(21), easy = [], hard = [], i;
  for (i = 0; i < 160; i++) easy.push(.9 + .095 * Math.pow(R(), .5));
  for (i = 0; i < 4; i++) hard.push(.08 + .3 * R());
  function fl(pt, g, at) { return -at * Math.pow(1 - pt, g) * Math.log(pt); }
  function draw() {
    var g = RS.cv(c, 600, 340), gam = +sg.value, al = +sa.value, xc = RS.css('--fig-blue');
    var X0 = 40, X1 = 570, Y = 150;
    g.strokeStyle = RS.css('--fig-muted'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X0, Y + 70); g.lineTo(X1, Y + 70); g.stroke();
    RS.txt(g, 'wrong', X0, Y + 90, { s: 15, c: RS.css('--fig-muted') }); RS.txt(g, 'right and sure', X1, Y + 90, { s: 15, c: RS.css('--fig-muted'), a: 'right' });
    var se = 0, sh = 0, R2 = RS.rng(3), maxH = 0; easy.concat(hard).forEach(function (pt, j) { maxH = Math.max(maxH, fl(pt, gam, j < easy.length ? 1 - al : al)); });
    function dot(pt, at, col, j) {
      var L = fl(pt, gam, at); var r = 1.5 + 20 * Math.sqrt(L / (maxH || 1));
      var y = Y - 40 + (j % 9) * 12 + (R2() - .5) * 6;
      g.fillStyle = col; g.globalAlpha = .55; g.beginPath(); g.arc(X0 + pt * (X1 - X0), y, r, 0, 6.2832); g.fill(); g.globalAlpha = 1; return L;
    }
    easy.forEach(function (pt, j) { se += dot(pt, 1 - al, RS.css('--fig-muted'), j); });
    hard.forEach(function (pt, j) { sh += dot(pt, al, xc, j * 2); });
    RS.txt(g, 'easy background crowd', X1, 18, { s: 15, c: RS.css('--fig-muted'), a: 'right' });
    RS.txt(g, 'few hard ones', X0, 18, { s: 15, c: xc });
    var bx = 40, bw = 530, by = 284, f = se / (se + sh || 1);
    RS.box(g, bx, by, bw * f, 24, { f: RS.css('--fig-muted'), s: false, r: 0 }); RS.box(g, bx + bw * f, by, bw * (1 - f), 24, { f: xc, s: false, r: 0 });
    RS.txt(g, 'easy ' + Math.round(100 * f) + '%', bx + 4, by + 42, { s: 15, c: RS.css('--fig-muted') }); RS.txt(g, 'hard ' + Math.round(100 * (1 - f)) + '%', bx + bw, by + 42, { s: 15, c: xc, a: 'right' });
    sg.setAttribute('aria-valuetext', 'focus gamma ' + gam.toFixed(1)); sa.setAttribute('aria-valuetext', 'balance alpha ' + al.toFixed(2));
    document.getElementById('ftOut').textContent = 'Gamma ' + gam.toFixed(1) + ' and alpha ' + al.toFixed(2) + ' leave easy examples carrying ' + Math.round(100 * f) + '% of the loss and hard ones ' + Math.round(100 * (1 - f)) + '%.';
  }
  document.getElementById('focalTool').wtStep = function (ordinal) { var v = [[0, 0.25], [2, 0.25], [5, 0.5]][Math.max(0, Math.min(2, ordinal || 0))]; sg.value = String(v[0]); sa.value = String(v[1]); draw(); };
  sg.addEventListener('input', draw); sa.addEventListener('input', draw);
  window.addEventListener('resize', draw); window.addEventListener('site-theme-change', draw);
  draw();
})();
