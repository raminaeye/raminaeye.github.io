
    /* Tabular SARSA and Q-learning on the floor, seeded, from empty tables. One run is 500 episodes; at rest the finished run is shown. Both routes are drawn at once, Q-learning dashed blue and SARSA solid purple, each offset so they stay visible where they overlap. Falls stay marked on the ledge. Outcome bars are words only. */
    (function () {
      var svg = document.getElementById('stSvg'), out = document.getElementById('stOut'), routeEl = document.getElementById('stRoute');
      if (!svg || !window.sF) return;
      var F = window.sF, N = 500, SEEDS = [1, 3, 5, 7, 10, 11], GAMMA = 1, LR = 0.5, STEPS = 35;
      var EPSV = [0, 0.05, 0.1], EPST = ['none', 'a little', 'some'];
      var eS = document.getElementById('stEps');
      var playB = document.getElementById('stPlay'), resetB = document.getElementById('stReset');
      var barQ = document.getElementById('stBarQ'), barS = document.getElementById('stBarS');
      var labQ = document.getElementById('stLabQ'), labS = document.getElementById('stLabS');
      var seedIdx = 0, restShown = true, timer = null;
      var lastRouteText = null, lastRouteTime = 0;
      var lastLabQ = null, lastLabS = null, lastLabTime = 0;
      var runEnded = false, landingTimer = null;
      function applyRoute(text) { routeEl.textContent = text; lastRouteText = text; lastRouteTime = Date.now(); }
      function applyLabs(q, s) { labQ.textContent = q; labS.textContent = s; lastLabQ = q; lastLabS = s; lastLabTime = Date.now(); }
      function clearLanding() { if (landingTimer) { clearTimeout(landingTimer); landingTimer = null; } }
      var Q, S, rndQ, rndS, epQ, epS, fallsQ, fallsS, sQ, aQ, sS, aS, doneQ, doneS, flashQ, flashS, seenQ, seenS;
      function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
      function maxOf(row) { return Math.max(row[0], row[1], row[2], row[3]); }
      function act(T, rnd, s) {
        if (rnd() < EPSV[+eS.value]) return Math.floor(rnd() * 4);
        var m = maxOf(T[s]), c = [];
        for (var k = 0; k < 4; k++) if (T[s][k] === m) c.push(k);
        return c[Math.floor(rnd() * c.length)];
      }
      function clear() {
        Q = []; S = []; for (var i = 0; i < 48; i++) { Q.push([0, 0, 0, 0]); S.push([0, 0, 0, 0]); }
        rndQ = mulberry32(SEEDS[seedIdx]); rndS = mulberry32(SEEDS[seedIdx]);
        epQ = 0; epS = 0; fallsQ = 0; fallsS = 0;
        sQ = 36; aQ = act(Q, rndQ, 36); sS = 36; aS = act(S, rndS, 36);
        doneQ = false; doneS = false; flashQ = []; flashS = []; seenQ = []; seenS = [];
      }
      function greedy(T, s) { var row = T[s], bk = 0; for (var k = 1; k < 4; k++) if (row[k] > row[bk]) bk = k; return bk; }
      function route(T) {
        var s = 36, pts = [s], visited = {}, n = 0; visited[s] = 1;
        while (n < 60) {
          var o = F.step(s, greedy(T, s)); n++;
          if (o.fell >= 0) return { pts: pts, end: 'fall', n: n };
          if (o.s === s || visited[o.s]) return { pts: pts, end: 'loop', n: n };
          s = o.s; pts.push(s); visited[s] = 1;
          if (o.done) return { pts: pts, end: 'dock', n: n };
        }
        return { pts: pts, end: 'loop', n: n };
      }
      function rowWord(rt) {
        if (rt.end !== 'dock') return null;
        var top = false, edge = false;
        rt.pts.forEach(function (s) { if (Math.floor(s / 12) === 0) top = true; if (Math.floor(s / 12) === 2) edge = true; });
        if (top) return 'the top row';
        if (edge) return 'the edge';
        return 'the dock';
      }
      /* one step for one learner: the next move is drawn before the update, even at the dock */
      function stepLearner(T, rnd, L, sarsa) {
        if (L.done) return;
        var o = F.step(L.s, L.a);
        if (o.fell >= 0) { L.falls++; L.flash.push(o.fell); }
        var an = act(T, rnd, o.s);
        var y = o.done ? o.r : (sarsa ? o.r + GAMMA * T[o.s][an] : o.r + GAMMA * maxOf(T[o.s]));
        T[L.s][L.a] += LR * (y - T[L.s][L.a]);
        if (o.done) {
          L.ep++;
          if (L.ep >= N) { L.done = true; L.s = o.s; return; }
          L.s = 36; L.a = act(T, rnd, 36); return;
        }
        L.s = o.s; L.a = an;
      }
      function LQ() { return { T: Q, rnd: rndQ, ep: epQ, falls: fallsQ, s: sQ, a: aQ, done: doneQ, flash: flashQ }; }
      function LS() { return { T: S, rnd: rndS, ep: epS, falls: fallsS, s: sS, a: aS, done: doneS, flash: flashS }; }
      function syncL(lq, ls) {
        epQ = lq.ep; fallsQ = lq.falls; sQ = lq.s; aQ = lq.a; doneQ = lq.done; flashQ = lq.flash;
        epS = ls.ep; fallsS = ls.falls; sS = ls.s; aS = ls.a; doneS = ls.done; flashS = ls.flash;
      }
      function verdict(done) {
        if (epQ === 0 && epS === 0 && fallsQ === 0 && fallsS === 0) return 'Both tables are empty, with every score at zero. Press Play to start the run.';
        return 'Falls: Q-learning ' + fallsQ + ', SARSA ' + fallsS + (done ? '.' : ' so far.');
      }
      var X0 = 10, Y0 = 6, CELL = 30;
      function draw() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var f = F.floor(svg, { x0: X0, y0: Y0, cell: CELL });
        /* routes, offset so both stay visible where they overlap */
        var rtQ = route(Q), rtS = route(S);
        if (rtQ.end === 'dock') {
          var ptsQ = rtQ.pts.map(function (s) { return (f.cx(s % 12) - 6) + ',' + (f.cy(Math.floor(s / 12)) - 6); });
          F.el('polyline', { 'class': 'sr-route-q', points: ptsQ.join(' ') }, svg);
        }
        if (rtS.end === 'dock') {
          var ptsS = rtS.pts.map(function (s) { return (f.cx(s % 12) + 6) + ',' + (f.cy(Math.floor(s / 12)) + 6); });
          F.el('polyline', { 'class': 'sr-route-s', points: ptsS.join(' ') }, svg);
        }
        /* falls stay on the ledge: each draw adds the new flashes to the run's
           own crosses, so the end state shows every fall the readout counts */
        seenQ = seenQ.concat(flashQ); seenS = seenS.concat(flashS);
        seenQ.concat(seenS).forEach(function (c) {
          var xx = f.cx(c), yy = f.cy(3);
          F.el('line', { 'class': 'qf-x', x1: xx - 8, y1: yy - 8, x2: xx + 8, y2: yy + 8 }, svg);
          F.el('line', { 'class': 'qf-x', x1: xx - 8, y1: yy + 8, x2: xx + 8, y2: yy - 8 }, svg);
        });
        flashQ = []; flashS = [];
        /* the two robots, each on its own route line */
        F.el('circle', { 'class': 'qf-robot', cx: f.cx(sQ % 12) - 6, cy: f.cy(Math.floor(sQ / 12)) - 6, r: 8 }, svg);
        F.el('circle', { 'class': 'sr-robot', cx: f.cx(sS % 12) + 6, cy: f.cy(Math.floor(sS / 12)) + 6, r: 8 }, svg);
        /* Route status is throttled to at most one change per 2 s while the
           run is driving, so each line holds long enough to read. The
           run-end landing respects the same throttle: when the run ends
           inside 2 s of the last update, the final text waits until 2 s after
           that update, so the penultimate sentence is never cut short.
           At rest, paused or reset, the text lands at once. The fall labels
           beside the outcome bars are not throttled: they update on every
           draw, so the numbers always match the bars. */
        var lines = [];
        if (rtS.end !== 'dock') lines.push('SARSA\u2019s route does not reach the dock yet.');
        if (rtQ.end !== 'dock') lines.push('Q-learning\u2019s route does not reach the dock yet.');
        var routeText = lines.join(' ');
        var now = Date.now();
        var lab = [String(fallsQ), String(fallsS)];
        var routeDue = routeText !== lastRouteText;
        var labsDue = lab[0] !== lastLabQ || lab[1] !== lastLabS;
        if (labsDue) applyLabs(lab[0], lab[1]);
        if (timer) {
          if (routeDue && now - lastRouteTime >= 2000) applyRoute(routeText);
        } else if (runEnded) {
          runEnded = false;
          var delay = 0;
          if (routeDue) delay = Math.max(delay, 2000 - (now - lastRouteTime));
          if (delay > 0) {
            clearLanding();
            landingTimer = setTimeout(function () {
              landingTimer = null;
              applyRoute(routeText);
            }, delay);
          } else {
            if (routeDue) applyRoute(routeText);
          }
        } else {
          clearLanding();
          if (routeDue) applyRoute(routeText);
        }
        /* outcome bars: lengths relative to the larger fall count, words only */
        var mx = Math.max(fallsQ, fallsS, 1);
        barQ.style.width = (fallsQ === 0 ? 0 : Math.max(4, 100 * fallsQ / mx)) + '%';
        barS.style.width = (fallsS === 0 ? 0 : Math.max(4, 100 * fallsS / mx)) + '%';
        out.textContent = timer ? 'The robots are driving, episode after episode, and the verdict comes when the run ends.' : verdict(doneQ && doneS);
        playB.textContent = timer ? 'Pause' : (doneQ && doneS) ? 'Play again' : 'Play';
        playB.setAttribute('aria-pressed', timer ? 'true' : 'false');
        eS.setAttribute('aria-valuetext', EPST[+eS.value] + ', epsilon ' + EPSV[+eS.value]);
      }
      function stop() { if (timer) { clearInterval(timer); timer = null; } }
      function tick() {
        var lq = LQ(), ls = LS(), n;
        for (n = 0; n < STEPS && !lq.done; n++) stepLearner(Q, rndQ, lq, false);
        for (n = 0; n < STEPS && !ls.done; n++) stepLearner(S, rndS, ls, true);
        syncL(lq, ls);
        if (doneQ && doneS) { stop(); runEnded = true; draw(); return; }
        draw();
      }
      playB.addEventListener('click', function () {
        clearLanding();
        if (timer) { stop(); draw(); return; }
        if (restShown) { seedIdx = (seedIdx + 1) % SEEDS.length; clear(); restShown = false; }
        else if (doneQ && doneS) { seedIdx = (seedIdx + 1) % SEEDS.length; clear(); restShown = false; }
        timer = setInterval(tick, 50); draw();
      });
      /* Reset restores the opening run: the first seed and the opening slider stop, so the readout and the floor match the page on load. */
      resetB.addEventListener('click', function () { seedIdx = 0; eS.value = '2'; atRest(); });
      function atRest() {
        clearLanding(); stop(); clear(); restShown = true;
        var lq = LQ(), ls = LS();
        while (!lq.done) stepLearner(Q, rndQ, lq, false);
        while (!ls.done) stepLearner(S, rndS, ls, true);
        syncL(lq, ls);
        draw();
      }
      eS.addEventListener('input', function () { atRest(); });
      atRest();
      var wtDemo = document.getElementById('sarsaTool');
      if (wtDemo && eS) wtDemo.wtStep = function (ordinal) {
        var lo = +eS.min || 0, hi = +eS.max || lo, stepN = +eS.step || 1;
        eS.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
        atRest();
      };
      window.sarsaTool = { state: function () {
        return { eps: EPSV[+eS.value], epsName: EPST[+eS.value], seed: SEEDS[seedIdx], epQ: epQ, epS: epS, fallsQ: fallsQ, fallsS: fallsS, routeQ: rowWord(route(Q)), routeS: rowWord(route(S)), labQ: labQ.textContent, labS: labS.textContent, running: !!timer, restShown: restShown };
      } };
    })();
    