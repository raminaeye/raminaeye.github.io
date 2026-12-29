
  /* ============ Tool: live toy DDPG, slow copies on or off ============ */
  (function () {
    var canvas = document.getElementById('armCanvas');
    var chart = document.getElementById('armChart');
    var curve = document.getElementById('armCurve');
    var strip = document.getElementById('armStrip');
    var stripLine = document.getElementById('armStripLine');
    var stripDots = document.getElementById('armStripDots');
    var stripZero = document.getElementById('armStripZero');
    var stripZeroLab = document.getElementById('armStripZeroLab');
    var progFill = document.getElementById('armProgFill');
    var stats = document.getElementById('armStats');
    var outcomeEl = document.getElementById('armOutcome');
    var blowupEl = document.getElementById('armBlowup');
    var playBtn = document.getElementById('armPlay');
    var newBtn = document.getElementById('armNewRun');
    var resetBtn = document.getElementById('armReset');
    var swOn = document.getElementById('armSwOn');
    var swOff = document.getElementById('armSwOff');
    var demo = document.getElementById('armDemo');
    if (!canvas || !chart || !strip || !curve || !stripLine || !stripDots) return;
    var ctx = canvas.getContext('2d');
    function figTok(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
    var NS = 'http://www.w3.org/2000/svg';

    var SEEDS = [1, 2, 3, 4, 5, 6, 7, 0];
    var C_ON = Object.assign({}, DEF, { LR_A: 0.05, EPISODES: 30, TAU: 0.01 });
    var C_OFF = Object.assign({}, DEF, { LR_A: 0.05, EPISODES: 30, TAU: 1.0 });
    var CAL = calibrate(C_ON);

    var ON_OUTCOME = 'Over this run, with the slow copies on, the arm learns to follow the goal, and the line for what the critic expects stays inside the chart, drifting slowly.';
    var OFF_OUTCOME = 'Over this run, with the slow copies off, the arm swings harder and harder because the critic\'s scores run away, and the run stops early, in its first few episodes.';
    var RUN_END_ON = 'the arm learned to follow the goal';
    var RUN_END_OFF = 'the critic\'s scores ran away, so this run stopped early';

    var seedIdx = 0, on = true;
    var trace = [], scores = [], qmarks = [];
    var blown = false, finalK = 0, nEp = 0;
    var playing = false, playPos = 0, raf = 0;
    var playStart = 0, playElapsed = 0;
    var PLAY_MS_PER_EP = 350;
    var ambRaf = 0, ambRunning = false, ambVisible = true;
    var ambX = 0, ambG = 0, ambR = makeRng(1234);

    /* Chart geometry: closeness chart viewBox 360x82, plot x 40..352,
       score -1..1.2 maps to y 72..8. Strip viewBox 360x80, plot x 40..352,
       critic score -2.5..0.5 maps to y 74..6; zero sits at y 17.3. */
    function chartX(ep) { return 40 + (ep + 0.5) / 30 * 312; }
    function chartY(sc) { return 72 - (Math.min(1.2, Math.max(-1, sc)) + 1) / 2.2 * 64; }
    /* Strip scale: the critic score maps to y 74..6. The scale fits this
       run's scores, so a runaway score stays in frame instead of being
       clamped at the top edge. */
    var stripLo = -2.5, stripHi = 0.5;
    function stripY(q) { return 74 - (Math.min(stripHi, Math.max(stripLo, q)) - stripLo) / (stripHi - stripLo) * 68; }
    function updateStripZero() {
      var zy = stripY(0);
      if (stripZero) { stripZero.setAttribute('y1', zy.toFixed(1)); stripZero.setAttribute('y2', zy.toFixed(1)); }
      if (stripZeroLab) stripZeroLab.setAttribute('y', (zy - 4).toFixed(1));
    }
    function pts(xs, ys) {
      var p = [];
      for (var i = 0; i < xs.length; i++) p.push(xs[i].toFixed(1) + ',' + ys[i].toFixed(1));
      return p.join(' ');
    }

    function drawCurve(n) {
      var xs = [], ys = [];
      for (var i = 0; i < n && i < scores.length; i++) { xs.push(chartX(i)); ys.push(chartY(scores[i])); }
      curve.setAttribute('points', pts(xs, ys));
    }
    function drawStrip(n) {
      var xs = [], ys = [];
      for (var i = 0; i < n && i < qmarks.length; i++) { xs.push(chartX(i)); ys.push(stripY(qmarks[i])); }
      stripLine.setAttribute('points', pts(xs, ys));
      while (stripDots.firstChild) stripDots.removeChild(stripDots.firstChild);
      for (var j = 0; j < xs.length; j++) {
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', xs[j]); c.setAttribute('cy', ys[j]); c.setAttribute('r', 2.5);
        c.setAttribute('style', 'fill:var(--fig-violet)');
        stripDots.appendChild(c);
      }
    }
    function drawProg(n) {
      if (progFill) progFill.style.width = (Math.min(30, n) / 30 * 100).toFixed(1) + '%';
    }

    /* One-joint arm: shoulder at the centre, one link, goal ring at the goal angle. */
    function drawArm(x, g) {
      var W = 640, H = 230;
      /* Backing store at device pixels, drawing stays in 640 by 230
         logical units, so the arm and goal label stay sharp on a
         high density phone screen instead of upscaling 640 pixels. */
      var cssW0 = canvas.getBoundingClientRect().width;
      if (cssW0 > 0) {
        var bw = Math.round(cssW0 * (window.devicePixelRatio || 1));
        var bh = Math.round(bw * H / W);
        if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
        ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      }
      ctx.clearRect(0, 0, W, H);
      var sx = 320, sy = 125, L = 105;
      var hx = sx + L * Math.cos(x), hy = sy - L * Math.sin(x);
      var gx = sx + L * Math.cos(g), gy = sy - L * Math.sin(g);
      ctx.strokeStyle = figTok('--fig-teal'); ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(gx, gy, 16, 0, 2 * Math.PI); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = figTok('--fig-teal');
      /* The 640 wide canvas renders about 302px wide at 390, so a fixed
         14px goal label lands near 6.6px. Scale the label so it renders
         at least 11.5px on a phone and stays 14px at full width. */
      var cssW = canvas.getBoundingClientRect().width;
      var goalPx = cssW > 0 ? Math.max(14, Math.min(28, 11.5 * W / cssW)) : 14;
      ctx.font = '400 ' + goalPx.toFixed(1) + 'px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('goal', gx, gy - 24);
      ctx.strokeStyle = figTok('--fig-ink'); ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.fillStyle = figTok('--fig-panel'); ctx.strokeStyle = figTok('--fig-border'); ctx.lineWidth = 1;
      ctx.fillRect(sx - 28, sy + 11, 56, 10); ctx.strokeRect(sx - 28, sy + 11, 56, 10);
      ctx.fillStyle = figTok('--fig-panel'); ctx.strokeStyle = figTok('--fig-ink'); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, sy, 11, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = figTok('--fig-blue');
      ctx.beginPath(); ctx.arc(hx, hy, 8, 0, 2 * Math.PI); ctx.fill();
    }

    /* Ambient motion at rest: the goal wanders and the arm follows it with
       the learned gain. Visual only; it never touches the training run.
       Still under reduced motion. */
    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var reduceMotion = !!(motionQuery && motionQuery.matches);
    function ambFrame() {
      if (reduceMotion) { ambRunning = false; return; }
      ambRunning = true;
      ambG = clip(ambG + 0.05 * ambR.normal(), -1, 1);
      var e = ambX - ambG;
      ambX = clip(ambX + 0.5 * finalK * e, -2, 2);
      drawArm(ambX, ambG);
      ambRaf = requestAnimationFrame(ambFrame);
    }
    function startAmbient() {
      if (ambRunning || !ambVisible || playing || reduceMotion) return;
      ambRunning = true;
      ambRaf = requestAnimationFrame(ambFrame);
    }
    function stopAmbient() {
      if (ambRunning) cancelAnimationFrame(ambRaf);
      ambRunning = false;
    }
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', function (e) {
        reduceMotion = e.matches;
        if (reduceMotion) stopAmbient(); else startAmbient();
      });
    }

    function stopPlayback() {
      if (playing) {
        playing = false; cancelAnimationFrame(raf); playElapsed += performance.now() - playStart;
        if (stats) stats.textContent = 'Paused after episode ' + Math.min(nEp, Math.floor(playPos / 50)) + ' of ' + nEp + '.';
        if (outcomeEl) outcomeEl.textContent = 'Paused. Press Play to pick up the run.';
      }
      if (playBtn) playBtn.textContent = 'Play';
    }

    function runCurrent(seed, isOn) {
      stopPlayback();
      var c = isOn ? C_ON : C_OFF;
      trace = []; scores = []; qmarks = [];
      blown = false; finalK = 0;
      var out = run('nothing', seed, c, CAL, function (info) {
        scores.push(info.score);
        var e = 0.5, a = info.k * e;
        var f = [1, e * e, e * a, a * a];
        qmarks.push(info.w[0] * f[0] + info.w[1] * f[1] + info.w[2] * f[2] + info.w[3] * f[3]);
        if (info.blown) blown = true;
      }, function (st) { trace.push(st); });
      nEp = scores.length;
      finalK = out.finalK;
      /* Fit the strip scale to this run's critic scores, then show the
         pre-run state: empty charts, no verdict. The run's outcome appears
         only when Play finishes it. */
      if (qmarks.length) {
        var finiteQ = qmarks.filter(isFinite);
        if (finiteQ.length) {
          stripLo = Math.min(-2.5, Math.min.apply(null, finiteQ));
          stripHi = Math.max(0.5, Math.max.apply(null, finiteQ));
        }
      }
      updateStripZero();
      playPos = 0; playElapsed = 0;
      if (blowupEl) blowupEl.textContent = 'The strip rescales so the critic’s scores stay in frame.';
      drawCurve(0); drawStrip(0); drawProg(0);
      if (stats) stats.textContent = '';
      if (outcomeEl) outcomeEl.textContent = '';
      ambX = 0; ambG = 0; ambR = makeRng(1234);
      drawArm(0, 0);
      startAmbient();
    }

    function finishPlay() {
      playing = false; playElapsed = 0;
      drawCurve(nEp); drawStrip(nEp); drawProg(nEp);
      if (playBtn) playBtn.textContent = 'Play';
      if (stats) stats.textContent = blown ? RUN_END_OFF : RUN_END_ON;
      if (outcomeEl) outcomeEl.textContent = on ? ON_OUTCOME : OFF_OUTCOME;
      if (blowupEl) {
        if (blown && qmarks.length > 1) blowupEl.textContent = 'With the slow copies off, the critic\'s score after the second episode is ' + Math.floor(qmarks[1]).toLocaleString('en-US') + ', far past the most any step can earn.';
        else blowupEl.textContent = 'The strip rescales so the critic’s scores stay in frame.';
      }
      startAmbient();
    }
    function playFrame(now) {
      if (!playing) return;
      /* Time-based pacing: the full run takes 350 ms per episode, so the
         30-episode run takes about 10.5 seconds. */
      var total = nEp * PLAY_MS_PER_EP;
      var elapsed = playElapsed + (now - playStart);
      playPos = Math.min(trace.length, Math.floor(trace.length * elapsed / total));
      var cur = trace[Math.max(0, playPos - 1)];
      if (cur) drawArm(cur.x, cur.g);
      var epDone = Math.min(nEp, Math.floor(playPos / 50));
      drawCurve(epDone); drawStrip(epDone); drawProg(epDone);
      if (playPos >= trace.length) { finishPlay(); return; }
      raf = requestAnimationFrame(playFrame);
    }
    function play() {
      stopAmbient();
      if (playPos >= trace.length) { playPos = 0; playElapsed = 0; }
      playing = true;
      playStart = performance.now();
      if (playBtn) playBtn.textContent = 'Pause';
      if (stats) stats.textContent = 'learning';
      if (outcomeEl) outcomeEl.textContent = '';
      raf = requestAnimationFrame(playFrame);
    }

    function setSwitch(isOn) {
      on = isOn;
      if (swOn) swOn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      if (swOff) swOff.setAttribute('aria-pressed', isOn ? 'false' : 'true');
    }
    if (playBtn) playBtn.addEventListener('click', function () {
      if (playing) { stopPlayback(); startAmbient(); }
      else play();
    });
    if (newBtn) newBtn.addEventListener('click', function () {
      seedIdx = (seedIdx + 1) % SEEDS.length;
      runCurrent(SEEDS[seedIdx], on);
    });
    if (resetBtn) resetBtn.addEventListener('click', function () {
      seedIdx = 0; setSwitch(true);
    runCurrent(SEEDS[0], true);
    });
    if (swOn) swOn.addEventListener('click', function () {
      if (!on) { setSwitch(true); runCurrent(SEEDS[seedIdx], true); }
    });
    if (swOff) swOff.addEventListener('click', function () {
      if (on) { setSwitch(false); runCurrent(SEEDS[seedIdx], false); }
    });

    /* Pause offscreen: the animation stops when the demo leaves the view and
       the ambient motion resumes when it comes back; a paused run waits for Play. */
    if ('IntersectionObserver' in window && demo) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          ambVisible = en.isIntersecting;
          if (!ambVisible) { stopAmbient(); if (playing) stopPlayback(); }
          else startAmbient();
        });
      }).observe(demo);
    }

    /* Walkthrough stage hook. Ordinal 0 shows the finished run with slow copies on, 1 with them off. */
    if (demo) demo.wtStep = function (ordinal) { var n = Math.round(Number(ordinal)); if (!isFinite(n)) n = 0; n = Math.max(0, Math.min(1, n)); seedIdx = 0; setSwitch(n === 0); runCurrent(SEEDS[0], n === 0); finishPlay(); };
    runCurrent(SEEDS[0], true);
    if ('MutationObserver' in window) new MutationObserver(function () { drawArm(ambX, ambG); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  })();
  