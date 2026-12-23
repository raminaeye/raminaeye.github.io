
/* Figure 2: query and key */
(function(){
  var svg = document.getElementById('laQkSvg'), out = document.getElementById('laQkOut');
  if (!svg) return;
  /* draw inside the 640 plate group so the old coordinates fill the plate */
  var root = svg.querySelector('g');
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, p){ var e = document.createElementNS(NS, t); for (var n in a) e.setAttribute(n, a[n]); (p || root).appendChild(e); return e; }
  function tx(s, a, p){ var e = el('text', a, p); e.textContent = s; return e; }
  /* 78 units per unit; the key runs from 1 (the rest key "the") to 2 (doubled); the stretch grip sits GRIP units behind the tip, so the handles never meet */
  var O = {x: 172, y: 180}, S = 78, q = {x: 2, y: 2}, k = {x: 1, y: 0}, KMAX = 2, KMIN = 1, GRIP = 60, HIT = 30;
  var BL = 30, BW = 300, SMAX = 6, moved = false;
  function P(v){ return {x: O.x + v.x * S, y: O.y - v.y * S}; }
  function len(v){ return Math.sqrt(v.x * v.x + v.y * v.y); }
  el('rect', {x: 10, y: 10, width: 340, height: 336, rx: 6, style: 'fill:var(--fig-panel);stroke:var(--fig-border)'});
  el('line', {x1: 14, y1: O.y, x2: 346, y2: O.y, style: 'stroke:var(--fig-border);stroke-width:1.2px'});
  el('line', {x1: O.x, y1: 14, x2: O.x, y2: 342, style: 'stroke:var(--fig-border);stroke-width:1.2px'});
  var arc = el('path', {style: 'fill:none;stroke:var(--fig-ink);stroke-width:1.6px'});
  var th = tx('\u03b8', {style: 'font-size:11.9px;font-style:italic;fill:var(--fig-ink)', 'text-anchor': 'middle'});
  var defs2 = el('defs', {});
  function mkMarker(id, color){ var m = el('marker', {id: id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 11, markerHeight: 11, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse'}, defs2);
    el('path', {d: 'M 1 1.5 L 9 5 L 1 8.5 z', style: 'fill:' + color + ';stroke:none'}, m); }
  mkMarker('f2-arr-blue', 'var(--fig-blue)'); mkMarker('f2-arr-amber', 'var(--fig-amber)');
  function arrow(color, mid){ return {l: el('line', {style: 'stroke:' + color + ';stroke-width:3.2px;stroke-linecap:round', 'marker-end': 'url(#' + mid + ')'})}; }
  function setArrow(a, tip){ var p = P(tip);
    a.l.setAttribute('x1', O.x); a.l.setAttribute('y1', O.y); a.l.setAttribute('x2', p.x); a.l.setAttribute('y2', p.y); }
  var aq = arrow('var(--fig-blue)', 'f2-arr-blue'), ak = arrow('var(--fig-amber)', 'f2-arr-amber');
  setArrow(aq, q); var pq = P(q);
  var ql = tx('query q', {x: pq.x - 14, y: pq.y + 6, 'text-anchor': 'end', style: 'font-size:11.9px;font-weight:400;fill:var(--fig-blue)'});
  var kl = tx('', {'text-anchor': 'middle', style: 'font-size:11.9px;font-weight:400;fill:var(--fig-amber);paint-order:stroke;stroke:var(--fig-panel);stroke-width:4px'});
  var sq = el('rect', {width: 18, height: 18, rx: 2, tabindex: 0, role: 'slider', 'aria-label': 'Stretch the key. Arrow keys change its length, Home and End jump to its ends', style: 'fill:var(--fig-panel);stroke:var(--fig-amber);stroke-width:2.5px;pointer-events:none'});
  var tip = el('circle', {r: 11, tabindex: 0, role: 'slider', 'aria-label': 'Turn the key. Arrow keys change its angle, Home and End jump to its ends', style: 'fill:var(--fig-amber);fill-opacity:.25;stroke:var(--fig-amber);stroke-width:2.5px;pointer-events:none'});
  /* transparent touch targets, about 45 px across at 360 px; the grip's is drawn last so it is on top */
  var tipHit = el('circle', {r: HIT, 'class': 'hitc', 'aria-hidden': 'true', style: 'fill:var(--fig-amber);fill-opacity:0;pointer-events:all;cursor:grab'});
  var sqHit = el('circle', {r: HIT, 'class': 'hitc', 'aria-hidden': 'true', style: 'fill:var(--fig-amber);fill-opacity:0;pointer-events:all;cursor:grab'});
  /* a touch that starts on a handle never scrolls the page; anywhere else on the plot the page scrolls (pan-y) */
  [tipHit, sqHit].forEach(function(h){ h.addEventListener('touchstart', function(ev){ ev.preventDefault(); }, {passive: false}); });
  function bar(y, label, mk, lo, hi){
    tx(lo, {x: BL, y: y + 40, 'text-anchor': 'middle', style: 'font-size:11.9px;fill:var(--fig-muted)'});
    tx('0', {x: BL + BW / 2, y: y + 40, 'text-anchor': 'middle', style: 'font-size:11.9px;fill:var(--fig-muted)'});
    tx(hi, {x: BL + BW, y: y + 40, 'text-anchor': 'middle', style: 'font-size:11.9px;fill:var(--fig-muted)'});
    el('circle', {cx: 22, cy: y - 6, r: 11, style: 'fill:var(--fig-ink)'});
    tx(mk, {x: 22, y: y - 6, 'text-anchor': 'middle', 'dominant-baseline': 'central', style: 'font-size:11.9px;font-weight:400;fill:var(--fig-panel)'});
    tx(label, {x: 39, y: y, style: 'font-size:11.9px;fill:var(--fig-ink)'});
    var val = tx('', {x: 350, y: y, 'text-anchor': 'end', style: 'font-size:11.9px;font-weight:400;fill:var(--fig-ink)'});
    el('rect', {x: BL, y: y + 8, width: BW, height: 16, rx: 3, style: 'fill:var(--fig-grid)'});
    var f = el('rect', {y: y + 8, height: 16, style: 'fill:var(--fig-violet)'});
    el('line', {x1: BL + BW / 2, y1: y + 4, x2: BL + BW / 2, y2: y + 28, style: 'stroke:var(--fig-ink);stroke-width:1.5px'});
    return {val: val, f: f};
  }
  var bS = bar(374, 'score q \u00b7 key', '1', '\u22126', '6'), bC = bar(440, 'cosine', '2', '\u22121', '1');
  function setBar(b, frac, text){ frac = Math.max(-1, Math.min(1, frac)); var mid = BL + BW / 2, w = Math.abs(frac) * BW / 2;
    b.f.setAttribute('x', frac >= 0 ? mid : mid - w); b.f.setAttribute('width', w); b.val.textContent = text; }
  function segHits(b, x1, y1, x2, y2, pad){ for (var i = 0; i <= 48; i++) { var x = x1 + (x2 - x1) * i / 48, y = y1 + (y2 - y1) * i / 48;
      if (x > b.x - pad && x < b.x + b.width + pad && y > b.y - pad && y < b.y + b.height + pad) return true; } return false; }
  function boxHits(a, b, pad){ return a.x < b.x + b.width + pad && b.x < a.x + a.width + pad && a.y < b.y + b.height + pad && b.y < a.y + a.height + pad; }
  function placeKey(pk, pg, u, n, L){
    var qb = ql.getBBox(), first = null;
    var spots = [[1, 20], [1, 28], [0.8, 22], [0.8, 32], [0.62, 22], [0.62, 32], [0.45, 24], [0.45, 34], [0.3, 30]];
    for (var i = 0; i < spots.length; i++) {
      var f = spots[i][0], o = spots[i][1], r = f * L * S + (f === 1 ? 12 : 0);
      var x = O.x + r * u.x + o * n.x, y = O.y - (r * u.y + o * n.y) + 5;
      kl.setAttribute('x', x); kl.setAttribute('y', y);
      if (!first) first = [x, y];
      var b = kl.getBBox();
      if (b.x < 14 || b.y < 14 || b.x + b.width > 346 || b.y + b.height > 342) continue;
      if (segHits(b, O.x, O.y, pq.x, pq.y, 4) || segHits(b, O.x, O.y, pk.x, pk.y, 3) || boxHits(b, qb, 3)) continue;
      if (boxHits(b, {x: pk.x - 11, y: pk.y - 11, width: 22, height: 22}, 2) || boxHits(b, {x: pg.x - 9, y: pg.y - 9, width: 18, height: 18}, 2)) continue;
      return;
    }
    kl.setAttribute('x', Math.max(40, Math.min(320, first[0]))); kl.setAttribute('y', Math.max(28, Math.min(340, first[1])));
  }
  function draw(){
    var L = len(k), u = {x: k.x / L, y: k.y / L}, pk = P(k), g = L - GRIP / S, pg = P({x: u.x * g, y: u.y * g});
    setArrow(ak, k);
    tip.setAttribute('cx', pk.x); tip.setAttribute('cy', pk.y); tipHit.setAttribute('cx', pk.x); tipHit.setAttribute('cy', pk.y);
    sq.setAttribute('x', pg.x - 9); sq.setAttribute('y', pg.y - 9); sqHit.setAttribute('cx', pg.x); sqHit.setAttribute('cy', pg.y);
    /* key label on the side of the key away from the query; the first spot that clears both arrows, the query label and the handles wins
       (below about 12 degrees the tip spot can touch the query arrow or its label, so the label slides down the key, still on the far side) */
    var aQ = Math.atan2(q.y, q.x), aK = Math.atan2(k.y, k.x), d = aK - aQ;
    while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    var n = d <= 0 ? {x: u.y, y: -u.x} : {x: -u.y, y: u.x};
    kl.textContent = 'key';
    placeKey(pk, pg, u, n, L);
    /* d is normalised to -pi..pi above, so the arc is always the short way between the arrows and theta, its size, is at most 180 degrees */
    var r = 58, x0 = O.x + r * Math.cos(aQ), y0 = O.y - r * Math.sin(aQ), x1 = O.x + r * Math.cos(aK), y1 = O.y - r * Math.sin(aK);
    arc.setAttribute('d', 'M ' + x0 + ' ' + y0 + ' A ' + r + ' ' + r + ' 0 ' + (Math.abs(d) > Math.PI ? 1 : 0) + ' ' + (d > 0 ? 0 : 1) + ' ' + x1 + ' ' + y1);
    var am = aQ + d / 2; th.setAttribute('x', O.x + 44 * Math.cos(am)); th.setAttribute('y', O.y - 44 * Math.sin(am) + 5);
    th.style.display = Math.abs(d) < Math.PI / 9 ? 'none' : '';
    var s = q.x * k.x + q.y * k.y, c = s / (len(q) * L);
    setBar(bS, s / SMAX, s.toFixed(2).replace('-', '\u2212')); setBar(bC, c, c.toFixed(2).replace('-', '\u2212'));
    tip.setAttribute('aria-valuemin', '-180'); tip.setAttribute('aria-valuemax', '180'); tip.setAttribute('aria-valuenow', String(Math.round(Math.atan2(k.y, k.x) * 180 / Math.PI)));
    tip.setAttribute('aria-valuetext', 'key direction ' + Math.round(Math.atan2(k.y, k.x) * 180 / Math.PI) + ' degrees, from -180 to 180; angle between query and key ' + Math.round(Math.abs(d) * 180 / Math.PI) + ' degrees');
    sq.setAttribute('aria-valuemin', '1'); sq.setAttribute('aria-valuemax', '2'); sq.setAttribute('aria-valuenow', L.toFixed(1));
    sq.setAttribute('aria-valuetext', 'key length ' + L.toFixed(1) + ', from 1 to 2');
    out.textContent = 'Key length ' + L.toFixed(2) + '. Angle \u03b8 between query and key ' + Math.round(Math.abs(d) * 180 / Math.PI) + ' degrees. Score ' + s.toFixed(2).replace('-', '\u2212') + ', cosine ' + c.toFixed(2).replace('-', '\u2212') + '.';
  }
  function withLen(c){ var L = len(k); c = Math.max(KMIN, Math.min(KMAX, c)); return {x: k.x / L * c, y: k.y / L * c}; }
  function toV(ev){ var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; var m = root.getScreenCTM(); if (!m) return null; var p = pt.matrixTransform(m.inverse()); return {x: (p.x - O.x) / S, y: (O.y - p.y) / S}; }
  var mode = null, off = 0;
  function start(m){ return function(ev){ ev.preventDefault(); var v = toV(ev); mode = m;
    if (m === 'sq' && v) { var L = len(k); off = L - (v.x * k.x + v.y * k.y) / L; }
    if (ev.target.setPointerCapture) ev.target.setPointerCapture(ev.pointerId); }; }
  function move(ev){ if (!mode) return; var v = toV(ev); if (!v) return;
    if (mode === 'tip') { if (len(v) < 1e-6) return; var L = len(k), a = Math.atan2(v.y, v.x); k = {x: L * Math.cos(a), y: L * Math.sin(a)}; }
    else { var L0 = len(k); k = withLen((v.x * k.x + v.y * k.y) / L0 + off); }
    moved = true; draw(); }
  function end(){ mode = null; }
  tipHit.addEventListener('pointerdown', start('tip')); sqHit.addEventListener('pointerdown', start('sq'));
  [tipHit, sqHit].forEach(function(h){ h.addEventListener('pointermove', move); h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end); });
  tip.addEventListener('keydown', function(ev){ var L = len(k), a = Math.atan2(k.y, k.x); if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') a += Math.PI / 36; else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') a -= Math.PI / 36; else if (ev.key === 'Home') a = -Math.PI; else if (ev.key === 'End') a = Math.PI; else return; ev.preventDefault(); k = {x: L * Math.cos(a), y: L * Math.sin(a)}; moved = true; draw(); });
  sq.addEventListener('keydown', function(ev){ if (ev.key === 'Home') k = withLen(KMIN); else if (ev.key === 'End') k = withLen(KMAX); else { var s = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0); if (!s) return; k = withLen(len(k) + s * 0.1); } ev.preventDefault(); moved = true; draw(); });
  var resetBtn = document.getElementById('laQkReset');
  if (resetBtn) resetBtn.addEventListener('click', function(){ k = {x: 1, y: 0}; moved = false; draw(); });
  /* wtStep stages reuse existing states: rest key, stretched key, key turned onto the query */
  var qkDemo = document.getElementById('laQkDemo');
  if (qkDemo) qkDemo.wtStep = function(ordinal){
    var stages = [{x: 1, y: 0}, {x: 2, y: 0}, {x: Math.SQRT2, y: Math.SQRT2}];
    k = stages[Math.max(0, Math.min(stages.length - 1, Math.round(+ordinal) || 0))];
    moved = false; draw();
  };
  draw();
})();

/* Figure 5: drag the columns of a 2 by 2 matrix */
(function(){
  var svg = document.getElementById('laMatSvg'), out = document.getElementById('laMatOut'), demo = document.getElementById('laMatDemo');
  if (!svg || !demo) return;
  /* draw inside the 640 plate group so the old coordinates fill the plate */
  var root = svg.querySelector('g');
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, p){ var e = document.createElementNS(NS, t); for (var n in a) e.setAttribute(n, a[n]); (p || root).appendChild(e); return e; }
  /* 40 svg units per unit; each tip snaps to 0.25 and stays inside the panel with its ring, on its own range (see put), so Home and End reach the x ends from any state of the other column; the far corner of the cell may leave the panel at the extremes and the cell is clipped there; HIT is the touch radius (about 45 css px across at 360, where the svg is about 270 px wide) */
  var O = {x: 180, y: 180}, S = 40, XMAX = 4, YMIN = -3.5, YMAX = 4, HIT = 30, SNAP = 0.25;
  var rc = Math.cos(40 * Math.PI / 180), rs = Math.sin(40 * Math.PI / 180);
  /* starting matrices as columns: column 1 is (w11, w21), column 2 is (w12, w22) */
  var PRE = {gamma: [[2, 0], [0, 1]], rope: [[rc, rs], [-rs, rc]], lora: [[2, 1], [2, 1]]};
  var col = [PRE.gamma[0].slice(), PRE.gamma[1].slice()], moved = false;
  var BLUE = 'var(--fig-blue)', ORANGE = 'var(--fig-amber)', PURPLE = 'var(--fig-violet)', RED = 'var(--fig-rose)';
  var defs = el('defs', {}); var cp = el('clipPath', {id: 'laMatClip'}, defs); el('rect', {x: 10, y: 10, width: 340, height: 320, rx: 6}, cp);
  el('rect', {x: 10, y: 10, width: 340, height: 320, rx: 6, style: 'fill:var(--fig-panel);stroke:var(--fig-border)'});
  var g = el('g', {'clip-path': 'url(#laMatClip)'});
  var base = el('g', {}, g), grid = el('g', {}, g), top = el('g', {}, g);
  for (var i = -5; i <= 5; i++) {
    el('line', {x1: O.x + i * S, y1: 10, x2: O.x + i * S, y2: 330, style: 'stroke:var(--fig-grid);stroke-width:1px'}, base);
    el('line', {x1: 10, y1: O.y - i * S, x2: 350, y2: O.y - i * S, style: 'stroke:var(--fig-grid);stroke-width:1px'}, base);
  }
  el('path', {d: 'M ' + O.x + ' ' + O.y + ' L ' + (O.x + S) + ' ' + O.y + ' L ' + (O.x + S) + ' ' + (O.y - S) + ' L ' + O.x + ' ' + (O.y - S) + ' Z', style: 'fill:none;stroke:var(--fig-muted);stroke-width:1.4px;stroke-dasharray:4 4'}, base);
  /* moved grid: enough lines of each family to reach every corner of the panel (half-diagonal R units from O), drawn long and clipped;
     near a flat matrix the lines crowd together (spacing of one family is S |det| / |b| svg units), so every stride-th line is drawn,
     stride a power of two so drawn lines stay at least GAP apart; the lines the next stride will drop fade out first, so density never jumps */
  var gl = [], R = Math.sqrt(170 * 170 + 170 * 170) / S + 0.2, GAP = 10.5;
  function gline(j){ while (gl.length <= j) gl.push(el('line', {style: 'stroke:var(--fig-blue);stroke-width:1.2px;opacity:.32'}, grid)); return gl[j]; }
  var flatLine = el('line', {style: 'stroke:var(--fig-blue);stroke-width:2px;opacity:.5'}, grid);
  var sqP = el('path', {style: 'fill-opacity:.28;stroke-width:2px;stroke-linejoin:round'}, top);
  var dot = el('circle', {cx: O.x, cy: O.y, r: 4}, top);
  var arc = el('path', {style: 'fill:none;stroke-width:1.8px'}, top);
  function mkMarker5(id, color){ var m = el('marker', {id: id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 11, markerHeight: 11, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse'}, defs);
    el('path', {d: 'M 1 1.5 L 9 5 L 1 8.5 z', style: 'fill:' + color + ';stroke:none'}, m); }
  mkMarker5('f5-arr-blue', BLUE); mkMarker5('f5-arr-amber', ORANGE);
  mkMarker5('f5-arr-violet', PURPLE); mkMarker5('f5-arr-rose', RED);
  function arrow(color, mid){ return {l: el('line', {style: 'stroke:' + color + ';stroke-width:3px;stroke-linecap:round', 'marker-end': 'url(#' + mid + ')'}, top)}; }
  function P(v){ return {x: O.x + v[0] * S, y: O.y - v[1] * S}; }
  function setArrow(a, v){ var p = P(v), dx = p.x - O.x, dy = p.y - O.y, L = Math.sqrt(dx * dx + dy * dy);
    if (L < 14) { a.l.style.display = 'none'; return; }
    a.l.style.display = '';
    a.l.setAttribute('x1', O.x); a.l.setAttribute('y1', O.y); a.l.setAttribute('x2', p.x); a.l.setAttribute('y2', p.y); }
  var e1 = arrow(BLUE, 'f5-arr-blue'), e2 = arrow(ORANGE, 'f5-arr-amber');
  var lab = [el('text', {'text-anchor': 'middle', style: 'font-size:11.9px;font-weight:400;fill:' + BLUE + ';paint-order:stroke;stroke:var(--fig-panel);stroke-width:4px;stroke-linejoin:round'}, top),
             el('text', {'text-anchor': 'middle', style: 'font-size:11.9px;font-weight:400;fill:' + ORANGE + ';paint-order:stroke;stroke:var(--fig-panel);stroke-width:4px;stroke-linejoin:round'}, top)];
  /* tip rings (focusable, arrow keys move them) and, on top, transparent touch circles */
  var ring = [el('circle', {r: 9, tabindex: 0, role: 'slider', 'aria-label': 'Column 1 tip, w11 and w21. Arrow keys move it, Home and End jump it across to its ends', style: 'fill:' + BLUE + ';fill-opacity:.25;stroke:' + BLUE + ';stroke-width:2.5px;pointer-events:none'}),
              el('circle', {r: 9, tabindex: 0, role: 'slider', 'aria-label': 'Column 2 tip, w12 and w22. Arrow keys move it, Home and End jump it across to its ends', style: 'fill:' + ORANGE + ';fill-opacity:.25;stroke:' + ORANGE + ';stroke-width:2.5px;pointer-events:none'})];
  var hit = [el('circle', {r: HIT, 'class': 'hitc', 'aria-hidden': 'true', style: 'fill:var(--fig-ink);fill-opacity:0;pointer-events:all;cursor:grab'}), el('circle', {r: HIT, 'class': 'hitc', 'aria-hidden': 'true', style: 'fill:var(--fig-ink);fill-opacity:0;pointer-events:all;cursor:grab'})];
  /* a touch that starts on a tip never scrolls the page; anywhere else on the plot the page scrolls (pan-y) */
  hit.forEach(function(h){ h.addEventListener('touchstart', function(ev){ ev.preventDefault(); }, {passive: false}); });
  /* band under the plot: the area on the left, the state on the right */
  var areaT = el('text', {x: 20, y: 360, 'text-anchor': 'start', style: 'font-size:11.9px;font-weight:400'});
  var stateT = el('text', {x: 340, y: 360, 'text-anchor': 'end', style: 'font-size:11.9px;font-weight:400'});
  function segHits(b, x1, y1, x2, y2, pad){ for (var i = 0; i <= 48; i++) { var x = x1 + (x2 - x1) * i / 48, y = y1 + (y2 - y1) * i / 48;
      if (x > b.x - pad && x < b.x + b.width + pad && y > b.y - pad && y < b.y + b.height + pad) return true; } return false; }
  function boxHits(a, b, pad){ return a.x < b.x + b.width + pad && b.x < a.x + a.width + pad && a.y < b.y + b.height + pad && b.y < a.y + a.height + pad; }
  /* a label sits just outside its tip ring (outward along the column first, then turning to each side, then farther out), or beside its own
     arrow; every spot is pulled inside the panel, and the first that clears both arrows, both rings, the turn arc and the other label wins
     (otherwise the spot with the fewest clashes) */
  function inPoly(x, y, pts){ var c = false; for (var i = 0, k = pts.length - 1; i < pts.length; k = i++) { var a = pts[i], b = pts[k];
      if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; }
  /* the shaded cell counts as half a clash, so a label leaves it when it can (its halo would cut a thin cell) but an arrow or ring clash weighs more */
  function polyHits(b, pts, pad){ for (var i = 0; i < pts.length; i++) { var a = pts[i], c = pts[(i + 1) % pts.length]; if (segHits(b, a.x, a.y, c.x, c.y, pad)) return true; }
    return inPoly(b.x + b.width / 2, b.y + b.height / 2, pts); }
  function placeLabel(t, j, tips, avoid){
    var p = tips[j], dx = p.x - O.x, dy = p.y - O.y, L = Math.sqrt(dx * dx + dy * dy), a0 = L > 1 ? Math.atan2(dy, dx) : 0;
    t.setAttribute('x', 0); t.setAttribute('y', 0); var bb = t.getBBox(), hw = bb.width / 2, hh = bb.height / 2, cand = [], best = null, bestN = 1e9;
    var turns = [0, 0.785, -0.785, 1.571, -1.571, 2.356, -2.356, 3.142];
    [14, 30].forEach(function(gap){ turns.forEach(function(tn){ var a = a0 + tn, ux = Math.cos(a), uy = Math.sin(a), d = gap + Math.abs(ux) * hw + Math.abs(uy) * hh; cand.push([p.x + d * ux, p.y + d * uy]); }); });
    if (L > 30) [0.75, 0.55, 0.35].forEach(function(f){ [1, -1].forEach(function(sg){ var nx = -dy / L * sg, ny = dx / L * sg, off = 8 + Math.abs(nx) * hw + Math.abs(ny) * hh; cand.push([O.x + dx * f + off * nx, O.y + dy * f + off * ny]); }); });
    for (var i = 0; i < cand.length; i++) {
      var cx = Math.max(14 + hw, Math.min(346 - hw, cand[i][0])), cy = Math.max(14 + hh, Math.min(326 - hh, cand[i][1]));
      var b = {x: cx - hw, y: cy - hh, width: 2 * hw, height: 2 * hh}, nb = 0;
      for (var k = 0; k < 2; k++) { if (segHits(b, O.x, O.y, tips[k].x, tips[k].y, 3)) nb++; if (boxHits(b, {x: tips[k].x - 10, y: tips[k].y - 10, width: 20, height: 20}, 2)) nb++; }
      for (k = 0; k < avoid.length; k++) if (boxHits(b, avoid[k], 2)) nb++;
      if (cellPts && polyHits(b, cellPts, 3)) nb += 0.5;
      if (nb < bestN) { bestN = nb; best = [cx, cy]; }
      if (!nb) break;
    }
    t.setAttribute('x', best[0] - (bb.x + hw)); t.setAttribute('y', best[1] - (bb.y + hh));
    return t.getBBox();
  }
  function trim(x, n){ var s = (Math.abs(x) < 0.5 * Math.pow(10, -n) ? 0 : x).toFixed(n); if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s === '-0' ? '0' : s.replace('-', '\u2212'); }
  function onGrid(x){ return Math.abs(x * 4 - Math.round(x * 4)) < 1e-9; }
  function same(a, b){ return Math.abs(a[0][0] - b[0][0]) + Math.abs(a[0][1] - b[0][1]) + Math.abs(a[1][0] - b[1][0]) + Math.abs(a[1][1] - b[1][1]) < 1e-9; }
  var cellPts = null;
  function draw(){
    var c1 = col[0], c2 = col[1], c3 = [c1[0] + c2[0], c1[1] + c2[1]], det = c1[0] * c2[1] - c2[0] * c1[1], n = 0;
    var lc1 = Math.sqrt(c1[0] * c1[0] + c1[1] * c1[1]), lc2 = Math.sqrt(c2[0] * c2[0] + c2[1] * c2[1]), flat = Math.abs(det) < 0.005;
    flatLine.style.display = 'none';
    if (flat) {
      /* the whole plane lands on the line of the longer column (or on the origin when both are 0) */
      var dv = lc1 >= lc2 ? c1 : c2, ld = Math.max(lc1, lc2);
      if (ld > 1e-9) { var f0 = P([-(R + 1) * dv[0] / ld, -(R + 1) * dv[1] / ld]), f1 = P([(R + 1) * dv[0] / ld, (R + 1) * dv[1] / ld]);
        flatLine.setAttribute('x1', f0.x); flatLine.setAttribute('y1', f0.y); flatLine.setAttribute('x2', f1.x); flatLine.setAttribute('y2', f1.y); flatLine.style.display = ''; }
    } else {
      /* family 1: the moved line x = i is i*c1 + s*c2; family 2: y = i is s*c1 + i*c2;
         two families at almost the same angle cross in long thin diamonds and band, so family 2 fades smoothly
         from full at 14 degrees apart to gone at 5 degrees (drags reach every angle, not only the old LoRA path) */
      var ang = Math.asin(Math.min(1, Math.abs(det) / (lc1 * lc2))) * 180 / Math.PI;
      var u = Math.max(0, Math.min(1, (ang - 5) / (14 - 5))), o2 = u * u * (3 - 2 * u);
      (o2 < 0.001 ? [[c1, c2]] : [[c1, c2], [c2, c1]]).forEach(function(f, fi){
        var a = f[0], b = f[1], bb = b[0] * b[0] + b[1] * b[1], lb = Math.sqrt(bb);
        var reach = R * lb / Math.abs(det), sp = S * Math.abs(det) / lb;
        var stride = sp >= GAP ? 1 : Math.pow(2, Math.ceil(Math.log(GAP / sp) / Math.LN2 - 1e-9)), half = stride / 2;
        var fo = stride > 1 ? Math.pow(Math.max(0, Math.min(1, (half * sp - GAP / 2) / (GAP / 2))), 2) : 0;
        /* very close to flat the spacing halves with small moves; any integer stride k keeps the drawn spacing near GAP with no fading lines,
           and just under sp = GAP / 3.75 it equals the power-of-two stride 4 with no visible half lines, so the switch is seamless */
        if (sp < GAP / 3.75) { stride = Math.max(1, Math.round(GAP / sp)); fo = 0; }
        var step = fo > 0.001 ? half : stride, K = Math.ceil(reach / step);
        for (var m = -K; m <= K; m++) {
          var i = m * step, op = (i % stride !== 0 ? fo : 1) * (fi ? o2 : 1), s0 = -i * (a[0] * b[0] + a[1] * b[1]) / bb, h = (R + 0.5) / lb;
          var p0 = P([i * a[0] + (s0 - h) * b[0], i * a[1] + (s0 - h) * b[1]]), p1 = P([i * a[0] + (s0 + h) * b[0], i * a[1] + (s0 + h) * b[1]]), ln = gline(n++);
          ln.setAttribute('x1', p0.x); ln.setAttribute('y1', p0.y); ln.setAttribute('x2', p1.x); ln.setAttribute('y2', p1.y); ln.style.display = ''; ln.style.strokeOpacity = op < 1 ? op : '';
        }
      });
    }
    for (var z = n; z < gl.length; z++) gl[z].style.display = 'none';
    /* the shaded cell keeps a minimum drawn width near flat (W' = W + 2.2 exp(-W / 2.2) svg units, only under 8), measured across the longer
       diagonal: c1 + c2 when the columns point the same way (corners c1 and c2 move apart), c1 - c2 when they point apart (corners 0 and c1 + c2
       move apart, by under 1.1 svg units); at det 0 it is the line */
    var q = [[0, 0], c1, c3, c2], dd = [c1[0] - c2[0], c1[1] - c2[1]], L3 = Math.sqrt(c3[0] * c3[0] + c3[1] * c3[1]), Ld = Math.sqrt(dd[0] * dd[0] + dd[1] * dd[1]);
    var useSum = L3 >= Ld, LL = useSum ? L3 : Ld, Wc = flat || LL < 1e-9 ? 0 : 2 * Math.abs(det) * S / LL;
    if (Wc > 0 && Wc < 8) {
      var dir = useSum ? c3 : dd, nx = -dir[1] / LL, ny = dir[0] / LL, ex = 2.2 * Math.exp(-Wc / 2.2) / Wc;
      var o = useSum ? [0, 0] : c1, mv = useSum ? [1, 3] : [0, 2];
      mv.forEach(function(j){ var off = ((q[j][0] - o[0]) * nx + (q[j][1] - o[1]) * ny) * ex; q[j] = [q[j][0] + off * nx, q[j][1] + off * ny]; });
    }
    var flip = !flat && det < 0, cc = flip ? RED : PURPLE;
    cellPts = q.map(P);
    sqP.setAttribute('d', 'M ' + cellPts.map(function(p){ return p.x + ' ' + p.y; }).join(' L ') + ' Z');
    sqP.style.fill = cc; sqP.style.stroke = cc;
    dot.style.display = flat && lc1 < 1e-9 && lc2 < 1e-9 ? '' : 'none'; dot.style.fill = PURPLE;
    /* the turn from column 1 to column 2, counterclockwise when det > 0 and clockwise when det < 0 */
    var a1 = Math.atan2(c1[1], c1[0]), a2 = Math.atan2(c2[1], c2[0]), delta = flat ? 0 : Math.acos(Math.max(-1, Math.min(1, (c1[0] * c2[0] + c1[1] * c2[1]) / (lc1 * lc2))));
    var showArc = !flat && lc1 >= 0.75 && lc2 >= 0.75 && delta > 12 * Math.PI / 180, arcBox = null;
    arc.style.display = showArc ? '' : 'none';
    if (showArc) {
      var r = 24, sg = det > 0 ? 1 : -1, ae = a1 + sg * (delta - 8 / r), x0 = O.x + r * Math.cos(a1), y0 = O.y - r * Math.sin(a1), x1 = O.x + r * Math.cos(ae), y1 = O.y - r * Math.sin(ae);
      arc.setAttribute('d', 'M ' + x0 + ' ' + y0 + ' A ' + r + ' ' + r + ' 0 0 ' + (sg > 0 ? 0 : 1) + ' ' + x1 + ' ' + y1);
      arc.setAttribute('marker-end', 'url(#' + (flip ? 'f5-arr-rose' : 'f5-arr-violet') + ')');
      arc.style.stroke = cc; arcBox = {x: O.x - r - 4, y: O.y - r - 4, width: 2 * r + 8, height: 2 * r + 8};
    }
    setArrow(e1, c1); setArrow(e2, c2);
    var tips = [P(c1), P(c2)], both = Math.abs(c1[0] - c2[0]) + Math.abs(c1[1] - c2[1]) < 1e-9;
    for (var j = 0; j < 2; j++) { ring[j].setAttribute('cx', tips[j].x); ring[j].setAttribute('cy', tips[j].y); hit[j].setAttribute('cx', tips[j].x); hit[j].setAttribute('cy', tips[j].y); }
    var avoid = arcBox ? [arcBox] : [];
    if (both) { lab[0].style.display = 'none'; lab[1].style.display = ''; lab[1].textContent = 'both columns'; placeLabel(lab[1], 1, tips, avoid); }
    else { lab[0].style.display = lab[1].style.display = ''; lab[0].textContent = 'column 1'; lab[1].textContent = 'column 2';
      avoid.push(placeLabel(lab[0], 0, tips, avoid)); placeLabel(lab[1], 1, tips, avoid); }
    var exact = [c1[0], c1[1], c2[0], c2[1]].every(onGrid), D = flat ? 0 : det;
    function fd(x){ return exact ? trim(x, 4) : (Math.abs(x) < 0.1 ? trim(x, 3) : trim(x, 2)); }
    areaT.textContent = 'determinant ' + fd(D); areaT.style.fill = cc;
    ring[0].setAttribute('aria-valuemin', '-4.04'); ring[0].setAttribute('aria-valuemax', '4.04'); ring[0].setAttribute('aria-valuenow', (c1[0] + c1[1] / 100).toFixed(4));
    ring[0].setAttribute('aria-valuetext', 'column 1 at x ' + trim(c1[0], 2) + ', y ' + trim(c1[1], 2) + ', x from minus 4 to 4, y from minus 3.5 to 4');
    ring[1].setAttribute('aria-valuemin', '-4.04'); ring[1].setAttribute('aria-valuemax', '4.04'); ring[1].setAttribute('aria-valuenow', (c2[0] + c2[1] / 100).toFixed(4));
    ring[1].setAttribute('aria-valuetext', 'column 2 at x ' + trim(c2[0], 2) + ', y ' + trim(c2[1], 2) + ', x from minus 4 to 4, y from minus 3.5 to 4');
    stateT.textContent = flat ? 'no inverse' : (flip ? 'mirrored' : ''); stateT.style.fill = flip ? RED : 'var(--fig-ink)';
    var isP = function(k){ return same(col, PRE[k]); }, msg;
    if (flat && lc1 < 1e-9 && lc2 < 1e-9) msg = 'The plane lands on one point, so no inverse can undo it.';
    else if (flat && isP('lora')) msg = 'The update alone flattens the plane onto a line, so it has no inverse.';
    else if (flat) msg = 'The plane lands on one line, so no inverse can undo it.';
    else if (isP('rope')) msg = 'A turn keeps every area the same size.';
    else if (Math.abs(det) > 1) msg = 'Every area grows by the same factor, the size of the determinant' + (flip ? ', and the plane is mirrored.' : '.');
    else if (Math.abs(det) < 1) msg = 'Every area shrinks by the same factor, the size of the determinant' + (flip ? ', and the plane is mirrored.' : '.');
    else msg = 'Every area keeps the same size' + (flip ? ', and the plane is mirrored.' : '.');
    out.textContent = 'Determinant ' + fd(D) + '. ' + msg;
    Array.prototype.forEach.call(btns, function(x){ var on = isP(x.getAttribute('data-m')); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  /* each tip moves on its own range, x -XMAX..XMAX and y YMIN..YMAX, snapped to the grid, whatever the other column holds,
     so Home and End always land on the x ends and the arrows always reach the y ends; at the extremes the far corner
     c1 + c2 leaves the panel and the shaded cell is clipped at the panel edge, while both tips and rings stay on it */
  function put(j, x, y){ var v = col[j].slice();
    if (x !== null) v[0] = Math.max(-XMAX, Math.min(XMAX, Math.round(x / SNAP) * SNAP));
    if (y !== null) v[1] = Math.max(YMIN, Math.min(YMAX, Math.round(y / SNAP) * SNAP));
    return v; }
  function toV(ev){ var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; var m = root.getScreenCTM(); if (!m) return null; var p = pt.matrixTransform(m.inverse()); return {x: (p.x - O.x) / S, y: (O.y - p.y) / S}; }
  var drag = -1;
  function down(ev){ ev.preventDefault(); var v = toV(ev); if (!v) return;
    /* the nearer tip moves; when the tips sit on one point, column 2 (drawn on top) moves */
    var d0 = Math.pow(v.x - col[0][0], 2) + Math.pow(v.y - col[0][1], 2), d1 = Math.pow(v.x - col[1][0], 2) + Math.pow(v.y - col[1][1], 2);
    drag = d0 < d1 - 1e-9 ? 0 : 1;
    if (ev.target.setPointerCapture) ev.target.setPointerCapture(ev.pointerId); }
  function move(ev){ if (drag < 0) return; var v = toV(ev); if (!v) return;
    var nv = put(drag, v.x, v.y);
    if (nv[0] === col[drag][0] && nv[1] === col[drag][1] && moved) return;
    col[drag] = nv; moved = true; draw(); }
  function up(){ drag = -1; }
  hit.forEach(function(h){ h.addEventListener('pointerdown', down); h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up); });
  ring.forEach(function(rg, j){ rg.addEventListener('keydown', function(ev){
    var dx = ev.key === 'ArrowRight' ? 1 : (ev.key === 'ArrowLeft' ? -1 : 0), dy = ev.key === 'ArrowUp' ? 1 : (ev.key === 'ArrowDown' ? -1 : 0);
    if (!dx && !dy && ev.key !== 'Home' && ev.key !== 'End') return; ev.preventDefault();
    /* only the axis the key moves is snapped, so an off-grid start keeps its other coordinate;
       Home and End jump across to the x ends, minus 4 and 4, keeping y, from any state of the other column */
    if (ev.key === 'Home') col[j] = put(j, -XMAX, null);
    else if (ev.key === 'End') col[j] = put(j, XMAX, null);
    else col[j] = put(j, dx ? col[j][0] + dx * SNAP : null, dy ? col[j][1] + dy * SNAP : null);
    moved = true; draw(); }); });
  var btns = demo.querySelectorAll('.seg button');
  var matReset = document.getElementById('laMatReset');
  if (matReset) matReset.addEventListener('click', function(){ var m = PRE.gamma; col = [m[0].slice(), m[1].slice()]; draw(); });
  Array.prototype.forEach.call(btns, function(b){ b.addEventListener('click', function(){
    var m = PRE[b.getAttribute('data-m')]; col = [m[0].slice(), m[1].slice()]; draw(); }); });
  /* wtStep stages are the three existing starts: LayerNorm, RoPE turn, LoRA update */
  demo.wtStep = function(ordinal){
    var starts = [PRE.gamma, PRE.rope, PRE.lora];
    var m = starts[Math.max(0, Math.min(starts.length - 1, Math.round(+ordinal) || 0))];
    col = [m[0].slice(), m[1].slice()]; moved = false; draw();
  };
  draw();
})();
