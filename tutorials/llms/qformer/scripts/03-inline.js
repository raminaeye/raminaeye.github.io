
  /* qfRead rev2 (P86): drag learned query 1 over the toy keys of five image regions; every patch's softmax weight
     lights the toy image; the width slider refines the patch grid, the ViT-g features grow, the 32 outputs stay.
     Plan: tool-depth-2026-11-05/plans/qformer/PLAN.md. Handle code from cross-attention.html #twoStreams. */
  (function () {
  var root = document.getElementById('qfRead'); if (!root) return;
  /* qf-const-start */ var QF = {"RG": ["window", "wall", "cat", "sofa", "floor"], "RCOL": ["#5dade2", "#f4d03f", "#c95a88", "#27ae60", "#85929e"], "FADE": "#fbfcfd", "DIM": 0.8, "TIE_FRAC": 0.97, "GEO": {"floor_y": 0.8, "sofa_y": 0.54, "cat": [0.66, 0.46, 0.24, 0.28], "window": [0.06, 0.48, 0.08, 0.5]}, "KEY_DEG": [126, 198, 54, 342, 270], "KN": 2.0, "QMAX": 2.0, "DK": 2, "REST": [49, 1.8], "SNAP": 0.3, "STEP_DEG": 4, "STEP_LEN": 0.1, "PG_LEN": 0.5, "PX_MIN": 224, "PX_MAX": 490, "PX_STEP": 14, "SIZE_NOTE": {"364": "captioning", "490": "question answering"}, "N_MAX": 1226, "FEAT_W": 1408, "LAB_PRE": "Width ", "GX": 8, "GY": 30, "GSIDE": 196, "RX": 222, "IN_TOP": 30, "IN_H": 18, "IN_W": 170, "SQ": 17, "SQ_GAP": 2, "SQ_TOP": 112, "CX": 200, "CY": 432, "S": 42, "R_HANDLE": 16, "R_HIT": 102, "GRAB_PX": 22, "SLOP_PX": 3, "ARROW_MIN": 30, "LAB_R": 114, "SW": 14}; /* qf-const-end */
  var NS = 'http://www.w3.org/2000/svg', RAD = Math.PI / 180;
  function el(tag, a, txt) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (txt !== undefined) e.textContent = txt; return e; }
  function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function f1(x) { return (Math.round(x * 100) / 100).toString(); }
  /* qf-pure-start */
  function region(x, y) {
    var c = QF.GEO.cat, w = QF.GEO.window;
    if (Math.pow((x - c[0]) / c[2], 2) + Math.pow((y - c[1]) / c[3], 2) <= 1) return 2;
    if (y >= QF.GEO.floor_y) return 4;
    if (y >= QF.GEO.sofa_y) return 3;
    if (x >= w[0] && x <= w[1] && y >= w[2] && y <= w[3]) return 0;
    return 1;
  }
  function keys() { return QF.KEY_DEG.map(function (d) { var a = d * Math.PI / 180; return [QF.KN * Math.cos(a), QF.KN * Math.sin(a)]; }); }
  var K = keys();
  function lit(q) {
    var s = K.map(function (k) { return (k[0] * q[0] + k[1] * q[1]) / Math.sqrt(QF.DK); });
    var m = Math.max.apply(null, s); return s.map(function (v) { return Math.exp(v - m); });
  }
  function brightest(L) { var m = Math.max.apply(null, L), T = []; L.forEach(function (v, i) { if (v >= m - 1e-12) T.push(i); }); return T; }
  /* qfRead fix 1: the regions the readout names and whose chips light, lit value at least TIE_FRAC of the top */
  function named(L) { var m = Math.max.apply(null, L), T = []; L.forEach(function (v, i) { if (v >= QF.TIE_FRAC * m) T.push(i); }); return T; }
  function readout(q, L) {
    if (q[0] === 0 && q[1] === 0) return 'all patches get equal weight';
    var T = named(L);
    if (T.length === 1) return 'each ' + QF.RG[T[0]] + ' patch gets most weight';
    return QF.RG[T[0]] + ' and ' + QF.RG[T[1]] + ' patches ' + (brightest(L).length > 1 ? 'tie' : 'nearly tie');
  }
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function fadeRGB() {
    var v = getComputedStyle(document.documentElement).getPropertyValue('--fig-bg').trim();
    if (v.charAt(0) === '#') return hex(v.length === 4 ? '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3] : v);
    var m = v.match(/\d+/g); return m ? m.slice(0, 3).map(Number) : hex(QF.FADE);
  }
  function cellColour(r, L) {
    var d = QF.DIM * (1 - L), a = hex(QF.RCOL[r]), b = fadeRGB();
    return '#' + a.map(function (v, i) { var c = Math.floor((1 - d) * v + d * b[i] + 0.5); return (c < 16 ? '0' : '') + c.toString(16); }).join('');
  }
  function gridLabel(p) { return 'patches'; }
  function nFeat(p) { var g = p / 14; return g * g + 1; }
  function inLabel(p) { return 'feature vectors'; }
  /* keys on the handle (cross-attention keyStep): returns [angle, length], or null for a key the tool does not handle */
  function keyStep(ang, len, k) {
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      if (len === 0) len = QF.SNAP;
      ang += (k === 'ArrowLeft' ? 1 : -1) * QF.STEP_DEG;
    } else if (k === 'ArrowUp') len = len === 0 ? QF.SNAP : Math.min(QF.QMAX, len + QF.STEP_LEN);
    else if (k === 'ArrowDown') len = len - QF.STEP_LEN < QF.SNAP - 1e-9 ? 0 : len - QF.STEP_LEN;
    else if (k === 'PageUp') len = Math.min(QF.QMAX, Math.max(QF.SNAP, len + QF.PG_LEN));
    else if (k === 'PageDown') len = len - QF.PG_LEN < QF.SNAP - 1e-9 ? 0 : len - QF.PG_LEN;
    else if (k === 'Home') len = 0;
    else if (k === 'End') len = QF.QMAX;
    else if (k === ' ' || k === 'Spacebar') return [ang, len];
    else return null;
    ang = ((ang % 360) + 360) % 360;
    len = Math.round(len * 1e9) / 1e9;
    if (len === 0) len = 0;
    return [ang, len];
  }
  /* qf-pure-end */
  var svg = document.getElementById('qrSvg'), gGrid = document.getElementById('qrGrid'), gSq = document.getElementById('qrSq');
  var gK = document.getElementById('qrKeys'), gQ = document.getElementById('qrQ'), gHeads = document.getElementById('qrKeyHeads');
  var handle = document.getElementById('qrHandle'), hit = document.getElementById('qrHit');
  var slider = document.getElementById('qrPx'), out = document.getElementById('qrReadout');
  var gridN = document.getElementById('xq-gridn'), inN = document.getElementById('xq-inn'), inBar = document.getElementById('qrIn');
  var CX = QF.CX, CY = QF.CY, S = QF.S;
  var px = +slider.value || QF.PX_MIN, ang = QF.REST[0], len = QF.REST[1], regPaths = [], lastFill = [], lastKey = '';
  /* the patch grid: one path per region; each row's run of same-region patches is one rectangle subpath (the grid
     lines drawn over the fills mark every patch), so a redraw sets 5 fills over about 150 rectangles, not 1,225 */
  function buildGrid() {
    clear(gGrid); regPaths = []; lastFill = []; lastKey = '';
    var g = px / 14, c = QF.GSIDE / g, sw = (g > 26 ? 0.35 : 0.6), d = ['', '', '', '', ''], cs = c.toFixed(2);
    for (var r = 0; r < g; r++) for (var k = 0; k < g; ) {
      var rg = region((k + 0.5) / g, (r + 0.5) / g), k1 = k + 1;
      while (k1 < g && region((k1 + 0.5) / g, (r + 0.5) / g) === rg) k1++;
      var ww = ((k1 - k) * c).toFixed(2);
      d[rg] += 'M' + (QF.GX + k * c).toFixed(2) + ' ' + (QF.GY + r * c).toFixed(2) + 'h' + ww + 'v' + cs + 'h-' + ww + 'z';
      k = k1;
    }
    for (var i = 0; i < 5; i++) {
      var e = el('path', { d: d[i], 'data-region': QF.RG[i], 'shape-rendering': 'crispEdges' });
      gGrid.appendChild(e); regPaths.push(e);
    }
    /* patch edges: one static path of grid lines over the fills */
    var gl = '', x0 = QF.GX, y0 = QF.GY, W = QF.GSIDE;
    for (var t = 0; t <= g; t++) { gl += 'M' + (x0 + t * c).toFixed(2) + ' ' + y0 + 'v' + W + 'M' + x0 + ' ' + (y0 + t * c).toFixed(2) + 'h' + W; }
    gGrid.appendChild(el('path', { d: gl, style: 'fill:none;stroke:var(--fig-bg);stroke-width:' + sw + 'px' }));
    gridN.textContent = gridLabel(px); var pv=document.getElementById('qrPxV'); if(pv) pv.textContent = px + ' px, ' + ((px/14)*(px/14)+1) + ' feature vectors'; slider.setAttribute('aria-valuetext', px + ' pixels, ' + ((px/14)*(px/14)+1) + ' feature vectors');
    inN.textContent = inLabel(px);
    inBar.setAttribute('width', (QF.IN_W * nFeat(px) / QF.N_MAX).toFixed(1));
  }
  /* the 32 output squares, query 1 purple */
  for (var j = 0; j < 32; j++) gSq.appendChild(el('rect', { x: QF.RX + (j % 8) * (QF.SQ + QF.SQ_GAP), y: QF.SQ_TOP + Math.floor(j / 8) * (QF.SQ + QF.SQ_GAP), width: QF.SQ, height: QF.SQ, rx: 2,
    style: j === 0 ? 'fill:var(--fig-violet);stroke:var(--fig-violet);stroke-width:1px' : 'fill:var(--fig-blue-fill);stroke:var(--fig-blue);stroke-width:1px' }));
  /* key shafts under the handle; their heads in a layer above it, so the handle never hides a head; labels with swatch and chip */
  var chips = [];
  QF.KEY_DEG.forEach(function (d, i) {
    var R = S * QF.KN - 8, c = Math.cos(d * RAD), s = -Math.sin(d * RAD);
    gK.appendChild(el('line', { x1: CX, y1: CY, x2: f1(CX + (R - 2) * c), y2: f1(CY + (R - 2) * s), style: 'stroke:var(--fig-amber);stroke-width:2.5px' }));
    /* carrier segment above the handle carries the marker head, tip on the drag limit circle at R + 8 */
    gHeads.appendChild(el('line', { x1: f1(CX + (R - 2) * c), y1: f1(CY + (R - 2) * s), x2: f1(CX + (R + 6) * c), y2: f1(CY + (R + 6) * s),
      'marker-end': 'url(#f-qfread-arr-orange)', style: 'stroke:var(--fig-amber);stroke-width:2.5px' }));
    var lc = Math.cos(d * RAD), ls = Math.sin(d * RAD);
    var x = CX + QF.LAB_R * lc, y = CY - QF.LAB_R * ls + 6, anc = Math.abs(lc) < 0.3 ? 'middle' : (lc > 0 ? 'start' : 'end');
    var t = el('text', { id: 'xq-k_' + QF.RG[i], x: 0, y: f1(y), style: 'fill:var(--fig-ink);opacity:1' }, QF.RG[i]); gK.appendChild(t);
    var w = t.getComputedTextLength(), tot = w + QF.SW + 4, x0 = anc === 'start' ? x : (anc === 'middle' ? x - tot / 2 : x - tot);
    t.setAttribute('x', f1(x0 + QF.SW + 4));
    var chip = el('rect', { x: f1(x0 - 3), y: f1(y - 16), width: f1(tot + 6), height: 21, rx: 4, style: 'fill:var(--fig-teal-fill);display:none' });
    gK.insertBefore(chip, t); chips.push(chip);
    gK.insertBefore(el('rect', { x: f1(x0), y: f1(y - 12), width: QF.SW, height: QF.SW, rx: 2, style: 'fill:' + QF.RCOL[i] + ';stroke:var(--fig-ink);stroke-width:1px' }), t);
  });
  var qLine = el('line', { x1: CX, y1: CY, x2: CX, y2: CY, 'marker-end': 'url(#qrQm)', style: 'stroke:var(--fig-violet);stroke-width:3.5px;stroke-linecap:round' });
  gQ.appendChild(qLine);
  /* white direction stub inside the handle, for lengths too short for the purple arrow */
  var stub = el('line', { x1: CX, y1: CY, x2: CX, y2: CY, 'marker-end': 'url(#qrWm)',
    style: 'stroke:var(--fig-bg);stroke-width:2.5px;stroke-linecap:round;pointer-events:none;display:none' });
  gHeads.parentNode.insertBefore(stub, gHeads);
  function stateQ() { return len > 0 ? [len * Math.cos(ang * RAD), len * Math.sin(ang * RAD)] : [0, 0]; }
  function draw() {
    var qq = stateQ(), L = lit(qq), T = len === 0 ? [] : named(L);
    /* B minor perf: touch the grid and the chips only when a colour or the named set changed */
    for (var i = 0; i < 5; i++) { var fc = cellColour(i, L[i]); if (fc !== lastFill[i]) { regPaths[i].style.fill = fc; lastFill[i] = fc; } }
    var tk = T.join(',');
    if (tk !== lastKey) { lastKey = tk; chips.forEach(function (c, i) { c.style.display = T.indexOf(i) >= 0 ? '' : 'none'; }); }
    var Lp = S * len, ux = Math.cos(ang * RAD), uy = -Math.sin(ang * RAD);
    var hx = CX + S * qq[0], hy = CY - S * qq[1];
    handle.setAttribute('cx', f1(hx)); handle.setAttribute('cy', f1(hy));
    handle.classList.toggle('qr-ring', Lp > QF.ARROW_MIN);
    if (Lp > QF.ARROW_MIN) {
      var e = Lp - 24;
      qLine.setAttribute('x2', f1(CX + e * ux)); qLine.setAttribute('y2', f1(CY + e * uy));
      qLine.style.display = '';
    } else { qLine.style.display = 'none'; }
    if (Lp > 0 && Lp <= QF.ARROW_MIN) {
      stub.setAttribute('x1', f1(hx - 6 * ux)); stub.setAttribute('y1', f1(hy - 6 * uy));
      stub.setAttribute('x2', f1(hx + 2 * ux)); stub.setAttribute('y2', f1(hy + 2 * uy));
      stub.style.display = '';
    } else { stub.style.display = 'none'; }
    var txt = readout(qq, L);
    if (txt !== out.getAttribute('data-txt')) {
      out.setAttribute('data-txt', txt);
      out.innerHTML = len === 0 ? txt : txt.replace(/(window|wall|cat|sofa|floor)/g, '<strong style="color:var(--fig-ink)">$1</strong>');
      handle.setAttribute('aria-valuetext', txt);
    }
    handle.setAttribute('aria-valuenow', String(Math.round(len * 50)));
  }
  var raf = 0;
  function schedule() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }
  /* slider: the image width; Space never scrolls the page from it */
  var sraf = 0;
  slider.addEventListener('input', function () {
    if (sraf) return;
    sraf = requestAnimationFrame(function () { sraf = 0; var v = +slider.value; if (v !== px) { px = v; buildGrid(); } draw(); });
  });
  slider.addEventListener('keydown', function (ev) { if (ev.key === ' ' || ev.key === 'Spacebar') ev.preventDefault(); });
  /* pointer: a press on the handle (44 px target) grabs it with its offset and changes nothing until the
     pointer really moves; a press anywhere else in the hit disc jumps the tip there and follows */
  var drag = null;
  function svgPt(ev) {
    var m = gGrid.parentNode.getScreenCTM(); if (!m) return null;
    var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    return p.matrixTransform(m.inverse());
  }
  function setTip(ux, uy) {
    var x = (ux - CX) / S, y = (CY - uy) / S, r = Math.sqrt(x * x + y * y);
    if (r > QF.QMAX) r = QF.QMAX;
    if (r < QF.SNAP) r = 0;
    if (r > 0) ang = Math.atan2(y, x) / RAD;
    len = r;
  }
  function down(ev) {
    if (ev.button !== undefined && ev.button > 0) return;
    ev.preventDefault();
    var u = svgPt(ev), m = gGrid.parentNode.getScreenCTM(); if (!u || !m) return;
    var sc = Math.sqrt(m.a * m.a + m.b * m.b), q = stateQ();
    var hx = CX + S * q[0], hy = CY - S * q[1];
    var dpx = Math.sqrt((u.x - hx) * (u.x - hx) + (u.y - hy) * (u.y - hy)) * sc;
    var grab = dpx <= Math.max(QF.GRAB_PX, QF.R_HANDLE * sc);
    drag = { id: ev.pointerId, ox: grab ? hx - u.x : 0, oy: grab ? hy - u.y : 0,
             sx: ev.clientX, sy: ev.clientY, moved: !grab };
    try { svg.setPointerCapture(ev.pointerId); } catch (err) {}
    try { handle.focus({ preventScroll: true }); } catch (err) {}
    if (!grab) { setTip(u.x, u.y); schedule(); }
  }
  hit.addEventListener('pointerdown', down);
  handle.addEventListener('pointerdown', down);
  /* touch-action on SVG shapes is not honoured by every browser; block the pan only where a drag starts */
  function noPan(ev) { if (ev.cancelable) ev.preventDefault(); }
  hit.addEventListener('touchstart', noPan, { passive: false });
  handle.addEventListener('touchstart', noPan, { passive: false });
  svg.addEventListener('pointermove', function (ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.moved) {
      var dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
      if (dx * dx + dy * dy < QF.SLOP_PX * QF.SLOP_PX) return;
      drag.moved = true;
    }
    var u = svgPt(ev); if (!u) return;
    setTip(u.x + drag.ox, u.y + drag.oy); schedule();
  });
  function up(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    drag = null;
    try { svg.releasePointerCapture(ev.pointerId); } catch (err) {}
  }
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  /* keyboard on the handle: every handled key, Space included, keeps the page still */
  handle.addEventListener('keydown', function (ev) {
    var r = keyStep(ang, len, ev.key);
    if (!r) return;
    ev.preventDefault();
    if (ev.key === ' ' || ev.key === 'Spacebar') return;
    ang = r[0]; len = r[1]; draw();
  });
  root.wtStep = function (ordinal) { px = [QF.PX_MIN,364,QF.PX_MAX][Math.max(0,Math.min(2,ordinal|0))]; slider.value = String(px); buildGrid(); draw(); };
  if (window.MutationObserver) new MutationObserver(function () { lastFill = []; draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  buildGrid(); draw();
  /* B major: after Back or a bfcache restore, redraw from the slider the reader sees */
  window.addEventListener('pageshow', function () { var v = +slider.value || QF.PX_MIN; if (v !== px) { px = v; buildGrid(); } draw(); });
  })();
  