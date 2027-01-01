
var EP = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; }
  function clear(s) { while (s.firstChild) s.removeChild(s.firstChild); }
  /* Dark-native adaptive: fig tokens only, in style attributes.
     Expert pairs share a hue, solid then lighter, so colour names the pair. */
  var COL = ['var(--fig-teal)', 'var(--fig-teal)', 'var(--fig-blue)', 'var(--fig-blue)',
             'var(--fig-amber)', 'var(--fig-amber)', 'var(--fig-violet)', 'var(--fig-violet)'];
  var OP = [1, .55, 1, .55, 1, .55, 1, .55];
  /* gpu g in 0..3: node = g >> 1; 640-unit canvas, GPU card width 128 */
  function gx(g) { return 36 + g * 140 + (g >> 1) * 28; }
  function plate(svg, h) {
    svg.appendChild(el('rect', { x: 1, y: 1, width: 638, height: h - 2, rx: 16,
      style: 'fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.4px' }));
  }
  function frame(svg, opt) {
    opt = opt || {};
    var gNodes = el('g', { id: 'epwalkfig-nodes' }); svg.appendChild(gNodes);
    var gExp = el('g', { id: 'epwalkfig-experts' }); svg.appendChild(gExp);
    for (var n = 0; n < 2; n++) {
      gNodes.appendChild(el('rect', { 'class': 'ep-node', x: 20 + n * 308, y: 58, width: 292, height: 292, rx: 16 }));
      gNodes.appendChild(el('text', { 'class': 'ep-s', x: 36 + n * 308, y: 82, 'dominant-baseline': 'central' }, 'node ' + (n + 1)));
    }
    for (var g = 0; g < 4; g++) {
      gExp.appendChild(el('rect', { 'class': 'ep-gpu', x: gx(g), y: 104, width: 128, height: 228, rx: 12 }));
      gExp.appendChild(el('text', { 'class': 'ep-s', x: gx(g) + 64, y: 128, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, 'GPU ' + (g + 1)));
      for (var e = 0; e < 2; e++) {
        var ex = 2 * g + e;
        gExp.appendChild(el('rect', { 'class': 'ep-exp' + (opt.run ? ' ep-run' : ''), x: gx(g) + 10 + e * 56, y: 282, width: 52, height: 34, rx: 10,
          style: 'fill:' + COL[ex] + ';fill-opacity:' + (opt.run ? OP[ex] : .3) + ';stroke:' + COL[ex] }));
        var lab = el('text', { 'class': 'ep-s', x: gx(g) + 36 + e * 56, y: 299, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, 'E' + (ex + 1));
        if (opt.run) { lab.style.fill = 'var(--fig-bg)'; lab.style.fontWeight = '400'; }
        else { lab.style.fill = 'var(--fig-ink)'; }
        gExp.appendChild(lab);
      }
    }
  }
  function marker(id, size, fill, op) {
    var m = el('marker', { id: id, markerHeight: size, markerUnits: 'userSpaceOnUse', markerWidth: size, orient: 'auto-start-reverse', refX: 9, refY: 5, viewBox: '0 0 10 10' });
    m.appendChild(el('path', { d: 'M1 1.5 L9 5 L1 8.5 z', style: 'fill:' + fill + ';stroke:none' + (op ? ';opacity:' + op : '') }));
    return m;
  }
  return { el: el, clear: clear, COL: COL, OP: OP, gx: gx, plate: plate, frame: frame, marker: marker };
})();

/* Walkthrough: 16 tokens, 4 per GPU, top-1 for clarity of the picture */
(function () {
  var svg = document.getElementById('epwSvg'); if (!svg) return;
  var DEST = [5, 0, 3, 6, 1, 7, 2, 4, 0, 6, 3, 5, 7, 2, 4, 1];   /* expert per token */
  var NL = [1, 0, 3, 3, 1, 2, 2, 0, 0, 1, 3, 2, 3, 2, 0, 1];      /* same tokens restricted to experts on fewer nodes */
  var gTok = null;
  function chip(x, y, c, op, cls) {
    gTok.appendChild(EP.el('circle', { 'class': cls || 'ep-chip', cx: x.toFixed(1), cy: y.toFixed(1), r: 11,
      style: 'fill:' + c + ';opacity:' + op }));
  }
  function home(t) { return { x: EP.gx(t >> 2) + 26 + (t % 4) * 24, y: 168 }; }
  function slot(t, dest) {
    var ex = dest[t], g = ex >> 1, e = ex & 1, rank = 0;
    for (var u = 0; u < t; u++) if (dest[u] === ex) rank++;
    return { x: EP.gx(g) + 36 + e * 56 + (rank % 2 ? 14 : -14), y: 228 };
  }
  function draw(st) {
    EP.clear(svg);
    var dest = st.nl ? NL : DEST;
    EP.plate(svg, 430);
    var defs = EP.el('defs', {});
    defs.appendChild(EP.marker('epwalkfig-arr-in', 11, 'var(--fig-teal)', '.8'));
    defs.appendChild(EP.marker('epwalkfig-arr-x', 13, 'var(--fig-rose)', '.9'));
    svg.appendChild(defs);
    EP.frame(svg, { run: st.run });
    /* Arrows sit over the opaque GPU cards they travel inside, under the chips:
       the documented exception to connectors behind cards. */
    var gArr = EP.el('g', { id: 'epwalkfig-arrows' }); svg.appendChild(gArr);
    gTok = EP.el('g', { id: 'epwalkfig-tokens' }); svg.appendChild(gTok);
    if (st.sorted) { for (var g2 = 0; g2 < 4; g2++) { var seen = {}; for (var u2 = g2 * 4; u2 < g2 * 4 + 4; u2++) seen[dest[u2] >> 1] = 1; var nb = Object.keys(seen).length; for (var b2 = 1; b2 < nb; b2++) gArr.appendChild(EP.el('line', { x1: EP.gx(g2) + 8 + b2 * (112 / nb), y1: 146, x2: EP.gx(g2) + 8 + b2 * (112 / nb), y2: 190, style: 'stroke:var(--fig-muted);stroke-width:1.4px;stroke-dasharray:4 4' })); } }
    if (st.arrows) {
      /* One all-to-all bus instead of sixteen crossing curves. A short stub
         in the clear channel between chip rows joins each GPU column to the
         thick rose bus, which crosses the node boundary. Dispatch arrowheads
         point down to the received tokens, combine arrowheads point up home. */
      var busY = 198, g3, x3;
      gArr.appendChild(EP.el('line', { 'class': 'ep-x', x1: EP.gx(0) + 63, y1: busY, x2: EP.gx(3) + 63, y2: busY }));
      for (g3 = 0; g3 < 4; g3++) {
        x3 = EP.gx(g3) + 63;
        gArr.appendChild(EP.el('line', { 'class': 'ep-in', 'marker-end': 'url(#epwalkfig-arr-in)',
          x1: x3, y1: st.back ? 214 : 184, x2: x3, y2: st.back ? 184 : 214 }));
        gArr.appendChild(EP.el('circle', { cx: x3, cy: busY, r: 4, style: 'fill:var(--fig-rose)' }));
      }
    }
    for (var t2 = 0; t2 < 16; t2++) {
      var p;
      if (st.at === 'home') { p = home(t2); if (st.sorted) { var mine = [], g0 = t2 >> 2; for (var u = g0 * 4; u < g0 * 4 + 4; u++) mine.push(u); mine.sort(function (a, b) { return dest[a] - dest[b]; }); p = home(g0 * 4 + mine.indexOf(t2)); } }
      else p = slot(t2, dest);
      if (st.colour) chip(p.x, p.y, EP.COL[dest[t2]], EP.OP[dest[t2]], st.out ? 'ep-chip ep-out' : 'ep-chip');
      else chip(p.x, p.y, 'var(--fig-muted)', .55, 'ep-chip');
    }
    svg.appendChild(EP.el('text', { 'class': 'ep-b', id: 'epwalkfig-label', x: 28, y: 30, 'dominant-baseline': 'central' }, st.label));
    if (st.sum) svg.appendChild(EP.el('text', { 'class': 'ep-s', x: 28, y: 392, 'dominant-baseline': 'central' }, 'outputs weighted by gates and added, in token order'));
    if (st.nl) svg.appendChild(EP.el('text', { 'class': 'ep-s', x: 28, y: 392, 'dominant-baseline': 'central' }, 'each token now reaches experts on fewer nodes: less traffic between nodes'));
  }
  var S = [
    { text: 'Each GPU starts with its own tokens, the pieces of text it is processing. Every chip is one token vector.', d: { label: 'tokens on their own GPUs', at: 'home' } },
    { text: 'Each GPU runs the router on its own tokens. A chip&rsquo;s colour is the expert it picked, and the drawing shows one pick per token.', d: { label: 'router picks', at: 'home', colour: 1 } },
    { text: 'Tokens are sorted by destination, so each GPU&rsquo;s slice for every other GPU sits together.', d: { label: 'grouped by destination', at: 'home', colour: 1, sorted: 1 } },
    { text: 'The dispatch all-to-all moves each token to its expert&rsquo;s GPU. The thick rose bus and short teal stubs are a schematic for the exchange, not separate cross-node and inside-node arrows.', d: { label: 'dispatch', at: 'slot', colour: 1, arrows: 1 } },
    { text: 'Each expert runs on the tokens it received. Balanced routing evens the load, so no expert gets a much larger share than the others.', d: { label: 'experts run', at: 'slot', colour: 1, run: 1 } },
    { text: 'The combine all-to-all sends each output home. The same rose bus and teal stubs appear again, with the stub arrowheads now pointing up toward home.', d: { label: 'combine', at: 'home', colour: 1, out: 1, arrows: 1, back: 1 } },
    { text: 'Each GPU weights the outputs by their gates and puts them back in the original order.', d: { label: 'back in order', at: 'home', colour: 1, out: 1, sum: 1 } }
  ];
  mdWalk('epWalkFig', S, function (i) { draw(S[i].d); });
})();

/* Tool: a stream of batches over 4 GPUs (8 experts). Tokens have a topic; related experts pair up. */
(function () {
  var svg = document.getElementById('eptSvg'); if (!svg) return;
  var read = document.getElementById('eptRead');
  var B = { pack: document.getElementById('eptPack'), spread: document.getElementById('eptSpread'), nl0: document.getElementById('eptNl0'), nl1: document.getElementById('eptNl1') };
  var packed = false, limited = false, tick = 0, visible = true;
  /* topics 0..3; each topic prefers expert pair (2t, 2t+1) in "logical" ids. Placement maps logical expert -> slot 0..7 (gpu = slot >> 1) */
  var PACK = [0, 1, 2, 3, 4, 5, 6, 7], SPREAD = [0, 4, 2, 6, 1, 5, 3, 7];
  function batch() {
    /* counts[home][topic]: most tokens pick a related pair near home, a few pick far */
    var counts = [{0:5,2:1},{0:3,1:2,3:1},{2:5,0:1},{2:3,3:2,1:1}], toks = [];
    counts.forEach(function (ts, home) {
      Object.keys(ts).forEach(function (t) {
        for (var i = 0; i < ts[t]; i++) toks.push({ home: home, ex: [2 * t, 2 * t + 1] });
      });
    });
    return toks;
  }
  var cur = batch();
  function place(ex) { return (packed ? PACK : SPREAD)[ex]; }
  function draw() {
    var inN = 0, crossN = 0, load = [0, 0, 0, 0];
    EP.clear(svg);
    EP.plate(svg, 600);
    svg.appendChild(EP.el('text', { 'class': 'ep-b', id: 'eptool-label', x: 28, y: 30, 'dominant-baseline': 'central' }, 'one batch of tokens on its way to its experts'));
    var defs = EP.el('defs', {});
    EP.COL.forEach(function (c, i) { defs.appendChild(EP.marker('eptool-arr-' + i, 10, c, '.55')); });
    svg.appendChild(defs);
    var seenPath = {};
    var gNodes = EP.el('g', { id: 'eptool-nodes' }); svg.appendChild(gNodes);
    var gGpu = EP.el('g', {}); svg.appendChild(gGpu);
    /* Paths run over the opaque GPU cards, behind the expert pills they touch. */
    var gPaths = EP.el('g', { id: 'eptool-paths' }); svg.appendChild(gPaths);
    var gExp = EP.el('g', { id: 'eptool-experts' }); svg.appendChild(gExp);
    var gTok = EP.el('g', { id: 'eptool-tokens' }); svg.appendChild(gTok);
    for (var n = 0; n < 2; n++) {
      gNodes.appendChild(EP.el('rect', { 'class': 'ep-node', x: 20 + n * 308, y: 58, width: 292, height: 252, rx: 16 }));
      gNodes.appendChild(EP.el('text', { 'class': 'ep-s', x: 36 + n * 308, y: 82, 'dominant-baseline': 'central' }, 'node ' + (n + 1)));
    }
    for (var g = 0; g < 4; g++) {
      gGpu.appendChild(EP.el('rect', { 'class': 'ep-gpu', x: EP.gx(g), y: 104, width: 128, height: 188, rx: 12 }));
      gGpu.appendChild(EP.el('text', { 'class': 'ep-s', x: EP.gx(g) + 64, y: 128, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, 'GPU ' + (g + 1)));
      for (var e2 = 0; e2 < 2; e2++) {
        var slot = g * 2 + e2, exid = (packed ? PACK : SPREAD).indexOf(slot);
        gExp.appendChild(EP.el('rect', { 'class': 'ep-exp', x: EP.gx(g) + 10 + e2 * 56, y: 240, width: 52, height: 34, rx: 10,
          style: 'fill:' + EP.COL[exid] + ';fill-opacity:.3;stroke:' + EP.COL[exid] }));
        var lab = EP.el('text', { 'class': 'ep-s', x: EP.gx(g) + 36 + e2 * 56, y: 257, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, 'E' + (exid + 1));
        lab.style.fill = 'var(--fig-ink)';
        gExp.appendChild(lab);
      }
    }
    var phase = (tick % 40) / 40;
    cur.forEach(function (tk, i) {
      var ex = tk.ex.slice();
      if (limited) { var nd = tk.home >> 1; ex = ex.map(function (e, j) { if ((place(e) >> 2) === nd) return e; for (var c = 0; c < 8; c++) if ((place(c) >> 2) === nd && ex.indexOf(c) < 0) return c; return e; }); }
      ex.forEach(function (e) {
        var s = place(e), dg = s >> 1;
        load[dg]++;
        if ((dg >> 1) === (tk.home >> 1)) inN++; else crossN++;
        var hx = EP.gx(tk.home) + 64, hy = 168;
        var tx = EP.gx(dg) + 36 + (s & 1) * 56, ty = 240;
        var pk = tk.home + '-' + s;
        if (!seenPath[pk]) {
          seenPath[pk] = 1;
          var pd = Math.hypot(tx - hx, ty - hy);
          gPaths.appendChild(EP.el('path', { 'class': 'ep-pick', style: 'stroke:' + EP.COL[e], 'marker-end': 'url(#eptool-arr-' + e + ')',
            d: 'M' + hx + ' ' + hy + ' L' + (tx - (tx - hx) / pd * 11).toFixed(1) + ' ' + (ty - (ty - hy) / pd * 11).toFixed(1) }));
        }
        var x = hx + (tx - hx) * phase;
        var y = hy + (ty - hy) * phase + ((i % 3) - 1) * 7 * Math.sin(phase * Math.PI);
        gTok.appendChild(EP.el('circle', { 'class': 'ep-chip', cx: x.toFixed(1), cy: y.toFixed(1), r: 7,
          style: 'fill:' + EP.COL[e] + ';opacity:' + EP.OP[e] }));
      });
    });
    var maxL = Math.max.apply(null, load);
    var gTraffic = EP.el('g', { id: 'eptool-traffic' }); svg.appendChild(gTraffic);
    var gBusy = EP.el('g', { id: 'eptool-busy' }); svg.appendChild(gBusy);
    gTraffic.appendChild(EP.el('text', { 'class': 'ep-b', x: 28, y: 350, 'dominant-baseline': 'central' }, 'traffic'));
    gTraffic.appendChild(EP.el('text', { 'class': 'ep-s', x: 28, y: 386, 'dominant-baseline': 'central' }, 'inside a node'));
    gTraffic.appendChild(EP.el('rect', { 'class': 'ep-barin', x: 196, y: 374, width: (384 * inN / 48).toFixed(1), height: 24, rx: 7 }));
    gTraffic.appendChild(EP.el('text', { 'class': 'ep-s', x: 196 + 384 * inN / 48 + 12, y: 386, 'dominant-baseline': 'central' }, String(inN)));
    gTraffic.appendChild(EP.el('text', { 'class': 'ep-s', x: 28, y: 430, 'dominant-baseline': 'central' }, 'between nodes'));
    gTraffic.appendChild(EP.el('rect', { 'class': 'ep-barx', x: 196, y: 418, width: (384 * crossN / 48).toFixed(1), height: 24, rx: 7 }));
    gTraffic.appendChild(EP.el('text', { 'class': 'ep-s', x: 196 + 384 * crossN / 48 + 12, y: 430, 'dominant-baseline': 'central' }, String(crossN)));
    gBusy.appendChild(EP.el('text', { 'class': 'ep-b', x: 28, y: 482, 'dominant-baseline': 'central' }, 'GPU busy time'));
    for (g = 0; g < 4; g++) {
      var bx = EP.gx(g);
      gBusy.appendChild(EP.el('rect', { 'class': 'ep-wait', x: bx, y: 500, width: 128, height: 22, rx: 7 }));
      gBusy.appendChild(EP.el('rect', { 'class': 'ep-busy', x: bx, y: 500, width: (128 * load[g] / maxL).toFixed(1), height: 22, rx: 7 }));
      gBusy.appendChild(EP.el('text', { 'class': 'ep-s', x: bx + 64, y: 544, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, 'GPU ' + (g + 1)));
    }
    gBusy.appendChild(EP.el('text', { 'class': 'ep-s', x: 28, y: 576, 'dominant-baseline': 'central' }, 'grey: waiting for the busiest GPU'));
    var x = crossN / 48;
    var msg = (x > .3 ? 'About half the traffic crosses between nodes over the slow links.' : x > .05 ? 'Only a little traffic crosses between nodes. The rest stays on the fast links.' : 'No traffic crosses between nodes. Every pick stays on the fast links.') +
      (Math.min.apply(null, load) < maxL * .7 ? ' The GPUs holding the popular experts are busier; the rest wait.' : '');
    if (read.textContent !== msg) read.textContent = msg;
  }
  function set(p, l) {
    packed = p; limited = l;
    [['pack', p], ['spread', !p], ['nl0', !l], ['nl1', l]].forEach(function (q) { B[q[0]].classList.toggle('active', q[1]); B[q[0]].setAttribute('aria-pressed', q[1] ? 'true' : 'false'); });
    draw();
  }
  B.pack.addEventListener('click', function () { set(true, limited); });
  B.spread.addEventListener('click', function () { set(false, limited); });
  B.nl0.addEventListener('click', function () { set(packed, false); });
  B.nl1.addEventListener('click', function () { set(packed, true); });
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  tick = 20;
  function loop() { tick++; draw(); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(svg);
  if (!reduce) setInterval(function () { if (!document.hidden && visible) loop(); }, 60);
  var demo = document.getElementById('epTool');
  if (demo) demo.wtStep = function (ordinal) { var o = Math.max(0, Math.min(3, ordinal | 0)); set(o >= 1, o >= 2); };
  draw();
})();
