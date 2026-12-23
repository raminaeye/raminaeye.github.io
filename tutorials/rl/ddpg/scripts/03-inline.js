
  /* Climb the critic tool. One torque climbs the critic's score curve. */
  (function () {
    var canvas = document.getElementById('climbCanvas');
    var stats = document.getElementById('climbStats');
    var playBtn = document.getElementById('climbPlay');
    var resetBtn = document.getElementById('climbReset');
    var stepInput = document.getElementById('climbStep');
    var modeBtn = document.getElementById('climbMode');
    var ctx = canvas.getContext('2d');
    function tokF(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||'rgb(128,128,128)';}
    function tokF(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||'rgb(128,128,128)';}
    function tokF(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||'rgb(128,128,128)';}
    /* Curves: the true score peaks at 0.55; the accurate critic sits just
       under it; the false-bump critic adds a broad hump peaking near -0.32.
       The slider's three stops are the step sizes. Two hundred ticks from -0.8,
       played back at a steady pace along the path, so every run is ten seconds
       or more of visible motion and the dot never sits still while the readout
       says it is still climbing. */
    var PEAK = 0.55, START = -0.8, TICKS = 200;
    var STEPS = [0.03, 0.08, 0.62];
    /* Run length in ms by step size: the dot paces its whole path in this time,
       so the smallest step takes longest and no run ends before ten seconds. */
    var DUR = [14000, 12000, 10500];
    var bump = false, stepIdx = 1, tick = 0, timer = null, paused = false;
    var traj = null, cumLen = null, totalLen = 0, playElapsed = 0, elapsedAtPause = 0;
    var path = null, pathLen = null, LAST = 0;
    var trail = [], cur = START;
    function T(a) { return Math.exp(-Math.pow((a - PEAK) / 0.9, 2)); }
    function dT(a) { return T(a) * (-2 * (a - PEAK) / 0.81); }
    function C(a) { return 0.90 * T(a); }
    function dC(a) { return 0.90 * dT(a); }
    function bumpF(a) { return 0.35 * Math.exp(-Math.pow((a + 0.45) / 0.32, 2)); }
    function dBump(a) { return bumpF(a) * (-2 * (a + 0.45) / 0.1024); }
    function critic(a) { return bump ? C(a) + bumpF(a) : C(a); }
    function slope(a) { return bump ? dC(a) + dBump(a) : dC(a); }
    function readout(a) {
      if (bump && a < 0.1) return 'the actor\'s torque sits on a false peak';
      if (Math.abs(a - PEAK) <= 0.12) return 'the actor\'s torque sits at the critic\'s peak';
      return 'the actor\'s torque is still climbing';
    }
    function draw() {
      var w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var padL = 28, padR = 16, padT = 18, padB = 30;
      var x0 = padL, x1 = w - padR, y0 = padT, y1 = h - padB;
      var X = function (a) { return x0 + ((a + 1) / 2) * (x1 - x0); };
      var Y = function (v) { return y1 - ((v + 0.1) / 1.25) * (y1 - y0); };
      ctx.strokeStyle = tokF('--fig-ink'); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.fillStyle = tokF('--fig-muted'); ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('-1', X(-1), y1 + 20);
      ctx.fillText('1', X(1), y1 + 20);
      ctx.strokeStyle = tokF('--fig-muted'); ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
      ctx.beginPath();
      for (var a = -1; a <= 1.0001; a += 0.02) { var px = X(a), py = Y(T(a)); if (a === -1) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = tokF('--fig-muted'); ctx.font = 'italic 14px sans-serif'; ctx.textAlign = 'right';
      ctx.fillText('true score', X(0.98), Y(T(0.62)) - 20);
      ctx.strokeStyle = tokF('--sym-teal'); ctx.lineWidth = 3;
      ctx.beginPath();
      for (var b = -1; b <= 1.0001; b += 0.02) { var qx = X(b), qy = Y(critic(b)); if (b === -1) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy); }
      ctx.stroke();
      ctx.fillStyle = tokF('--sym-teal'); ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('critic\'s score', x0 + 2, y0 + 14);
      if (trail.length > 1) {
        for (var ti = 1; ti < trail.length; ti++) {
          ctx.strokeStyle = tokF('--sym-orange'); ctx.globalAlpha = 0.05 + 0.30 * (ti / (trail.length - 1));
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(X(trail[ti - 1]), Y(critic(trail[ti - 1])));
          ctx.lineTo(X(trail[ti]), Y(critic(trail[ti])));
          ctx.stroke(); ctx.globalAlpha = 1; ctx.globalAlpha = 1; ctx.globalAlpha = 1;
        }
      }
      var maxTrail = trail[0];
      for (var mi = 1; mi < trail.length; mi++) { if (trail[mi] > maxTrail) maxTrail = trail[mi]; }
      if (maxTrail > PEAK + 0.02) {
        ctx.beginPath(); ctx.arc(X(maxTrail), Y(critic(maxTrail)), 5, 0, 2 * Math.PI);
        ctx.strokeStyle = tokF('--sym-orange'); ctx.lineWidth = 2; ctx.stroke();
      }
      var s = slope(cur);
      var pxA = (x1 - x0) / 2, pxV = (y1 - y0) / 1.25;
      var dx = (s >= 0 ? 1 : -1) * pxA, dy = -s * pxV;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var cx = X(cur), cy = Y(critic(cur));
      var ax = cx + (dx / len) * 34, ay = cy + (dy / len) * 34;
      var ang = Math.atan2(ay - cy, ax - cx);
      ctx.strokeStyle = tokF('--sym-orange'); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - 9 * Math.cos(ang - 0.42), ay - 9 * Math.sin(ang - 0.42));
      ctx.lineTo(ax - 9 * Math.cos(ang + 0.42), ay - 9 * Math.sin(ang + 0.42));
      ctx.closePath(); ctx.fillStyle = tokF('--sym-orange'); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 8, 0, 2 * Math.PI);
      ctx.fillStyle = tokF('--sym-orange'); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = tokF('--fig-bg'); ctx.stroke();
    }
    function setPlayLabel() { playBtn.textContent = timer ? 'Stop' : 'Play'; }
    function stopClimb() { if (timer) { cancelAnimationFrame(timer); timer = null; elapsedAtPause = playElapsed; } setPlayLabel(); }
    /* Plays the precomputed climb back at a steady pace along its path, so the
       dot moves visibly for the whole run instead of arriving early and sitting
       at the peak. A frame that arrives late (a hidden tab) counts at most
       100 ms, so the dot never jumps ahead. */
    function startPlayback(fromElapsed) {
      stopClimb();
      playElapsed = fromElapsed || 0;
      var last = performance.now();
      function frame(now) {
        playElapsed += Math.min(now - last, 100);
        last = now;
        var total = DUR[stepIdx];
        if (playElapsed >= total) {
          cur = path[LAST]; tick = TICKS; trail.push(cur);
          stopClimb(); stats.textContent = readout(cur); draw(); return;
        }
        var target = totalLen * (playElapsed / total);
        var i = 0;
        while (i < LAST - 1 && pathLen[i + 1] < target) i++;
        var span = pathLen[i + 1] - pathLen[i];
        var frac = span > 0 ? (target - pathLen[i]) / span : 0;
        cur = path[i] + (path[i + 1] - path[i]) * frac;
        tick = i + frac;
        trail.push(cur);
        draw();
        timer = requestAnimationFrame(frame);
      }
      timer = requestAnimationFrame(frame);
      setPlayLabel();
    }
    function runClimb() {
      stopClimb(); paused = false;
      cur = START; trail = [START]; tick = 0;
      /* The climb itself is the same two hundred ticks as before, computed up
         front; only the playback is new. The last tick is the same endpoint
         the rest state shows. */
      traj = [START]; cumLen = [0]; totalLen = 0;
      var a = START;
      for (var t = 0; t < TICKS; t++) {
        a = a + STEPS[stepIdx] * slope(a);
        traj.push(a);
        totalLen += Math.abs(a - traj[t]);
        cumLen.push(totalLen);
      }
      /* The tail of the climb is a settle: the dot quivers within a couple of
         pixels of the peak while the readout would still say it is climbing.
         The run ends when the dot first settles within two pixels of the end
         for good; the last frame puts it exactly on the end. */
      var end = traj[TICKS];
      var eps = 2 / ((canvas.clientWidth - 44) / 2);
      var S = TICKS;
      while (S > 0 && Math.abs(traj[S - 1] - end) <= eps) S--;
      path = traj.slice(0, S + 1);
      pathLen = cumLen.slice(0, S + 1);
      path.push(end);
      pathLen.push(cumLen[S] + Math.abs(end - traj[S]));
      LAST = path.length - 1;
      totalLen = pathLen[LAST];
      stats.textContent = 'the actor\'s torque is still climbing';
      draw();
      startPlayback(0);
    }
    /* Rest state: the climb already run, the dot at its end state. */
    function restState() {
      stopClimb(); paused = false;
      cur = START; trail = [START];
      for (var t = 0; t < TICKS; t++) { cur = cur + STEPS[stepIdx] * slope(cur); trail.push(cur); }
      stats.textContent = readout(cur);
      draw();
    }
    playBtn.addEventListener('click', function () {
      if (timer) { stopClimb(); stats.textContent = readout(cur); draw(); return; }
      runClimb();
    });
    resetBtn.addEventListener('click', function () {
      bump = false; stepIdx = 1; stepInput.value = '1';
      modeBtn.textContent = 'Add a false bump'; modeBtn.setAttribute('aria-pressed', 'false');
      restState();
    });
    stepInput.addEventListener('input', function () { stepIdx = parseInt(stepInput.value, 10); runClimb(); });
    modeBtn.addEventListener('click', function () {
      bump = !bump;
      modeBtn.textContent = bump ? 'Remove the false bump' : 'Add a false bump';
      modeBtn.setAttribute('aria-pressed', bump ? 'true' : 'false');
      runClimb();
    });
    window.addEventListener('resize', function () { draw(); });
    /* Autoplay once, when the tool scrolls into view. */
    var played = false;
    function maybePlay() {
      if (played) return;
      var r = canvas.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { played = true; runClimb(); }
    }
    window.addEventListener('scroll', maybePlay, { passive: true });
    /* Pause the climb when it scrolls offscreen; resume when it comes back. */
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) {
            if (timer) { stopClimb(); paused = true; }
          } else if (paused && tick < TICKS) {
            paused = false; startPlayback(elapsedAtPause);
          }
        });
      });
      obs.observe(canvas);
    }
    /* Walkthrough stage hook. Ordinal 0 is the resting climb, 1 is the smallest step with the false bump on. */
    document.getElementById('climbDemo').wtStep = function (ordinal) { var n = Math.round(Number(ordinal)); if (!isFinite(n)) n = 0; n = Math.max(0, Math.min(1, n)); played = true; bump = (n === 1); stepIdx = bump ? 0 : 1; stepInput.value = String(stepIdx); modeBtn.textContent = bump ? 'Remove the false bump' : 'Add a false bump'; modeBtn.setAttribute('aria-pressed', bump ? 'true' : 'false'); restState(); };
    if ('MutationObserver' in window) new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if ('MutationObserver' in window) new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if ('MutationObserver' in window) new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    restState();
    maybePlay();
  })();
  