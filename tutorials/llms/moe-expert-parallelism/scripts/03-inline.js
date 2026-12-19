
var EP = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; }
  function clear(s) { while (s.firstChild) s.removeChild(s.firstChild); }
  var COL = ['#117864', '#48c9b0', '#1f6aa5', '#85c1e9', '#a85a14', '#f0b27a', '#7d3c98', '#c39bd3'];
  /* gpu g in 0..3: node = g >> 1; box geometry */
  function gx(g) { return 14 + g * 84 + (g >> 1) * 8; }
  function frame(svg, y0, h, opt) {
    opt = opt || {};
    var gNodes = el('g', { id: 'epwalkfig-nodes' }); svg.appendChild(gNodes);
    var gExp = el('g', { id: 'epwalkfig-experts' }); svg.appendChild(gExp);
    for (var n = 0; n < 2; n++) {
      gNodes.appendChild(el('rect', { 'class': 'ep-node', x: gx(2 * n) - 7, y: y0 - 22, width: 168 + 6, height: h + 30, rx: 6 }));
      gNodes.appendChild(el('text', { 'class': 'ep-s', x: gx(2 * n) - 2, y: y0 - 9 }, 'node ' + (n + 1)));
    }
    for (var g = 0; g < 4; g++) {
      gExp.appendChild(el('rect', { 'class': 'ep-gpu', x: gx(g), y: y0, width: 76, height: h, rx: 4 }));
      gExp.appendChild(el('text', { 'class': 'ep-s', x: gx(g) + 38, y: y0 + 14, 'text-anchor': 'middle' }, 'GPU ' + (g + 1)));
      for (var e = 0; e < 2; e++) {
        var ex = 2 * g + e;
        gExp.appendChild(el('rect', { 'class': 'ep-exp' + (opt.run ? ' ep-run' : ''), x: gx(g) + 8 + e * 32, y: y0 + h - 30, width: 28, height: 22, rx: 3, fill: COL[ex], 'fill-opacity': opt.run ? 1 : .35 }));
        var lab = el('text', { 'class': 'ep-s', x: gx(g) + 22 + e * 32, y: y0 + h - 15, 'text-anchor': 'middle' }, 'E' + (ex + 1)); if (opt.run) { lab.style.fill = '#ffffff'; lab.style.fontWeight = '700'; } gExp.appendChild(lab);
      }
    }
  }
  function marker(id, size, fill, op) {
    var m = el('marker', { id: id, markerHeight: size, markerUnits: 'userSpaceOnUse', markerWidth: size, orient: 'auto-start-reverse', refX: 8, refY: 5, viewBox: '0 0 10 10' });
    m.appendChild(el('path', { d: 'M0 0 L10 5 L0 10 z', style: 'fill:' + fill + ';stroke:none' + (op ? ';opacity:' + op : '') }));
    return m;
  }
  return { el: el, clear: clear, COL: COL, gx: gx, frame: frame, marker: marker };
})();

/* Walkthrough: 16 tokens, 4 per GPU, top-1 for clarity of the picture */
(function () {
  var svg = document.getElementById('epwSvg'); if (!svg) return;
  var DEST = [5, 0, 3, 6, 1, 7, 2, 4, 0, 6, 3, 5, 7, 2, 4, 1];   /* expert per token */
  var NL = [1, 0, 3, 3, 1, 2, 2, 0, 0, 1, 3, 2, 3, 2, 0, 1];      /* same tokens restricted to experts on fewer nodes */
  var Y0 = 40, H = 150;
  var gTok = null;
  function chip(x, y, c, cls) { gTok.appendChild(EP.el('circle', { 'class': cls || 'ep-chip', cx: x.toFixed(1), cy: y.toFixed(1), r: 7, fill: c })); }
  function home(t) { return { x: EP.gx(t >> 2) + 12 + (t % 4) * 17, y: Y0 + 34 }; }
  function slot(t, dest) {
    var ex = dest[t], g = ex >> 1, e = ex & 1, rank = 0;
    for (var u = 0; u < t; u++) if (dest[u] === ex) rank++;
    return { x: EP.gx(g) + 22 + e * 32 + (rank % 2 ? 8 : -8), y: Y0 + 68 + Math.floor(rank / 2) * 16 };
  }
  function draw(st) {
    EP.clear(svg);
    var dest = st.nl ? NL : DEST;
    var defs = EP.el('defs', {});
    defs.appendChild(EP.marker('epwalkfig-arr-in', 6, '#117864', '.55'));
    defs.appendChild(EP.marker('epwalkfig-arr-x', 8, '#c0392b', '.7'));
    svg.appendChild(defs);
    EP.frame(svg, Y0, H, { run: st.run });
    var gArr = EP.el('g', { id: 'epwalkfig-arrows' }); svg.appendChild(gArr);
    gTok = EP.el('g', { id: 'epwalkfig-tokens' }); svg.appendChild(gTok);
    if (st.sorted) { for (var g2 = 0; g2 < 4; g2++) { var seen = {}; for (var u2 = g2 * 4; u2 < g2 * 4 + 4; u2++) seen[dest[u2] >> 1] = 1; var nb = Object.keys(seen).length; for (var b2 = 1; b2 < nb; b2++) svg.appendChild(EP.el('line', { x1: EP.gx(g2) + 4 + b2 * (68 / nb), y1: Y0 + 22, x2: EP.gx(g2) + 4 + b2 * (68 / nb), y2: Y0 + 48, stroke: '#7f8c8d', 'stroke-width': 1, 'stroke-dasharray': '3 2' })); } }
    if (st.arrows) {
      for (var t = 0; t < 16; t++) {
        var a = home(t), z = slot(t, dest), cross = (t >> 3) !== (dest[t] >> 2);
        if ((t >> 2) === (dest[t] >> 1)) continue;
        var p1 = st.back ? z : a, p2 = st.back ? a : z;
        var cx = (p1.x + p2.x) / 2, cy = Y0 + H + 40;
        var d1 = Math.hypot(cx - p1.x, cy - p1.y), d2 = Math.hypot(p2.x - cx, p2.y - cy);
        var sx = p1.x + (cx - p1.x) / d1 * 7, sy = p1.y + (cy - p1.y) / d1 * 7;
        var back = 7 + (cross ? 1.6 : 1.2);
        var ex = p2.x - (p2.x - cx) / d2 * back, ey = p2.y - (p2.y - cy) / d2 * back;
        gArr.appendChild(EP.el('path', { 'class': cross ? 'ep-x' : 'ep-in', 'marker-end': 'url(#epwalkfig-arr-' + (cross ? 'x' : 'in') + ')', d: 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' Q' + cx + ' ' + cy + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) }));
      }
    }
    for (var t2 = 0; t2 < 16; t2++) {
      var c = st.colour ? EP.COL[dest[t2]] : '#95a5a6', p;
      if (st.at === 'home') { p = home(t2); if (st.sorted) { var mine = [], g0 = t2 >> 2; for (var u = g0 * 4; u < g0 * 4 + 4; u++) mine.push(u); mine.sort(function (a, b) { return dest[a] - dest[b]; }); p = home(g0 * 4 + mine.indexOf(t2)); } }
      else p = slot(t2, dest);
      chip(p.x, p.y, c, st.out ? 'ep-chip ep-out' : 'ep-chip');
    }
    var lab = st.label;
    svg.appendChild(EP.el('text', { 'class': 'ep-b', id: 'epwalkfig-label', x: 10, y: 16 }, lab));
    if (st.sum) svg.appendChild(EP.el('text', { 'class': 'ep-s', x: 10, y: Y0 + H + 60 }, 'outputs weighted by gates and added, in token order'));
    if (st.nl) svg.appendChild(EP.el('text', { 'class': 'ep-s', x: 10, y: Y0 + H + 60 }, 'each token now reaches experts on fewer nodes: fewer thick arrows'));
  }
  var S = [
    { text: 'Each GPU starts with its own tokens, the pieces of text it is processing. Every chip is one token vector.', d: { label: 'tokens on their own GPUs', at: 'home' } },
    { text: 'Each GPU runs the router on its own tokens. A chip&rsquo;s colour is the expert it picked, and the drawing shows one pick per token.', d: { label: 'router picks', at: 'home', colour: 1 } },
    { text: 'Tokens are sorted by destination, so each GPU&rsquo;s slice for every other GPU sits together.', d: { label: 'grouped by destination', at: 'home', colour: 1, sorted: 1 } },
    { text: 'The dispatch all-to-all moves each token to its expert&rsquo;s GPU. Thick red arrows cross nodes.', d: { label: 'dispatch', at: 'slot', colour: 1, arrows: 1 } },
    { text: 'Each expert runs on the tokens it received. Balanced routing evens the load, so no expert gets a much larger share than the others.', d: { label: 'experts run', at: 'slot', colour: 1, run: 1 } },
    { text: 'The combine all-to-all sends each output home, the return trip that mirrors the dispatch.', d: { label: 'combine', at: 'home', colour: 1, out: 1, arrows: 1, back: 1 } },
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
    var Y0 = 46, H = 112, inN = 0, crossN = 0, load = [0, 0, 0, 0];
    EP.clear(svg);
    svg.appendChild(EP.el('text', { 'class': 'ep-b', id: 'eptool-label', x: 10, y: 14 }, 'one batch of tokens on its way to its experts'));
    var defs = EP.el('defs', {});
    EP.COL.forEach(function (c, i) { defs.appendChild(EP.marker('eptool-arr-' + i, 6, c, '.28')); });
    svg.appendChild(defs);
    var seenPath = {};
    var gNodes = EP.el('g', { id: 'eptool-nodes' }); svg.appendChild(gNodes);
    var gExp = EP.el('g', { id: 'eptool-experts' }); svg.appendChild(gExp);
    var gPaths = EP.el('g', { id: 'eptool-paths' }); svg.appendChild(gPaths);
    var gTok = EP.el('g', { id: 'eptool-tokens' }); svg.appendChild(gTok);
    for (var n = 0; n < 2; n++) { gNodes.appendChild(EP.el('rect', { 'class': 'ep-node', x: EP.gx(2 * n) - 7, y: Y0 - 12, width: 174, height: H + 20, rx: 6 })); gNodes.appendChild(EP.el('text', { 'class': 'ep-s', x: EP.gx(2 * n) - 2, y: Y0 - 16 }, 'node ' + (n + 1))); }
    for (var g = 0; g < 4; g++) {
      gExp.appendChild(EP.el('rect', { 'class': 'ep-gpu', x: EP.gx(g), y: Y0, width: 76, height: H, rx: 4 }));
      gExp.appendChild(EP.el('text', { 'class': 'ep-s', x: EP.gx(g) + 38, y: Y0 + 14, 'text-anchor': 'middle' }, 'GPU ' + (g + 1)));
      for (var e2 = 0; e2 < 2; e2++) { var slot = g * 2 + e2, exid = (packed ? PACK : SPREAD).indexOf(slot); gExp.appendChild(EP.el('rect', { 'class': 'ep-exp', x: EP.gx(g) + 8 + e2 * 32, y: Y0 + H - 30, width: 28, height: 22, rx: 3, fill: EP.COL[exid], 'fill-opacity': .35 })); gExp.appendChild(EP.el('text', { 'class': 'ep-s', x: EP.gx(g) + 22 + e2 * 32, y: Y0 + H - 15, 'text-anchor': 'middle' }, 'E' + (exid + 1))); }
    }
    var phase = (tick % 40) / 40;
    cur.forEach(function (tk, i) {
      var ex = tk.ex.slice();
      if (limited) { var nd = tk.home >> 1; ex = ex.map(function (e, j) { if ((place(e) >> 2) === nd) return e; for (var c = 0; c < 8; c++) if ((place(c) >> 2) === nd && ex.indexOf(c) < 0) return c; return e; }); }
      ex.forEach(function (e) {
        var s = place(e), dg = s >> 1;
        load[dg]++;
        if ((dg >> 1) === (tk.home >> 1)) inN++; else crossN++;
        var pk = tk.home + '-' + s;
        if (!seenPath[pk]) {
          seenPath[pk] = 1;
          var hx = EP.gx(tk.home) + 38, hy = Y0 + 34;
          var tx = EP.gx(dg) + 22 + (s & 1) * 32, ty = Y0 + H - 30;
          var pd = Math.hypot(tx - hx, ty - hy);
          gPaths.appendChild(EP.el('path', { 'class': 'ep-pick', stroke: EP.COL[e], 'marker-end': 'url(#eptool-arr-' + e + ')', d: 'M' + hx + ' ' + hy + ' L' + (tx - (tx - hx) / pd * 1.2).toFixed(1) + ' ' + (ty - (ty - hy) / pd * 1.2).toFixed(1) }));
        }
        var x1 = EP.gx(tk.home) + 38, x2 = EP.gx(dg) + 38, y = Y0 + 34 + (i % 5) * 10;
        var x = x1 + (x2 - x1) * phase;
        gTok.appendChild(EP.el('circle', { 'class': 'ep-chip', cx: x.toFixed(1), cy: y, r: 4.5, fill: EP.COL[e] }));
      });
    });
    var by = Y0 + H + 34, tot = Math.max(1, inN + crossN), maxL = Math.max.apply(null, load);
    var gTraffic = EP.el('g', { id: 'eptool-traffic' }); svg.appendChild(gTraffic);
    var gBusy = EP.el('g', { id: 'eptool-busy' }); svg.appendChild(gBusy);
    gTraffic.appendChild(EP.el('text', { 'class': 'ep-b', x: 10, y: by }, 'traffic'));
    gTraffic.appendChild(EP.el('text', { 'class': 'ep-s', x: 10, y: by + 20 }, 'inside a node'));
    gTraffic.appendChild(EP.el('rect', { 'class': 'ep-barin', x: 110, y: by + 9, width: (230 * inN / 48).toFixed(1), height: 14, rx: 3 }));
    gTraffic.appendChild(EP.el('text', { 'class': 'ep-s', x: 10, y: by + 42 }, 'between nodes'));
    gTraffic.appendChild(EP.el('rect', { 'class': 'ep-barx', x: 110, y: by + 31, width: (230 * crossN / 48).toFixed(1), height: 14, rx: 3 }));
    gBusy.appendChild(EP.el('text', { 'class': 'ep-b', x: 10, y: by + 72 }, 'GPU busy time'));
    for (g = 0; g < 4; g++) {
      var bx = 10 + g * 87;
      gBusy.appendChild(EP.el('rect', { 'class': 'ep-wait', x: bx, y: by + 80, width: 78, height: 12, rx: 3 }));
      gBusy.appendChild(EP.el('rect', { 'class': 'ep-busy', x: bx, y: by + 80, width: (78 * load[g] / maxL).toFixed(1), height: 12, rx: 3 }));
      gBusy.appendChild(EP.el('text', { 'class': 'ep-s', x: bx + 39, y: by + 106, 'text-anchor': 'middle' }, 'GPU ' + (g + 1)));
    }
    gBusy.appendChild(EP.el('text', { 'class': 'ep-s', x: 10, y: by + 124 }, 'grey: waiting for the busiest GPU'));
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
