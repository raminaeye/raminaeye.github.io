
    (function () {
      var NS = 'http://www.w3.org/2000/svg';
      var NPTS = 101, EPSMAX = 200, YMAX = 3.0, STEP_MS = 3400;
      var DIPS = [32, 68, 104, 141, 176];
      var W = 340, H = 284, ML = 46, MR = 12, MT = 32, MB = 48;
      var PW = W - ML - MR, PH = H - MT - MB;
      var SPEEDS = [0, 0.3, 0.6, 1.0];
      var WORDS = ['frozen', 'slow', 'medium', 'fast'];
      function mulberry32(a) {
        return function () {
          a |= 0; a = a + 0x6D2B79F5 | 0;
          var t = Math.imul(a ^ a >>> 15, 1 | a);
          t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
      }
      function X(ep) { return ML + (ep / EPSMAX) * PW; }
      function Y(v) { return MT + PH - (v / YMAX) * PH; }
      function el(name, attrs, parent) {
        var e = document.createElementNS(NS, name);
        for (var k in attrs) { e.setAttribute(k, attrs[k]); }
        parent.appendChild(e);
        return e;
      }
      function buildAxes(gridG, axesG) {
        var yticks = [0, 1, 2, 3], i, t;
        for (i = 0; i < yticks.length; i++) {
          t = yticks[i];
          el('line', { x1: ML, y1: Y(t).toFixed(1), x2: W - MR, y2: Y(t).toFixed(1), 'class': 'grid' }, gridG);
        }
        el('line', { x1: ML, y1: Y(0.5).toFixed(1), x2: W - MR, y2: Y(0.5).toFixed(1), 'class': 'solvebar' }, gridG);
        el('text', { x: (ML + PW / 2).toFixed(1), y: H - 6, 'class': 'tick', 'text-anchor': 'middle', style: 'font-weight:700' }, axesG).textContent = 'episode';
        el('text', { x: ML, y: 22, 'class': 'tick', 'text-anchor': 'start', style: 'font-weight:700;font-size:12px' }, axesG).textContent = 'learning racket\u2019s total reward';
        el('line', { x1: ML, y1: MT, x2: ML, y2: MT + PH, 'class': 'axis' }, axesG);
        el('line', { x1: ML, y1: MT + PH, x2: W - MR, y2: MT + PH, 'class': 'axis' }, axesG);
      }
      function leftPts() {
        var r = mulberry32(7), pts = [], i, ep, y;
        for (i = 0; i < NPTS; i++) {
          ep = i * 2;
          y = 2.2 * (1 - Math.exp(-ep / 48)) + (r() - 0.5) * 0.07;
          pts.push([ep, Math.max(0, y)]);
        }
        return pts;
      }
      /* F3a (2026-11-01): the learning court is the frozen court plus an
         opponent term that scales with speed s. Before this fix it used its
         own base curve (plateau 2.0, time scale 62), its own noise seed (21)
         and a noise floor of 0.03, so even at s = 0 it ended below the
         frozen court (1.93 against 2.18), and its last point rose with s
         because the seed-21 noise at episode 200 was positive and scaled
         with s. Now the base curve, seed (7) and noise floor (0.035) match
         leftPts(), the opponent stretches the climb (time scale 48 + 30 s),
         adds the dips (0.55 s) and adds noise (0.10 s). At s = 0 the two
         curves are identical, and the gap grows with s. */
      function rightPts(s) {
        var r = mulberry32(7), pts = [], i, ep, y, d;
        for (i = 0; i < NPTS; i++) {
          ep = i * 2;
          y = 2.2 * (1 - Math.exp(-ep / (48 + 30 * s)));
          for (d = 0; d < DIPS.length; d++) {
            y -= 0.55 * s * Math.exp(-Math.pow((ep - DIPS[d]) / 11, 2));
          }
          y += (r() - 0.5) * 2 * (0.035 + 0.10 * s);
          pts.push([ep, Math.max(0, y)]);
        }
        return pts;
      }
      /* Score readouts average the last 10 points (episodes 182 to 200), so
         one noisy point cannot flip the comparison. */
      function tailAvg(pts) {
        var a = 0, i;
        for (i = pts.length - 10; i < pts.length; i++) { a += pts[i][1]; }
        return a / 10;
      }
      var titleR = document.getElementById('vsTitleR');
      function setTitleR(s) {
        titleR.textContent = s === 0 ? 'Opponent learning, same as frozen' :
          'Opponent learning, jagged climb';
      }
      function toPath(pts) {
        var d = '', i;
        for (i = 0; i < pts.length; i++) {
          d += (i ? 'L' : 'M') + X(pts[i][0]).toFixed(1) + ' ' + Y(pts[i][1]).toFixed(1);
        }
        return d;
      }
      var pathL = document.getElementById('vsPathL');
      var pathR = document.getElementById('vsPathR');
      var clipL = document.getElementById('vsClipRectL');
      var clipR = document.getElementById('vsClipRectR');
      var dipsG = document.getElementById('vsDips');
      var stats = document.getElementById('vsStats');
      var playBtn = document.getElementById('vsPlay');
      var speedEl = document.getElementById('vsSpeed');
      var speedVal = document.getElementById('vsSpeedVal');
      var timers = [];
      var playing = false;
      var rafId = 0;
      var LP = leftPts();
      pathL.setAttribute('d', toPath(LP));
      buildAxes(document.getElementById('vsGridL'), document.getElementById('vsAxesL'));
      buildAxes(document.getElementById('vsGridR'), document.getElementById('vsAxesR'));
      var STAGES = [
        { title: '',
          text: 'Against a frozen opponent the total reward climbs smoothly' },
        { title: '',
          text: 'Dips are the opponent\u2019s new counters' },
        { title: '',
          text: 'Same learner; the opponent makes the gap' }
      ];
      var STAGE0 = { title: '', text: 'With a frozen opponent both curves match.' };
      function speedIndex() { return parseInt(speedEl.value, 10); }
      function speedValNow() { return SPEEDS[speedIndex()]; }
      function setStats(i) {
        var st = (i > 0 && speedIndex() === 0) ? STAGE0 : STAGES[i];
        stats.innerHTML = st.text;
        reserveVsStats();
      }
      var SUMMARY = [
        'Against a frozen opponent both curves are the same.',
        'By the end of this run, the curve against a slow learner dips a little and ends a little lower than against a frozen one.',
        'By the end of this run, the curve against a medium learner dips and ends lower than against a frozen one.',
        'By the end of this run, the curve against a fast learner dips deep and ends lowest.'
      ];
      function summaryStats(s) {
        var pts = rightPts(s);
        stats.innerHTML = SUMMARY[speedIndex()];
        reserveVsStats();
        return pts;
      }
      /* Scroll-stability (2026-10-09): the stage narrations and the summary
         wrap to different heights at 390px; without a reserve the div
         breathed mid-Play, moving the page. Reserve the tallest variant's
         height. Follows the r3scroll reserve pattern. */
      function reserveVsStats() {
        var prev = stats.innerHTML, max = 0, i;
        var samples = SUMMARY.slice();
        samples.push(STAGE0.text);
        for (i = 0; i < STAGES.length; i++) {
          samples.push(STAGES[i].text);
        }
        for (i = 0; i < samples.length; i++) {
          stats.innerHTML = samples[i];
          max = Math.max(max, stats.getBoundingClientRect().height);
        }
        stats.innerHTML = prev;
        stats.style.minHeight = Math.ceil(max) + 'px';
      }
      function renderRight(s) {
        var pts = rightPts(s);
        setTitleR(s);
        document.getElementById('vsDipKey').style.display = s >= 0.1 ? '' : 'none';
        pathR.setAttribute('d', toPath(pts));
        while (dipsG.firstChild) { dipsG.removeChild(dipsG.firstChild); }
        if (s >= 0.1) {
          for (var d = 0; d < DIPS.length; d++) {
            var idx = Math.round(DIPS[d] / 2);
            el('circle', { cx: X(pts[idx][0]).toFixed(1), cy: Y(pts[idx][1]).toFixed(1), r: 4.5, 'class': 'dip' }, dipsG);
          }
        }
        return pts;
      }
      function showFull(s) {
        if (s === undefined) { s = speedValNow(); }
        renderRight(s);
        clipL.setAttribute('width', String(PW));
        clipR.setAttribute('width', String(PW));
        dipsG.style.display = '';
        summaryStats(s);
      }
      var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function reveal(rects) {
        var t0 = null, k;
        if (RM) {
          for (k = 0; k < rects.length; k++) { rects[k].setAttribute('width', String(PW)); }
          return;
        }
        function fr(t) {
          if (!playing) { return; }
          if (t0 === null) { t0 = t; }
          var p = Math.min(1, (t - t0) / (2 * STEP_MS));
          for (k = 0; k < rects.length; k++) { rects[k].setAttribute('width', String((PW * p).toFixed(1))); }
          if (p < 1) { rafId = requestAnimationFrame(fr); }
        }
        for (k = 0; k < rects.length; k++) { rects[k].setAttribute('width', '0'); }
        rafId = requestAnimationFrame(fr);
      }
      function stop() {
        timers.forEach(function (t) { clearTimeout(t); });
        timers = [];
        playing = false;
        if (rafId) { cancelAnimationFrame(rafId); }
        rafId = 0;
        playBtn.textContent = 'Play';
        playBtn.classList.remove('playing');
      }
      playBtn.addEventListener('click', function () {
        if (playing) { stop(); showFull(); return; }
        playing = true;
        playBtn.textContent = 'Stop';
        playBtn.classList.add('playing');
        var s = speedValNow();
        renderRight(s);
        dipsG.style.display = 'none';
        setStats(0);
        /* Both courts draw episode by episode at the same pace, so the
           reader compares them at the same episode. */
        reveal([clipL, clipR]);
        timers.push(setTimeout(function () {
          if (!playing) { return; }
          setStats(1);
          dipsG.style.display = '';
        }, STEP_MS));
        timers.push(setTimeout(function () {
          if (!playing) { return; }
          setStats(2);
        }, 2 * STEP_MS));
        timers.push(setTimeout(function () { stop(); showFull(); }, 3 * STEP_MS));
      });
      speedEl.addEventListener('input', function () {
        var idx = speedIndex();
        speedVal.textContent = WORDS[idx];
        speedEl.setAttribute('aria-valuetext', WORDS[idx]);
        if (playing) { stop(); }
        showFull(SPEEDS[idx]);
      });
      /* Rest state (F3a): both finished curves at medium speed with their
         summary, so the tool shows its result before Play. Play redraws
         them episode by episode. */
      function restState() {
        speedEl.value = '2';
        speedVal.textContent = 'medium';
        speedEl.setAttribute('aria-valuetext', 'medium');
        showFull(0.6);
      }
      document.getElementById('vsReset').addEventListener('click', function () {
        stop(); restState();
      });
      restState();
      var wtDemo = document.getElementById('vsDemo');
      if (wtDemo && speedEl) wtDemo.wtStep = function (ordinal) {
        stop();
        var lo = +speedEl.min || 0, hi = +speedEl.max || lo, stepN = +speedEl.step || 1;
        speedEl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
        var idx = speedIndex();
        speedVal.textContent = WORDS[idx];
        speedEl.setAttribute('aria-valuetext', WORDS[idx]);
        showFull(SPEEDS[idx]);
      };
    })();
    