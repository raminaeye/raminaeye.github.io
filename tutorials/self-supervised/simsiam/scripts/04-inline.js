
  (function() {
    var canvas = document.getElementById('simCanvas');
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var W = 560, H = 170;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = '100%'; canvas.style.maxWidth = W + 'px'; canvas.style.height = 'auto';
    ctx.scale(dpr, dpr);
    function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    /* Toy: 10 images, one output value each, spread along a line.
       With the stop-gradient on, the values stay spread. With it off,
       they drift together onto one point (collapse). Scripted illustration,
       the same spread Figure 2 shows, not a trained run. */
    var NI = 10, STEPS = 100;
    var HUES = ['#1f77b4','#e67e22','#27ae60','#c0392b','#8e44ad','#8c564b','#d35490','#5d6d7e','#b7950b','#17a2b8'];
    var rng = mulberry32(7);
    var x0 = [];
    for (var i = 0; i < NI; i++) x0.push(0.08 + 0.84 * (i + 0.5) / NI + (rng() - 0.5) * 0.04);
    var mean = 0;
    for (var i = 0; i < NI; i++) mean += x0[i];
    mean /= NI;
    function stateAt(t, on){
      var u = t / STEPS, vals = [];
      for (var i = 0; i < NI; i++) vals.push(on ? x0[i] : mean + (x0[i] - mean) * Math.pow(1 - u, 2));
      return vals;
    }
    var slider = document.getElementById('simSteps');
    var live = document.getElementById('simSpreadLive');
    var liveTimer = null;
    function announce(){
      if(!live) return;
      var t = parseInt(slider.value, 10);
      var on = toggle.getAttribute('aria-pressed') === 'true';
      live.textContent = 'Step ' + t + ' of 100, stop-gradient ' + (on ? 'on' : 'off') + '. ' + stats.textContent;
    }
    function announceSoon(){
      if(liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(announce, 600);
    }
    var valLab = document.getElementById('simStepsVal');
    var stats = document.getElementById('simStats');
    var toggle = document.getElementById('simToggle');
    var playBtn = document.getElementById('simSpreadPlay');
    var timer = null;
    (function () {
      var prev = playBtn.textContent, max = 0;
      ['Play', 'Pause'].forEach(function (t) {
        playBtn.textContent = t;
        max = Math.max(max, playBtn.getBoundingClientRect().width);
      });
      playBtn.textContent = prev;
      playBtn.style.minWidth = Math.ceil(max) + 'px';
      var pv = valLab.textContent; max = 0;
      for (var v = 0; v <= STEPS; v++) { valLab.textContent = String(v); max = Math.max(max, valLab.getBoundingClientRect().width); }
      valLab.textContent = pv;
      valLab.style.display = 'inline-block'; valLab.style.minWidth = Math.ceil(max) + 'px'; valLab.style.textAlign = 'right';
    })();
    var MSG = {
      rest: 'The outputs start spread out.',
      onMid: 'The outputs stay spread out.',
      onEnd: 'Spread out. Each image keeps its own output.',
      offMid: 'The outputs drift together.',
      offEnd: 'Piled onto one point. Nothing learned.'
    };
    function reserveStats(){
      var prev = stats.innerHTML, max = 0;
      stats.style.minHeight = '';
      Object.keys(MSG).forEach(function(k){
        stats.innerHTML = MSG[k];
        max = Math.max(max, stats.getBoundingClientRect().height);
      });
      stats.innerHTML = prev;
      stats.style.minHeight = Math.ceil(max) + 'px';
    }
    function draw(){
      var t = parseInt(slider.value, 10);
      var on = toggle.getAttribute('aria-pressed') === 'true';
      /* The strip's stop-gradient bar matches the toggle: dimmed when off,
         so the strip never shows the gradient stopped while it is not. */
      var sgBar = document.getElementById('simSgBar'), sgLab = document.getElementById('simSgLabel');
      if (sgBar) sgBar.style.opacity = on ? '1' : '0.2';
      if (sgLab){ sgLab.style.opacity = '1'; sgLab.style.fill = on ? '' : '#475569';
        sgLab.textContent = on ? 'stop-gradient' : 'stop-gradient off'; }
      var strip = document.getElementById('simStrip');
      if (strip) strip.setAttribute('aria-label', on
        ? 'One shared encoder reads both views; one side has a predictor, the other sits behind a stop-gradient. There is no second network.'
        : 'One shared encoder reads both views; one side has a predictor and the stop-gradient is off, so no side is held fixed.');
      valLab.textContent = t;
      var vals = stateAt(t, on);
      var key = t === 0 ? 'rest' : (on ? (t >= STEPS ? 'onEnd' : 'onMid') : (t >= STEPS ? 'offEnd' : 'offMid'));
      stats.innerHTML = MSG[key];
      slider.setAttribute('aria-valuetext', 'Step ' + t + ' of 100, stop-gradient ' + (on ? 'on' : 'off') + ', ' + MSG[key].replace(/\.$/, '').toLowerCase());
      canvas.setAttribute('aria-label', 'Ten dots, one output per image, at step ' + t + ' of 100 with the stop-gradient ' + (on ? 'on' : 'off') + '. ' + MSG[key]);
      var cssW = canvas.clientWidth || W;
      var S = W / cssW;
      var FS = Math.max(1, Math.ceil(12.5 * S));
      var dotR = Math.max(3, Math.round(8 * S));
      var x0p = 24, x1p = W - 24, yLine = 96;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.fillStyle = '#5d6d7e'; ctx.font = FS + 'px sans-serif';
      ctx.fillText('each dot is one image\u2019s output', W / 2, 30);
      ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0p, yLine); ctx.lineTo(x1p, yLine); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0p, yLine - 8); ctx.lineTo(x0p, yLine + 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1p, yLine - 8); ctx.lineTo(x1p, yLine + 8); ctx.stroke();
      for (var i = 0; i < NI; i++){
        var px = x0p + vals[i] * (x1p - x0p);
        ctx.fillStyle = HUES[i];
        ctx.beginPath(); ctx.arc(px, yLine, dotR, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#5d6d7e'; ctx.font = FS + 'px sans-serif';
      ctx.fillText(on ? 'stop-gradient on' : 'stop-gradient off', W / 2, yLine + 44);
    }
    slider.addEventListener('input', function(){ draw(); announceSoon(); });
    slider.addEventListener('change', announce);
    toggle.addEventListener('click', function(){
      var on = toggle.getAttribute('aria-pressed') !== 'true';
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      toggle.textContent = on ? 'Stop-gradient on' : 'Stop-gradient off';
      stop(); slider.value = 0; draw(); announce();
    });
    function stop(){ if (timer){ clearTimeout(timer); timer = null; } playBtn.textContent = 'Play'; }
    playBtn.addEventListener('click', function(){
      if (timer){ stop(); announce(); return; }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        /* Reduced motion: jump straight to the end state, no animation. */
        slider.value = STEPS; draw(); announce(); return;
      }
      if (parseInt(slider.value, 10) >= STEPS){ slider.value = 0; draw(); }
      playBtn.textContent = 'Pause';
      var demo = playBtn.closest('.demo');
      if (demo) playScrollEnsure(demo);
      (function tick(){
        timer = setTimeout(function(){
          var t = parseInt(slider.value, 10);
          if (t >= STEPS){ stop(); announce(); return; }
          slider.value = t + 1; draw();
          if (t + 1 >= STEPS){ stop(); announce(); return; }
          tick();
        }, 100);
      })();
    });
    document.getElementById('simSpreadReset').addEventListener('click', function(){
      stop();
      slider.value = 0;
      /* Reset restores the toggle too, in every state, so the demo is back
         at its rest state (stop-gradient on) whether or not a run finished. */
      toggle.setAttribute('aria-pressed', 'true');
      toggle.textContent = 'Stop-gradient on';
      draw(); announce();
    });
    var simRzT = null;
    window.addEventListener('resize', function(){
      if (simRzT) clearTimeout(simRzT);
      simRzT = setTimeout(function(){ reserveStats(); draw(); }, 150);
    });
    reserveStats();
    draw();
    var wtDemo = document.getElementById('simSpreadDemo');
    if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
      stop();
      var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 1;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      draw();
    };
  })();
  