
/* Figure 8 "Distance in the cloud's own units". Long axis a and tilt from the purple handle, short axis fixed.
   Plain distance |p|; cloud distance r = sqrt(p' Sigma^-1 p). Bars only, no digits. */
(function(){
  var svg = document.getElementById('gcSvg'); if (!svg) return;
  function plate(svgEl, id, W, H2) { var defs = SD.el('defs', {}, svgEl), grad = SD.el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); SD.el('stop', { offset: '0%', style: 'stop-color:var(--fig-bg)' }, grad); SD.el('stop', { offset: '100%', style: 'stop-color:var(--fig-bg)' }, grad); SD.el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-border);stroke-width:1.2' }, svgEl); return SD.el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }, svgEl); }
  var root = plate(svg, 'f8-plate', 340, 640);
  var BLUE = 'var(--fig-blue)', OR = 'var(--fig-amber)', PU = 'var(--fig-violet)', TEAL = 'var(--fig-teal)', INK = 'var(--fig-ink)';
  var CX = 170, CY = 136, U = 26, B = 0.45, A = 1.8, TH = Math.PI / 4, P = [-0.85, 0.75];
  var PX0 = 4, PY0 = 4, PW = 332, PH = 264;
  var rnd = SD.rng(11), Z = [];
  function gauss(){ var a = rnd() || 1e-9, b = rnd(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); }
  for (var i = 0; i < 260; i++) Z.push([gauss(), gauss()]);
  SD.el('rect', {x: PX0, y: PY0, width: PW, height: PH, style: 'fill:var(--fig-panel);stroke:var(--fig-grid)'}, root);
  var cp = SD.el('clipPath', {id: 'f8-clip'}, SD.el('defs', {}, svg)); SD.el('rect', {x: PX0, y: PY0, width: PW, height: PH}, cp);
  var g = SD.el('g', {id: 'fig-8-cloud', 'clip-path': 'url(#f8-clip)'}, root);
  var dots = Z.map(function(){ return SD.el('circle', {r: 2.2, style: 'fill:' + BLUE + ';opacity:.32'}, g); });
  var rings = [1, 2].map(function(k){ return SD.el('ellipse', {style: 'fill:none;stroke:' + TEAL + ';stroke-width:1.2px;opacity:' + (0.75 - k * 0.15) + ';stroke-dasharray:5 4'}, g); });
  var plain = SD.el('circle', {style: 'fill:none;stroke:var(--fig-muted);stroke-width:2.5px'}, g);
  var cloud = SD.el('ellipse', {style: 'fill:none;stroke:' + TEAL + ';stroke-width:3px'}, g);
  var axl = SD.el('line', {style: 'stroke:' + PU + ';stroke-width:2px'}, g);
  SD.el('circle', {cx: CX, cy: CY, r: 3.5, style: 'fill:' + INK}, g);
  var ax = SD.el('g', {id: 'fig-8-handle', 'class': 'gc-ax tl-handle', style: 'touch-action:none;cursor:grab', tabindex: '0', role: 'slider',
    'aria-label': 'Purple handle, cloud long axis and tilt. Left and right arrows tilt, up and down arrows stretch, Home and End jump the long axis to its ends.',
    'aria-valuemin': '0.7', 'aria-valuemax': '2.4'}, root);
  SD.el('circle', {r: 16, style: 'fill:transparent'}, ax); SD.el('circle', {r: 8, style: 'fill:var(--fig-panel);stroke:' + PU + ';stroke-width:3px'}, ax);
  var tp = SD.el('g', {id: 'fig-8-test-point', 'class': 'gc-tp tl-handle', style: 'touch-action:none;cursor:grab', tabindex: '0', role: 'slider',
    'aria-label': 'Orange test point. Arrow keys move it across and up, Home and End jump it across to its ends.',
    'aria-valuemin': '-3', 'aria-valuemax': '3'}, root);
  SD.el('circle', {r: 16, style: 'fill:transparent'}, tp); SD.el('circle', {r: 7, style: 'fill:' + OR + ';stroke:var(--fig-bg);stroke-width:2px'}, tp);
  SD.txt('plain distance', {id: 'fig-8-plain-distance', x: 4, y: 296, style: 'font-size:11.5px;font-weight:400;fill:var(--fig-muted)'}, root);
  SD.txt('cloud distance', {id: 'fig-8-cloud-distance', x: 4, y: 326, style: 'font-size:11.5px;font-weight:400;fill:' + TEAL}, root);
  var bp = SD.el('rect', {id: 'fig-8-plain-bar', x: 112, y: 284, height: 16, 'class': 'gc-bar', style: 'fill:var(--fig-muted)'}, root);
  var bc = SD.el('rect', {id: 'fig-8-cloud-bar', x: 112, y: 314, height: 16, 'class': 'gc-bar', style: 'fill:' + TEAL}, root);
  var BU = 34, BMAX = 222;
  /* the test point is clamped well inside the plot, across -3 to 3 and up -2.4 to 2.4,
     so the dot and its rings stay in the cloud picture instead of clipping at the frame */
  function clampP(q){ return [Math.max(-3, Math.min(3, q[0])), Math.max(-2.4, Math.min(2.4, q[1]))]; }
  /* tilt is clamped to -80 to 80 degrees, where the long axis reading stays intuitive */
  function clampTH(){ var lim = 80 * Math.PI / 180; TH = Math.max(-lim, Math.min(lim, TH)); }
  function sx(x){ return CX + x * U; } function sy(y){ return CY - y * U; }
  function draw(){
    TH = Math.atan2(Math.sin(TH), Math.cos(TH)); clampTH();
    var c = Math.cos(TH), s = Math.sin(TH), deg = -TH * 180 / Math.PI;
    Z.forEach(function(z, i){ var x = A * z[0] * c - B * z[1] * s, y = A * z[0] * s + B * z[1] * c; dots[i].setAttribute('cx', sx(x).toFixed(1)); dots[i].setAttribute('cy', sy(y).toFixed(1)); });
    rings.forEach(function(e, k){ e.setAttribute('cx', CX); e.setAttribute('cy', CY); e.setAttribute('rx', (k + 1) * A * U); e.setAttribute('ry', (k + 1) * B * U); e.setAttribute('transform', 'rotate(' + deg + ' ' + CX + ' ' + CY + ')'); });
    var hx = sx(2 * A * c), hy = sy(2 * A * s);
    axl.setAttribute('x1', CX); axl.setAttribute('y1', CY); axl.setAttribute('x2', hx); axl.setAttribute('y2', hy);
    ax.setAttribute('transform', 'translate(' + hx + ',' + hy + ')');
    var along = P[0] * c + P[1] * s, across = -P[0] * s + P[1] * c;
    var r = Math.sqrt(along * along / (A * A) + across * across / (B * B)), d = Math.hypot(P[0], P[1]);
    plain.setAttribute('cx', CX); plain.setAttribute('cy', CY); plain.setAttribute('r', d * U);
    cloud.setAttribute('cx', CX); cloud.setAttribute('cy', CY); cloud.setAttribute('rx', r * A * U); cloud.setAttribute('ry', r * B * U); cloud.setAttribute('transform', 'rotate(' + deg + ' ' + CX + ' ' + CY + ')');
    tp.setAttribute('transform', 'translate(' + sx(P[0]) + ',' + sy(P[1]) + ')');
    var k = Math.min(BU, BMAX / Math.max(d, r, 1e-9));
    bp.setAttribute('width', Math.max(2, d * k)); bc.setAttribute('width', Math.max(2, r * k));
    ax.setAttribute('aria-valuenow', A.toFixed(2));
    ax.setAttribute('aria-valuetext', 'long axis ' + A.toFixed(2) + ', tilt ' + Math.round(TH * 180 / Math.PI) + ' degrees');
    tp.setAttribute('aria-valuenow', P[0].toFixed(2));
    tp.setAttribute('aria-valuetext', 'test point across ' + P[0].toFixed(2) + ', up ' + P[1].toFixed(2) +
      ', plain distance ' + d.toFixed(2) + ', cloud distance ' + r.toFixed(2));
    var read = document.getElementById('gcRead');
    if (read) read.textContent = 'Long axis ' + A.toFixed(2) + ', short axis 0.45 fixed, tilt ' +
      Math.round(TH * 180 / Math.PI) + ' degrees. Test point across ' + P[0].toFixed(2) + ', up ' + P[1].toFixed(2) +
      '. Plain distance ' + d.toFixed(2) + ', cloud distance ' + r.toFixed(2) + '.';
  }
  var drag = null;
  function local(e){ var b = svg.getBoundingClientRect(); return [(((e.clientX - b.left) / b.width * 640 - 20) * 340 / 600 - CX) / U, (CY - ((e.clientY - b.top) / b.height * 640 - 20) * 340 / 600) / U]; }
  [[ax, 'ax'], [tp, 'tp']].forEach(function(h){
    h[0].addEventListener('pointerdown', function(e){ drag = h[1]; svg.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
    h[0].addEventListener('touchstart', function(e){ e.preventDefault(); }, {passive: false});
  });
  svg.addEventListener('pointermove', function(e){
    if (!drag) return; var q = local(e);
    if (drag === 'tp') { P = clampP(q); }
    else { var L = Math.hypot(q[0], q[1]); if (L < 0.2) return; TH = Math.atan2(q[1], q[0]); A = Math.max(0.7, Math.min(2.4, L / 2)); }
    draw();
  });
  function up(){ drag = null; } svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.style.touchAction = 'pan-y';
  ax.addEventListener('keydown', function(ev){
    var used = true;
    if (ev.key === 'ArrowLeft') TH -= 2 * Math.PI / 180;
    else if (ev.key === 'ArrowRight') TH += 2 * Math.PI / 180;
    else if (ev.key === 'ArrowUp') A = Math.min(2.4, A + 0.05);
    else if (ev.key === 'ArrowDown') A = Math.max(0.7, A - 0.05);
    else if (ev.key === 'Home') A = 0.7;
    else if (ev.key === 'End') A = 2.4;
    else used = false;
    if (used) { ev.preventDefault(); draw(); }
  });
  tp.addEventListener('keydown', function(ev){
    var q = [P[0], P[1]], used = true;
    if (ev.key === 'ArrowLeft') q[0] -= 0.1;
    else if (ev.key === 'ArrowRight') q[0] += 0.1;
    else if (ev.key === 'ArrowUp') q[1] += 0.1;
    else if (ev.key === 'ArrowDown') q[1] -= 0.1;
    else if (ev.key === 'Home') q[0] = -3;
    else if (ev.key === 'End') q[0] = 3;
    else used = false;
    if (used) { ev.preventDefault(); P = clampP(q); draw(); }
  });
  /* Narration stages, idempotent and clamped. Ordinal map, each step visibly
     distinct in cloud shape, point position and both bars:
     0 rest, long axis 1.8, point across the tilt near the centre;
     1 long axis 1.8, point moved along the tilt, cloud bar short;
     2 long axis 1.2, point across the tilt at the same plain distance as
       step 1, cloud bar long and the cloud itself shorter;
     3 long axis 2.4, point far along the tilt of the longer cloud. */
  var gcDemoEl = document.getElementById('gcDemo');
  if (gcDemoEl) gcDemoEl.wtStep = function (ordinal) {
    var stages = [
      { a: 1.8, p: [-0.85, 0.75] },
      { a: 1.8, p: [0.85, 0.85] },
      { a: 1.2, p: [-0.85, 0.85] },
      { a: 2.4, p: [1.7, 1.7] }
    ];
    var st = stages[Math.max(0, Math.min(stages.length - 1, Math.round(ordinal)))];
    A = st.a; TH = Math.PI / 4; P = [st.p[0], st.p[1]]; draw();
  };
  draw();
})();
