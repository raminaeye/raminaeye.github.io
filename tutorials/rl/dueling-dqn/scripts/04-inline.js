
    /* Dueling tool: runs the locked sim and draws the road, panel, chart and tick row. */
    (function () {
      var svg = document.getElementById('duelToolSvg');
      if (!svg) return;
      var NS = 'http://www.w3.org/2000/svg';
      function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
      function txt(p, x, y, s, st, anchor) { var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'middle', style: st || 'font-size:12px' }, p); t.textContent = s; return t; }
      /* Display order: each named move heads its copy group, so the named moves
         can be labelled under their bars and the copies share one group label. */
      var DISP20 = [0, 4, 5, 12, 13, 1, 6, 7, 14, 15, 2, 8, 9, 16, 17, 3, 10, 11, 18, 19];
      var NAMES = ['left', 'right', 'straight', 'brake'];
      var OUT = { D: 'The dueling network is ahead', '=': 'The two networks end together', S: 'The single-stream network is ahead' };
      var state = { seedIdx: 0, cars: 'a few', K: 20, run: null, frame: 0, playing: false, justPlayed: false, timer: null };
      var dash, carAhead, carMid, carFar, vBar, lineD, lineS, advBars = [], scoBars = [], advLabs = [], ticks = [];

      /* road strip */
      var road = el('g', {}, svg);
      el('rect', { x: 8, y: 8, width: 344, height: 100, rx: 6, style: 'fill:var(--fig-teal-fill);stroke:var(--fig-grid);stroke-width:1.2px' }, road);
      el('rect', { x: 140, y: 8, width: 80, height: 100, style: 'fill:var(--fig-muted)' }, road);
      el('line', { x1: 146, y1: 8, x2: 146, y2: 108, style: 'stroke:var(--fig-bg);stroke-width:2px' }, road);
      el('line', { x1: 214, y1: 8, x2: 214, y2: 108, style: 'stroke:var(--fig-bg);stroke-width:2px' }, road);
      dash = el('line', { x1: 180, y1: 8, x2: 180, y2: 108, style: 'stroke:var(--fig-amber-fill);stroke-width:2.5px;stroke-dasharray:12 10' }, road);
      carAhead = el('g', {}, road);
      el('rect', { x: 172, y: 28, width: 16, height: 22, rx: 3, style: 'fill:var(--fig-blue)' }, carAhead);
      el('rect', { x: 175, y: 34, width: 10, height: 6, rx: 1, style: 'fill:var(--fig-blue-fill)' }, carAhead);
      /* Extra road traffic, shown by the cars setting: one more car with
         a few cars nearby, two more when the road is busy. */
      carMid = el('g', {}, road);
      el('rect', { x: 150, y: 56, width: 16, height: 22, rx: 3, style: 'fill:var(--fig-blue)' }, carMid);
      el('rect', { x: 153, y: 62, width: 10, height: 6, rx: 1, style: 'fill:var(--fig-blue-fill)' }, carMid);
      carFar = el('g', {}, road);
      el('rect', { x: 198, y: 34, width: 16, height: 22, rx: 3, style: 'fill:var(--fig-blue)' }, carFar);
      el('rect', { x: 201, y: 40, width: 10, height: 6, rx: 1, style: 'fill:var(--fig-blue-fill)' }, carFar);
      var player = el('g', {}, road);
      el('rect', { x: 172, y: 78, width: 16, height: 22, rx: 3, style: 'fill:var(--fig-rose)' }, player);
      el('rect', { x: 175, y: 84, width: 10, height: 6, rx: 1, style: 'fill:var(--fig-blue-fill)' }, player);
      /* network panel */
      var panel = el('g', {}, svg);
      el('rect', { x: 20, y: 122, width: 320, height: 26, rx: 5, 'class': 'dn-box' }, panel);
      txt(panel, 180, 139, 'shared layers', 'font-size:12.5px;font-weight:700');
      txt(panel, 20, 172, 'value', 'font-size:13px;font-weight:700;fill:var(--fig-teal)', 'start');
      el('rect', { x: 90, y: 160, width: 200, height: 14, rx: 2, style: 'fill:none;stroke:var(--fig-grid);stroke-width:1px' }, panel);
      vBar = el('rect', { x: 90, y: 160, width: 120, height: 14, rx: 2, style: 'fill:var(--fig-teal)' }, panel);
      txt(panel, 20, 205, 'advantage', 'font-size:13px;font-weight:700;fill:var(--fig-teal)', 'start');
      el('line', { x1: 22, y1: 240, x2: 338, y2: 240, style: 'stroke:var(--fig-muted);stroke-width:1.5px' }, panel);
      txt(panel, 20, 306, 'move scores', 'font-size:13px;font-weight:700;fill:var(--fig-violet)', 'start');
      el('line', { x1: 22, y1: 356, x2: 338, y2: 356, style: 'stroke:var(--fig-muted);stroke-width:1.5px' }, panel);
      /* chart */
      var chart = el('g', {}, svg);
      el('line', { x1: 40, y1: 384, x2: 58, y2: 384, style: 'stroke:var(--fig-violet);stroke-width:2.5px' }, chart);
      txt(chart, 62, 388, 'dueling', 'font-size:12px;fill:var(--fig-violet)', 'start');
      el('line', { x1: 120, y1: 384, x2: 138, y2: 384, style: 'stroke:var(--fig-amber);stroke-width:2.5px' }, chart);
      txt(chart, 142, 388, 'single-stream', 'font-size:12px;fill:var(--fig-amber)', 'start');
      el('line', { x1: 40, y1: 395, x2: 40, y2: 485, style: 'stroke:var(--fig-muted);stroke-width:1.5px' }, chart);
      el('line', { x1: 40, y1: 485, x2: 350, y2: 485, style: 'stroke:var(--fig-muted);stroke-width:1.5px' }, chart);
      var errLab = txt(chart, 28, 440, 'error', 'font-size:12px;font-weight:600');
      errLab.setAttribute('transform', 'rotate(-90 28 440)');
      txt(chart, 195, 505, 'training time', 'font-size:12px');
      lineD = el('polyline', { style: 'fill:none;stroke:var(--fig-violet);stroke-width:2.5px', points: '' }, chart);
      lineS = el('polyline', { style: 'fill:none;stroke:var(--fig-amber);stroke-width:2.5px', points: '' }, chart);
      /* tick row */
      var tickG = el('g', {}, svg);
      txt(tickG, 90, 532, 'single-stream outputs;', 'font-size:12px', 'start');
      txt(tickG, 90, 546, 'only the played move lights', 'font-size:12px', 'start');

      function dispIdx(i) { return state.K === 20 ? DISP20.indexOf(i) : i; }
      function barX(i) { return state.K === 20 ? 22 + i * 16 : 44 + i * 72; }
      function barW() { return state.K === 20 ? 12 : 56; }
      function buildDynamic() {
        advBars.forEach(function (b) { b.remove(); }); scoBars.forEach(function (b) { b.remove(); });
        advLabs.forEach(function (b) { b.remove(); }); ticks.forEach(function (b) { b.remove(); });
        advBars = []; scoBars = []; advLabs = []; ticks = [];
        var i;
        for (i = 0; i < state.K; i++) {
          advBars.push(el('rect', { x: barX(i), y: 239, width: barW(), height: 2, style: 'fill:var(--fig-teal)' }, panel));
          scoBars.push(el('rect', { x: barX(i), y: 354, width: barW(), height: 2, style: 'fill:var(--fig-violet)' }, panel));
          ticks.push(el('rect', { x: 22 + i * 3, y: 520, width: 2, height: 12, style: 'fill:var(--fig-grid)' }, tickG));
        }
        if (state.K === 20) {
          for (i = 0; i < 4; i++) advLabs.push(txt(panel, 60 + i * 80, 284, NAMES[i], 'font-size:13px'));
          advLabs.push(txt(panel, 180, 298, 'near copies', 'font-size:12px'));
        } else {
          for (i = 0; i < 4; i++) advLabs.push(txt(panel, barX(i) + 28, 284, NAMES[i], 'font-size:13px'));
        }
      }
      function render() {
        var run = state.run, K = state.K;
        /* The rest frame is the run's own frame 0: the pictured car comes
           from snap[0], never forced, so Play starts from the picture on
           screen instead of snapping back to it. The cars buttons still
           preview visibly at rest through the extra road cars (carMid for
           a few cars, carFar for busy). While a run is playing, the
           pictured scene is sampled and held at the last readout update
           point (frames 0, 30, end), so the picture and the readout
           always agree; the curves still build every frame. */
        var atStart = !state.playing && !state.justPlayed && state.frame === 0;
        /* 60 frames at 180 ms: the run lasts about 10.8 s while the picture
           changes every frame, inside the 200 ms smoothness bound. Each frame
           sits between two marks, so the continuous quantities are
           interpolated between the two nearest snapshots; the car, the played
           move and the readout hold at the last readout point (frames 0, 30,
           end), so the picture and the readout always agree. */
        var markF = state.frame / 2, i0 = Math.floor(markF), i1 = Math.min(i0 + 1, 29), tt = markF - i0;
        var s0 = run.snaps[i0], s1 = run.snaps[i1];
        var rMark = state.frame >= 59 ? (state.playing ? 15 : 29) : (state.frame >= 30 ? 15 : 0);
        var snap = run.snaps[rMark];
        var moves = duelBuildMoves(K), car = snap.car;
        var v0 = s0.v0 + tt * (s1.v0 - s0.v0), v1 = s0.v1 + tt * (s1.v1 - s0.v1);
        var ws = s0.ws + tt * (s1.ws - s0.ws), wb = s0.wb + tt * (s1.wb - s0.wb);
        var V = v0 + v1 * car, i, A = [], meanA = 0;
        for (i = 0; i < K; i++) { A.push(car * (ws * moves[i].s + wb * moves[i].b)); meanA += A[i]; }
        meanA /= K;
        /* Showing a car removes its style attribute (rather than setting an
           empty display), so Reset serializes exactly like the load state. */
        function showCar(g, show) { if (show) g.removeAttribute('style'); else g.style.display = 'none'; }
        showCar(carAhead, !!car);
        showCar(carMid, state.cars !== 'quiet');
        showCar(carFar, state.cars === 'busy');
        carAhead.setAttribute('transform', 'translate(0,' + ((state.frame % 4) * 8) + ')');
        dash.setAttribute('stroke-dashoffset', String(-((state.frame * 8) % 22)));
        vBar.setAttribute('width', String(Math.max(0, Math.min(200, V / 2.5 * 200))));
        vBar.style.stroke = state.playing ? 'var(--fig-teal)' : 'none';
        vBar.setAttribute('stroke-width', state.playing ? '3' : '0');
        for (i = 0; i < K; i++) {
          var di = dispIdx(i), h = Math.abs(A[i]) * 30, b = advBars[di];
          if (h < 2) { b.setAttribute('y', '239'); b.setAttribute('height', '2'); }
          else if (A[i] >= 0) { b.setAttribute('y', String(240 - h)); b.setAttribute('height', String(h)); }
          else { b.setAttribute('y', '240'); b.setAttribute('height', String(h)); }
          var Q = V + A[i] - meanA, qh = Math.max(2, Math.min(40, Q / 3 * 40)), sb = scoBars[di];
          sb.setAttribute('y', String(356 - qh)); sb.setAttribute('height', String(qh));
        }
        var maxErr = 0.1, ptsD = '', ptsS = '';
        run.marks.forEach(function (m) { maxErr = Math.max(maxErr, m.errD, m.errS); });
        /* The curves stay empty at the start state and build as Play runs. */
        for (i = 0; i <= state.frame && !atStart; i++) {
          var x = 40 + i * (310 / 59);
          var j0 = Math.floor(i / 2), j1 = Math.min(j0 + 1, 29), tj = (i % 2) / 2;
          var eD = run.marks[j0].errD + tj * (run.marks[j1].errD - run.marks[j0].errD);
          var eS = run.marks[j0].errS + tj * (run.marks[j1].errS - run.marks[j0].errS);
          ptsD += (i ? ' ' : '') + x.toFixed(1) + ',' + (485 - eD / maxErr * 85).toFixed(1);
          ptsS += (i ? ' ' : '') + x.toFixed(1) + ',' + (485 - eS / maxErr * 85).toFixed(1);
        }
        lineD.setAttribute('points', ptsD); lineS.setAttribute('points', ptsS);
        var played = dispIdx(snap.played);
        ticks.forEach(function (t, j) { t.setAttribute('style', 'fill:' + (j === played ? 'var(--fig-amber)' : 'var(--fig-grid)')); });
        var out = document.getElementById('duelToolOut');
        var road = car ? 'Moves matter now' : 'Moves barely matter';
        /* The readout changes only at frames 0 and 30 of a run, then at the
           end state, so each state holds at least 5400 ms (180 ms a frame),
           and the pictured scene is held at the same points. */
        if (!state.playing || state.frame === 0 || state.frame === 30) {
          if (atStart) out.innerHTML = '<b>Press Play to train both networks</b><br>' + road;
          else if (state.playing) out.innerHTML = '<b>Still training</b><br>' + road;
          else out.innerHTML = '<b>' + OUT[run.marks[rMark].out] + '</b><br>' + road;
        }
      }
      function compute() { state.run = duelRun(DUEL_SEEDS[state.seedIdx], DUEL_CAR_P[state.cars], state.K); }
      var playBtn = document.getElementById('duelPlay');
      function stopTimer() { if (state.timer) { clearInterval(state.timer); state.timer = null; } state.playing = false; playBtn.disabled = false; }
      function play() {
        if (state.playing) return;
        if (state.justPlayed) { state.seedIdx = (state.seedIdx + 1) % DUEL_SEEDS.length; compute(); state.justPlayed = false; }
        state.playing = true; state.frame = 0; playBtn.disabled = true; render();
        state.timer = setInterval(function () {
          state.frame++;
          if (state.frame > 59) { stopTimer(); state.frame = 59; state.justPlayed = true; render(); return; }
          render();
        }, 180);
      }
      function reset() {
        /* Reset restores the exact load state: first seed, a few cars, many
           moves, frame 0, never played. */
        stopTimer();
        state.seedIdx = 0; state.cars = 'a few'; state.K = 20; state.frame = 0; state.justPlayed = false;
        setPressed(['duelCarsQuiet', 'duelCarsFew', 'duelCarsBusy'], 'duelCarsFew');
        setPressed(['duelMovesFew', 'duelMovesMany'], 'duelMovesMany');
        buildDynamic(); compute(); render();
      }
      function setPressed(ids, activeId) { ids.forEach(function (id) { document.getElementById(id).setAttribute('aria-pressed', id === activeId ? 'true' : 'false'); }); }
      function setCars(c, btn) {
        setPressed(['duelCarsQuiet', 'duelCarsFew', 'duelCarsBusy'], btn);
        stopTimer(); state.cars = c; compute(); state.frame = 0; state.justPlayed = false; render();
      }
      function setMoves(k, btn) {
        setPressed(['duelMovesFew', 'duelMovesMany'], btn);
        stopTimer(); state.K = k; buildDynamic(); compute(); state.frame = 0; state.justPlayed = false; render();
      }
      playBtn.addEventListener('click', play);
      document.getElementById('duelReset').addEventListener('click', reset);
      document.getElementById('duelCarsQuiet').addEventListener('click', function () { setCars('quiet', 'duelCarsQuiet'); });
      document.getElementById('duelCarsFew').addEventListener('click', function () { setCars('a few', 'duelCarsFew'); });
      document.getElementById('duelCarsBusy').addEventListener('click', function () { setCars('busy', 'duelCarsBusy'); });
      document.getElementById('duelMovesFew').addEventListener('click', function () { setMoves(4, 'duelMovesFew'); });
      document.getElementById('duelMovesMany').addEventListener('click', function () { setMoves(20, 'duelMovesMany'); });
      buildDynamic();
      compute();
      render();
    })();
    