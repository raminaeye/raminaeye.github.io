
  /* Overlap tool (T5): a toy of Doersch's patch-position task. Slider value v in
     0..100 maps to d = v/100 - 0.5 patch widths between patch A's right edge and
     patch B's left edge (negative = overlap). Regions: v < 50 overlap; 50 <= v < 75
     touching or a small gap (under a quarter patch); v >= 75 wide gap (a quarter
     to half a patch, 100 = Doersch's half patch). Jitter shifts what B sees by a
     fixed small offset (about 7 px of a 96 px patch, scaled). */
  (function() {
    var canvas = document.getElementById('ovCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var W = 360, H = 236;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = '100%'; canvas.style.height = 'auto';
    ctx.scale(dpr, dpr);
    /* text stays at least 12.5 css px when the canvas is drawn narrower than W */
    function fpx(n){ var cw = canvas.getBoundingClientRect().width || W; return Math.max(n, Math.ceil(12.5 * W / cw)); }
    var slider = document.getElementById('ovDist');
    var jitter = document.getElementById('ovJitter');
    var playBtn = document.getElementById('ovPlay');
    var resetBtn = document.getElementById('ovReset');
    var P = 120, AX = 20, PY = 92, JX = 9, JY = 12;
    var REST = 15;
    var stats = document.getElementById('ovStats');
    var live = document.getElementById('ovLive');
    var liveTimer = null, firstSync = true;
    function stateText(){
      var v = parseInt(slider.value, 10), reg = region(v), jit = jitter.checked;
      var where = reg === 'overlap' ? 'Overlap' : (reg === 'small' ? 'Small gap' : 'Wide gap');
      var cue = reg === 'overlap' ? 'shortcut from shared pixels'
        : (reg === 'small' ? 'shortcut, texture crosses the border'
        : (jit ? 'content is the only clue' : 'shortcut, the line lines up'));
      return where + ', jitter ' + (jit ? 'on' : 'off') + ': ' + cue + '.';
    }
    function syncState(){
      var t = stateText();
      if (stats) stats.textContent = t;
      slider.setAttribute('aria-valuetext',
        'Distance ' + slider.value + ' of 100, ' + t.charAt(0).toLowerCase() + t.slice(1));
      canvas.setAttribute('aria-label',
        'Two patches cut from a toy scene with a fence and a cat. ' + t);
      if (firstSync) { firstSync = false; return; }
      if (liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(function(){
        liveTimer = null;
        if (live && live.textContent !== t) live.textContent = t;
      }, 700);
    }
    function fenceY(x){ return 222 - 0.45 * x; }
    function scene(){
      ctx.fillStyle = '#eef6fb'; ctx.fillRect(0, 0, W, 150);
      ctx.fillStyle = '#e3f1df'; ctx.fillRect(0, 150, W, H - 150);
      ctx.strokeStyle = '#b7d7b0'; ctx.lineWidth = 1.5;
      for (var g = 0; g < 24; g++) {
        var gx = 8 + g * 15, gy = 170 + (g * 37 % 50);
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 7); ctx.stroke();
      }
      ctx.strokeStyle = '#8d6e4f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, fenceY(0)); ctx.lineTo(W, fenceY(W)); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, fenceY(0) - 12); ctx.lineTo(W, fenceY(W) - 12); ctx.stroke();
      for (var px = 10; px < W; px += 34) {
        ctx.beginPath(); ctx.moveTo(px, fenceY(px) + 4); ctx.lineTo(px, fenceY(px) - 20); ctx.stroke();
      }
      ctx.fillStyle = '#e0a458';
      ctx.beginPath(); ctx.ellipse(150, 182, 34, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(188, 168, 12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(180, 160); ctx.lineTo(183, 148); ctx.lineTo(189, 157); ctx.fill();
      ctx.beginPath(); ctx.moveTo(190, 157); ctx.lineTo(196, 148); ctx.lineTo(198, 162); ctx.fill();
      ctx.strokeStyle = '#a0612a'; ctx.lineWidth = 2.5;
      for (var s = 124; s <= 176; s += 9) {
        ctx.beginPath(); ctx.moveTo(s, 168); ctx.quadraticCurveTo(s + 3, 182, s, 196); ctx.stroke();
      }
    }
    function region(v){ return v < 50 ? 'overlap' : (v < 75 ? 'small' : 'wide'); }
    function roundRect(x, y, w, h, r){
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
    function label(lines, x, y, align, color){
      ctx.font = fpx(15) + 'px sans-serif'; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
      var w = 0; lines.forEach(function(t){ w = Math.max(w, ctx.measureText(t).width); });
      var bx = align === 'left' ? x - 3 : x - w - 3;
      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.fillRect(bx, y - 15, w + 6, lines.length * 17 + 3);
      ctx.fillStyle = color;
      lines.forEach(function(t, i){ ctx.fillText(t, x, y + i * (fpx(15) + 2)); });
    }
    function draw(){
      var v = parseInt(slider.value, 10);
      var d = v / 100 - 0.5;
      var jit = jitter.checked;
      var bx = AX + P + d * P;
      var jx = jit ? JX : 0, jy = jit ? JY : 0;
      var reg = region(v);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = 0.3; scene(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(AX, PY, P, P); ctx.clip(); scene(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(bx, PY, P, P); ctx.clip();
      ctx.translate(-jx, -jy); scene(); ctx.restore();
      var verdict = 'shortcut', vcol = '#ca6f1e', cue = '', ccol = '#ca6f1e';
      if (reg === 'overlap') {
        var ox0 = bx, ox1 = AX + P;
        ctx.save(); ctx.beginPath(); ctx.rect(ox0, PY, ox1 - ox0, P); ctx.clip();
        ctx.fillStyle = 'rgba(202,111,30,0.22)'; ctx.fillRect(ox0, PY, ox1 - ox0, P);
        ctx.strokeStyle = '#ca6f1e'; ctx.lineWidth = 2;
        for (var h = -P; h < P + (ox1 - ox0); h += 10) {
          ctx.beginPath(); ctx.moveTo(ox0 + h, PY + P); ctx.lineTo(ox0 + h + P, PY); ctx.stroke();
        }
        ctx.restore();
        cue = 'shared pixels';
      } else if (reg === 'small') {
        ctx.strokeStyle = '#ca6f1e'; ctx.lineWidth = 3;
        var x0 = AX + P - 26, x1 = Math.min(bx + 26 + jx, 204);
        roundRect(x0, 162, Math.max(x1 - x0, 30), 40, 8); ctx.stroke();
        cue = 'texture crosses the border';
      } else if (!jit) {
        ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(AX, fenceY(AX)); ctx.lineTo(AX + P, fenceY(AX + P)); ctx.stroke();
        var bxe = Math.min(bx + P, W);
        ctx.beginPath(); ctx.moveTo(bx, fenceY(bx)); ctx.lineTo(bxe, fenceY(bxe)); ctx.stroke();
        ctx.setLineDash([6, 5]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(AX + P, fenceY(AX + P)); ctx.lineTo(bx, fenceY(bx)); ctx.stroke();
        ctx.setLineDash([]);
        cue = 'line lines up'; ccol = '#c0392b';
      } else {
        ctx.strokeStyle = '#7f8c8d'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
        var ex = Math.min(bx + P, W);
        ctx.beginPath(); ctx.moveTo(AX + P, fenceY(AX + P)); ctx.lineTo(ex, fenceY(ex)); ctx.stroke();
        ctx.setLineDash([]);
        verdict = 'content'; vcol = '#148f77';
        cue = 'the line no longer lines up'; ccol = '#148f77';
      }
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#1f618d'; ctx.strokeRect(AX, PY, P, P);
      ctx.strokeStyle = '#7d3c98'; ctx.strokeRect(bx, PY, P, P);
      /* Labels sit under the patch frames so they never cover the scene. */
      ctx.font = 'bold ' + fpx(15) + 'px sans-serif'; ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left'; ctx.fillStyle = '#1f618d'; ctx.fillText('patch A', AX, PY + P + 19);
      ctx.textAlign = 'right'; ctx.fillStyle = '#7d3c98'; ctx.fillText('patch B', bx + P, PY + P + 19);
      if (jit) {
        /* Jitter tag inside patch B, the patch it names. */
        ctx.font = 'bold ' + fpx(15) + 'px sans-serif'; ctx.textAlign = 'left';
        var tw = ctx.measureText('jittered').width;
        ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillRect(bx + 4, PY + 4, tw + 8, 20);
        ctx.fillStyle = '#7d3c98'; ctx.fillText('jittered', bx + 8, PY + 19);
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(0, 0, W, 76);
      ctx.font = 'bold 26px sans-serif'; ctx.fillStyle = vcol; ctx.fillText(verdict, W / 2, 34);
      ctx.font = fpx(15) + 'px sans-serif'; ctx.fillStyle = ccol; ctx.fillText(cue, W / 2, 62);
      syncState();
    }
    var timer = null, stage = -1, stages = [];
    function reduceMotion(){
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    function buildStages(){
      var jit = jitter.checked;
      stages = [[15, jit], [62, jit], [100, jit]];
      if (!jit) stages.push([100, true]);
    }
    function showStage(k){
      stage = k;
      slider.value = stages[k][0];
      jitter.checked = stages[k][1];
      draw();
    }
    function stop(){
      if (timer) { clearTimeout(timer); timer = null; }
      playBtn.textContent = 'Play';
    }
    function advance(){
      if (stage >= stages.length - 1) { stop(); return; }
      showStage(stage + 1);
      if (stage >= stages.length - 1) { stop(); return; }
      timer = setTimeout(advance, 3000);
    }
    function firstStep(){
      /* First stage that visibly differs from what is shown now, so the
         first Play press always changes the picture. -1 when the final
         stage is already shown. */
      var v = parseInt(slider.value, 10), jit = jitter.checked;
      for (var k = 1; k < stages.length; k++)
        if (stages[k][0] !== v || stages[k][1] !== jit) return k;
      return -1;
    }
    playBtn.addEventListener('click', function(){
      if (timer) { stop(); return; }
      if (reduceMotion()) {
        if (stage < 0) {
          buildStages();
          var k = firstStep();
          showStage(k < 0 ? 0 : k);
        } else if (stage >= stages.length - 1) {
          showStage(0); /* wrap to the opening state, jitter included */
        } else showStage(stage + 1);
        return;
      }
      if (stage >= 0 && stage < stages.length - 1 && playBtn.dataset.paused === '1') {
        playBtn.dataset.paused = '';
        playBtn.textContent = 'Pause';
        timer = setTimeout(advance, 3000);
        return;
      }
      playBtn.dataset.paused = '';
      if (stage >= stages.length - 1 && stages.length) {
        /* Wrap: replay from the opening state, jitter as at cycle start. */
        showStage(0);
        playBtn.textContent = 'Pause';
        timer = setTimeout(advance, 3000);
        return;
      }
      buildStages();
      var k2 = firstStep();
      if (k2 < 0) {
        showStage(0);
        playBtn.textContent = 'Pause';
        timer = setTimeout(advance, 3000);
        return;
      }
      showStage(k2);
      if (stage >= stages.length - 1) { stop(); return; }
      playBtn.textContent = 'Pause';
      timer = setTimeout(advance, 3000);
    });
    /* Pause holds the stage; the next Play press resumes from it. */
    playBtn.addEventListener('click', function(){
      if (!timer && stage >= 0 && stage < stages.length - 1 && !reduceMotion())
        playBtn.dataset.paused = '1';
    }, true);
    resetBtn.addEventListener('click', function(){
      stop(); stage = -1; playBtn.dataset.paused = '';
      slider.value = REST; jitter.checked = false; draw();
    });
    slider.addEventListener('input', function(){ stop(); stage = -1; playBtn.dataset.paused = ''; draw(); });
    window.addEventListener('resize', draw);
    jitter.addEventListener('change', function(){ stop(); stage = -1; playBtn.dataset.paused = ''; draw(); });
    draw();
    var wtDemo = document.getElementById('ovDemo');
    if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
      stop();
      stage = -1;
      var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 1;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      draw();
    };
  })();
  