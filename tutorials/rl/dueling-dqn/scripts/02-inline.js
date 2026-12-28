
    /* Walkthrough: one pass through the dueling network, six stages. Each stage lights a set of parts. */
    (function () {
      var NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('duelSvg');
      if (!svg) return;
      function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
      function txt(p, x, y, s, st, cls) { var t = el('text', { x: x, y: y, 'text-anchor': 'middle', style: st || 'font-size:13px' }, p); if (cls) t.setAttribute('class', cls); t.textContent = s; return t; }
      function arrow(p, x1, y1, x2, y2) {
        var dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy), ux = dx / d, uy = dy / d, hl = 10, hw = 5;
        var bx = x2 - ux * hl, by = y2 - uy * hl;
        el('line', { 'class': 'dn-ar', x1: x1, y1: y1, x2: bx, y2: by }, p);
        el('polygon', { 'class': 'dn-arh', points: x2 + ',' + y2 + ' ' + (bx - uy * hw) + ',' + (by + ux * hw) + ' ' + (bx + uy * hw) + ',' + (by - ux * hw) }, p);
      }
      var G = {};
      function grp(name) { G[name] = el('g', { id: 'duelStep-' + name }, svg); return G[name]; }
      /* Two-row subplot grid, left to right: frame, shared, value head on
         top; inset, advantage head and average, score bars below. */
      /* road frame, top left */
      var g = grp('frame');
      txt(g, 96, 30, 'road frame', 'font-size:14px;font-weight:600');
      el('rect', { 'class': 'dn-box', x: 28, y: 42, width: 136, height: 58, rx: 6 }, g);
      el('rect', { x: 81, y: 48, width: 30, height: 46, style: 'fill:var(--fig-muted)' }, g);
      el('line', { x1: 96, y1: 48, x2: 96, y2: 94, style: 'stroke:var(--fig-amber-fill);stroke-width:2px;stroke-dasharray:6 5' }, g);
      el('rect', { x: 88, y: 78, width: 16, height: 14, rx: 2, style: 'fill:var(--fig-rose)' }, g);
      /* single-stream inset, bottom left */
      g = grp('inset');
      txt(g, 96, 184, 'single-stream', 'font-size:13px;font-weight:600');
      el('rect', { 'class': 'dn-box', x: 28, y: 196, width: 136, height: 52, rx: 6 }, g);
      [0, 1, 2, 3].forEach(function (i) {
        el('rect', { x: 48 + i * 26, y: 214, width: 16, height: 14, rx: 1, style: 'fill:' + (i === 0 ? 'var(--fig-amber)' : 'var(--fig-grid)') }, g);
      });
      /* frame into shared layers */
      g = grp('arFS'); arrow(g, 168, 71, 224, 71);
      /* shared layers, top middle */
      g = grp('shared');
      el('rect', { 'class': 'dn-box', x: 228, y: 48, width: 136, height: 46, rx: 6 }, g);
      txt(g, 296, 76, 'shared layers', 'font-size:14px;font-weight:700');
      /* shared into the two heads */
      g = grp('arSV'); arrow(g, 368, 62, 424, 62);
      g = grp('arSA'); arrow(g, 296, 98, 296, 172);
      /* value head, top right, one bar */
      g = grp('vhead');
      el('rect', { 'class': 'dn-live', x: 428, y: 42, width: 144, height: 52, rx: 6 }, g);
      txt(g, 500, 64, 'value head', 'font-size:14px;font-weight:700;fill:var(--fig-blue)');
      el('rect', { x: 452, y: 76, width: 96, height: 9, rx: 2, style: 'fill:var(--fig-teal)' }, g);
      /* advantage head, bottom middle, one bar per move */
      g = grp('ahead');
      el('rect', { 'class': 'dn-live', x: 228, y: 176, width: 136, height: 46, rx: 6 }, g);
      txt(g, 296, 196, 'advantage head', 'font-size:14px;font-weight:700;fill:var(--fig-blue)');
      [12, 6, 9, 4].forEach(function (h, i) {
        el('rect', { x: 252 + i * 26, y: 218 - h, width: 14, height: h, style: 'fill:var(--fig-teal)' }, g);
      });
      /* advantage into the averaging box */
      g = grp('arAA'); arrow(g, 296, 226, 296, 238);
      /* averaging box, under the advantage head */
      g = grp('avg');
      el('rect', { 'class': 'dn-box', x: 228, y: 240, width: 136, height: 38, rx: 6 }, g);
      txt(g, 296, 254, 'average advantage', 'font-size:13px');
      txt(g, 296, 273, 'subtracted', 'font-size:13px');
      /* heads into the score bars */
      g = grp('arVS'); arrow(g, 500, 98, 500, 166);
      g = grp('arAS'); arrow(g, 368, 259, 404, 259);
      /* score bars, bottom right */
      g = grp('scores');
      el('rect', { 'class': 'dn-box', x: 408, y: 170, width: 184, height: 108, rx: 6 }, g);
      txt(g, 500, 188, 'move scores', 'font-size:14px;font-weight:700');
      [8, 4, 6, 3].forEach(function (h, i) {
        var cx = 438 + i * 44;
        el('rect', { x: cx - 14, y: 206, width: 28, height: 34, style: 'fill:var(--fig-teal)' }, g);
        el('rect', { x: cx - 14, y: 206 - h, width: 28, height: h, style: 'fill:var(--fig-teal)' }, g);
      });
      ['left', 'right', 'straight', 'brake'].forEach(function (s, i) {
        txt(g, 438 + i * 44, 260, s, 'font-size:11.5px');
      });
      /* the played move's score, marked at the training stage */
      g = grp('played');
      el('rect', { x: 420, y: 194, width: 36, height: 52, rx: 3, style: 'fill:none;stroke:var(--fig-amber);stroke-width:2.5px;stroke-dasharray:5 3' }, g);

      var STAGE = [
        ['frame', 'arFS', 'shared'],
        ['shared', 'arSV', 'vhead'],
        ['shared', 'arSA', 'ahead'],
        ['ahead', 'arAA', 'avg'],
        ['vhead', 'arVS', 'avg', 'arAS', 'scores'],
        ['vhead', 'scores', 'played', 'inset']
      ];
      var HL = ['', '', 'a', 'abar', 'v', ''];
      var TEXT = [
        'The road frame goes into the shared layers.',
        'The value head outputs a bar for the road, the state\'s worth.',
        'The advantage head outputs a bar per move, what each move adds.',
        'The average advantage is marked and subtracted, so the advantage bars sit around zero.',
        '<var>\\(\\htmlStyle{color:#196f3d}{V}\\)</var> is added to every move, so the score bars appear, all lifted by the same <var>\\(\\htmlStyle{color:#196f3d}{V}\\)</var> block.',
        'Training on a remembered step aims only at the played move\'s score, but the value head lights too.'
      ];
      var stageEl = document.getElementById('duelStage'), prev = document.getElementById('duelPrev'), next = document.getElementById('duelNext'), out = document.getElementById('duelOut');
      var st = 0, NST = STAGE.length;
      prev.addEventListener('click', function () { if (st > 0) { st--; draw(); } });
      next.addEventListener('click', function () { if (st < NST - 1) { st++; draw(); } });
      function draw() {
        Object.keys(G).forEach(function (k) { G[k].setAttribute('class', STAGE[st].indexOf(k) >= 0 ? '' : 'dw-off'); });
        out.innerHTML = TEXT[st];
        if (window.siteMath && window.siteMath.typeset) window.siteMath.typeset(out);
        if (stageEl) stageEl.textContent = 'Stage ' + (st + 1) + ' of ' + NST;
        prev.disabled = st === 0; next.disabled = st === NST - 1;
        var card = document.getElementById('duelStepEq');
        if (card) card.className = 'eq-card eq-stepped' + (HL[st] ? ' hl-' + HL[st] : '');
      }
      /* Walkthrough: the narration steps this tool. wtStep(k) shows
         stage k (0-based), the stage the narration is naming. */
      document.getElementById('duelStep1').wtStep = function (k) { st = Math.max(0, Math.min(NST - 1, k)); draw(); };
      draw();
    })();
    