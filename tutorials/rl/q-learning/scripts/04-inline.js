
    /* The tool: tabular Q-learning on the floor, seeded, from a zero or a gloomy start.
       Knobs: the starting scores and the exploring chance (four positions each). The learning rate is fixed at 0.5.
       A run lasts 200 episodes; at rest the finished run is shown. Cells are shaded by the best score there, brighter
       where less battery is still to spend; a cell with a move not yet tried is hatched from a zero start and grey from a gloomy one.
       Arrows: the table's best move on cells whose best move has been tried; dashed line: the route those arrows trace from the start,
       drawn offset toward the top left of each square so it never covers an arrow head. While a run plays, the episode's path
       is drawn and falls flash on the ledge. Readout in words only. */
    (function () {
      var svg = document.getElementById('qtSvg'), out = document.getElementById('qtOut');
      if (!svg || !window.qF) return;
      var F = window.qF, N = 200, LR = 0.5, GAMMA = 1;
      var SEEDS = [11, 80, 223, 238];
      var EPSV = [0, 0.05, 0.1, 0.2];
      var seedIdx = 0, startIdx = 0, epsIdx = 2, ep = 0, playedThru = false, timer = null, dwell = false, dwellSkip = false, shownV = null, pendV = null, pendN = 0;
      var Q, tried, rnd, lastSegs, lastFalls;
      var zeroB = document.getElementById('qtZero'), gloomyB = document.getElementById('qtGloomy'), startNote = document.getElementById('qtStartNote');
      var epsBtns = [document.getElementById('qtE0'), document.getElementById('qtE1'), document.getElementById('qtE2'), document.getElementById('qtE3')];
      var playB = document.getElementById('qtPlay'), oneB = document.getElementById('qtOne'), resetB = document.getElementById('qtReset');
      var prog = document.getElementById('qtProg');
      function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
      function clear() {
        var start = startIdx === 0 ? 0 : -100;
        Q = []; tried = [];
        for (var i = 0; i < 48; i++) { Q.push([start, start, start, start]); tried.push([false, false, false, false]); }
        ep = 0; rnd = mulberry32(SEEDS[seedIdx]); lastSegs = null; lastFalls = null;
      }
      function maxOf(row) { return Math.max(row[0], row[1], row[2], row[3]); }
      function bestMove(s) { var row = Q[s], bk = 0; for (var k = 1; k < 4; k++) if (row[k] > row[bk]) bk = k; return bk; }
      function route() {
        var s = 36, pts = [s], visited = {}, n = 0; visited[s] = 1;
        while (n < 60) {
          var o = F.step(s, bestMove(s)); n++;
          if (o.fell >= 0) return { pts: pts, end: 'fall', fellCol: o.fell, n: n };
          if (o.s === s || visited[o.s]) return { pts: pts, end: 'loop', n: n };
          s = o.s; pts.push(s); visited[s] = 1;
          if (o.done) return { pts: pts, end: 'dock', n: n };
        }
        return { pts: pts, end: 'loop', n: n };
      }
      function episode() {
        var eps = EPSV[epsIdx], s = 36, n = 0;
        var segs = [[36]], falls = [];
        while (n < 5000) {
          var a;
          if (rnd() < eps) a = Math.floor(rnd() * 4);
          else { var m = maxOf(Q[s]), c = []; for (var k = 0; k < 4; k++) if (Q[s][k] === m) c.push(k); a = c[Math.floor(rnd() * c.length)]; }
          var o = F.step(s, a);
          var y = o.done ? o.r : o.r + GAMMA * maxOf(Q[o.s]);
          Q[s][a] += LR * (y - Q[s][a]);
          tried[s][a] = true;
          if (o.fell >= 0) { falls.push(o.fell); segs.push([36]); }
          else segs[segs.length - 1].push(o.s);
          s = o.s; n++;
          if (o.done) break;
        }
        lastSegs = segs; lastFalls = falls; ep++;
      }
      function shade(best) {
        var t = Math.max(0, Math.min(1, (best + 15) / 15));
        var r = Math.round(142 + (255 - 142) * t), g = Math.round(68 + (255 - 68) * t), b = Math.round(173 + (255 - 173) * t);
        return 'rgb(' + r + ',' + g + ',' + b + ')';
      }
      var X0 = 10, Y0 = 6, CELL = 30, OFF = 8;
      function draw() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var defs = F.el('defs', {}, svg);
        var pat = F.el('pattern', { id: 'qtHatch', width: '8', height: '8', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
        F.el('rect', { width: '8', height: '8', fill: 'var(--fig-panel)' }, pat);
        F.el('line', { x1: '0', y1: '0', x2: '0', y2: '8', stroke: 'var(--fig-violet)', 'stroke-width': '2' }, pat);
        var patT = F.el('pattern', { id: 'qtHatchT', width: '8', height: '8', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
        F.el('line', { x1: '0', y1: '0', x2: '0', y2: '8', stroke: 'var(--fig-violet)', 'stroke-width': '2' }, patT);
        var f = F.floor(svg, { x0: X0, y0: Y0, cell: CELL });
        /* The floor group carries the qtFloor id on every redraw, so the
           marker can land on the floor cells shaded by best score. */
        f.g.setAttribute('id', 'qtFloor');
        /* shade, hatch or grey each standable cell */
        for (var s = 0; s < 48; s++) {
          var r = Math.floor(s / 12), cc = s % 12;
          if (F.isLedge(r, cc) || F.isDock(r, cc)) continue;
          var rect = f.cells[r + ',' + cc];
          var anyTried = tried[s][0] || tried[s][1] || tried[s][2] || tried[s][3];
          var allTried = tried[s][0] && tried[s][1] && tried[s][2] && tried[s][3];
          if (!anyTried) rect.style.fill = startIdx === 0 ? 'url(#qtHatch)' : 'var(--fig-grid)';
          else {
            rect.style.fill = shade(maxOf(Q[s]));
            if (!allTried) F.el('rect', { x: X0 + cc * CELL, y: Y0 + r * CELL, width: CELL, height: CELL, fill: startIdx === 0 ? 'url(#qtHatchT)' : 'var(--fig-grid)', opacity: startIdx === 0 ? '1' : '0.6' }, svg);
          }
        }
        /* the episode path and its falls, while a run plays (always keep #qtWalk
           present in the SVG so walkthrough part anchors resolve at rest too) */
        var walkG = F.el('g', { id: 'qtWalk' }, svg);
        if (!lastSegs) {
          /* At rest no brown episode line is drawn, but the walkthrough part
             anchor for qtWalk still needs a non-zero box to land on. An
             invisible floor-sized rect gives the group that box without
             changing what the reader sees. */
          F.el('rect', { x: X0, y: Y0, width: CELL * 12, height: CELL * 4, fill: 'none', stroke: 'none' }, walkG);
        }
        if (lastSegs) {
          lastSegs.forEach(function (seg) {
            if (seg.length > 1) F.el('polyline', { 'class': 'qf-walk', points: seg.map(function (s) { return f.cx(s % 12) + ',' + f.cy(Math.floor(s / 12)); }).join(' ') }, walkG);
          });
          lastFalls.forEach(function (col) {
            var lx = f.cx(col), ly = f.cy(3);
            F.el('line', { 'class': 'qf-x', x1: lx - 7, y1: ly - 7, x2: lx + 7, y2: ly + 7 }, svg);
            F.el('line', { 'class': 'qf-x', x1: lx - 7, y1: ly + 7, x2: lx + 7, y2: ly - 7 }, svg);
          });
        }
        /* arrows */
        if (ep > 0) {
          var arrowsG = F.el('g', { id: 'qtArrows' }, svg);
          for (var s2 = 0; s2 < 48; s2++) {
            var r2 = Math.floor(s2 / 12), c2 = s2 % 12;
            if (F.isLedge(r2, c2) || F.isDock(r2, c2)) continue;
            if (tried[s2][bestMove(s2)]) F.arrow(arrowsG, f.cx(c2), f.cy(r2), bestMove(s2), 14, 2);
          }
        }
        var rt = ep > 0 ? route() : null;
        if (rt) {
          var pts = rt.pts.map(function (s) { return (f.cx(s % 12) - OFF) + ',' + (f.cy(Math.floor(s / 12)) - OFF); });
          if (rt.end === 'fall') pts.push((f.cx(rt.fellCol) - OFF) + ',' + (f.cy(3) - OFF));
          if (pts.length > 1) F.el('polyline', { id: 'qtRoute', 'class': 'qf-route', points: pts.join(' '), style: 'stroke-width:2.5px' }, svg);
        }
        F.robot(svg, f.cx(0), f.cy(3), 8);
        /* readout: the route the arrows trace, following the drawing as it changes.
           The verdict names the dashed route; the brown line is the path the last episode walked.
           P33: during Play the verdict holds at least 2000 ms. A new verdict is adopted only
           after it has been the computed verdict for 38 episodes in a row (38 x 55 ms is about
           2000 ms); the first draw when a new run starts adopts that run's verdict at once,
           before the dwell engages. The drawing keeps its
           55 ms cadence. Outside Play the verdict follows the drawing at once, so Reset,
           single step and the start and epsilon buttons stay exact. */
        var msg;
        if (!rt) msg = 'The arrows do not reach the dock yet.';
        else if (rt.end === 'dock' && rt.n === 13) msg = 'The dashed route is the short one along the ledge.';
        else if (rt.end === 'dock') msg = 'The dashed route is a longer one.';
        else msg = 'The arrows do not reach the dock yet.';
        if (dwell) {
          if (dwellSkip) { dwellSkip = false; }
          else if (msg === shownV) { pendV = null; pendN = 0; }
          else if (msg === pendV) { pendN++; if (pendN >= 38) { shownV = msg; pendV = null; pendN = 0; } }
          else { pendV = msg; pendN = 1; }
        } else { shownV = msg; pendV = null; pendN = 0; }
        if (lastSegs && lastSegs.some(function (seg) { return seg.length > 1; })) msg = shownV + ' The brown line traces the path the last episode walked.';
        else msg = shownV;
        out.textContent = msg;
        prog.style.width = (ep / N * 100) + '%';
        playB.textContent = timer ? 'Pause' : 'Play';
        playB.setAttribute('aria-pressed', timer ? 'true' : 'false');
        zeroB.setAttribute('aria-pressed', startIdx === 0 ? 'true' : 'false');
        gloomyB.setAttribute('aria-pressed', startIdx === 1 ? 'true' : 'false');
        startNote.textContent = startIdx === 0 ? 'zero, hopeful on this floor' : 'far below every real score';
        epsBtns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === epsIdx ? 'true' : 'false'); });
      }
      function stop() { if (timer) { clearInterval(timer); timer = null; } }
      function tick() { if (ep >= N) { stop(); draw(); dwell = false; return; } episode(); if (ep >= N) { stop(); draw(); dwell = false; return; } draw(); }
      function runFull() { stop(); dwell = false; clear(); while (ep < N) episode(); lastSegs = null; lastFalls = null; playedThru = false; draw(); prog.style.width = '100%'; }
      playB.addEventListener('click', function () {
        if (timer) { stop(); draw(); dwell = false; return; }
        if (ep >= N) {
          if (playedThru) { seedIdx = (seedIdx + 1) % SEEDS.length; }
          clear(); playedThru = true;
          /* a new run starts: show its first verdict at once, then engage the dwell */
          timer = setInterval(tick, 55); dwell = false; draw(); dwell = true; dwellSkip = true;
        } else {
          timer = setInterval(tick, 55); dwell = true; dwellSkip = true; draw();
        }
      });
      oneB.addEventListener('click', function () {
        stop(); dwell = false;
        if (ep >= N) { seedIdx = (seedIdx + 1) % SEEDS.length; clear(); playedThru = true; }
        episode(); draw();
      });
      resetB.addEventListener('click', function () { seedIdx = 0; runFull(); });
      zeroB.addEventListener('click', function () { startIdx = 0; seedIdx = 0; runFull(); });
      gloomyB.addEventListener('click', function () { startIdx = 1; seedIdx = 0; runFull(); });
      epsBtns.forEach(function (b, i) { b.addEventListener('click', function () { epsIdx = i; seedIdx = 0; runFull(); }); });
      runFull();
    })();
    