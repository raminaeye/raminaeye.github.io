
(function() {
  var canvas = document.getElementById('tempCanvas');
  var ctx = canvas.getContext('2d');
  var klCanvas = document.getElementById('klCanvas');
  var kctx = klCanvas.getContext('2d');
  var dpr = window.devicePixelRatio || 1;
  var W = 560, KW = 560, KH = 110;

  function sizeCanvas(cv, c2, w, h) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = '100%'; cv.style.maxWidth = w + 'px'; cv.style.height = 'auto';
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  var classes = ['cat', 'dog', 'car', 'bird'];
  var zt = [4.6, 2.2, 0.8, 0.0];
  var teacherCols = ['#1f618d', '#1e8449', '#a04000', '#7d3c98'];
  var studentCols = ['#aed6f1', '#a9dfbf', '#fad7a0', '#d2b4de'];
  var LR = 1.0, STEPS = 10, STEP_MS = 3000;

  var slider = document.getElementById('temp');
  var stats = document.getElementById('tempStats');
  var playBtn = document.getElementById('playBtn');
  var resetBtn = document.getElementById('resetBtn');
  var tempVal = document.getElementById('tempVal');
  var tempLive = document.getElementById('tempLive');
  var announceTimer = null;

  var zs = [0, 0, 0, 0];
  var klHist = [];
  var step = 0;
  var prevQs = null;
  var playing = false, playTimer = null;

  function curT() { return parseFloat(slider.value); }

  function softmax(z, T) {
    var m = -Infinity, i, v;
    for (i = 0; i < z.length; i++) { v = z[i] / T; if (v > m) m = v; }
    var exps = [], s = 0;
    for (i = 0; i < z.length; i++) { exps[i] = Math.exp(z[i] / T - m); s += exps[i]; }
    for (i = 0; i < z.length; i++) exps[i] /= s;
    return exps;
  }

  function teacherProbs(T) { return softmax(zt, T); }
  function studentProbs(T) { return softmax(zs, T); }

  // L_KD = T^2 * KL(teacher_T || student_T): the page's own soft loss,
  // F.kl_div(student_log_probs, soft_targets) * T^2.
  function lkd(pt, qs, T) {
    var kl = 0, i;
    for (i = 0; i < pt.length; i++) kl += pt[i] * Math.log(pt[i] / qs[i]);
    return T * T * kl;
  }

  function gdStep(T) {
    var pt = teacherProbs(T), qs = studentProbs(T), i;
    // Gradient descent on L_KD.
    // d/dz_s [T^2 * KL(teacher_T || student_T)] = T * (q_s - p_t), so the update
    // keeps the page's T^2 factor visible: z_s -= lr * T^2 * (q_s - p_t) / T.
    for (i = 0; i < zs.length; i++) zs[i] -= LR * T * T * (qs[i] - pt[i]) / T;
  }

  function resetRun() {
    var T = curT();
    zs = [0, 0, 0, 0];
    step = 0;
    prevQs = null;
    klHist = [lkd(teacherProbs(T), studentProbs(T), T)];
  }
  /* Start state at rest: the page opens, Reset lands, and every slider
     change lands on the flat student at step 0. Play trains from there. */
  function fmtT(T) { return (T % 1 === 0) ? String(T) : T.toFixed(1); }
  function syncSlider() {
    var T = curT();
    tempVal.textContent = fmtT(T);
    slider.setAttribute('aria-valuetext', 'temperature ' + fmtT(T));
  }
  function announceSettled() {
    if (announceTimer) clearTimeout(announceTimer);
    announceTimer = setTimeout(function() {
      announceTimer = null;
      tempLive.textContent = 'Temperature ' + fmtT(curT()) +
        '. Student flat, step 0 of ' + STEPS + '.';
    }, 700);
  }
  function drawAll() { draw(); drawKL(); updateStats(); }

  function verdict(T) {
    var pt = teacherProbs(T), qs = studentProbs(T), i;
    var mx = -Infinity, mn = Infinity;
    for (i = 0; i < pt.length; i++) { if (pt[i] > mx) mx = pt[i]; if (pt[i] < mn) mn = pt[i]; }
    var runnerUp = 1 - mx, spread = mx - mn;
    var orderOK = qs[1] > qs[2] && qs[2] > qs[3];
    /* at rest the verdict is about the flat student first, with the
       teacher state named after it, at every temperature */
    if (step === 0) {
      var base = "student not trained yet: flat on every class";
      if (runnerUp < 0.20) return base + "; teacher nearly one-hot, almost no ranking to learn";
      if (spread < 0.10) return base + "; teacher nearly uniform, ranking washed out";
      return base;
    }
    if (runnerUp < 0.20) return "teacher nearly one-hot: almost no ranking to learn";
    if (spread < 0.10) return "ranking washed out: teacher is nearly uniform";
    if (step < STEPS) return "step " + step + " of " + STEPS + ": student bars moving toward the teacher ranking";
    if (orderOK) return "student learned the teacher's ranking: cat > dog > car > bird";
    return "student did not reproduce the teacher's ranking.";
  }

  function ranking(qs) {
    var idx = [0, 1, 2, 3];
    idx.sort(function(a, b) { return qs[b] - qs[a]; });
    return idx.map(function(i) { return classes[i]; }).join(' > ');
  }



  function yTicks(x0, x1, yTop, yBot, FS) {
    var ticks = [0, 25, 50, 75, 100], i;
    ctx.font = FS + 'px sans-serif';
    for (i = 0; i < ticks.length; i++) {
      var y = yBot - (ticks[i] / 100) * (yBot - yTop);
      ctx.fillStyle = '#515a5a'; ctx.textAlign = 'right';
      ctx.fillText(ticks[i] + '%', x0 - 8, y + FS * 0.35);
      ctx.strokeStyle = '#ecf0f1'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    }
    ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, yTop); ctx.lineTo(x0, yBot); ctx.stroke();
  }

  // Draws one group of 4 bars with class labels. Returns bar geometry.
  function barGroup(x0, gw, probs, cols, yTop, yBot, title, FS, ghost) {
    var i, slotW = gw / 4, barW = slotW * 0.55;
    ctx.font = 'bold ' + (FS + 1) + 'px sans-serif';
    ctx.fillStyle = '#2c3e50'; ctx.textAlign = 'center';
    ctx.fillText(title, x0 + gw / 2, yTop - 10);
    for (i = 0; i < 4; i++) {
      var bh = probs[i] * (yBot - yTop);
      var x = x0 + i * slotW + (slotW - barW) / 2;
      var y = yBot - bh;
      ctx.fillStyle = cols[i];
      ctx.fillRect(x, y, barW, bh);
      ctx.strokeStyle = '#515a5a'; ctx.lineWidth = 1;
      ctx.strokeRect(x, y, barW, bh);
      if (ghost && i === 0) {
        ctx.save();
        ctx.setLineDash([7, 5]); ctx.strokeStyle = '#616a6b'; ctx.lineWidth = 2;
        ctx.strokeRect(x, yTop + 2, barW, (yBot - yTop) - 2);
        ctx.setLineDash([]);
        /* name the dashed outline in place: what the hard label alone teaches */
        ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'left';
        var gl = 'hard label: cat only, no ranking';
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.lineJoin = 'round';
        ctx.strokeText(gl, x + barW + 6, yTop + FS + 2);
        ctx.fillStyle = '#515a5a';
        ctx.fillText(gl, x + barW + 6, yTop + FS + 2);
        ctx.restore();
      }
      ctx.fillStyle = '#515a5a'; ctx.font = FS + 'px sans-serif';
      ctx.fillText(classes[i], x + barW / 2, yBot + FS + 8);
    }
    return { x0: x0, slotW: slotW, barW: barW };
  }

  function bracket(g, pt, yTop, yBot, FS) {
    /* no bracket when the teacher has no ranking to copy */
    var mx = Math.max(pt[0], pt[1], pt[2], pt[3]), mn = Math.min(pt[0], pt[1], pt[2], pt[3]);
    if (1 - mx < 0.20 || mx - mn < 0.10) return;
    var bx0 = g.x0 + 1 * g.slotW + (g.slotW - g.barW) / 2;
    var bx1 = g.x0 + 3 * g.slotW + (g.slotW + g.barW) / 2;
    var maxR = Math.max(pt[1], pt[2], pt[3]);
    var bY = yBot - maxR * (yBot - yTop) - 14;
    bY = Math.max(yTop + FS + 18, Math.min(bY, yBot - 24));
    ctx.strokeStyle = '#922b21'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx0, bY + 7); ctx.lineTo(bx0, bY); ctx.lineTo(bx1, bY); ctx.lineTo(bx1, bY + 7);
    ctx.stroke();
    ctx.fillStyle = '#922b21'; ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('copy this ranking', (bx0 + bx1) / 2, bY - 6);
  }

  function draw() {
    var T = curT();
    var pt = teacherProbs(T), qs = studentProbs(T);
    var cw = canvas.clientWidth || W;
    // ceil (not round) so the effective on-screen size stays at or above 12px
    var FS = Math.max(12, Math.ceil(12 * W / cw));
    var small = cw < 480;
    var h = small ? 450 : 380;
    sizeCanvas(canvas, ctx, W, h);

    ctx.clearRect(0, 0, W, h);
    ctx.font = FS + 'px sans-serif';
    var padL = Math.ceil(ctx.measureText('100%').width) + 14;
    var padR = 14;
    var plotW = W - padL - padR;
    var ghost = false;

    if (!small) {
      // Side by side: teacher left, student right. Fixed 0-100% axis, never rescaled.
      var ly = 10 + FS;
      var sw = FS * 0.9;
      ctx.textAlign = 'left';
      ctx.fillStyle = teacherCols[0];
      ctx.fillRect(8, ly - sw + 2, sw, sw - 4);
      ctx.fillStyle = '#2c3e50';
      ctx.fillText('teacher (fixed)', 8 + sw + 6, ly);
      var w1 = sw + 6 + ctx.measureText('teacher (fixed)').width;
      var lx2 = 8 + w1 + 26;
      var w2 = sw + 6 + ctx.measureText('student (learning)').width;
      var ly2 = ly;
      if (lx2 + w2 > W - 8) { lx2 = 8; ly2 = ly + FS + 8; }
      ctx.fillStyle = studentCols[0];
      ctx.fillRect(lx2, ly2 - sw + 2, sw, sw - 4);
      ctx.strokeStyle = '#7f8c8d'; ctx.lineWidth = 1;
      ctx.strokeRect(lx2, ly2 - sw + 2, sw, sw - 4);
      ctx.fillStyle = '#2c3e50';
      ctx.fillText('student (learning)', lx2 + sw + 6, ly2);
      var topY = Math.max(ly, ly2);

      var yTop = topY + FS + 22, yBot = h - (FS + 22);
      var gap = 44, gw = (plotW - gap) / 2;
      yTicks(padL, padL + plotW, yTop, yBot, FS);
      var gT = barGroup(padL, gw, pt, teacherCols, yTop, yBot, 'teacher', FS, false);
      barGroup(padL + gw + gap, gw, qs, studentCols, yTop, yBot, 'student', FS, ghost);
      bracket(gT, pt, yTop, yBot, FS);
    } else {
      // Stacked: teacher row on top, student row below; each row its own 0-100% axis.
      var y = 10;
      ctx.fillStyle = '#2c3e50'; ctx.textAlign = 'left'; ctx.font = 'bold ' + (FS + 1) + 'px sans-serif';
      ctx.fillText('teacher: solid bars (fixed)', padL, y + FS); y += FS + 12;
      var rH = 108;
      var yT1 = y, yB1 = y + rH; y = yB1 + FS + 12;
      yTicks(padL, padL + plotW, yT1, yB1, FS);
      var g1 = barGroup(padL, plotW, pt, teacherCols, yT1, yB1, '', FS, false);
      y += 26;
      ctx.fillStyle = '#2c3e50'; ctx.textAlign = 'left'; ctx.font = 'bold ' + (FS + 1) + 'px sans-serif';
      ctx.fillText('student: light bars (learning)', padL, y + FS); y += FS + 12;
      var yT2 = y, yB2 = y + rH; y = yB2 + FS + 12;
      yTicks(padL, padL + plotW, yT2, yB2, FS);
      barGroup(padL, plotW, qs, studentCols, yT2, yB2, '', FS, ghost);
      bracket(g1, pt, yT1, yB1, FS);
    }
  }

  function drawKL() {
    var cw = klCanvas.clientWidth || KW;
    var FS2 = Math.max(12, Math.ceil(12 * KW / cw));
    sizeCanvas(klCanvas, kctx, KW, KH);
    kctx.clearRect(0, 0, KW, KH);
    var kl0 = klHist[0] || 1;
    kctx.font = FS2 + 'px sans-serif';
    var padL2 = Math.ceil(kctx.measureText(kl0.toFixed(2)).width) + 12;
    var padR2 = 34, padT2 = FS2 + 14, padB2 = FS2 + 12;
    var x0 = padL2, x1 = KW - padR2, y0 = KH - padB2, y1 = padT2;
    function X(s) { return x0 + (s / STEPS) * (x1 - x0); }
    function Y(kl) { return y0 - Math.min(1, kl / kl0) * (y0 - y1); }
    kctx.strokeStyle = '#bdc3c7'; kctx.lineWidth = 1;
    kctx.beginPath(); kctx.moveTo(x0, y1); kctx.lineTo(x0, y0); kctx.lineTo(x1, y0); kctx.stroke();
    kctx.fillStyle = '#515a5a'; kctx.textAlign = 'right';
    kctx.fillText('0', x0 - 6, y0 + FS2 * 0.35);
    kctx.fillText(kl0.toFixed(2), x0 - 6, y1 + FS2 * 0.35);
    kctx.textAlign = 'left';
    kctx.fillText('step 0', X(0), y0 + FS2 + 6);
    kctx.textAlign = 'right';
    kctx.fillText('step 10', X(STEPS), y0 + FS2 + 6);
    kctx.fillStyle = '#2c3e50'; kctx.font = 'bold ' + FS2 + 'px sans-serif'; kctx.textAlign = 'left';
    kctx.fillText('Soft loss per step: T squared x KL', x0, FS2 + 2);
    kctx.strokeStyle = '#1f618d'; kctx.lineWidth = 2;
    kctx.beginPath();
    var s;
    for (s = 0; s < klHist.length; s++) {
      if (s === 0) kctx.moveTo(X(s), Y(klHist[s])); else kctx.lineTo(X(s), Y(klHist[s]));
    }
    kctx.stroke();
    kctx.fillStyle = '#1f618d';
    for (s = 0; s < klHist.length; s++) {
      kctx.beginPath(); kctx.arc(X(s), Y(klHist[s]), 3, 0, 2 * Math.PI); kctx.fill();
    }
  }

  function updateStats() {
    var T = curT();
    var html = 'Verdict: <strong>' + verdict(T) + '</strong><br>Soft loss (T squared x KL, no alpha): ' +
      klHist[klHist.length - 1].toFixed(2) + ' at step ' + step + '.';
    stats.innerHTML = html;
  }

  /* Pause holds the demo exactly as drawn: the readout, bars and loss
     curve stay where they were, so the text before and after Pause is
     the same. Play then resumes from that step. */
  function stopPlay() {
    playing = false;
    if (playTimer) { clearTimeout(playTimer); playTimer = null; }
    playBtn.textContent = 'Play';
  }

  function advanceOne() {
    var T = curT();
    if (step >= STEPS) return;
    prevQs = studentProbs(T);
    gdStep(T);
    step++;
    klHist.push(lkd(teacherProbs(T), studentProbs(T), T));
    drawAll();
  }

  function schedule() {
    playTimer = setTimeout(function() {
      playTimer = null;
      advanceOne();
      if (step >= STEPS) { stopPlay(); return; }
      if (playing) schedule();
    }, STEP_MS);
  }

  playBtn.addEventListener('click', function() {
    if (playing) { stopPlay(); return; }
    /* Reduced motion: one step per press, no animation. A press at the
       last step returns to the flat start, so Play is never a no-op. */
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (step >= STEPS) { resetRun(); drawAll(); return; }
      advanceOne();
      return;
    }
    if (step >= STEPS) { resetRun(); drawAll(); }
    playing = true;
    playBtn.textContent = 'Pause';
    schedule();
  });

  /* Reset returns to the start state: temperature 2, flat student,
     step 0, loss curve back to its first point. */
  resetBtn.addEventListener('click', function() {
    stopPlay();
    slider.value = 2;
    syncSlider();
    resetRun();
    drawAll();
  });

  slider.addEventListener('input', function() {
    if (playing) stopPlay();
    syncSlider();
    resetRun();
    drawAll();
    announceSettled();
  });

  syncSlider();
  resetRun();
  drawAll();
  var wtDemo = document.getElementById('tempToy');
  if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
    stopPlay();
    var lo = +slider.min || 0.5, hi = +slider.max || lo, stepN = +slider.step || 0.5;
    slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    syncSlider();
    resetRun();
    drawAll();
  };
})();
   