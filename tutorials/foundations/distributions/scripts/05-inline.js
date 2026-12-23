
/* Figure 7 "Draw many": drag dividers to set the chances; draws drop u on the strip and tally. No digits.
   MIN is the smallest chance a divider leaves either neighbour, so every divider moves both ways at rest;
   a press or drag that changes nothing never recounts. Markers start below the word labels. */
(function(){
  var svg = document.getElementById('dtSvg'); if (!svg) return;
  function plate(svgEl, id, W, H2) { var defs = SD.el('defs', {}, svgEl), grad = SD.el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); SD.el('stop', { offset: '0%', style: 'stop-color:var(--fig-bg)' }, grad); SD.el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' }, grad); var mk = SD.el('marker', { id: id.replace('plate', 'arr'), viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs); SD.el('path', { d: 'M 1 1.5 L 9 5 L 1 8.5 z', style: 'fill:var(--fig-violet);stroke:none' }, mk); SD.el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' }, svgEl); return SD.el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }, svgEl); }
  var root = plate(svg, 'f7-plate', 340, 513);
  var W = ["mat", "floor", "sofa", "rug", "bed"], P = [0.41,0.25,0.16,0.11,0.07].slice();
  var BLUE = 'var(--fig-blue)', PU = 'var(--fig-violet)', INK = 'var(--fig-ink)';
  var X0 = 20, L = 300, SY = 196, SH = 30, BY = 132, BH = 104, SC = BH / 0.6, MIN = 0.03, CAP = 0.6;
  var cx = W.map(function(w, i){ return 50 + i * 60; });
  var rnd = SD.rng(7), counts = [0,0,0,0,0], total = 0, queue = 0, raf = 0, last = 0, markers = [];
  SD.el('line', {x1: 18, y1: BY, x2: 322, y2: BY, style: 'stroke:var(--fig-muted);stroke-width:1.5px'}, root);
  var fill = [], tally = [];
  W.forEach(function(w, i){
    fill.push(SD.el('rect', {x: cx[i] - 20, width: 18, style: 'fill:' + BLUE + ';opacity:.85'}, root));
    tally.push(SD.el('rect', {x: cx[i] + 2, width: 18, style: 'fill:none;stroke:' + INK + ';stroke-width:2.5px'}, root));
    SD.txt(w, {x: cx[i], y: BY + 18, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:var(--fig-ink)'}, root);
  });
  SD.txt('chance', {x: 8, y: 14, style: 'font-size:11.5px;font-weight:400;fill:' + BLUE}, root);
  SD.txt('share of draws', {x: 332, y: 14, 'text-anchor': 'end', style: 'font-size:11.5px;font-weight:400;fill:' + INK}, root);
  var segG = SD.el('g', {}, root), mkG = SD.el('g', {}, root), hG = SD.el('g', {}, root);
  var segs = W.map(function(w, i){ return SD.el('rect', {y: SY, height: SH, 'class': 'dt-seg', style: 'fill:' + BLUE + ';opacity:' + (0.95 - i * 0.15) + ';stroke:var(--fig-bg);stroke-width:1.5px'}, segG); });
  var handles = [0,1,2,3].map(function(i){ var h = SD.el('g', {'class': 'tl-handle', style: 'touch-action:none', tabindex: '0', role: 'slider',
    'aria-label': 'Divider between ' + W[i] + ' and ' + W[i + 1] + ', chance boundary. Arrow keys move it, Home and End jump to its ends.',
    'aria-valuemin': '0', 'aria-valuemax': '100'}, hG); SD.el('rect', {x: -11, y: SY - 6, width: 22, height: SH + 26, style: 'fill:transparent'}, h); SD.el('line', {x1: 0, y1: SY - 4, x2: 0, y2: SY + SH + 4, style: 'stroke:' + INK + ';stroke-width:3px'}, h); SD.el('circle', {cx: 0, cy: SY + SH + 12, r: 8, style: 'fill:var(--fig-panel);stroke:' + INK + ';stroke-width:2.5px'}, h); return h; });
  SD.txt('drag a divider', {x: 170, y: SY + SH + 34, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:400;fill:var(--fig-muted)'}, root);
  function ends(){ var e = [], a = 0; P.forEach(function(p){ a += p; e.push(a); }); return e; }
  function draw(){
    var e = ends();
    W.forEach(function(w, i){
      var h = Math.min(P[i], 0.62) * SC; fill[i].setAttribute('y', BY - h); fill[i].setAttribute('height', Math.max(h, 0.5));
      var t = total ? Math.min(counts[i] / total, 0.62) * SC : 0; tally[i].setAttribute('y', BY - t); tally[i].setAttribute('height', Math.max(t, 0.5));
      tally[i].style.display = total ? '' : 'none';
      var a = i ? e[i - 1] : 0; segs[i].setAttribute('x', X0 + a * L); segs[i].setAttribute('width', P[i] * L);
    });
    handles.forEach(function(h, i){ h.setAttribute('transform', 'translate(' + (X0 + e[i] * L) + ',0)');
      var a0 = i ? e[i - 1] : 0, pair0 = P[i] + P[i + 1];
      h.setAttribute('aria-valuemin', Math.round((a0 + Math.max(MIN, pair0 - CAP)) * 100));
      h.setAttribute('aria-valuemax', Math.round((a0 + Math.min(pair0 - MIN, CAP)) * 100));
      h.setAttribute('aria-valuenow', Math.round(e[i] * 100));
      h.setAttribute('aria-valuetext', W[i] + ' chance ' + Math.round(P[i] * 100) + ' percent, ' + W[i + 1] + ' chance ' + Math.round(P[i + 1] * 100) + ' percent'); });
    var read = document.getElementById('dtRead');
    if (read) read.textContent = total.toLocaleString('en-US') + ' draws counted. ' + W.map(function(w, i){
      var share = total ? Math.round(counts[i] / total * 100) : 0;
      return w + ' chance ' + Math.round(P[i] * 100) + '%, share ' + share + '% (' + counts[i].toLocaleString('en-US') + ')';
    }).join('; ') + '.';
  }
  function pick(u){ var e = ends(), k = 0; while (k < 4 && e[k] < u) k++; return k; }
  function one(animated){
    var u = rnd(), k = pick(u); counts[k]++; total++;
    if (animated) { var x = X0 + u * L, m = SD.el('line', {style: 'stroke:' + PU + ';stroke-width:2.5px', 'marker-end': 'url(#f7-arr)'}, mkG); markers.push({el: m, x: x, t: performance.now()}); if (markers.length > 6) { var o = markers.shift(); mkG.removeChild(o.el); } }
  }
  function frame(t){
    last = t; raf = 0;
    if (queue > 0) { var n = Math.min(queue, Math.max(60, Math.floor(total / 10))); for (var i = 0; i < n; i++) one(true); queue -= n; }
    markers.forEach(function(m){ var a = Math.min(1, (t - m.t) / 380), y = SY - 30 + 29 * a * a; m.el.setAttribute('x1', m.x); m.el.setAttribute('x2', m.x); m.el.setAttribute('y1', y - 14); m.el.setAttribute('y2', y); m.el.style.opacity = a < 1 ? 1 : Math.max(0, 1 - (t - m.t - 380) / 500); });
    draw();
    var busy = queue > 0 || markers.some(function(m){ return t - m.t < 900; });
    if (busy) raf = requestAnimationFrame(frame);
  }
  function kick(){ if (!raf || performance.now() - last > 500) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } }
  function burst(n){ if (SD.reduced()) { for (var i = 0; i < n; i++) one(false); draw(); return; } queue += n; kick(); }
  document.getElementById('dtOne').addEventListener('click', function(){ burst(1); });
  document.getElementById('dtMany').addEventListener('click', function(){ burst(1500); });
  var drag = -1, dragStart = null;
  function vx(evt){ var b = svg.getBoundingClientRect(); return ((evt.clientX - b.left) / b.width * 640 - 20) * 340 / 600; }
  handles.forEach(function(h, i){
    h.addEventListener('pointerdown', function(e){ drag = i; dragStart = {p: P.slice(), counts: counts.slice(), total: total}; queue = 0; counts = [0,0,0,0,0]; total = 0; svg.setPointerCapture(e.pointerId); e.preventDefault(); draw(); });
    h.addEventListener('touchstart', function(e){ e.preventDefault(); }, {passive: false});
  });
  svg.addEventListener('pointermove', function(e){
    if (drag < 0) return;
    var e0 = ends(), a = drag ? e0[drag - 1] : 0, pair = P[drag] + P[drag + 1];
    var lo = Math.max(a + MIN, a + pair - CAP), hi = Math.min(a + pair - MIN, a + CAP);
    var u = Math.max(lo, Math.min(hi, (vx(e) - X0) / L));
    P[drag] = u - a; P[drag + 1] = pair - P[drag]; draw();
  });
  function up(){ if (drag < 0) return; var moved = dragStart && P.some(function(p, i){ return p !== dragStart.p[i]; });
    if (!moved && dragStart) { counts = dragStart.counts; total = dragStart.total; }
    drag = -1; dragStart = null; if (moved) burst(1500); else draw(); }
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  handles.forEach(function(h, i){
    h.addEventListener('keydown', function(ev){
      var step = ev.shiftKey ? 0.05 : 0.01, d = 0;
      if (ev.key === 'ArrowLeft') d = -step; else if (ev.key === 'ArrowRight') d = step;
      else if (ev.key !== 'Home' && ev.key !== 'End') return;
      ev.preventDefault();
      var pair = P[i] + P[i + 1];
      var lo = Math.max(MIN, pair - CAP), hi = Math.min(pair - MIN, CAP);
      var next = ev.key === 'Home' ? lo : ev.key === 'End' ? hi : Math.max(lo, Math.min(hi, P[i] + d));
      if (next === P[i]) return;
      P[i] = next; P[i + 1] = pair - P[i];
      counts = [0,0,0,0,0]; total = 0; queue = 0;
      for (var n = 0; n < 1500; n++) one(false);
      draw();
    });
  });
  /* Narration steps, idempotent and clamped, deterministic from the fixed seed:
     0 starting chances with 1,500 draws, 1 one more draw, 2 3,000 draws,
     3 the first divider moved so floor leads, recounted with 1,500 draws.
     Repeating an ordinal rebuilds the same counts, so nothing drifts. */
  var dtDemoEl = document.getElementById('dtDemo');
  if (dtDemoEl) dtDemoEl.wtStep = function (ordinal) {
    var n = Number(ordinal);
    if (!isFinite(n)) return;
    var stages = [
      { p: [0.41, 0.25, 0.16, 0.11, 0.07], draws: 1500 },
      { p: [0.41, 0.25, 0.16, 0.11, 0.07], draws: 1501 },
      { p: [0.41, 0.25, 0.16, 0.11, 0.07], draws: 3000 },
      { p: [0.25, 0.41, 0.16, 0.11, 0.07], draws: 1500 }
    ];
    var st = stages[Math.max(0, Math.min(stages.length - 1, Math.round(n)))];
    P = st.p.slice();
    rnd = SD.rng(7); counts = [0, 0, 0, 0, 0]; total = 0; queue = 0;
    markers.forEach(function(m){ if (m.el.parentNode) m.el.parentNode.removeChild(m.el); });
    markers = [];
    for (var i = 0; i < st.draws; i++) one(false);
    draw();
  };
  for (var i = 0; i < 1500; i++) one(false);
  draw();
})();
