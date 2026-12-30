
    /* One SARSA update near the ledge, step by step. Bars are battery still to spend (minus the move value); lengths are drawn to one scale, never printed. */
    (function () {
      var svg = document.getElementById('swSvg'), out = document.getElementById('swOut');
      if (!svg || !window.sF) return;
      var F = window.sF, ETA = 0.5, NSTEP = 6;
      var MOVE = ['up', 'right', 'down', 'left'];
      var D = { s: [2, 5], a: 1, next: [2, 6], rew: 1, rowS: [14, 6, 20, 12], rowN: [13, 6, 22, 11], scale: 24, drawNext: 2 };
      var TEXT = [
        'The walk starts here, with the floor above and the row of bars for this square below. The token sits on the played bar, the right bar, the move the robot just played. The next move is already drawn, and the walk follows what that move does to the played score.',
        'The robot plays right, the step it just took. Only the played bar stays full colour, with the label played beneath it and the token sitting on it, so the eye reads which entry the update will change; the other bars dim. The step cost a little battery, and that reward is the first of the two terms of the target.',
        'The robot lands on the next square, a ghost marking the square it left, so the played bar still ties to the step just played. The next move was drawn before the walk started, and the token still sits on this square\u2019s bar; it lands on the drawn move\u2019s bar at the next stage.',
        'The marker forms from the step\u2019s reward plus the score of the token\u2019s bar, while the best bar stays outlined faintly to show what Q-learning would have used. The next row is drawn, with a bar per move, and the drawn bar is marked explore: epsilon-greedy picks the next move before the update, and the label makes that choice visible. The drawn move is down, so the explore label marks the down bar of the next row and the fall risk is in view before the update. The landing square is outlined.',
        'The gap between the played bar and the target shades as the TD error, and the played bar moves part of the way to the marker. The marker is the reward plus the next move bar\u2019s score, and the gap is the surprise. The dashed outline marks the old bar, and the faint outline is the best bar Q-learning would have used.',
        'The token becomes the move for the next step, and the walkthrough rolls forward from the new cell. The shading drops, so the moved bar stands settled, and the next move label marks the move played next.'
      ];
      var LINE = [[0], [1], [0], [1], [2, 3], [3]];
      var st = 0;
      var dots = document.getElementById('swDots'), prev = document.getElementById('swPrev'), nextB = document.getElementById('swNext');
      for (var i = 0; i < NSTEP; i++) (function (i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'qw-dot'; b.textContent = String(i + 1);
        b.setAttribute('aria-label', 'Stage ' + (i + 1));
        b.addEventListener('click', function () { st = i; draw(); });
        dots.appendChild(b);
      })(i);
      prev.addEventListener('click', function () { if (st > 0) { st--; draw(); } });
      nextB.addEventListener('click', function () { if (st < NSTEP - 1) { st++; draw(); } });
      var TOP = 142, MAXL = 124, BW = 24;
      var LCOL = [18, 58, 98, 138, 184], RCOL = [234, 274, 314, 354];
      function len(v, scale) { return MAXL * Math.min(1, v / scale); }
      function bar(x, v, scale, cls) {
        var l = len(v, scale);
        F.el('rect', { 'class': cls, x: x - BW / 2, y: TOP, width: BW, height: Math.max(l, 2), rx: 2 }, svg);
        return l;
      }
      function draw() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var best = 0, k;
        for (k = 1; k < 4; k++) if (D.rowN[k] < D.rowN[best]) best = k;
        var target = D.rew + D.rowN[D.drawNext], guess = D.rowS[D.a];
        var newv = guess + ETA * (target - guess);
        /* the floor */
        var f = F.floor(svg, { x0: 68, y0: 6, cell: 22 });
        var here = st >= 2 ? D.next : D.s;
        if (st >= 2) F.el('circle', { 'class': 'qf-ghost', cx: f.cx(D.s[1]), cy: f.cy(D.s[0]), r: 7 }, svg);
        if (st >= 3 && st <= 4) F.el('rect', { 'class': 'qf-next', x: 68 + 22 * D.next[1] + 1.5, y: 6 + 22 * D.next[0] + 1.5, width: 19, height: 19 }, svg);
        F.robot(svg, f.cx(here[1]), f.cy(here[0]), 7);
        /* panel titles and column labels */
        F.txt(svg, 78, 116, 'this square', 'font-size:14px;font-weight:700');
        F.txt(svg, 294, 116, 'next square', 'font-size:14px;font-weight:700' + ((st >= 3) ? ';fill:var(--fig-teal)' : ';fill:var(--fig-muted)'));
        for (k = 0; k < 4; k++) {
          F.txt(svg, LCOL[k], 134, MOVE[k], 'font-size:14px' + (st >= 1 && k === D.a ? ';font-weight:700;fill:var(--fig-amber)' : ''));
          F.txt(svg, RCOL[k], 134, MOVE[k], 'font-size:14px' + ((st >= 3) ? '' : ';fill:var(--fig-muted)'));
        }
        F.txt(svg, LCOL[4], 134, 'target', 'font-size:14px;font-weight:700' + (st >= 3 ? ';fill:var(--fig-teal)' : ';fill:var(--fig-muted)'));
        for (k = 0; k < 4; k++) {
          F.el('rect', { 'class': 'qb-track', x: LCOL[k] - BW / 2, y: TOP, width: BW, height: MAXL, rx: 2 }, svg);
          F.el('rect', { 'class': 'qb-track', x: RCOL[k] - BW / 2, y: TOP, width: BW, height: MAXL, rx: 2 }, svg);
        }
        F.el('rect', { 'class': 'qb-track', x: LCOL[4] - BW / 2, y: TOP, width: BW, height: MAXL, rx: 2 }, svg);
        /* this square's row */
        for (k = 0; k < 4; k++) {
          if (st === 4 && k === D.a) {
            var lg = len(guess, D.scale), lt = len(target, D.scale), a0 = Math.min(lg, lt), a1 = Math.max(lg, lt);
            F.el('rect', { 'class': 'qb-gap', x: LCOL[k] - BW / 2, y: TOP + a0, width: BW, height: Math.max(a1 - a0, 2) }, svg);
            bar(LCOL[k], newv, D.scale, 'qb-bar');
            F.el('rect', { 'class': 'qb-old', x: LCOL[k] - BW / 2, y: TOP, width: BW, height: len(guess, D.scale), rx: 2 }, svg);
            continue;
          }
          var v = (st >= 5 && k === D.a) ? newv : D.rowS[k];
          bar(LCOL[k], v, D.scale, (st >= 1 && k !== D.a) ? 'qb-bar qb-dim' : 'qb-bar');
        }
        if (st >= 1) F.txt(svg, LCOL[D.a], 282, 'played', 'font-size:14px;font-weight:700;fill:var(--fig-amber)');
        if (st >= 5) F.el('rect', { 'class': 'qb-old', x: LCOL[D.a] - BW / 2, y: TOP, width: BW, height: len(guess, D.scale), rx: 2 }, svg);
        /* the token: on the played bar first, then on the drawn next bar */
        var tokX = st < 3 ? LCOL[D.a] : RCOL[D.drawNext];
        var tok = F.el('circle', { 'class': 'sr-token', cx: tokX, cy: TOP + 10, r: 7, style: 'fill:var(--fig-panel)' }, svg);
        /* next square's row */
        if (st >= 3) {
          for (k = 0; k < 4; k++) bar(RCOL[k], D.rowN[k], D.scale, 'qb-bar');
          if (st >= 3) F.el('rect', { 'class': 'qb-best', x: RCOL[best] - BW / 2 - 3, y: TOP - 3, width: BW + 6, height: len(D.rowN[best], D.scale) + 6, rx: 3, style: 'opacity:.45' }, svg);
          F.txt(svg, RCOL[D.drawNext], 282, st === 3 ? 'explore' : 'next move', 'font-size:14px;font-weight:700' + (st === 3 ? ';fill:var(--fig-amber)' : ';fill:var(--fig-teal)'));
          svg.appendChild(tok);
        }
        /* the target column */
        if (st >= 3) {
          var lr = len(D.rew, D.scale), lt = len(target, D.scale);
          F.el('rect', { 'class': 'qb-rew', x: LCOL[4] - BW / 2, y: TOP, width: BW, height: Math.max(lr, 2) }, svg);
          if (lt > lr) F.el('rect', { 'class': 'qb-bar', x: LCOL[4] - BW / 2, y: TOP + lr, width: BW, height: lt - lr }, svg);
          F.el('line', { 'class': 'qb-target', x1: Math.min(LCOL[D.a], LCOL[4]) - BW / 2 - 4, y1: TOP + lt, x2: Math.max(LCOL[D.a], LCOL[4]) + BW / 2 + 4, y2: TOP + lt }, svg);
        }
        out.innerHTML = TEXT[st];
        Array.prototype.forEach.call(dots.children, function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-current', i === st ? 'step' : 'false'); });
        prev.disabled = st === 0; nextB.disabled = st === NSTEP - 1;
        var card = document.getElementById('sarsaWalkEq');
        if (card) Array.prototype.forEach.call(card.querySelectorAll('[data-eqline]'), function (e) { e.classList.toggle('eq-active', LINE[st].indexOf(+e.getAttribute('data-eqline')) >= 0); });
      }
      draw();
      var wtDemo = document.getElementById('sarsaWalk');
      if (wtDemo) wtDemo.wtStep = function (ordinal) {
        st = Math.max(0, Math.min(NSTEP - 1, ordinal | 0));
        draw();
      };
    })();
    