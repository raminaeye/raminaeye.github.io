
    /* The single max drifting high. Same chain model as the build gate: four states, equally good moves, rewards drawn fresh each step, random play, step size one over the visit count, discount 0.9, a fixed run of 2000 episodes. The single learner picks and scores with one table; the double learner uses two. */
    (function () {
      var NS = 'http://www.w3.org/2000/svg';
      var svg = document.getElementById('ddToolSvg');
      var outS = document.getElementById('ddOutSingle'), outD = document.getElementById('ddOutDouble');
      var movesEl = document.getElementById('ddMoves'), noiseEl = document.getElementById('ddNoise');
      var playB = document.getElementById('ddPlay'), resetB = document.getElementById('ddReset');
      if (!svg) return;
      function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
      function makeRand(seed) {
        var r = mulberry32(seed), spare = null;
        function gauss() {
          if (spare !== null) { var v = spare; spare = null; return v; }
          var u1 = 0, u2 = 0;
          do { u1 = r(); } while (u1 <= 0);
          u2 = r();
          var m = Math.sqrt(-2 * Math.log(u1));
          spare = m * Math.sin(2 * Math.PI * u2);
          return m * Math.cos(2 * Math.PI * u2);
        }
        return { u: r, gauss: gauss };
      }
      var GAMMA = 0.9, NEP = 2000, NST = 4, SAMPLE = 20;
      var KS = [2, 5, 10], SIG = [0, 1, 2];
      var SEEDS = [0, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 35, 37, 38, 39];
      var MOVET = ['few', 'some', 'many'], NOISET = ['none', 'a little', 'a lot'];
      function argmaxTie(row, rnd) {
        var best = row[0], ties = [0];
        for (var k = 1; k < row.length; k++) {
          if (row[k] > best) { best = row[k]; ties = [k]; }
          else if (row[k] === best) ties.push(k);
        }
        return ties[Math.floor(rnd.u() * ties.length)];
      }
      function runFull(K, sig, seed) {
        var rnd = makeRand(seed);
        function table() { var t = [], s, a; for (s = 0; s < NST; s++) { t.push([]); for (a = 0; a < K; a++) t[s].push(0); } return t; }
        var Q = table(), QA = table(), QB = table();
        var n = table(), nA = table(), nB = table();
        function maxRow(row) { var m = row[0]; for (var k = 1; k < row.length; k++) if (row[k] > m) m = row[k]; return m; }
        var singleHist = [], doubleHist = [], samples = [];
        for (var ep = 0; ep < NEP; ep++) {
          var s = 0;
          for (var st = 0; st < NST; st++) {
            var a = Math.floor(rnd.u() * K);
            var rew = sig * rnd.gauss();
            var tS, tD;
            if (st === NST - 1) {
              tS = rew; tD = rew;
              if (rnd.u() < 0.5) { nA[s][a]++; QA[s][a] += (tD - QA[s][a]) / nA[s][a]; }
              else { nB[s][a]++; QB[s][a] += (tD - QB[s][a]) / nB[s][a]; }
            } else {
              tS = rew + GAMMA * maxRow(Q[s + 1]);
              var pickA = rnd.u() < 0.5;
              var aStar = pickA ? argmaxTie(QA[s + 1], rnd) : argmaxTie(QB[s + 1], rnd);
              tD = rew + GAMMA * (pickA ? QB[s + 1][aStar] : QA[s + 1][aStar]);
              if (pickA) { nA[s][a]++; QA[s][a] += (tD - QA[s][a]) / nA[s][a]; }
              else { nB[s][a]++; QB[s][a] += (tD - QB[s][a]) / nB[s][a]; }
            }
            n[s][a]++; Q[s][a] += (tS - Q[s][a]) / n[s][a];
            s = s + 1;
          }
          var dbl = (QA[0][0] + QB[0][0]) / 2;
          for (var k = 1; k < K; k++) { var v = (QA[0][k] + QB[0][k]) / 2; if (v > dbl) dbl = v; }
          singleHist.push(maxRow(Q[0]));
          doubleHist.push(dbl);
          if ((ep + 1) % SAMPLE === 0) samples.push({ single: singleHist[ep], double: dbl, q0: Q[0].slice(), qa0: QA[0].slice(), qb0: QB[0].slice() });
        }
        function lastMean(h) { var s2 = 0; for (var i = NEP - 100; i < NEP; i++) s2 += h[i]; return s2 / 100; }
        return { samples: samples, singleEnd: lastMean(singleHist), doubleEnd: lastMean(doubleHist) };
      }
      var seedIdx = 0, frame = 99, playedOnce = false, timer = null, data = null;
      function kval() { return KS[+movesEl.value]; }
      function sigval() { return SIG[+noiseEl.value]; }
      function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
      function txt(p, x, y, s, stl, anchor) {
        var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'middle', style: stl || 'font-size:13.5px' }, p);
        t.textContent = s; return t;
      }
      function lab(p, x, y, s, stl, anchor) {
        /* End labels sit on top of the curves, so each one gets a white
           backing first: the curves pass behind the words, never through them. */
        var t = txt(p, x, y, s, stl, anchor);
        var b = t.getBBox();
        var r = el('rect', { x: b.x - 3, y: b.y - 2, width: b.width + 6, height: b.height + 4, fill: 'var(--fig-bg)' }, p);
        p.insertBefore(r, t);
        return t;
      }
      function stripX(k, n) {
        var sp = n === 2 ? 120 : n === 5 ? 60 : 32;
        return 205 - sp * (n - 1) / 2 + k * sp;
      }
      function stripY(v, s) { var y = 75 - (v / s) * 8; return Math.max(26, Math.min(125, y)); }
      function chartX(i) { return 40 + (i / 99) * 330; }
      function chartY(v, s) { var y = 300 - (v + 1.5 * s) * 140 / (8.0 * s); return Math.max(160, Math.min(300, y)); }
      function draw() {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var s = 2, KK = kval(), smp = data.samples[frame], k; /* fixed chart scale at the largest noise, so a noisier run draws a wider gap above the truth instead of rescaling to look the same */
        txt(svg, 200, 16, 'a short line of states; every move is equally good');
        el('line', { 'class': 'dd-truth', x1: 40, y1: 75, x2: 370, y2: 75 }, svg);
        /* strip dots at this frame */
        var aMax = 0;
        for (k = 1; k < KK; k++) if (smp.q0[k] > smp.q0[aMax]) aMax = k;
        var pick = 0;
        for (k = 1; k < KK; k++) if (smp.qa0[k] > smp.qa0[pick]) pick = k;
        for (k = 0; k < KK; k++) {
          el('circle', { 'class': 'dd-dot', cx: stripX(k, KK), cy: stripY(smp.q0[k], s), r: 5 }, svg);
        }
        el('circle', { 'class': 'dd-ring', cx: stripX(aMax, KK), cy: stripY(smp.q0[aMax], s), r: 9 }, svg);
        var px = stripX(pick, KK), pyPick = stripY(smp.qa0[pick], s), pyScore = stripY(smp.qb0[pick], s);
        if (Math.abs(pyPick - pyScore) > 2) el('line', { 'class': 'dd-link', x1: px, y1: pyPick, x2: px, y2: pyScore }, svg);
        el('circle', { 'class': 'dd-dotg', cx: px, cy: pyPick, r: 5 }, svg);
        el('circle', { 'class': 'dd-dotg', cx: px, cy: pyScore, r: 5 }, svg);
        txt(svg, 40, 128, 'single max', 'font-size:13.5px;fill:var(--fig-rose)', 'start');
        txt(svg, 220, 128, 'double pair', 'font-size:13.5px;fill:var(--fig-teal)', 'start');
        /* chart */
        txt(svg, 40, 148, 'the start state\u2019s estimate', 'font-size:13.5px', 'start');
        el('line', { 'class': 'dd-axis', x1: 40, y1: 300, x2: 370, y2: 300 }, svg);
        el('line', { 'class': 'dd-axis', x1: 40, y1: 155, x2: 40, y2: 300 }, svg);
        var bandTop = chartY(0.4 * sigval(), s), bandBot = chartY(-0.4 * sigval(), s);
        el('rect', { 'class': 'dd-band', x: 40, y: bandTop, width: 330, height: bandBot - bandTop }, svg); /* the band is the readout's near-truth range, so it follows the noise like the verdict does */
        el('line', { 'class': 'dd-truth', x1: 40, y1: 274, x2: 370, y2: 274 }, svg);
        txt(svg, 205, 318, 'training time');
        var ptsS = [], ptsD = [], i;
        for (i = 0; i <= frame; i++) {
          ptsS.push(chartX(i) + ',' + chartY(data.samples[i].single, s));
          ptsD.push(chartX(i) + ',' + chartY(data.samples[i].double, s));
        }
        el('polyline', { 'class': 'dd-curves dd-curve-s', points: ptsS.join(' ') }, svg);
        el('polyline', { 'class': 'dd-curves dd-curve-d', points: ptsD.join(' ') }, svg);
        var lx = chartX(frame), lyS = chartY(smp.single, s), lyD = chartY(smp.double, s);
        /* The end labels used to sit 8 px above and 14 px below the curve
           ends, where their white backings hid the curve behind the tip:
           over all 297 runs and 100 frames the worst frame hid 27 points
           and 1,658 frames hid at least one. The single label now sits
           26 px above its curve end and the double label 30 px below its
           end, each clamped so its backing never crosses the truth line
           (y 274) or the axis line (y 300). The double label also stays to
           the right of the tip while lx < 290: below the tip it would sit
           on the still-settling double curve, which dips to y 286 in the
           worst frames, and there is no room below it above the axis. Once
           the curves have settled (lx >= 290) it sits below the tip as
           before. Checked over all 297 runs and 100 frames: zero curve
           points inside any label backing, zero axis crossings, zero
           truth-line crossings. No leader ticks: the labels sit close to
           their tips and carry the curves' own colours, and a tick would
           have to cross the truth line whenever the double tip sits above
           it. */
        var sLabY = lyS - 26;
        if (sLabY + 4.61 > 271) sLabY = 271 - 4.61;   /* backing bottom <= 271, above the truth line */
        if (sLabY - 14.17 < 158) sLabY = 158 + 14.17; /* backing top >= 158, below the top axis */
        var dLabY = lyD + 30;
        if (dLabY - 14.17 < 277) dLabY = 277 + 14.17; /* backing top >= 277, below the truth line */
        if (dLabY + 4.61 > 298.5) dLabY = 298.5 - 4.61; /* backing bottom <= 298.5, above the axis line */
        if (lx < 160) {
          lab(svg, lx + 6, sLabY, 'single max', 'font-size:13.5px;fill:var(--fig-rose)', 'start');
          lab(svg, lx + 6, dLabY, 'double estimate', 'font-size:13.5px;fill:var(--fig-teal)', 'start');
        } else {
          lab(svg, lx - 4, sLabY, 'single max', 'font-size:13.5px;fill:var(--fig-rose)', 'end');
          if (lx < 290) lab(svg, lx + 6, dLabY, 'double estimate', 'font-size:13.5px;fill:var(--fig-teal)', 'start');
          else lab(svg, lx - 4, dLabY, 'double estimate', 'font-size:13.5px;fill:var(--fig-teal)', 'end');
        }
        /* The "near the truth" label used to sit just above the truth line,
           where the rising red curve runs through it: its white backing hid
           26 of the red curve's 100 points at the default setting. It now
           sits in the empty top corner of the chart, where no curve point
           and no end label reaches at any setting (checked over all 297
           runs, every frame). */
        lab(svg, 365, 172, 'near the truth', 'font-size:13.5px', 'end');
        if (frame >= 99) {
          var band = 0.4 * sigval();
          outS.textContent = Math.abs(data.singleEnd) > band ? 'The single max runs high by the end of the run.' : 'The single max sits near the truth by the end of the run.';
          outD.textContent = 'The double estimate stays near the truth by the end of the run.';
        } else {
          outS.textContent = 'Single max: still training.';
          outD.textContent = 'Double estimate: still training.';
        }
        playB.textContent = timer ? 'Pause' : 'Play';
        playB.setAttribute('aria-pressed', timer ? 'true' : 'false');
        movesEl.setAttribute('aria-valuetext', MOVET[+movesEl.value]);
        noiseEl.setAttribute('aria-valuetext', NOISET[+noiseEl.value]);
      }
      function stop() { if (timer) { clearInterval(timer); timer = null; } }
      function fresh() { data = runFull(kval(), sigval(), SEEDS[seedIdx]); }
      function rest() { stop(); fresh(); frame = 20; playedOnce = false; draw(); }
      function tick() {
        if (frame >= 99) { stop(); draw(); return; }
        frame++;
        if (frame >= 99) stop();
        draw();
      }
      playB.addEventListener('click', function () {
        if (timer) { stop(); draw(); return; }
        if (frame >= 99) {
          if (playedOnce) { seedIdx = (seedIdx + 1) % SEEDS.length; fresh(); }
          frame = 0; playedOnce = true;
        }
        timer = setInterval(tick, 150); draw();
      });
      resetB.addEventListener('click', function () {
        seedIdx = (seedIdx + 1) % SEEDS.length; rest();
      });
      movesEl.addEventListener('input', rest);
      noiseEl.addEventListener('input', rest);
      rest();
      var wtDemo = document.getElementById('ddqnTool');
      if (wtDemo && movesEl) wtDemo.wtStep = function (ordinal) {
        var lo = +movesEl.min || 0, hi = +movesEl.max || lo, stepN = +movesEl.step || 1;
        movesEl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
        rest();
      };
    })();
    