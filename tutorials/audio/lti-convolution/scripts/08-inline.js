
/* Stacked copies (lti-convolution section 5), tool-depth rev 2 (P86) plus fix wave 1. Rest state is
   illustrative; numbers checked by
   tool-depth-2026-11-05/plans/lti-convolution/conv_tool_numbers.py. Drag an x bar or an
   h bar; every copy and y redraw. The band stays on column n = 2 and the readout
   names the band column in words; tags under the band bars name the tap h[2], h[1], h[0], so the flip shows at rest. Copy unit 14 = h unit 42 / 3, so a 3 x h copy is drawn exactly like h.
   No animation: each state is a static redraw. */
(function () {
  var X = [1, 2, 3], H = [1, 0.5, 0.25], C = ['#1f618d', '#a04000', '#7d3c98'], CT = ['#1f618d', '#a3540f', '#7d3c98'];
  var NS = 'http://www.w3.org/2000/svg', TEAL = '#0e6b59', TEALT = '#117864';
  var fig = document.getElementById('t-copies'); if (!fig) return;
  var sv = fig.querySelector('svg'), rd = document.getElementById('t-copies-read');
  var XB = 116, XU = 24, HTL = 164, HB = 234, HU = 42, CTL = 276, BT = 284, CB = [348, 420, 492], CU = 14,
      YTL = 528, YB = 660, AX = 682, LEG = 710, BAND = 2, MINH = 2.5;
  var ECHO = ['the direct sound', 'the first echo', 'the second echo'];
  function col(n) { return 96 + n * 68; }
  function el(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var a in at) e.setAttribute(a, at[a]); (parent || sv).appendChild(e); return e; }
  function txt(x, y, s, st, anchor, parent, cls) { var at = { x: x, y: y, 'font-size': 18, 'text-anchor': anchor || 'middle', 'font-family': 'sans-serif', style: st || 'fill:#2c3e50' }; if (cls) at['class'] = cls; var e = el('text', at, parent); e.textContent = s; return e; }
  function base(x0, x1, y, p) { el('line', { x1: x0, y1: y, x2: x1, y2: y, style: 'stroke:#bdc3c7;stroke-width:1.2px' }, p); }
  function ht(v) { return v > 0 ? Math.max(v * CU, MINH) : 0; }
  function fmt(v) { return String(Math.round(v * 100) / 100); }   /* a non-zero product never shrinks to a hairline */
  var layer = el('g', {}), hits = el('g', {});
  var cg, sg, xg, hg, sel = null;
  function draw() {
    var k, j, n, Y = [0, 0, 0, 0, 0];
    for (k = 0; k < 3; k++) for (j = 0; j < 3; j++) Y[k + j] += X[k] * H[j];
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    var L = layer, GREY = 'fill:#5d6d7e;font-weight:bold';
    el('rect', { x: col(BAND) - 30, y: BT, width: 60, height: AX + 8 - BT, rx: 6, style: 'fill:#eef2f7' }, L);
    /* row x: draggable, index under each bar */
    txt(8, 16, 'x, a word\u2019s first samples', GREY, 'start', L);
    base(col(0) - 22, col(2) + 22, XB, L);
    xg = [];
    for (k = 0; k < 3; k++) {
      xg[k] = el('g', {}, L);
      el('rect', { x: col(k) - 8, y: XB - X[k] * XU, width: 16, height: X[k] * XU, style: 'fill:' + C[k] }, xg[k]);
      el('rect', { x: col(k) - 10, y: XB - X[k] * XU - 2, width: 20, height: 4, rx: 1.5, style: 'fill:#2c3e50' }, xg[k]);
      txt(col(k), XB + 19, 'x[' + k + ']', 'fill:' + CT[k], 'middle', L);
      txt(col(k), XB - X[k] * XU - 10, fmt(X[k]), 'fill:' + CT[k] + ';font-weight:bold', 'middle', L);
    }
    /* row h: draggable, tap index under each bar */
    txt(8, HTL - 6, 'h, direct sound and two echoes', GREY, 'start', L);
    base(col(0) - 22, col(2) + 22, HB, L);
    hg = [];
    for (j = 0; j < 3; j++) {
      hg[j] = el('g', {}, L);
      el('rect', { x: col(j) - 8, y: HB - H[j] * HU, width: 16, height: H[j] * HU, style: 'fill:' + TEAL }, hg[j]);
      el('rect', { x: col(j) - 10, y: HB - H[j] * HU - 2, width: 20, height: 4, rx: 1.5, style: 'fill:#2c3e50' }, hg[j]);
      txt(col(j), HB + 19, 'h[' + j + ']', 'fill:' + TEALT, 'middle', L);
      txt(col(j), HB - H[j] * HU - 10, fmt(H[j]), 'fill:' + TEALT + ';font-weight:bold', 'middle', L);
    }
    /* copy rows; the band bars carry their tap, h[2], h[1], h[0] top to bottom */
    txt(8, CTL, 'copies of h, one per sample of x', GREY, 'start', L);
    cg = [[], [], []];
    for (k = 0; k < 3; k++) {
      base(col(0) - 22, col(4) + 22, CB[k], L);
      txt(8, CB[k] + 17, 'x[' + k + '] \u00d7 h', 'fill:' + CT[k] + ';font-weight:bold', 'start', L);
      for (j = 0; j < 3; j++) {
        var v = X[k] * H[j], hv = ht(v); cg[k][j] = el('g', {}, L);
        el('rect', { x: col(k + j) - 7, y: CB[k] - hv, width: 14, height: hv, style: 'fill:' + C[k] }, cg[k][j]);
      }
      txt(col(BAND), CB[k] + 17, 'h[' + (BAND - k) + ']', 'fill:' + TEALT, 'middle', L);
    }
    /* sum row, with h[0] x (no echoes) as a dashed outline (legend under the axis) */
    txt(8, YTL, 'y, the copies added', GREY, 'start', L);
    base(col(0) - 22, col(4) + 22, YB, L);
    sg = [];
    for (n = 0; n < 5; n++) {
      sg[n] = []; var top = YB;
      for (k = 0; k < 3; k++) {
        j = n - k; if (j < 0 || j > 2) { sg[n][k] = null; continue; }
        var w = ht(X[k] * H[j]); sg[n][k] = el('rect', { x: col(n) - 7, y: top - w, width: 14, height: w, style: 'fill:' + C[k] }, L); top -= w;
      }
      txt(col(n), AX, String(n), 'fill:#5d6d7e', 'middle', L);
      txt(col(n), top - 8, fmt(Y[n]), 'fill:#2c3e50;font-weight:bold', 'middle', L);
    }
    for (k = 0; k < 3; k++) if (H[0] * X[k] > 0) el('rect', { x: col(k) - 11, y: YB - H[0] * X[k] * CU, width: 22, height: H[0] * X[k] * CU, style: 'fill:none;stroke:#2c3e50;stroke-width:1.5px;stroke-dasharray:4 3' }, L);
    txt(8, AX, 'n', 'fill:#5d6d7e;font-style:italic', 'start', L);
    el('rect', { x: 9, y: LEG - 14, width: 20, height: 16, style: 'fill:none;stroke:#2c3e50;stroke-width:1.5px;stroke-dasharray:4 3' }, L);
    txt(38, LEG, 'y if the room had no echoes', 'fill:#2c3e50', 'start', L);
    /* marker 1 on the band column */
    var mg = el('g', { 'aria-hidden': 'true' }, L);
    el('circle', { cx: 270, cy: BT + 14, r: 12, style: 'fill:#2c3e50' }, mg);
    txt(270, BT + 20, '1', 'fill:#fff;font-size:17px;font-weight:700', 'middle', mg);
    render(Y);
  }
  function dim(e, on) { if (e) e.setAttribute('class', on ? 'tc-dim' : ''); }
  function render(Y) {
    var a, b, s = sel;
    for (a = 0; a < 3; a++) {
      dim(xg[a], s ? !(s.r === 'x' && s.i === a) : false);
      dim(hg[a], s ? !(s.r === 'h' && s.i === a) : false);
      for (b = 0; b < 3; b++) {
        var lit = !s ? a + b === BAND : (s.r === 'x' ? a === s.i : b === s.i);
        dim(cg[a][b], !lit);
      }
    }
    for (a = 0; a < 5; a++) for (b = 0; b < 3; b++) {
      var j = a - b, on = !s ? a === BAND : (s.r === 'x' ? b === s.i : j === s.i);
      dim(sg[a][b], !on);
    }
    /* The readout names the band column in words: one bar from each copy, with h read backwards. */
    var state = 'Now x is ' + X.map(fmt).join(', ') + ' and h is ' + H.map(fmt).join(', ') + ', so the highlighted column y[2] is ' + fmt(Y[BAND]) + '.';
    rd.textContent = s ? ('You are holding ' + s.r + '[' + s.i + '] at ' + fmt((s.r === 'x' ? X : H)[s.i]) + '. ' + state) : state;
    if (window.siteMath) siteMath.typeset(rd);
  }
  /* draggable bars: pointer drag (touch-action none on these six zones only) and keyboard.
     Zones are col(k) +/- 34, so they tile the bar band; the margins outside x 62 to 266 still scroll. */
  var raf = 0, pend = null;
  function slider(r, i) {
    var isX = r === 'x', yb = isX ? XB : HB, unit = isX ? XU : HU, mx = isX ? 3 : 1, st = isX ? 0.5 : 0.25, arr = isX ? X : H;
    var zt = isX ? 20 : HB - HU - 22, zb = yb + 6;
    var z = el('rect', { x: col(i) - 34, y: zt, width: 68, height: zb - zt, 'class': 'tc-hit tc-drag', tabindex: 0, role: 'slider',
      'aria-label': (isX ? 'x[' + i + '], input sample ' + i + ', from 0 to 3' : 'h[' + i + '], ' + ECHO[i] + ', from 0 to 1'), 'aria-valuemin': 0, 'aria-valuemax': mx, 'aria-orientation': 'vertical' }, hits);
  function hword(v, mx) { if (v <= 0) return 'flat'; var r = v / mx; if (r <= 1 / 3) return 'short bar'; if (r <= 2 / 3) return 'tall bar'; return 'tallest bar'; }
    function aria() { z.setAttribute('aria-valuenow', arr[i]); z.setAttribute('aria-valuetext', fmt(arr[i])); }
    function set(v) { v = Math.max(0, Math.min(mx, Math.round(v / st) * st)); if (!isFinite(v)) return; if (v !== arr[i]) { arr[i] = v; aria(); draw(); } }
    function fromY(cy) { var p = sv.createSVGPoint(); p.x = 0; p.y = cy; var m = sv.getScreenCTM(); if (!m) return; set((yb - p.matrixTransform(m.inverse()).y) / unit); }
    var drag = null;
    z.addEventListener('pointerdown', function (e) { e.preventDefault(); try { z.focus({ preventScroll: true }); } catch (er) {} drag = e.pointerId; try { z.setPointerCapture(e.pointerId); } catch (er) {} sel = { r: r, i: i }; fromY(e.clientY); draw(); });
    z.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });   /* the bar takes the finger; touch-action alone is not honoured on SVG children everywhere */
    z.addEventListener('pointermove', function (e) { if (drag !== e.pointerId) return; pend = e.clientY; if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (pend != null && drag != null) fromY(pend); }); });
    function end(e) { if (drag !== e.pointerId) return; drag = null; pend = null; sel = null; draw(); }
    z.addEventListener('pointerup', end); z.addEventListener('pointercancel', end); z.addEventListener('lostpointercapture', end);
    z.addEventListener('focus', function () { if (drag == null && z.matches(':focus-visible')) { sel = { r: r, i: i }; draw(); } });
    z.addEventListener('blur', function () { if (drag == null) { sel = null; draw(); } });
    z.addEventListener('keydown', function (e) {
      var d = { ArrowUp: st, ArrowRight: st, ArrowDown: -st, ArrowLeft: -st, PageUp: 2 * st, PageDown: -2 * st }[e.key];
      if (e.key === 'Home') d = -mx; if (e.key === 'End') d = mx;
      if (d == null) return; e.preventDefault(); sel = { r: r, i: i }; set(arr[i] + d); draw();
    });
    aria();
  }
  for (var q = 0; q < 3; q++) slider('x', q);
  for (q = 0; q < 3; q++) slider('h', q);
  draw();
})();
