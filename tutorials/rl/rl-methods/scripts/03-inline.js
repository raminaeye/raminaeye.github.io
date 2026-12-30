
    /* The floor tool: one seeded run of epsilon-greedy tabular Q-learning on the
       warehouse floor, shown three ways. Values shades each fully tried cell by
       its best score and hatches cells with a move still untried, with the cell
       of the last step tried outlined. Policy draws the greedy move where the
       robot has tried one. Model draws what the robot has learned about where
       moves lead, with untried ledge edges dashed as guessed safe and tried ones
       solid as known costly. Play replays the run from the start, one step every
       20 ms, so the full thousand steps take about 20 seconds. Step moves five
       steps on. Reset starts the same run over and says so on the run line, and
       never loads another run; Play at the end of a run loads the next seeded
       run, and the run line names which run is loaded. The view switch changes
       only what is drawn, never the run. The readout names the step count in
       every view, and each view legend describes only what is drawn. */
    (function () {
      var svg = document.getElementById('rmgSvg');
      var legend = document.getElementById('rmgLegend');
      var out = document.getElementById('rmgOut');
      var run = document.getElementById('rmgRun');
      var playB = document.getElementById('rmgPlay');
      var stepB = document.getElementById('rmgStep');
      var resetB = document.getElementById('rmgReset');
      var demo = document.getElementById('rmGrid');
      var drawG = document.getElementById('rmgDraw');
      if (!svg || !legend || !out || !run || !demo || !drawG) return;
      var W = 12, H = 4, START = 36, DOCK = 47, NSTEP = 1000, CHUNK = 5;
      var DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
      // Run 1 uses seed 54: its start cell learns up, around the ledge,
      // so the Figure 5 example can be followed from the start cell to the dock.
      var SEEDS = [54, 1, 2, 3, 4, 5];
      var EPS = 0.1, ALPHA = 0.5;
      var NS = 'http://www.w3.org/2000/svg';
      function figTok(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
      var LEDGE = [];
      for (var lc = 1; lc <= 10; lc++) LEDGE.push({ s: 24 + lc, a: 2, c: lc });
      LEDGE.push({ s: 36, a: 1, c: 1 });
      function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
      function isLedge(r, c) { return r === 3 && c >= 1 && c <= 10; }
      function stepFn(s, a) {
        var r = Math.floor(s / W), c = s % W;
        var nr = Math.min(H - 1, Math.max(0, r + DR[a])), nc = Math.min(W - 1, Math.max(0, c + DC[a]));
        if (isLedge(nr, nc)) return { s: START, r: -100, done: false, fell: nc };
        var ns = nr * W + nc;
        return { s: ns, r: -1, done: ns === DOCK, fell: -1 };
      }
      function maxQ(Q, s) { return Math.max(Q[s][0], Q[s][1], Q[s][2], Q[s][3]); }
      function greedy(Q, s) {
        var m = maxQ(Q, s);
        for (var k = 0; k < 4; k++) if (Q[s][k] === m) return k;
        return 0;
      }
      /* A move stays on the floor when its target cell is inside the grid. */
      function legal(r, c, a) {
        var nr = r + DR[a], nc = c + DC[a];
        return nr >= 0 && nr < H && nc >= 0 && nc < W;
      }
      /* Display greedy: the best move among the moves that stay on the floor.
         The learning greedy is the argmax over all four moves, and in three
         cells the highest-score move points off the floor. The drawn arrow
         shows the best move the robot can actually make, so the figure and
         the tool never draw an arrow that leaves the floor. The learning
         itself is untouched. */
      function displayGreedy(Q, s) {
        var r = Math.floor(s / W), c = s % W, m = -Infinity;
        for (var k = 0; k < 4; k++) if (legal(r, c, k) && Q[s][k] > m) m = Q[s][k];
        for (var k = 0; k < 4; k++) if (legal(r, c, k) && Q[s][k] === m) return k;
        return 0;
      }
      function simulate(seed) {
        var rnd = mulberry32(seed);
        var Q = [];
        for (var i = 0; i < 48; i++) Q.push([0, 0, 0, 0]);
        var s = START, moves = [];
        for (var t = 0; t < NSTEP; t++) {
          var a;
          if (rnd() < EPS) { a = Math.floor(rnd() * 4); }
          else {
            var m = maxQ(Q, s), ties = [];
            for (var k = 0; k < 4; k++) if (Q[s][k] === m) ties.push(k);
            a = ties[Math.floor(rnd() * ties.length)];
          }
          var o = stepFn(s, a);
          var target = o.done ? o.r : o.r + maxQ(Q, o.s);
          Q[s][a] += ALPHA * (target - Q[s][a]);
          moves.push({ s: s, a: a, r: o.r, ns: o.s, fell: o.fell, done: o.done });
          s = o.done ? START : o.s;
        }
        return moves;
      }
      var RUNS = SEEDS.map(simulate);
      var cur = 0, step = 0, view = 'model', playing = false, playedOnce = false;
      var runFlash = false, flashTimer = null;
      var Q, tried, model, lastTried, robot, ledgeKnown, applied = 0, lastCell = -1;
      function fresh() {
        Q = []; tried = []; model = []; lastTried = [];
        for (var i = 0; i < 48; i++) { Q.push([0, 0, 0, 0]); tried.push([false, false, false, false]); model.push([null, null, null, null]); lastTried.push(-1); }
        robot = START; ledgeKnown = 0; lastCell = -1;
      }
      function applyMove(mv) {
        var target = mv.done ? mv.r : mv.r + maxQ(Q, mv.ns);
        Q[mv.s][mv.a] += ALPHA * (target - Q[mv.s][mv.a]);
        lastTried[mv.s] = mv.a;
        lastCell = mv.s;
        if (!tried[mv.s][mv.a]) {
          tried[mv.s][mv.a] = true;
          model[mv.s][mv.a] = { ns: mv.ns, r: mv.r, fell: mv.fell };
          if (mv.fell >= 0) ledgeKnown++;
        }
        robot = mv.done ? START : mv.ns;
      }
      function applyTo(n) {
        if (n < applied || !Q) { fresh(); applied = 0; }
        var moves = RUNS[cur];
        while (applied < n) { applyMove(moves[applied]); applied++; }
      }
      var X0 = 10, Y0 = 8, CELL = 42;
      function cx(c) { return X0 + c * CELL + CELL / 2; }
      function cy(r) { return Y0 + r * CELL + CELL / 2; }
      function el(name, attrs, parent) {
        var e = document.createElementNS(NS, name);
        for (var k in attrs) e.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(e);
        return e;
      }
      function arrow(parent, x, y, k, len, lineCls, headCls, w, hl, hw) {
        var dx = DC[k], dy = DR[k];
        hl = hl || 5; hw = hw || 4;
        var x1 = x - dx * len / 2, y1 = y - dy * len / 2;
        var x2 = x + dx * len / 2, y2 = y + dy * len / 2;
        var bx = x2 - dx * hl, by = y2 - dy * hl;
        var px = -dy * hw, py = dx * hw;
        el('line', { x1: x1, y1: y1, x2: bx, y2: by, 'class': lineCls, style: 'stroke-width:' + w + 'px' }, parent);
        el('polygon', { points: x2 + ',' + y2 + ' ' + (bx + px) + ',' + (by + py) + ' ' + (bx - px) + ',' + (by - py), 'class': headCls }, parent);
      }
      function mix(c1, c2, t) {
        function rgb(c) {
          var m = c.match(/\d+(\.\d+)?/g);
          if (c.charAt(0) === '#' && m) return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)];
          return m ? [parseFloat(m[0]), parseFloat(m[1]), parseFloat(m[2])] : [0, 0, 0];
        }
        var a = rgb(c1), b = rgb(c2);
        return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')';
      }
      var gLedge2 = {}, gFloor2 = {}, gShade2 = {}, gHatch2 = {};
      function lazyGroup(holder, id) { if (!holder.g) holder.g = el('g', { id: id }, drawG); return holder.g; }
      function draw() {
        while (drawG.firstChild) drawG.removeChild(drawG.firstChild);
        gLedge2.g = gFloor2.g = gShade2.g = gHatch2.g = null;
        for (var r = 0; r < H; r++) {
          for (var c = 0; c < W; c++) {
            var s = r * W + c, x = X0 + c * CELL, y = Y0 + r * CELL;
            if (isLedge(r, c)) { el('rect', { x: x, y: y, width: CELL, height: CELL, 'class': 'rmg-ledge' }, lazyGroup(gLedge2, 'fig-2-ledge')); }
            else if (s === DOCK) { el('rect', { id: 'fig-2-dock', x: x, y: y, width: CELL, height: CELL, 'class': 'rmg-goal' }, drawG); }
            else if (view === 'values') {
              var untried = !(tried[s][0] && tried[s][1] && tried[s][2] && tried[s][3]);
              if (untried) { var ha = { x: x, y: y, width: CELL, height: CELL, fill: 'url(#rmgHatch)', style: 'stroke:var(--fig-grid)', 'stroke-width': 1 }; if (s === START) ha.id = 'fig-2-start'; el('rect', ha, lazyGroup(gHatch2, 'fig-2-untried')); }
              else {
                var t = Math.max(0, Math.min(1, (maxQ(Q, s) + 15) / 15));
                var sa = { x: x, y: y, width: CELL, height: CELL, fill: mix(figTok('--fig-panel'), figTok('--fig-blue'), t), style: 'stroke:var(--fig-grid)', 'stroke-width': 1 }; if (s === START) sa.id = 'fig-2-start'; el('rect', sa, lazyGroup(gShade2, 'fig-2-shades'));
              }
            }
            else if (s === START) { el('rect', { id: 'fig-2-start', x: x, y: y, width: CELL, height: CELL, 'class': 'rmg-start' }, drawG); }
            else { el('rect', { x: x, y: y, width: CELL, height: CELL, 'class': 'rmg-cell' }, lazyGroup(gFloor2, 'fig-2-floor')); }
          }
        }
        if (view === 'values' && lastCell >= 0) {
          var lr = Math.floor(lastCell / W), lc = lastCell % W;
          el('rect', { x: X0 + lc * CELL, y: Y0 + lr * CELL, width: CELL, height: CELL, 'class': 'rmg-last' }, drawG);
        }
        if (view === 'model') {
          var gEd2 = el('g', { id: 'fig-2-edges' }, drawG);
          for (var i = 0; i < LEDGE.length; i++) {
            var lm = LEDGE[i];
            var sr = Math.floor(lm.s / W), sc = lm.s % W;
            var x1 = cx(sc), y1 = cy(sr), x2 = cx(lm.c), y2 = cy(3);
            var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
            var ex = x2 - dx / len * 8, ey = y2 - dy / len * 8;
            el('line', { x1: x1, y1: y1, x2: ex, y2: ey, 'class': tried[lm.s][lm.a] ? 'rmg-edge-known' : 'rmg-edge-guess' }, gEd2);
          }
        }
        /* Drawn before the arrows, so the arrow in the robot's cell stays visible. */
        el('circle', { id: 'fig-2-robot', cx: cx(robot % W), cy: cy(Math.floor(robot / W)), r: 13, 'class': 'rmg-robot' }, drawG);
        if (view === 'policy') {
          var gArr2 = null;
          for (var s2 = 0; s2 < 48; s2++) {
            var r2 = Math.floor(s2 / W), c2 = s2 % W;
            if (isLedge(r2, c2) || s2 === DOCK) continue;
            if (!(tried[s2][0] || tried[s2][1] || tried[s2][2] || tried[s2][3])) continue;
            if (!gArr2) gArr2 = el('g', { id: 'fig-2-arrows' }, drawG);
            arrow(gArr2, cx(c2), cy(r2), displayGreedy(Q, s2), CELL * 0.55, 'rmg-arrow', 'rmg-head', 2.5);
          }
        }
        if (view === 'model') {
          // one ghost arrow per cell, for the move most recently tried there;
          // four arrows in one cell rendered as an unreadable cross
          var gGh2 = null;
          for (var s3 = 0; s3 < 48; s3++) {
            var la = lastTried[s3];
            if (la < 0) continue;
            var r3 = Math.floor(s3 / W), c3 = s3 % W;
            if (isLedge(r3, c3) || s3 === DOCK) continue;
            var rec = model[s3][la];
            if (!rec || rec.fell >= 0) continue;
            if (!gGh2) gGh2 = el('g', { id: 'fig-2-ghost' }, drawG);
            if (rec.ns === s3) { el('circle', { cx: cx(c3), cy: cy(r3), r: 3, 'class': 'rmg-dot' }, gGh2); }
            else { arrow(gGh2, cx(c3), cy(r3), la, CELL * 0.45, 'rmg-ghost', 'rmg-ghosth', 2); }
          }
        }
      }
      function arrowsDrawn() {
        var n = 0;
        for (var s = 0; s < 48; s++) {
          var r = Math.floor(s / W), c = s % W;
          if (isLedge(r, c) || s === DOCK) continue;
          if (tried[s][0] || tried[s][1] || tried[s][2] || tried[s][3]) n++;
        }
        return n;
      }
      function cellsFull() {
        var n = 0;
        for (var s = 0; s < 48; s++) {
          if (tried[s][0] && tried[s][1] && tried[s][2] && tried[s][3]) n++;
        }
        return n;
      }
      function buildLegend() {
        if (view === 'values') {
          if (cellsFull() === 0) return '<span class="fig-item">No shading yet, no cell fully tried. Step or Play and the shade appears, brighter where less battery is left to spend; hatched, a move here not tried yet</span>';
          return '<span class="fig-item"><span class="rmg-sw"></span>brighter means less battery left to spend; hatched, a move here not tried yet</span>';
        }
        if (view === 'policy') {
          if (arrowsDrawn() === 0) return '<span class="fig-item">No arrows yet, no cell tried. Step or Play to see the best move the robot can make in each tried cell.</span>';
          return '<span class="fig-item"><span class="rmg-arr"></span>Arrows so far, one in each tried cell.</span>';
        }
        var g = '<span class="fig-item"><span class="rmg-dash"></span>guessed safe</span> <span class="fig-item"><span class="rmg-solid"></span>known costly</span>';
        if (step === 0) return '<span class="fig-item"><span class="rmg-dash"></span>guessed safe</span> <span class="fig-item"><span class="rmg-solid"></span>known costly, no solid edges yet</span> <span class="fig-item">No grey arrows yet, no move tried.</span>';
        return g + ' <span class="fig-item"><span class="rmg-ghostln"></span>grey arrow: the landing the model guesses for the move most recently tried in that cell</span>';
      }
      function render() {
        draw();
        legend.innerHTML = buildLegend();
        var base = 'Step ' + step + ' of ' + NSTEP + '. ';
        if (view === 'values') out.textContent = base + cellsFull() + ' of 48 cells fully tried.';
        else if (view === 'policy') out.textContent = base + arrowsDrawn() + ' cells tried so far.';
        else out.textContent = base + (ledgeKnown >= 11 ? 'The model knows every ledge edge.' : 'The model still guesses ledge edges are safe.');
        run.textContent = 'Run ' + (cur + 1) + ' of ' + SEEDS.length + (runFlash ? ', restarted from the start' : '');
        run.classList.toggle('flash', runFlash);
        demo.className = 'demo rmg-view-' + view;
        playB.textContent = playing ? 'Pause' : 'Play';
        playB.classList.toggle('playing', playing);
        stepB.disabled = step >= NSTEP;
      }
      var raf = null, lastFrame = 0, watchdog = null;
      var PLAY_STEP_MS = 20;
      function tick(now) {
        if (!playing) { raf = null; return; }
        if (now - lastFrame > 500) lastFrame = now;
        var n = 0;
        while (now - lastFrame >= PLAY_STEP_MS && step < NSTEP && n < 3) {
          lastFrame += PLAY_STEP_MS;
          step++;
          n++;
        }
        applyTo(step);
        render();
        if (step >= NSTEP) {
          playing = false;
          if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
          if (cur === 0) playedOnce = true;
          render();
          return;
        }
        raf = requestAnimationFrame(tick);
      }
      function kick() {
        if (playing && raf === null) { lastFrame = performance.now(); raf = requestAnimationFrame(tick); }
      }
      function stopPlay() {
        playing = false;
        if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
        if (watchdog !== null) { clearInterval(watchdog); watchdog = null; }
        render();
      }
      function startPlay() {
        if (step >= NSTEP) {
          if (cur === 0 && !playedOnce) { step = 0; }
          else { cur = (cur + 1) % SEEDS.length; step = 0; }
          applyTo(step);
        }
        playing = true;
        render();
        kick();
        if (watchdog === null) watchdog = setInterval(kick, 500);
      }
      playB.addEventListener('click', function () { if (playing) { stopPlay(); } else { startPlay(); } });
      stepB.addEventListener('click', function () {
        if (playing) stopPlay();
        if (step >= NSTEP) return;
        step = Math.min(NSTEP, step + CHUNK);
        applyTo(step);
        render();
      });
      resetB.addEventListener('click', function () {
        if (playing) stopPlay();
        step = 0;
        applyTo(step);
        runFlash = true;
        if (flashTimer !== null) clearTimeout(flashTimer);
        flashTimer = setTimeout(function () { runFlash = false; flashTimer = null; render(); }, 2500);
        render();
      });
      var viewBtns = demo.querySelectorAll('[data-view]');
      Array.prototype.forEach.call(viewBtns, function (b) {
        b.addEventListener('click', function () {
          view = b.getAttribute('data-view');
          Array.prototype.forEach.call(viewBtns, function (o) {
            var on = o === b;
            o.classList.toggle('active', on);
            o.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          render();
        });
      });
      /* The tool opens at the run start, with the model still guessing,
         never at the finished run: Step must work from a fresh load. */
      applyTo(0);
      render();
      if (demo) demo.wtStep = function (ordinal) {
        if (playing) stopPlay();
        step = Math.max(0, Math.min(NSTEP, ordinal | 0));
        applyTo(step);
        render();
      };
      if ('MutationObserver' in window) new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    })();
    