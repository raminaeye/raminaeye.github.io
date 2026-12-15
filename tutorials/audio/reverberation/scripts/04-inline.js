
/* C1 page-local UI helpers (2026-11-02). */
var AUI = (function () {
  var FONT = '14px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  function setup(cv, cssH) {
    var w = Math.max(200, Math.floor(cv.parentElement.clientWidth)), dpr = window.devicePixelRatio || 1;
    cv.style.height = cssH + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(cssH * dpr);
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, cssH);
    ctx.font = FONT; ctx.textBaseline = 'alphabetic';
    return { ctx: ctx, w: w, h: cssH };
  }
  /* a plot frame: returns mapping functions for x in [x0,x1], y in [y0,y1] */
  function frame(g, box, xr, yr) {
    var X = function (v) { return box.l + (v - xr[0]) / (xr[1] - xr[0]) * (g.w - box.l - box.r); };
    var Y = function (v) { return g.h - box.b - (v - yr[0]) / (yr[1] - yr[0]) * (g.h - box.t - box.b); };
    return { X: X, Y: Y, l: box.l, r: g.w - box.r, t: box.t, b: g.h - box.b };
  }
  function axes(g, F, xlab, ylab) {
    var c = g.ctx; c.strokeStyle = '#95a5a6'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(F.l, F.t); c.lineTo(F.l, F.b); c.lineTo(F.r, F.b); c.stroke();
    c.fillStyle = '#555'; c.font = FONT;
    if (xlab) { c.textAlign = 'right'; c.fillText(xlab, F.r, F.b + 16); var K12 = (g.__tk = g.__tk || {}), Q12 = (K12[F.b] = K12[F.b] || []); Q12.push([F.r - c.measureText(xlab).width, F.r]); }   /* fix wave 12: the unit joins the tick-label guard, so a tick label never touches it */
    if (ylab) { c.textAlign = 'left'; c.fillText(ylab, F.l + 4, F.t + 11); }
    c.textAlign = 'left';
  }
  function tick(g, F, x, label, onY) {
    var c = g.ctx; c.fillStyle = '#555'; c.font = FONT; c.strokeStyle = '#95a5a6';
    if (onY) { c.beginPath(); c.moveTo(F.l - 4, x); c.lineTo(F.l, x); c.stroke(); c.textAlign = 'right'; c.fillText(label, F.l - 6, x + 4); }
    else { c.beginPath(); c.moveTo(x, F.b); c.lineTo(x, F.b + 4); c.stroke(); c.textAlign = 'center'; var tw9 = c.measureText(label).width, L9 = x - tw9 / 2, R9 = x + tw9 / 2, K9 = (g.__tk = g.__tk || {}), Q9 = (K9[F.b] = K9[F.b] || []); if (!Q9.some(function (q) { return L9 < q[1] + 4 && R9 > q[0] - 4; })) { Q9.push([L9, R9]); c.fillText(label, x, F.b + 16); } }   /* fix wave 9: a tick label that would touch one already drawn is skipped */
    c.textAlign = 'left';
  }
  function path(g, xs, ys, color, width, dash) {
    var c = g.ctx; c.strokeStyle = color; c.lineWidth = width || 2; c.setLineDash(dash || []);
    c.beginPath(); for (var i = 0; i < xs.length; i++) { if (i) c.lineTo(xs[i], ys[i]); else c.moveTo(xs[i], ys[i]); } c.stroke(); c.setLineDash([]);
  }
  /* P70: canvas text with <var>...</var> segments drawn in the site's inline-variable style (italic serif, VAR-STYLE.md) */
  function vtext(c, s, x, y, stroke) {
    s = String(s);
    if (s.indexOf('<') < 0) { if (stroke) c.strokeText(s, x, y); c.fillText(s, x, y); return; }
    var base = c.font, m = /(\d+(?:\.\d+)?)px/.exec(base), px = m ? +m[1] : 13, parts = [], re = /<var>([\s\S]*?)<\/var>/g, last = 0, r;
    function push(t, v) { var re2 = /<(sub|sup)>([\s\S]*?)<\/\1>/g, l2 = 0, q; while ((q = re2.exec(t))) { if (q.index > l2) parts.push({ t: t.slice(l2, q.index), v: v, s: 0 }); parts.push({ t: q[2], v: v, s: q[1] === 'sub' ? 1 : -1 }); l2 = re2.lastIndex; } if (l2 < t.length) parts.push({ t: t.slice(l2), v: v, s: 0 }); }
    while ((r = re.exec(s))) { if (r.index > last) push(s.slice(last, r.index), 0); push(r[1], 1); last = re.lastIndex; }
    if (last < s.length) push(s.slice(last), 0);
    function fontOf(p) { var sz = p.s ? Math.max(12, Math.round(px * 0.72)) : px; if (!p.v) return base.replace(/(\d+(?:\.\d+)?)px/, sz + 'px'); return (p.s ? '' : 'italic ') + '400 ' + sz + "px Georgia, 'Times New Roman', 'Nimbus Roman', serif"; }
    var w = 0; parts.forEach(function (p) { c.font = fontOf(p); p.w = c.measureText(p.t).width; w += p.w; });
    var al = c.textAlign, x0 = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x; var T9 = c.getTransform(); if (!T9.b && !T9.c && T9.a > 0) { var lo9 = -T9.e / T9.a + 1, hi9 = (c.canvas.width - T9.e) / T9.a - 1; if (w <= hi9 - lo9) x0 = Math.min(Math.max(x0, lo9), hi9 - w); }   /* fix wave 9: the whole run stays inside the canvas */
    c.textAlign = 'left';
    parts.forEach(function (p) { c.font = fontOf(p); var yy = y + (p.s === 1 ? px * 0.25 : p.s === -1 ? -px * 0.35 : 0); if (stroke) c.strokeText(p.t, x0, yy); c.fillText(p.t, x0, yy); x0 += p.w; });
    c.textAlign = al; c.font = base;
  }
  function vwidth(c, s) { s = String(s); if (s.indexOf('<') < 0) return c.measureText(s).width; return c.measureText(s.replace(/<\/?(var|sub|sup)>/g, '')).width * (s.indexOf('<') < 0 ? 1 : 1.04); }
  function label(g, txt, x, y, color, align, bold) {
    var c = g.ctx; c.font = (bold ? 'bold ' : '') + FONT; c.textAlign = align || 'left';
    c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.92)'; c.fillStyle = color || '#2c3e50'; vtext(c, txt, x, y, true);
    c.textAlign = 'left'; c.font = FONT; c.lineWidth = 1;
  }
  /* Play: calls step(i) for i = 0..n-1, holding each `hold` ms; button reads Play / Pause */
  function player(btn, n, hold, step, onStop) {
    var timer = null, i = 0;
    hold = Math.max(hold, 2400);   /* fix wave 2: floor 2400 ms so every Play text holds at least 2200 ms after timer jitter (P33) */
    function stop() { if (timer) clearTimeout(timer); timer = null; btn.textContent = 'Play'; if (onStop) onStop(); }
    function tickf() { step(i); i++; if (i >= n) { timer = null; btn.textContent = 'Play'; if (onStop) onStop(); return; } timer = setTimeout(tickf, hold); }
    btn.addEventListener('click', function () { if (timer) { stop(); return; } i = 0; btn.textContent = 'Pause'; tickf(); });
    return { stop: function () { if (timer) stop(); }, running: function () { return !!timer; } };
  }
  /* stepper: prev/next/dots, clamped; show(i) draws state i */
  function stepper(root, count, show) {
    var prev = root.querySelector('.aud-prev'), next = root.querySelector('.aud-next'), dotsEl = root.querySelector('.aud-dots'), cur = 0, dots = [];
    for (var i = 0; i < count; i++) { var d = document.createElement('button'); d.type = 'button'; d.className = 'aud-dot'; d.textContent = String(i + 1); d.setAttribute('aria-label', 'Step ' + (i + 1)); (function (k) { d.addEventListener('click', function () { go(k, true); }); })(i); dotsEl.appendChild(d); dots.push(d); }
    function go(k, user) { cur = Math.max(0, Math.min(count - 1, k)); dots.forEach(function (d, j) { d.setAttribute('aria-current', j === cur ? 'true' : 'false'); }); prev.disabled = cur === 0; next.disabled = cur === count - 1; if (user && api.onUser) api.onUser(); show(cur); }
    prev.addEventListener('click', function () { go(cur - 1, true); });
    next.addEventListener('click', function () { go(cur + 1, true); });
    var api = { go: go, cur: function () { return cur; }, onUser: null };
    go(0, false);
    /* fix wave 5 (recheck4 M3, minor 1): the readout and eq card hold the height of the tallest single step,
       measured by showing every step once, so the tool never jumps and never pads for lines it hides */
    function hold() {
      var els = Array.prototype.slice.call(root.querySelectorAll('.aud-read, .eq-card')), keep = cur, mx = els.map(function () { return 0; });
      els.forEach(function (e) { e.style.minHeight = ''; e.style.boxSizing = 'border-box'; });
      for (var k = 0; k < count; k++) { cur = k; show(k); els.forEach(function (e, j) { mx[j] = Math.max(mx[j], e.getBoundingClientRect().height); }); }
      cur = keep; show(cur);
      els.forEach(function (e, j) { e.style.minHeight = Math.ceil(mx[j]) + 'px'; });
    }
    hold();
    var hw = root.clientWidth, ht = null;
    window.addEventListener('resize', function () { clearTimeout(ht); ht = setTimeout(function () { if (root.clientWidth !== hw) { hw = root.clientWidth; hold(); } }, 120); });
    window.addEventListener('load', hold);
    return api;
  }
  /* eq-card sync for walkthroughs: show only the listed data-eqline values */
  function syncEq(card, lines) {
    if (!card) return;
    card.classList.add('eq-stepped');
    card.style.visibility = lines.length ? '' : 'hidden';   /* fix wave 2: no empty eq box at a step with no line */
    card.querySelectorAll('.eq-line, .eq-why').forEach(function (el) { var k = parseInt(el.getAttribute('data-eqline'), 10); el.classList.toggle('eq-active', lines.indexOf(k) >= 0); });
  }
  /* spectrogram image: frames[m][k] in dB (0 dB max), rows 0..kmax, drawn into plot box F */
  function spec(g, F, frames, kmax, floorDb) {
    var M = frames.length, K = kmax + 1, off = document.createElement('canvas'); off.width = M; off.height = K;
    var oc = off.getContext('2d'), img = oc.createImageData(M, K);
    for (var m = 0; m < M; m++) for (var k = 0; k < K; k++) {
      var c = specColor(dbToUnit(frames[m][k], floorDb)), p = ((K - 1 - k) * M + m) * 4;
      img.data[p] = c[0]; img.data[p + 1] = c[1]; img.data[p + 2] = c[2]; img.data[p + 3] = 255;
    }
    oc.putImageData(img, 0, 0);
    g.ctx.imageSmoothingEnabled = true; g.ctx.drawImage(off, F.l, F.t, F.r - F.l, F.b - F.t);
  }
  function key(cv) {
    var w = Math.min(240, cv.parentElement.clientWidth), dpr = window.devicePixelRatio || 1;
    cv.style.width = w + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(30 * dpr);
    drawSpecKey(cv, -60);
  }
  function onResize(fn) { var t = null; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fn, 80); }); }
  return { setup: setup, frame: frame, axes: axes, tick: tick, path: path, label: label, vtext: vtext, player: player, stepper: stepper, syncEq: syncEq, spec: spec, key: key, onResize: onResize, FONT: FONT };
})();
