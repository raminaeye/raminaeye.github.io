
    /* One Q-learning update, step by step. Three kinds of step; seven stages each.
       Bars are battery still to spend (minus the move value); lengths are drawn to a per-step scale, never printed. */
    (function () {
      var svg = document.getElementById('qwSvg'), out = document.getElementById('qwOut');
      if (!svg || !window.qF) return;
      var F = window.qF, ETA = 0.5, NSTEP = 7;
      var MOVE = ['up', 'right', 'down', 'left'];
      var SC = [
        { s: [2, 4], a: 1, next: [2, 5], rew: 1, rowS: [9, 6, 100, 10], rowN: [8, 7, 100, 9], scale: 12 },
        { s: [2, 5], a: 2, next: [3, 0], ledge: [3, 5], rew: 100, rowS: [8, 7, 20, 9], rowN: [13, 100, 14, 14], scale: 120, explore: true },
        { s: [2, 11], a: 2, next: [3, 11], rew: 1, rowS: [3, 2.5, 1.6, 3], rowN: null, scale: 3.5, dock: true }
      ];
      var TEXT = [
        ['The robot stands on this square. Its row of the table lights up, with a bar per move showing the battery each move is expected to cost from here.',
         'Epsilon-greedy usually exploits. The shortest bar is the move right, so the robot plays it.',
         'The world answers. The move uses a little battery, the step&#8217;s reward, and the robot lands on the square to the right. The ghost marks where the robot stood.',
         'The row of the square it landed on lights up. Its shortest bar, the best next value, is outlined. The word best sits beneath it. The best move from there is what the target will add to the step reward.',
         'The target is the step&#8217;s reward plus the discounted best next value, the little battery this step used plus the outlined bar. The dark cap is the step reward, the purple length beneath it is the best score where the robot landed, and the green line marks the target level. The target adds what follows the landing to what the step itself cost.',
         'The red gap between the played bar and the target is the TD error. The target is longer, so this move costs more than the table thought.',
         'The played bar moves part of the way toward the target, the learning rate&#8217;s share of the gap. Every other bar stays as it was. The dashed outline marks where the bar stood.'],
        ['The robot stands next to the ledge. Its row lights up, with a bar per move showing the battery each is expected to cost. The shortest bar is the move the robot would play if it exploited, and the ledge sits one step down. A random move here can step onto the ledge, so the row matters before any move is drawn.',
         'This time the small random chance comes up, so the robot explores. It picks the move down at random. The bold down label and the random label beneath the bar mark the move played, not the shortest bar, and no equation line lights, since the greedy rule did not choose it.',
         'The world answers. The robot steps onto the ledge, which uses a lot of battery and puts it back at the start. The episode goes on. The ghost marks where the robot stood, and the red chip shows the step cost a lot of battery.',
         'The square it lands on is the start. That row lights up, and its shortest bar, the move up, is outlined.',
         'The target is the step&#8217;s reward, a lot of battery, plus the start&#8217;s best next value. It is far longer than the guess.',
         'The red gap is huge. A fall is the biggest surprise on this floor.',
         'The bar for moving down here grows a long way toward the target. Next time, this move looks much worse.'],
        ['The robot stands just above the dock. Its row lights up, with a bar per move. The shortest bar points down, onto the dock, and the episode ends there. The move down ends the episode, so its bar is the one the update will change.',
         'Epsilon-greedy exploits. The shortest bar is down, onto the dock. The bold down label and the played label beneath the bar name which bar the update will change. The greedy move is down, so the update changes the bar for moving down.',
         'The world answers. The move uses a little battery and the robot reaches the dock. The episode ends. The ghost marks where it stood, and the chip reads that the episode ends.',
         'There is no next square to look at. At the dock the episode is over. The words read that the episode is over and there is nothing to add, since the robot has nowhere to land next. No row lights up and no best bar is outlined, because there is no next square to judge. The looking ahead stops there, and the target stands on the step reward alone.',
         'At the dock the target is the step&#8217;s reward alone, the little battery this move used. No best next score joins it, since there is no next square, so the column is one short length. The green line marks the target level, and the played bar waits beside it for the gap to be measured. The target is just the step reward, since nothing follows the landing.',
         'This time the target is shorter than the played bar. The red gap says this move costs less than the table thought. The target line cuts across the played bar, and the gap shades between them.',
         'The played bar shrinks part of the way toward the target. Every other bar stays as it was. The dashed outline marks where the bar stood, and the bar sits closer to the target without reaching it.']
      ];
      var LIGHT = [
        [[], [4], [], [0, 1], [0, 1], [2], [3]],
        [[], [], [], [0, 1], [0, 1], [2], [3]],
        [[], [4], [], [0], [0], [2], [3]]
      ];
      var sc = 0, st = 0;
      var dots = document.getElementById('qwDots'), prev = document.getElementById('qwPrev'), nextB = document.getElementById('qwNext'), resetB = document.getElementById('qwReset');
      for (var i = 0; i < NSTEP; i++) (function (i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'qw-dot'; b.textContent = String(i + 1);
        b.setAttribute('aria-label', 'Stage ' + (i + 1));
        b.addEventListener('click', function () { st = i; draw(); });
        dots.appendChild(b);
      })(i);
      var scBtns = document.querySelectorAll('#qWalk [data-sc]');
      Array.prototype.forEach.call(scBtns, function (b) {
        b.addEventListener('click', function () { sc = +b.getAttribute('data-sc'); st = 0; draw(); });
      });
      prev.addEventListener('click', function () { if (st > 0) { st--; draw(); } });
      nextB.addEventListener('click', function () { if (st < NSTEP - 1) { st++; draw(); } });
      resetB.addEventListener('click', function () { st = 0; draw(); });
      var TOP = 166, MAXL = 124, BW = 24;
      var LCOL = [18, 58, 98, 138, 184], RCOL = [234, 274, 314, 354];
      function len(v, scale) { return MAXL * Math.min(1, v / scale); }
      function bar(x, v, scale, cls, parent) {
        var l = len(v, scale);
        return F.el('rect', { 'class': cls, x: x - BW / 2, y: TOP, width: BW, height: Math.max(l, 2), rx: 2 }, parent || svg);
      }
      function draw() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var d = SC[sc], best = null, target, guess = d.rowS[d.a], k;
        if (d.rowN) { best = 0; for (k = 1; k < 4; k++) if (d.rowN[k] < d.rowN[best]) best = k; }
        target = d.rew + (d.rowN ? d.rowN[best] : 0);
        var newv = guess + ETA * (target - guess);
        /* the floor */
        var f = F.floor(svg, { x0: 68, y0: 6, cell: 22 });
        var here = st >= 2 ? d.next : d.s;
        if (st >= 2 && d.ledge) {
          var lx = f.cx(d.ledge[1]), ly = f.cy(d.ledge[0]);
          F.el('line', { 'class': 'qf-x', x1: lx - 6, y1: ly - 6, x2: lx + 6, y2: ly + 6 }, svg);
          F.el('line', { 'class': 'qf-x', x1: lx - 6, y1: ly + 6, x2: lx + 6, y2: ly - 6 }, svg);
        }
        if (st >= 2) F.el('circle', { 'class': 'qf-ghost', cx: f.cx(d.s[1]), cy: f.cy(d.s[0]), r: 7 }, svg);
        if (st >= 6) {
          var tx = f.cx(d.s[1]), ty = f.cy(d.s[0]), dx = F.DC[d.a], dy = F.DR[d.a], s7 = 7;
          var p1 = (tx - dy * s7) + ',' + (ty - dx * s7), p2 = (tx + dy * s7) + ',' + (ty + dx * s7), p3 = (tx + dx * s7) + ',' + (ty + dy * s7);
          F.el('polygon', { points: p1 + ' ' + p2 + ' ' + p3, fill: 'var(--fig-violet)', 'fill-opacity': '0.85' }, svg);
        }
        if (st >= 3 && !d.dock) F.el('rect', { 'class': 'qf-next', x: 68 + 22 * d.next[1] + 1.5, y: 6 + 22 * d.next[0] + 1.5, width: 19, height: 19 }, svg);
        F.robot(svg, f.cx(here[1]), f.cy(here[0]), 7);
        /* the battery chip, from the step the floor answers */
        if (st >= 2) {
          var chipFill = d.dock ? 'var(--fig-teal-fill)' : d.ledge ? 'var(--fig-rose-fill)' : 'var(--fig-amber-fill)';
          var chipStroke = d.dock ? 'var(--fig-teal)' : d.ledge ? 'var(--fig-rose)' : 'var(--fig-amber)';
          F.el('rect', { x: 145, y: 100, width: 110, height: 22, rx: 11, fill: chipFill, stroke: chipStroke, 'stroke-width': 1.5 }, svg);
          if (d.dock) F.txt(svg, 200, 115, 'episode ends', 'font-size:13.5px;fill:var(--fig-teal)', 'middle');
          else {
            F.txt(svg, 183, 115, '\u2212', 'font-size:14px;font-weight:700;fill:' + chipStroke, 'middle');
            F.el('rect', { x: 192, y: 106, width: 24, height: 10, rx: 2, fill: 'none', stroke: chipStroke, 'stroke-width': 1.5 }, svg);
            F.el('rect', { x: 216, y: 109, width: 3, height: 4, fill: chipStroke }, svg);
          }
        }
        /* panel titles and column labels */
        F.txt(svg, 78, 140, 'this square', 'font-size:14px;font-weight:700');
        F.txt(svg, 294, 140, 'next square', 'font-size:14px;font-weight:700' + ((st >= 3 && !d.dock) ? ';fill:var(--fig-teal)' : ';fill:var(--fig-muted)'));
        for (k = 0; k < 4; k++) {
          F.txt(svg, LCOL[k], 158, MOVE[k], 'font-size:14px' + (st >= 1 && k === d.a ? ';font-weight:700;fill:var(--fig-amber)' : ''));
          F.txt(svg, RCOL[k], 158, MOVE[k], 'font-size:14px' + ((st >= 3 && !d.dock) ? '' : ';fill:var(--fig-muted)'));
        }
        F.txt(svg, LCOL[4], 158, 'target', 'font-size:14px;font-weight:700' + (st >= 4 ? ';fill:var(--fig-teal)' : ';fill:var(--fig-muted)'));
        for (k = 0; k < 4; k++) {
          F.el('rect', { 'class': 'qb-track', x: LCOL[k] - BW / 2, y: TOP, width: BW, height: MAXL, rx: 2 }, svg);
          F.el('rect', { 'class': 'qb-track', x: RCOL[k] - BW / 2, y: TOP, width: BW, height: MAXL, rx: 2 }, svg);
        }
        F.el('rect', { 'class': 'qb-track', x: LCOL[4] - BW / 2, y: TOP, width: BW, height: MAXL, rx: 2 }, svg);
        /* this square's row */
        var barsG = F.el('g', { id: 'qwBars' }, svg);
        var shown = [];
        for (k = 0; k < 4; k++) shown[k] = (st >= 6 && k === d.a) ? newv : d.rowS[k];
        var shortest = 0;
        for (k = 1; k < 4; k++) if (shown[k] < shown[shortest]) shortest = k;
        for (k = 0; k < 4; k++) {
          var v = shown[k];
          var br = bar(LCOL[k], v, d.scale, (st >= 1 && k !== d.a) ? 'qb-bar qb-dim' : 'qb-bar', barsG);
          /* The shortest bar is the move the greedy rule plays. The id is
             re-emitted on every redraw, since the scenario and the stage
             move which bar is shortest. */
          if (k === shortest) br.setAttribute('id', 'qwShortest');
        }
        if (st >= 1) F.txt(svg, LCOL[d.a], 306, d.explore ? 'random' : 'played', 'font-size:14px;font-weight:700;fill:var(--fig-amber)');
        if (st >= 6) F.el('rect', { 'class': 'qb-old', x: LCOL[d.a] - BW / 2, y: TOP, width: BW, height: len(guess, d.scale), rx: 2 }, svg);
        /* next square's row */
        if (st >= 3) {
          if (d.dock) {
            F.txt(svg, 294, 214, 'the episode is over,', 'font-size:14px', 'middle', 'mtd-sub');
            F.txt(svg, 294, 232, 'nothing to add', 'font-size:14px', 'middle', 'mtd-sub');
          } else {
            for (k = 0; k < 4; k++) bar(RCOL[k], d.rowN[k], d.scale, 'qb-bar');
            F.el('rect', { 'class': 'qb-best', x: RCOL[best] - BW / 2 - 3, y: TOP - 3, width: BW + 6, height: len(d.rowN[best], d.scale) + 6, rx: 3 }, svg);
            F.txt(svg, RCOL[best], 306, 'best', 'font-size:14px;font-weight:700');
          }
        }
        /* the target column */
        if (st >= 4) {
          var lr = len(d.rew, d.scale), lt = len(target, d.scale);
          F.el('rect', { 'class': 'qb-rew', x: LCOL[4] - BW / 2, y: TOP, width: BW, height: Math.max(lr, 2) }, svg);
          if (lt > lr) F.el('rect', { 'class': 'qb-bar', x: LCOL[4] - BW / 2, y: TOP + lr, width: BW, height: lt - lr }, svg);
          if (st >= 5) {
            var lg = len(guess, d.scale), a0 = Math.min(lg, lt), a1 = Math.max(lg, lt);
            if (st === 5) F.el('rect', { 'class': 'qb-gap', x: LCOL[d.a] - BW / 2, y: TOP + a0, width: BW, height: Math.max(a1 - a0, 2) }, svg);
          }
          F.el('line', { 'class': 'qb-target', x1: Math.min(LCOL[d.a], LCOL[4]) - BW / 2 - 4, y1: TOP + lt, x2: Math.max(LCOL[d.a], LCOL[4]) + BW / 2 + 4, y2: TOP + lt }, svg);
        }
        out.innerHTML = TEXT[sc][st];
        Array.prototype.forEach.call(scBtns, function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-sc') === sc ? 'true' : 'false'); });
        Array.prototype.forEach.call(dots.children, function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-current', i === st ? 'step' : 'false'); });
        prev.disabled = st === 0; nextB.disabled = st === NSTEP - 1;
        var card = document.getElementById('qWalkEq');
        if (card) {
          var lit = LIGHT[sc][st];
          Array.prototype.forEach.call(card.querySelectorAll('[data-eqline]'), function (e) { e.classList.toggle('eq-active', lit.indexOf(+e.getAttribute('data-eqline')) >= 0); });
          card.classList.toggle('qw-empty', lit.length === 0);
        }
      }
      /* Auto-advance for the walkthrough player (F-1323): the narration
         drives the walk through all 21 stages, so one press of Play
         goes on without stopping. The player's stepTool passes the
         tool-segment ordinal. That ordinal counts the figure
         introduction too: it resolves to the figure-part unit for
         this demo's SVG, so the first tool segment (Ordinary stage 1)
         arrives with ordinal 1, not 0. Subtract that one, so ordinal
         1 shows stage 1, ordinal 2 shows stage 2, and ordinal 21
         shows stage 21. Ordinal 0 is the figure introduction itself,
         which also shows stage 1, the walk's starting state. */
      document.getElementById('qWalk').wtStep = function (ordinal) {
        var s = Math.min(Math.max(typeof ordinal === 'number' ? ordinal - 1 : 0, 0), 20);
        var nsc = Math.floor(s / 7), nst = s % 7;
        if (nsc !== sc || nst !== st) { sc = nsc; st = nst; draw(); }
      };
      draw();
    })();
    