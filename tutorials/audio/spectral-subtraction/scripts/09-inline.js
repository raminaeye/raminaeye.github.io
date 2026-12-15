
/* C2 canvas helpers, 2026-11-02. Plots are drawn in CSS pixels on a devicePixelRatio-scaled canvas. */
var C2P = (function () {
  function fit(cv, h) {
    var w = Math.max(240, Math.floor(cv.parentNode.clientWidth));
    var r = window.devicePixelRatio || 1;
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    cv.width = Math.round(w * r); cv.height = Math.round(h * r);
    var ctx = cv.getContext('2d'); ctx.setTransform(r, 0, 0, r, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }
  /* frame: {x0,y0,x1,y1} plot box in CSS px; map value to px */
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
  function box(c, pad) { return { x0: pad.l, y0: pad.t, x1: c.w - pad.r, y1: c.h - pad.b }; }
  function sx(b, v, lo, hi) { return b.x0 + (v - lo) / (hi - lo) * (b.x1 - b.x0); }
  function sy(b, v, lo, hi) { return b.y1 - (v - lo) / (hi - lo) * (b.y1 - b.y0); }
  function axes(ctx, b, xt, yt, xl, yl, opts) {
    var o = opts || {};
    ctx.save();
    ctx.strokeStyle = '#5d6d7e'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(b.x0, b.y0); ctx.lineTo(b.x0, b.y1); ctx.lineTo(b.x1, b.y1); ctx.stroke();
    ctx.fillStyle = '#2c3e50'; ctx.font = (o.fs || 12) + 'px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    var Q9 = []; (xt || []).forEach(function (t) { var tw9 = ctx.measureText(t.label).width, L9 = t.px - tw9 / 2, R9 = t.px + tw9 / 2; if (!Q9.some(function (q) { return L9 < q[1] + 4 && R9 > q[0] - 4; })) { Q9.push([L9, R9]); ctx.fillText(t.label, t.px, b.y1 + 4); }   /* fix wave 9: touching tick labels are skipped */ ctx.beginPath(); ctx.moveTo(t.px, b.y1); ctx.lineTo(t.px, b.y1 + 3); ctx.stroke(); });
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    (yt || []).forEach(function (t) { ctx.fillText(t.label, b.x0 - 4, t.px); });
    if (xl) { ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(xl, (b.x0 + b.x1) / 2, b.y1 + 34); }
    if (yl) { ctx.save(); ctx.translate(12, (b.y0 + b.y1) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(yl, 0, 0); ctx.restore(); }
    ctx.restore();
  }
  function line(ctx, xs, ys, color, width, dash, alpha) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width || 1.5; ctx.globalAlpha = (alpha === undefined) ? 1 : alpha;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    for (var i = 0; i < xs.length; i++) { if (i === 0) ctx.moveTo(xs[i], ys[i]); else ctx.lineTo(xs[i], ys[i]); }
    ctx.stroke(); ctx.restore();
  }
  /* spectrogram: Z[m][k] power; paints into box b; dB relative to refDb, floor floorDb */
  function spectrogram(ctx, b, Z, refDb, floorDb, kMax) {
    var M = Z.length, K = kMax || Z[0].length, W = Math.round(b.x1 - b.x0), H = Math.round(b.y1 - b.y0);
    var img = ctx.createImageData(M, K), m, k;
    for (m = 0; m < M; m++) for (k = 0; k < K; k++) {
      var c = specColor(dbToUnit(10 * Math.log10(Z[m][k] + 1e-12) - refDb, floorDb)), idx = ((K - 1 - k) * M + m) * 4;
      img.data[idx] = c[0]; img.data[idx + 1] = c[1]; img.data[idx + 2] = c[2]; img.data[idx + 3] = 255;
    }
    var off = document.createElement('canvas'); off.width = M; off.height = K; off.getContext('2d').putImageData(img, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, b.x0, b.y0, W, H);
    ctx.strokeStyle = '#e1e4e8'; ctx.lineWidth = 1; ctx.strokeRect(b.x0 + 0.5, b.y0 + 0.5, W - 1, H - 1); ctx.restore();
  }
  function key(cv, floorDb) {
    var w = Math.min(240, cv.parentNode.clientWidth), r = window.devicePixelRatio || 1;
    cv.style.width = w + 'px'; cv.style.height = '30px'; cv.width = Math.round(w * r); cv.height = Math.round(30 * r);
    drawSpecKey(cv, floorDb);
  }
  /* legend: items [{label, color, dash, alpha, kind:'line'|'box'}], wraps at maxX; returns bottom y */
  function legend(ctx, items, x, y, maxX, compact) {   /* fix wave 11: compact = 16 px swatch slot and 8 px gap (Figure 3 of spectral-subtraction) */
    ctx.save(); ctx.font = '12px sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    var cx = x, cy = y, sw = compact ? 16 : 22, gap = compact ? 8 : 12;
    items.forEach(function (it) {
      var w = sw + vwidth(ctx, it.label) + gap;
      if (cx + w > maxX && cx > x) { cx = x; cy += 16; }
      if (it.kind === 'box') { ctx.globalAlpha = it.alpha || 1; ctx.fillStyle = it.color; ctx.fillRect(cx, cy - 5, sw - 6, 10); ctx.globalAlpha = 1; }
      else line(ctx, [cx, cx + sw - 4], [cy, cy], it.color, it.width || 2, it.dash || null, it.alpha);
      ctx.fillStyle = '#2c3e50'; vtext(ctx, it.label, cx + sw, cy);
      cx += w;
    });
    ctx.restore();
    return cy + 8;
  }
  function reduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  return { fit: fit, box: box, sx: sx, sy: sy, axes: axes, line: line, spectrogram: spectrogram, key: key, legend: legend, reduced: reduced, vtext: vtext };
})();

