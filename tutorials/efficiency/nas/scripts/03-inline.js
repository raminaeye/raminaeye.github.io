
   (function() {
     'use strict';
     var SPACE = nasBuildSpace(200, 42);
     var SEEDS = { random: 1234, evolution: 5678, hill: 9012 };
     var NAMES = { random: 'Random search', evolution: 'Evolution', hill: 'Hill climbing' };
     var COLORS = { random: '#e74c3c', evolution: '#27ae60', hill: '#a04000' };

     var canvas = document.getElementById('nasRaceCanvas');
     var spaceCanvas = document.getElementById('nasSpaceCanvas');
     var PEAKS = [45, 130, 185];
     var statsEl = document.getElementById('nasRaceStats');
     var legendEl = document.getElementById('nasLegend');
     var budgetEl = document.getElementById('nasBudget');
     var budgetValEl = document.getElementById('nasBudgetVal');
     var liveEl = document.getElementById('nasRaceLive');
     var liveTimer = null;
     var playBtn = document.getElementById('nasPlay');
     var lastCurves = null;
     /* Playback state: one tick = one architecture tried by all three strategies. */
     var playTimer = null;
     var playTick = 0;
     var playCurves = null;
     var playBudget = 100;
     /* The whole race takes about 9 s at any budget. */
     function playMs(b) { return Math.max(40, Math.round(9000 / b)); }

     function draw(curves, budget, upto) {
       var uptoN = (typeof upto === 'number') ? upto : Infinity;
       /* lastCurves carries the visible-progress position too, so resize and
          speed changes never redraw a finished race over an unstarted one. */
       lastCurves = { curves: curves, budget: budget, upto: uptoN };
       var dpr = window.devicePixelRatio || 1;
       var w = canvas.clientWidth;
       var h = canvas.clientHeight;
       if (!(w > 10)) w = 300;
       if (!(h > 10)) h = 320;
       canvas.width = Math.round(w * dpr);
       canvas.height = Math.round(h * dpr);
       var ctx = canvas.getContext('2d');
       ctx.scale(dpr, dpr);
       ctx.clearRect(0, 0, w, h);

       var yMin = 0.50, yMax = 1.00;
       /* attnDemo font pattern: 12px effective at any rendered width. */
       var FS = Math.round(12 * w / canvas.clientWidth);
       var padR = 48, padT = 12, padB = 36;

       ctx.strokeStyle = '#e1e4e8';
       ctx.fillStyle = '#777';
       ctx.font = FS + 'px sans-serif';
       ctx.lineWidth = 1;
       /* Measurement-driven left pad: widest tick label + gap + rotated title lane. */
       var tickW = 0, yt;
       for (yt = yMin; yt <= yMax + 1e-9; yt += 0.10) {
         tickW = Math.max(tickW, ctx.measureText(yt.toFixed(1)).width);
       }
       var titleLane = FS + 18;
       var padL = Math.ceil(tickW + 8 + titleLane);
       var X = function(gpu) { return padL + (gpu / budget) * (w - padL - padR); };
       var Y = function(a) { return padT + (1 - (a - yMin) / (yMax - yMin)) * (h - padT - padB); };

       ctx.textAlign = 'right';
       for (yt = yMin; yt <= yMax + 1e-9; yt += 0.10) {
         ctx.beginPath();
         ctx.moveTo(padL, Y(yt));
         ctx.lineTo(w - padR, Y(yt));
         ctx.stroke();
         ctx.fillText(yt.toFixed(1), padL - 8, Y(yt) + 4);
       }
       var step = budget <= 60 ? 10 : (budget <= 120 ? 20 : 40);
       var gx;
       ctx.textAlign = 'center';
       for (gx = 0; gx <= budget; gx += step) {
         ctx.fillText(String(gx), X(gx), h - 20);
       }
       ctx.textAlign = 'right';
       ctx.fillStyle = '#555';
       ctx.fillText('architectures tried', w - padR, h - 6);
       ctx.save();
       ctx.translate(Math.round(titleLane / 2) + 3, padT + (h - padT - padB) / 2);
       ctx.rotate(-Math.PI / 2);
       ctx.textAlign = 'center';
       ctx.fillText('best accuracy so far', 0, 0);
       ctx.restore();

       var k, i;
       /* During Play, a faint vertical guide marks the hour the chart has
          drawn to, so the leader's curve can be read off the chart. */
       var rh = parseInt(statsEl.getAttribute('data-hour') || '0', 10);
       if (uptoN < budget && rh > 0) {
         ctx.save();
         ctx.strokeStyle = '#2c3e50';
         ctx.globalAlpha = 0.45;
         ctx.lineWidth = 1.5;
         ctx.setLineDash([3, 3]);
         ctx.beginPath();
         ctx.moveTo(X(rh), padT);
         ctx.lineTo(X(rh), h - padB);
         ctx.stroke();
         ctx.restore();
       }
       /* Curves stay inside the plot rect even when a strategy starts below
          the y-window (best-so-far can dip under 0.50 early on). */
       ctx.save();
       ctx.beginPath();
       ctx.rect(padL, padT, w - padL - padR, h - padT - padB);
       ctx.clip();
       /* The finished race as faint dashed ghosts, so the result shows at
          rest and on every budget change; Play draws the solid race over it. */
       if (uptoN < budget) {
         ctx.save();
         ctx.globalAlpha = 0.4;
         ctx.setLineDash([5, 4]);
         ctx.lineWidth = 1.6;
         for (k = 0; k < curves.length; k++) {
           ctx.strokeStyle = curves[k].color;
           ctx.beginPath();
           for (i = 0; i < curves[k].best.length; i++) {
             if (i === 0) ctx.moveTo(X(1), Y(curves[k].best[0])); else ctx.lineTo(X(i + 1), Y(curves[k].best[i]));
           }
           ctx.stroke();
         }
         ctx.restore();
       }
       /* During Play the curves are bold up to the readout point (the dotted
          guide) and pale beyond it, so the bold ends mark how far the race
          has run; the pale tail shows the race moving on. */
       var cut = (uptoN < budget && rh > 0) ? rh : Infinity;
       for (k = 0; k < curves.length; k++) {
         var c = curves[k];
         var n = Math.min(c.best.length, uptoN);
         var m = Math.min(n, cut);
         ctx.strokeStyle = c.color;
         ctx.fillStyle = c.color;
         ctx.lineWidth = 2.5;
         if (n > m) {
           ctx.save();
           ctx.globalAlpha = 0.35;
           ctx.beginPath();
           for (i = m - 1; i < n; i++) {
             var xf = X(i + 1), yf = Y(c.best[i]);
             if (i === m - 1) ctx.moveTo(xf, yf); else ctx.lineTo(xf, yf);
           }
           ctx.stroke();
           ctx.beginPath();
           ctx.arc(X(n), Y(c.best[n - 1]), 3, 0, Math.PI * 2);
           ctx.fill();
           ctx.restore();
         }
         if (m >= 1) {
           ctx.beginPath();
           ctx.arc(X(m), Y(c.best[m - 1]), 3.5, 0, Math.PI * 2);
           ctx.fill();
         }
         ctx.beginPath();
         for (i = 0; i < m; i++) {
           var x = X(i + 1), y = Y(c.best[i]);
           if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
         }
         ctx.stroke();
       }
       ctx.restore();
       /* Label the dotted guide with its count, on a white chip at the foot
          of the plot, so the line says what it is. */
       if (cut !== Infinity) {
         var lab = rh === 1 ? '1 architecture tried' : rh + ' architectures tried';
         ctx.font = FS + 'px sans-serif';
         var lw = ctx.measureText(lab).width + 8;
         var lx = X(rh) + 4;
         if (lx + lw > w - padR) lx = X(rh) - 4 - lw;
         var ly = h - padB - FS - 8;
         ctx.fillStyle = '#ffffff';
         ctx.globalAlpha = 0.9;
         ctx.fillRect(lx, ly, lw, FS + 6);
         ctx.globalAlpha = 1;
         ctx.fillStyle = '#2c3e50';
         ctx.textAlign = 'left';
         ctx.fillText(lab, lx + 4, ly + FS + 1);
       }
     }

     /* The search space itself: true-accuracy landscape with each strategy's
        evaluated picks as fading dots and its current pick as a glowing dot.
        This is the visual consequence of the numbers: where each strategy
        samples is why its curve moves the way it does. */
     function drawSpace(curves, upto) {
       var uptoN = (typeof upto === 'number') ? upto : Infinity;
       var dpr = window.devicePixelRatio || 1;
       var w = spaceCanvas.clientWidth;
       var h = 190;
       if (!(w > 10)) w = 300;
       spaceCanvas.width = Math.round(w * dpr);
       spaceCanvas.height = Math.round(h * dpr);
       var ctx = spaceCanvas.getContext('2d');
       ctx.scale(dpr, dpr);
       ctx.clearRect(0, 0, w, h);

       var yMin = 0.40, yMax = 1.00;
       /* attnDemo font pattern: 12px effective at any rendered width. */
       var FS = Math.round(12 * w / spaceCanvas.clientWidth);
       var padR = 14, padT = 44, padB = 46;
       /* Narrow phones (tall-tools 2026-11-01): when the one-row key would
          run 'sampling now' into 'true accuracy', the second item drops to a
          second key row and the plot starts lower to keep the peak tags clear. */
       ctx.font = FS + 'px sans-serif';
       var keyTwoRows = (11 + ctx.measureText('tried').width + 14 + 30 + ctx.measureText('sampling now').width + 12) >
                        (w - padR - ctx.measureText('true accuracy').width - 20 - 32);
       if (keyTwoRows) padT = 58;
       var n = SPACE.length;

       ctx.strokeStyle = '#e1e4e8';
       ctx.fillStyle = '#777';
       ctx.font = FS + 'px sans-serif';
       ctx.lineWidth = 1;
       /* Measurement-driven left pad: widest tick label + gap. */
       var tickW = 0, yt;
       for (yt = 0.5; yt <= 1.0 + 1e-9; yt += 0.25) {
         tickW = Math.max(tickW, ctx.measureText(yt.toFixed(2)).width);
       }
       var padL = Math.ceil(tickW + 8);
       var X = function(idx) { return padL + (idx / (n - 1)) * (w - padL - padR); };
       var Y = function(a) { return padT + (1 - (a - yMin) / (yMax - yMin)) * (h - padT - padB); };

       var i, gx, k, j;

       ctx.textAlign = 'right';
       for (yt = 0.5; yt <= 1.0 + 1e-9; yt += 0.25) {
         ctx.beginPath();
         ctx.moveTo(padL, Y(yt));
         ctx.lineTo(w - padR, Y(yt));
         ctx.stroke();
         ctx.fillText(yt.toFixed(2), padL - 6, Y(yt) + 4);
       }
       ctx.textAlign = 'center';
       ctx.fillStyle = '#777';
       for (gx = 0; gx <= 200; gx += 50) {
         ctx.fillText(String(gx), X(Math.min(gx, n - 1)), h - 26);
       }
       ctx.fillStyle = '#555';
       ctx.fillText('architecture number', padL + (w - padL - padR) / 2, h - 6);
       /* On-canvas key: what the dots mean and what the height is. */
       ctx.textAlign = 'left';
       var kx = padL, ky = 14;
       ctx.globalAlpha = 0.35; ctx.fillStyle = '#555';
       ctx.beginPath(); ctx.arc(kx + 3, ky - 4, 3, 0, Math.PI * 2); ctx.fill();
       ctx.globalAlpha = 1;
       ctx.fillText('tried', kx + 11, ky);
       kx += 11 + ctx.measureText('tried').width + 14;
       var swc = ['#e74c3c', '#27ae60', '#a04000'];
       for (var sc = 0; sc < 3; sc++) {
         ctx.beginPath(); ctx.arc(kx + 6 + sc * 7, ky - 4, 5, 0, Math.PI * 2); ctx.fillStyle = swc[sc]; ctx.fill();
         ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
       }
       ctx.fillStyle = '#555';
       ctx.fillText('sampling now', kx + 30, ky);
       ctx.textAlign = 'right';
       var kyTa = keyTwoRows ? ky + 17 : ky;
       ctx.fillText('true accuracy', w - padR, kyTa);
       var taW = ctx.measureText('true accuracy').width;
       ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 3;
       ctx.beginPath(); ctx.moveTo(w - padR - taW - 20, kyTa - 4); ctx.lineTo(w - padR - taW - 5, kyTa - 4); ctx.stroke();
       ctx.lineWidth = 1;

       /* True accuracy landscape. */
       ctx.beginPath();
       for (i = 0; i < n; i++) {
         if (i === 0) ctx.moveTo(X(i), Y(SPACE[i])); else ctx.lineTo(X(i), Y(SPACE[i]));
       }
       ctx.strokeStyle = '#93c5fd';
       ctx.lineWidth = 1.5;
       ctx.stroke();
       ctx.lineTo(X(n - 1), Y(yMin));
       ctx.lineTo(X(0), Y(yMin));
       ctx.closePath();
       ctx.fillStyle = 'rgba(147, 197, 253, 0.25)';
       ctx.fill();

       /* Peak markers: only the best peak is labelled, the others just marked. */
       var bestPi = PEAKS[0];
       for (var bp = 0; bp < PEAKS.length; bp++) { if (SPACE[PEAKS[bp]] > SPACE[bestPi]) bestPi = PEAKS[bp]; }
       ctx.textAlign = 'center';
       for (var p = 0; p < PEAKS.length; p++) {
         var pi = PEAKS[p];
         ctx.beginPath();
         ctx.arc(X(pi), Y(SPACE[pi]), 3, 0, Math.PI * 2);
         ctx.strokeStyle = '#2980b9';
         ctx.lineWidth = 1.5;
         ctx.stroke();
         ctx.fillStyle = '#555';
         ctx.fillText(pi === bestPi ? 'best peak' : 'peak', X(pi), Y(SPACE[pi]) - 9);
       }

       /* Evaluated picks as fading dots, current pick as a glowing dot,
          clipped to the plot rect so the glow never bleeds into the margins. */
       ctx.save();
       ctx.beginPath();
       ctx.rect(padL, padT, w - padL - padR, h - padT - padB);
       ctx.clip();
       for (k = 0; k < curves.length; k++) {
         var c = curves[k];
         var m = Math.min(c.picks.length, uptoN);
         for (j = 0; j < m; j++) {
           var idx = c.picks[j];
           ctx.globalAlpha = 0.30;
           ctx.fillStyle = c.color;
           ctx.beginPath();
           ctx.arc(X(idx), Y(SPACE[idx]), 2, 0, Math.PI * 2);
           ctx.fill();
         }
         ctx.globalAlpha = 1;
         if (m > 0) {
           var cur = c.picks[m - 1];
           ctx.beginPath();
           ctx.arc(X(cur), Y(SPACE[cur]), 6, 0, Math.PI * 2);
           ctx.fillStyle = c.color;
           ctx.fill();
           ctx.lineWidth = 2;
           ctx.strokeStyle = '#ffffff';
           ctx.stroke();
         }
       }
       ctx.restore();
       ctx.globalAlpha = 1;
     }

     function bestFoundN(acc, picks, upto) {
       var lim = Math.min(picks.length, upto);
       var bi = picks[0], bv = acc[bi];
       for (var i = 1; i < lim; i++) {
         if (acc[picks[i]] > bv) { bv = acc[picks[i]]; bi = picks[i]; }
       }
       return { idx: bi, acc: bv };
     }

     /* The readout names one outcome only: the leading method and its best
        score, one live number. The per-method bests are gone from this
        element; the curves themselves show each method's progress, and the
        budget stays in the Budget control above, not here. */
     function statsHtml(curves, budget, upto, soFar) {
       var t = (typeof upto === 'number') ? Math.min(upto, budget) : budget;
       var lead = null;
       for (var k = 0; k < curves.length; k++) {
         var c = curves[k];
         var found = bestFoundN(SPACE, c.picks, t);
         if (!lead || found.acc > lead.acc) lead = { name: c.name, color: c.color, acc: found.acc };
       }
       return '<div class="nas-stat"><span class="race-dot" style="background:' + lead.color + '"></span>' +
         'Leading after ' + t + (t === 1 ? ' architecture' : ' architectures') + ' tried: ' + lead.name + ', best <strong>' + lead.acc.toFixed(3) + '</strong></div>';
     }

     function legendHtml(curves) {
       var parts = [];
       for (var k = 0; k < curves.length; k++) {
         parts.push('<span><span class="race-dot" style="background:' + curves[k].color + '"></span>' + curves[k].name + '</span>');
       }
       return parts.join('');
     }

     function leaderText(curves, budget) {
       var lead = null;
       for (var k = 0; k < curves.length; k++) {
         var found = bestFoundN(SPACE, curves[k].picks, budget);
         if (!lead || found.acc > lead.acc) lead = { name: curves[k].name, acc: found.acc };
       }
       return lead.name + ' best ' + lead.acc.toFixed(3);
     }
     function syncBudget(curves, budget) {
       budgetValEl.textContent = budget + ' architectures';
       budgetEl.setAttribute('aria-valuetext',
         budget + ' architectures to train and score, ' + leaderText(curves, budget));
     }
     function announceSettled(curves, budget) {
       var msg = budget + ' architectures to train and score, ' + leaderText(curves, budget) + '.';
       if (liveTimer) clearTimeout(liveTimer);
       liveTimer = setTimeout(function() {
         liveTimer = null;
         if (liveEl.textContent !== msg) liveEl.textContent = msg;
       }, 700);
     }

     function buildRaceCurves(budget) {
       var order = ['random', 'evolution', 'hill'];
       var curves = [];
       for (var k = 0; k < order.length; k++) {
         var s = order[k];
         var res = nasRunSearch(SPACE, s, budget, SEEDS[s]);
         curves.push({ name: NAMES[s], color: COLORS[s], best: res.best, picks: res.picks });
       }
       return curves;
     }

     function stopPlay() {
       if (playTimer !== null) { clearTimeout(playTimer); playTimer = null; }
       if (playBtn) playBtn.textContent = 'Play';
     }

     /* Latest checkpoint reached: 1, a third, two thirds of the budget. */
     function raceCheckpoint(tick, budget) {
       var cps = [1, Math.round(budget / 3), Math.round(2 * budget / 3)];
       var best = 1;
       for (var i = 0; i < cps.length; i++) if (tick >= cps[i]) best = cps[i];
       return best;
     }

     function progressStatsHtml(curves, budget, hour) {
       /* Mid-race: the same single outcome, marked "so far". No count or
          budget here: the dotted guide on the chart carries the count. */
       return statsHtml(curves, budget, hour, true);
     }

     /* Pause holds the race exactly as drawn. The readout, the chart and
        the tick all stay where they were, so the measured readout before
        and after Pause is the same text. */
     function pausePlay() {
       stopPlay();
     }

     function renderTick() {
       updateRaceReadout();
       draw(playCurves, playBudget, playTick);
       drawSpace(playCurves, playTick);
       legendEl.innerHTML = legendHtml(playCurves);
       reserveNasStats();
     }

     function updateRaceReadout() {
       /* The readout always names the leader at what the chart has drawn
          so far. It moves on at checkpoints (hour 1, a third, two
          thirds, the finish), about 3 s apart at every budget, so each text
          holds well over P33's 2000 ms. */
       if (playTick >= playBudget) {
         statsEl.innerHTML = statsHtml(playCurves, playBudget, playBudget);
       } else {
         var cp = raceCheckpoint(playTick, playBudget);
         var shown = parseInt(statsEl.getAttribute('data-hour') || '0', 10);
         if (cp > shown) {
           statsEl.innerHTML = progressStatsHtml(playCurves, playBudget, cp);
           statsEl.setAttribute('data-hour', String(cp));
         }
       }
     }

     /* Scroll-stability (2026-10-09): the readout variants can differ in
        line count; without a reserve the div grew at the first Play tick,
        moving the page. Reserve the tallest variant's height. Follows the
        r3scroll reserve pattern. */
     function reserveNasStats() {
       if (!playCurves) return;
       var prev = statsEl.innerHTML, max = 0, i;
       var samples = [
         progressStatsHtml(playCurves, playBudget, playBudget),
         statsHtml(playCurves, playBudget, playBudget)
       ];
       for (i = 0; i < samples.length; i++) {
         statsEl.innerHTML = samples[i];
         max = Math.max(max, statsEl.getBoundingClientRect().height);
       }
       statsEl.innerHTML = prev;
       statsEl.style.minHeight = Math.ceil(max) + 'px';
     }

     /* Play: all three strategies spend the budget in lockstep, one architecture
        per short tick, so the race visibly unfolds in about 9 seconds. */
     function togglePlay() {
       if (playTimer !== null) { pausePlay(); return; }
       var budget = parseInt(budgetEl.value, 10);
              if (!isFinite(budget) || budget < 1) budget = 100;
        /* Reduced motion: one stage per press, no animation. Stages are
          the readout checkpoints, and a press at the finish wraps back
          to the first stage, so Play is never a no-op. */
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
         if (playCurves === null || playBudget !== budget) {
           playCurves = buildRaceCurves(budget); playBudget = budget; playTick = budget;
         }
         var stages = [1, Math.round(budget / 3), Math.round(2 * budget / 3), budget];
         var nextStage = stages[0];
         for (var si = 0; si < stages.length; si++) {
           if (stages[si] > playTick) { nextStage = stages[si]; break; }
         }
         playTick = nextStage;
         statsEl.removeAttribute('data-hour');
         if (playTick >= budget) {
           statsEl.innerHTML = statsHtml(playCurves, budget, budget);
         } else {
           statsEl.innerHTML = progressStatsHtml(playCurves, budget, playTick);
           statsEl.setAttribute('data-hour', String(playTick));
         }
         draw(playCurves, budget, playTick);
         drawSpace(playCurves, playTick);
         legendEl.innerHTML = legendHtml(playCurves);
         syncBudget(playCurves, budget);
         return;
       }
       if (playCurves === null || playBudget !== budget || playTick >= playBudget) {
         playCurves = buildRaceCurves(budget);
         playBudget = budget;
         playTick = 0;
         statsEl.removeAttribute('data-hour');
       }
       playBtn.textContent = 'Pause';
       var demo = document.getElementById('nasRace');
       if (demo) playScrollEnsure(demo);
       var step = function() {
         if (playTick >= playBudget) { stopPlay(); return; }
         playTick = Math.min(playBudget, playTick + 1);
         renderTick();
         if (playTick >= playBudget) stopPlay();
       };
       /* Chained timeout: one race tick every playMs(budget). */
       function nasSchedule(){
         playTimer = setTimeout(function(){
           step();
           if (playTimer !== null) nasSchedule();
         }, playMs(playBudget));
       }
       /* Starting and resuming both advance one tick at once, so a resume
          visibly moves the race instead of stalling. */
       step();
       if (playTick < playBudget) nasSchedule();
     }

     function readBudget() {
       var budget = parseInt(budgetEl.value, 10);
       if (!isFinite(budget) || budget < 1) budget = 100;
       return budget;
     }

     function renderStart(budget) {
       stopPlay();
       playCurves = buildRaceCurves(budget);
       playBudget = budget;
       /* Result at rest: the finished race. Play replays it from the first architecture. */
       playTick = budget;
       draw(playCurves, budget, budget);
       drawSpace(playCurves, budget);
       legendEl.innerHTML = legendHtml(playCurves);
       statsEl.innerHTML = statsHtml(playCurves, budget, budget);
       statsEl.removeAttribute('data-hour');
       syncBudget(playCurves, budget);
       reserveNasStats();
     }

     function resetRace() {
       budgetEl.value = 100;
        renderStart(100);
     }

     document.getElementById('nasPlay').addEventListener('click', togglePlay);
     document.getElementById('nasReset').addEventListener('click', resetRace);
     budgetEl.addEventListener('input', function() {
       var budget = readBudget();
        renderStart(budget);
        announceSettled(playCurves, budget);
     });
     window.addEventListener('resize', function() {
       if (playTimer !== null) { renderTick(); return; }
       if (lastCurves) { draw(lastCurves.curves, lastCurves.budget, lastCurves.upto); drawSpace(lastCurves.curves, lastCurves.upto); }
     });
     renderStart(readBudget());
     var wtDemo = document.getElementById('nasRace');
     if (wtDemo && budgetEl) wtDemo.wtStep = function (ordinal) {
       var lo = +budgetEl.min || 20, hi = +budgetEl.max || lo, stepN = +budgetEl.step || 10;
       budgetEl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
       renderStart(readBudget());
     };
   })();
   