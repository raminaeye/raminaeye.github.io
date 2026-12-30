
    /* One Double DQN target, step by step. Bars are scores; lengths are drawn to a per-row scale, never printed. */
    (function () {
      var NS = 'http://www.w3.org/2000/svg';
      var svg = document.getElementById('ddqnStepSvg'), out = document.getElementById('ddwOut');
      if (!svg) return;
      var NSTEP = 6;
      var MOVE = ['left', 'right', 'fire', 'down'];
      var LIVE = [0.45, 0.60, 0.85, 0.30];
      var TGT = [0.50, 0.90, 0.55, 0.35];
      var TEXT = [
        'A step is sampled from memory, with this screen, the right press, the points, and the next screen.',
        'The live network scores the next screen\u2019s moves. Each bar is one press\u2019s score from the live network, and a taller bar is a higher score, with the played move\u2019s bar still sitting above the rows. Take a next screen where the fire press is tallest: the live row shows the fire press ahead, and nothing is picked yet.',
        'The top bar, the fire press, is picked. The outline sits on the tallest bar in the live row, and the label reads Picked by the live network, so the move comes from the live network alone. Take the same next screen: the fire press is tallest, so it is the pick, and the target network has not scored it yet.',
        'The target network scores the next screen, and the bar under the fire press is the score used, not the target network\u2019s own top bar. The target row sits below the live row, its tallest bar shaded faint, and the ring sits on the bar under the live pick, which is the score the target will use. Take the same next screen: the target row\u2019s tallest bar is the right press, yet the ring stays on the fire press, the live pick.',
        'The target is the points plus the discounted score of the live pick. The green line above the played move\u2019s bar is the target, formed from the step\u2019s points and the target network\u2019s score for the live pick. Take the same remembered step: the marker sits above the played move\u2019s bar, and the bar has not moved yet.',
        'The loss moves the played move\u2019s bar at the top toward the target. The dashed outline marks where the bar stood, the solid bar sits closer to the target line, and the other bars stay where they were. Take the same remembered step: the played move\u2019s bar has moved toward its target, while the live and target rows are unchanged.'
      ];
      var LINE = [[], [], [2], [0, 1], [3], []];
      var st = 0;
      function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
      function txt(p, x, y, s, stl, anchor, cls) {
        var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'middle', style: stl || 'font-size:13.5px' }, p);
        if (cls) t.setAttribute('class', cls);
        t.textContent = s; return t;
      }
      function barRow(p, y0, vals, scale, cls, faintIdx) {
        for (var k = 0; k < 4; k++) {
          var h = Math.max(vals[k] * scale, 2), cx = 150 + k * 55;
          el('rect', { 'class': (faintIdx === k ? 'dd-bartf' : cls), x: cx - 13, y: y0 - h, width: 26, height: h, rx: 2 }, p);
          txt(p, cx, y0 + 15, MOVE[k], 'font-size:13.5px');
          txt(p, cx, y0 + 28, 'press', 'font-size:13.5px');
        }
      }
      function draw() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        /* the drawn step */
        el('rect', { 'class': 'dd-box', x: 10, y: 8, width: 380, height: 50, rx: 6 }, svg);
        txt(svg, 60, 38, 'this screen');
        txt(svg, 140, 32, 'right');
        txt(svg, 140, 45, 'press');
        txt(svg, 205, 38, 'points');
        txt(svg, 295, 38, 'next screen');
        el('polygon', { 'class': 'dd-arrowh', points: '102,38 96,33 96,43' }, svg);
        el('polygon', { 'class': 'dd-arrowh', points: '172,38 166,33 166,43' }, svg);
        el('polygon', { 'class': 'dd-arrowh', points: '245,38 239,33 239,43' }, svg);
        /* the played move's bar */
        txt(svg, 8, 92, 'played move', 'font-size:13.5px', 'start');
        var curH = 8, newH = 17.4, tgtY = 86.4;
        if (st >= 5) {
          el('rect', { 'class': 'dd-barl', x: 217, y: 108 - newH, width: 26, height: newH, rx: 2 }, svg);
          el('rect', { 'class': 'dd-barold', x: 217, y: 108 - curH, width: 26, height: curH, rx: 2 }, svg);
        } else {
          el('rect', { 'class': 'dd-barl', x: 217, y: 108 - curH, width: 26, height: curH, rx: 2 }, svg);
        }
        if (st >= 4) {
          el('line', { 'class': 'dd-marker', x1: 200, y1: tgtY, x2: 260, y2: tgtY }, svg);
          txt(svg, 268, 89, 'target', 'font-size:13.5px;fill:var(--fig-teal)', 'start');
        }
        /* the live network's row */
        if (st >= 1) {
          txt(svg, 8, 168, 'live network', 'font-size:13.5px', 'start');
          barRow(svg, 185, LIVE, 58, 'dd-bart', -1);
          if (st >= 2) {
            el('rect', { 'class': 'dd-pick', x: 247, y: 185 - 49, width: 26, height: 49, rx: 2 }, svg);
            txt(svg, 260, 125, 'Picked by the live network');
          }
        }
        /* the target network's row */
        if (st >= 3) {
          txt(svg, 8, 278, 'target network', 'font-size:13.5px', 'start');
          barRow(svg, 295, TGT, 58, 'dd-bart', 1);
          el('rect', { 'class': 'dd-ringg', x: 247, y: 295 - 32, width: 26, height: 32, rx: 2 }, svg);
          txt(svg, 205, 233, 'DQN would use this one');
        }
        out.textContent = TEXT[st];
        var lit = LINE[st];
        var card = document.getElementById('ddqnStepEq');
        if (card) Array.prototype.forEach.call(card.querySelectorAll('[data-eqline]'), function (e) { e.classList.toggle('eq-active', lit.indexOf(+e.getAttribute('data-eqline')) >= 0); });
        if (card) card.classList.toggle('ddqn-empty', lit.length === 0);
        var dots = document.querySelectorAll('#ddwDots .ddw-dot');
        for (var j = 0; j < dots.length; j++) dots[j].classList.toggle('on', j === st);
        document.getElementById('ddwPrev').disabled = (st === 0);
        document.getElementById('ddwNext').disabled = (st === NSTEP - 1);
      }
      var dots = document.getElementById('ddwDots');
      for (var i = 0; i < NSTEP; i++) (function (i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'ddw-dot'; b.textContent = String(i + 1);
        b.setAttribute('aria-label', 'Stage ' + (i + 1));
        b.addEventListener('click', function () { st = i; draw(); });
        dots.appendChild(b);
      })(i);
      document.getElementById('ddwPrev').addEventListener('click', function () { if (st > 0) { st--; draw(); } });
      document.getElementById('ddwNext').addEventListener('click', function () { if (st < NSTEP - 1) { st++; draw(); } });
      draw();
      var wtDemo = document.getElementById('ddqnStep');
      if (wtDemo) wtDemo.wtStep = function (ordinal) { st = Math.max(0, Math.min(NSTEP - 1, ordinal | 0)); draw(); };
    })();
    