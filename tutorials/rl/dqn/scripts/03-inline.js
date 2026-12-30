
    /* #dqnStep1: one DQN training step, six stages. Each stage lights a set of parts and the card lines it computes. */
    (function () {
      var NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('dwSvg');
      if (!svg) return;
      function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
      function txt(p, x, y, s, st, cls) { var t = el('text', { x: x, y: y, 'text-anchor': 'middle', style: st || 'font-size:13.5px' }, p); if (cls) t.setAttribute('class', cls); t.textContent = s; return t; }
      function arrow(p, x1, y1, x2, y2, dashed) {
        var dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy), ux = dx / d, uy = dy / d, hl = 10, hw = 5;
        var bx = x2 - ux * hl, by = y2 - uy * hl;
        el('line', { 'class': dashed ? 'dn-softar' : 'dn-ar', x1: x1, y1: y1, x2: bx, y2: by }, p);
        el('polygon', { 'class': dashed ? 'dn-softh' : 'dn-arh', points: x2 + ',' + y2 + ' ' + (bx - uy * hw) + ',' + (by + ux * hw) + ' ' + (bx + uy * hw) + ',' + (by - ux * hw) }, p);
      }
      var G = {};
      function grp(name) { G[name] = el('g', {}, svg); return G[name]; }
      /* world, right of the memory */
      var g = grp('world');
      el('rect', { 'class': 'dn-box', x: 316, y: 14, width: 74, height: 48, rx: 6 }, g);
      el('circle', { 'class': 'qf-robot', cx: 338, cy: 38, r: 9 }, g);
      txt(g, 368, 43, 'world', 'font-size:15px;font-weight:600');
      /* memory strip */
      g = grp('mem');
      var MX = 14, CW = 19, CG = 3, NC = 13, i;
      for (i = 0; i < NC; i++) el('rect', { 'class': 'dn-cell', x: MX + i * (CW + CG), y: 20, width: CW, height: 34, rx: 2 }, g);
      txt(g, 152, 76, 'replay memory', 'font-size:15px;font-weight:600');
      g = grp('newc');
      el('rect', { 'class': 'dn-cell dn-new', x: MX + (NC - 1) * (CW + CG), y: 20, width: CW, height: 34, rx: 2 }, g);
      arrow(g, 316, 37, MX + NC * (CW + CG) - CG, 37);
      g = grp('picks');
      [1, 4, 6, 9, 11].forEach(function (k) { el('rect', { 'class': 'dn-pick', x: MX + k * (CW + CG) - 2, y: 18, width: CW + 4, height: 38, rx: 3 }, g); });
      /* the two networks */
      g = grp('tnet');
      el('rect', { 'class': 'dn-copy', x: 14, y: 104, width: 150, height: 50, rx: 8 }, g);
      txt(g, 89, 126, 'target network', 'font-size:14.5px;font-weight:700;fill:var(--fig-amber)');
      txt(g, 89, 145, 'slow copy', 'font-size:15px;fill:var(--fig-amber)');
      g = grp('lnet');
      el('rect', { 'class': 'dn-live', x: 236, y: 104, width: 150, height: 50, rx: 8 }, g);
      txt(g, 311, 126, 'live network', 'font-size:14.5px;font-weight:700;fill:var(--fig-blue)');
      txt(g, 311, 145, 'learns, picks moves', 'font-size:15px;fill:var(--fig-blue)');
      g = grp('actar'); arrow(g, 350, 104, 350, 62);
      g = grp('toT'); arrow(g, 60, 54, 60, 104);
      g = grp('toL'); arrow(g, 270, 54, 270, 104);
      /* target, played value, gap */
      g = grp('yv');
      el('rect', { 'class': 'dn-box', x: 30, y: 184, width: 118, height: 32, rx: 5, style: 'stroke:var(--fig-teal);stroke-width:2px' }, g);
      txt(g, 89, 206, 'target', 'font-size:14.5px;font-weight:700;fill:var(--fig-teal)');
      arrow(g, 89, 154, 89, 184);
      g = grp('qv');
      el('rect', { 'class': 'dn-box', x: 252, y: 184, width: 118, height: 32, rx: 5, style: 'stroke:var(--fig-violet);stroke-width:2px' }, g);
      txt(g, 311, 206, 'played value', 'font-size:14.5px;font-weight:700;fill:var(--fig-violet)');
      arrow(g, 311, 154, 311, 184);
      g = grp('gap');
      el('rect', { 'class': 'dn-gapf', x: 170, y: 184, width: 60, height: 32, rx: 5 }, g);
      txt(g, 200, 206, 'gap', 'font-size:14.5px;font-weight:700;fill:var(--fig-rose)');
      arrow(g, 148, 200, 170, 200); arrow(g, 252, 200, 230, 200);
      /* loss and gradient step */
      g = grp('loss');
      el('rect', { 'class': 'dn-box', x: 110, y: 248, width: 180, height: 36, rx: 6 }, g);
      txt(g, 200, 272, 'loss, one gradient step', 'font-size:14.5px;font-weight:700');
      arrow(g, 200, 216, 200, 248);
      g = grp('lossar');
      el('polyline', { 'class': 'dn-ar', points: '290,266 380,266 380,168', style: 'fill:none' }, g);
      el('polygon', { 'class': 'dn-arh', points: '380,154 374,168 386,168' }, g);
      /* soft update */
      g = grp('soft');
      arrow(g, 236, 129, 164, 129, true);
      txt(g, 200, 119, 'soft', 'font-size:15px;font-weight:600;fill:var(--fig-amber)'); txt(g, 200, 151, 'update', 'font-size:15px;font-weight:600;fill:var(--fig-amber)');

      var STAGE = [
        ['world', 'mem', 'newc', 'lnet', 'actar'],
        ['mem', 'picks'],
        ['mem', 'picks', 'toT', 'tnet', 'yv'],
        ['mem', 'picks', 'toL', 'lnet', 'qv', 'gap', 'yv'],
        ['gap', 'loss', 'lossar', 'lnet', 'qv', 'yv'],
        ['lnet', 'tnet', 'soft']
      ];
      var LINES = [[], [], [0], [1], [2, 3], [4]];
      var TEXT = [
        'The agent picks a move epsilon-greedy from the live network, makes it, and stores the step in replay memory.',
        'A batch of remembered steps is drawn at random from far-apart moments.',
        'For each step in the batch, the target network gives the best move value in the next state, and the reward is added to make the target.',
        'The live network gives its value for each move that was played, and the gap to the target is the TD error.',
        'The loss averages the penalties over the batch, and one gradient step changes the live weights to shrink it.',
        'The target network moves a small share of the way toward the live network, ready for the next training step.'
      ];
      var dots = document.getElementById('dwDots'), prev = document.getElementById('dwPrev'), next = document.getElementById('dwNext'), out = document.getElementById('dwOut');
      var st = 0, NST = STAGE.length;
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
        var card = document.getElementById('dqnStep1Eq');
        if (card) Array.prototype.forEach.call(card.querySelectorAll('[data-eqline]'), function (e) { e.classList.toggle('eq-active', LINES[st].indexOf(+e.getAttribute('data-eqline')) >= 0); });
        if (card) card.classList.toggle('dqn-empty', LINES[st].length === 0);
      }
      draw();
      var wtDemo = document.getElementById('dqnStep1');
      if (wtDemo) wtDemo.wtStep = function (ordinal) { st = Math.max(0, Math.min(NST - 1, ordinal | 0)); draw(); };
    })();
    