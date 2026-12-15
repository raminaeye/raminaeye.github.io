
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
      function grp(name) { G[name] = el('g', {}, svg); return G[name]; }
      /* road frame */
      var g = grp('frame');
      el('rect', { 'class': 'dn-box', x: 125, y: 14, width: 150, height: 50, rx: 6 }, g);
      el('rect', { x: 185, y: 20, width: 30, height: 38, style: 'fill:#5d6d7e' }, g);
      el('line', { x1: 200, y1: 20, x2: 200, y2: 58, style: 'stroke:#f9e79f;stroke-width:2px;stroke-dasharray:6 5' }, g);
      el('rect', { x: 192, y: 44, width: 16, height: 14, rx: 2, style: 'fill:#c0392b' }, g);
      txt(g, 112, 42, 'road frame', 'font-size:13px;font-weight:600');
      /* single-stream inset, top right */
      g = grp('inset');
      el('rect', { 'class': 'dn-box', x: 298, y: 14, width: 92, height: 50, rx: 6 }, g);
      txt(g, 344, 32, 'single-stream', 'font-size:11.5px;font-weight:600');
      [0, 1, 2, 3].forEach(function (i) {
        el('rect', { x: 308 + i * 16, y: 42, width: 10, height: 8, rx: 1, style: 'fill:' + (i === 0 ? '#a04000' : '#d5dbdb') }, g);
      });
      /* frame into shared layers */
      g = grp('arFS'); arrow(g, 200, 64, 200, 92);
      /* shared layers */
      g = grp('shared');
      el('rect', { 'class': 'dn-box', x: 110, y: 92, width: 180, height: 36, rx: 6 }, g);
      txt(g, 200, 115, 'shared layers', 'font-size:14px;font-weight:700');
      /* shared into the two heads */
      g = grp('arSV'); arrow(g, 160, 128, 160, 148);
      g = grp('arSA'); arrow(g, 240, 128, 240, 148);
      /* value head, one bar */
      g = grp('vhead');
      el('rect', { 'class': 'dn-live', x: 15, y: 148, width: 170, height: 44, rx: 6 }, g);
      txt(g, 100, 168, 'value head', 'font-size:13px;font-weight:700;fill:#1b4f72');
      el('rect', { x: 40, y: 176, width: 120, height: 8, rx: 2, style: 'fill:#196f3d' }, g);
      /* advantage head, one bar per move */
      g = grp('ahead');
      el('rect', { 'class': 'dn-live', x: 215, y: 148, width: 170, height: 44, rx: 6 }, g);
      txt(g, 300, 168, 'advantage head', 'font-size:13px;font-weight:700;fill:#1b4f72');
      [12, 6, 9, 4].forEach(function (h, i) {
        el('rect', { x: 245 + i * 30, y: 190 - h, width: 14, height: h, style: 'fill:#0e6b59' }, g);
      });
      /* advantage into the averaging box */
      g = grp('arAA'); arrow(g, 300, 192, 300, 212);
      /* averaging box */
      g = grp('avg');
      el('rect', { 'class': 'dn-box', x: 215, y: 212, width: 170, height: 34, rx: 6 }, g);
      txt(g, 300, 227, 'average advantage', 'font-size:12px');
      txt(g, 300, 241, 'subtracted', 'font-size:12px');
      /* heads into the score bars */
      g = grp('arVS'); arrow(g, 100, 192, 100, 266);
      g = grp('arAS'); arrow(g, 305, 246, 305, 266);
      /* score bars */
      g = grp('scores');
      txt(g, 200, 258, 'move scores', 'font-size:13px;font-weight:700');
      el('rect', { 'class': 'dn-box', x: 15, y: 266, width: 370, height: 78, rx: 6 }, g);
      [8, 4, 6, 3].forEach(function (h, i) {
        var cx = 100 + i * 75;
        el('rect', { x: cx - 20, y: 280, width: 40, height: 40, style: 'fill:#196f3d' }, g);
        el('rect', { x: cx - 20, y: 280 - h, width: 40, height: h, style: 'fill:#0e6b59' }, g);
      });
      ['left', 'right', 'straight', 'brake'].forEach(function (s, i) {
        txt(g, 100 + i * 75, 334, s, 'font-size:11.5px');
      });
      /* the played move's score, marked at the training stage */
      g = grp('played');
      el('rect', { x: 76, y: 268, width: 48, height: 56, rx: 3, style: 'fill:none;stroke:#a04000;stroke-width:2.5px;stroke-dasharray:5 3' }, g);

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
        'V is added to every move, so the score bars appear, all lifted by the same V block.',
        'Training on a remembered step aims only at the played move\'s score, but the value head lights too.'
      ];
      var dots = document.getElementById('duelDots'), prev = document.getElementById('duelPrev'), next = document.getElementById('duelNext'), out = document.getElementById('duelOut');
      var st = 0, NST = STAGE.length, i;
      for (i = 0; i < NST; i++) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'qw-dot'; b.textContent = String(i + 1);
        b.setAttribute('aria-label', 'Stage ' + (i + 1));
        (function (k) { b.addEventListener('click', function () { st = k; draw(); }); })(i);
        dots.appendChild(b);
      }
      prev.addEventListener('click', function () { if (st > 0) { st--; draw(); } });
      next.addEventListener('click', function () { if (st < NST - 1) { st++; draw(); } });
      function draw() {
        Object.keys(G).forEach(function (k) { G[k].setAttribute('class', STAGE[st].indexOf(k) >= 0 ? '' : 'dw-off'); });
        out.textContent = TEXT[st];
        Array.prototype.forEach.call(dots.children, function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-current', i === st ? 'step' : 'false'); });
        prev.disabled = st === 0; next.disabled = st === NST - 1;
        var card = document.getElementById('duelStepEq');
        if (card) card.className = 'eq-card eq-stepped' + (HL[st] ? ' hl-' + HL[st] : '');
      }
      draw();
    })();
    