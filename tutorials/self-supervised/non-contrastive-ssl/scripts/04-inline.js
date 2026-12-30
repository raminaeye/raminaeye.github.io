
  (function() {
    var canvas = document.getElementById('colCanvas');
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var W = 560, H = 340;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = '100%'; canvas.style.maxWidth = W + 'px'; canvas.style.height = 'auto';
    ctx.scale(dpr, dpr);

    function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    /* Toy: 10 images, two views each (20 points on the unit circle).
       At step 0 each image's two views sit about one radian apart, so the
       pairs interleave with their neighbors and the loss is high. Training
       pulls each pair together in both modes. Naive: the image centers also
       drain to one point (collapse). BYOL: the centers stay where they are,
       so the pairs meet while the cloud stays spread. Scripted illustration. */
    var NI = 10, STEPS = 100;
    var HUES = ['#1f77b4','#e67e22','#27ae60','#c0392b','#8e44ad','#8c564b','#d35490','#5d6d7e','#b7950b','#17a2b8'];
    var rng = mulberry32(21);
    var c0 = [], o0 = [];
    for (var i = 0; i < NI; i++){
      c0.push((i + 0.5)/NI * Math.PI*2 + (rng() - 0.5)*0.2);
      o0.push((0.42 + 0.16*rng()) * (rng() < 0.5 ? -1 : 1));
    }

    function spreadOf(angs){
      var sx = 0, sy = 0;
      for (var i = 0; i < angs.length; i++){ sx += Math.cos(angs[i]); sy += Math.sin(angs[i]); }
      return 1 - Math.sqrt(sx*sx + sy*sy) / angs.length;
    }
    function stateAt(t, mode){
      var u = t / STEPS;
      var close = u;                          /* how far each pair has closed */
      var drain = mode === 'naive' ? 1 - Math.pow(1-u, 1.6) : 0;
      var pairs = [], all = [], loss = 0;
      for (var i = 0; i < NI; i++){
        var c = c0[i] * (1 - drain);
        var o = o0[i] * (1 - close);
        var a = c + o, b = c - o;
        pairs.push([a, b]); all.push(a, b);
        loss += 2 - 2*Math.cos(a - b);         /* squared distance of two unit vectors */
      }
      return { pairs: pairs, loss: loss / NI, spread: spreadOf(all) };
    }

    var slider = document.getElementById('colSteps');
    var valLab = document.getElementById('colStepsVal');
    var stats = document.getElementById('colStats');
    var playBtn = document.getElementById('colPlay');
    var live = document.getElementById('colLive');
    var liveTimer = null;
    var timer = null;
    (function () {
      var prev = playBtn.textContent, max = 0;
      ['Play', 'Pause'].forEach(function (t) {
        playBtn.textContent = t;
        max = Math.max(max, playBtn.getBoundingClientRect().width);
      });
      playBtn.textContent = prev;
      playBtn.style.minWidth = Math.ceil(max) + 'px';
    })();

    function pt(cx, cy, R, a){ return [cx + R*Math.cos(a), cy - R*Math.sin(a)]; }
    function mode(){ return document.querySelector('input[name="colMode"]:checked').value; }

    var MSG = {
      rest: 'The faint dots show where this run ends.',
      naiveMid: 'The pairs close in, but all the embeddings drift toward one point.',
      naiveEnd: '<strong style="color:#c0392b">Collapsed. All the points sit on one dot, with low loss and nothing learned.</strong>',
      byolMid: 'Each pair closes in while the embeddings stay spread out.',
      byolEnd: '<strong style="color:#1a7a3a">No collapse. Every pair matches and the embeddings are still spread out.</strong>'
    };
    /* Reserve the readout at its tallest message so the page never reflows. */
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
      var md = mode();
      valLab.textContent = t;
      var res = stateAt(t, md);
      var collapsed = md === 'naive' && res.spread < 0.005;
      var key = t === 0 ? 'rest' : (md === 'naive' ? (collapsed ? 'naiveEnd' : 'naiveMid') : (t >= STEPS ? 'byolEnd' : 'byolMid'));
      stats.innerHTML = MSG[key];
      slider.setAttribute('aria-valuetext', 'Step ' + t + ' of 100, ' + (md === 'naive' ? 'naive' : 'BYOL') + ' mode, ' + stats.textContent);
      if (liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(function(){ live.textContent = 'Step ' + t + ' of 100. ' + stats.textContent; }, 700);

      /* internal px scaled so text renders about 12 CSS px at any width */
      var cssW = canvas.clientWidth || W;
      var S = W / cssW;
      /* Phone widths: circle on top, the two bars side by side under it,
         so the circle and its labels stay large. Desktop: bars to the right. */
      var narrow = cssW < 480;
      var wantH = narrow ? 600 : 340;
      if (H !== wantH){ H = wantH; canvas.height = H * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var FS = Math.max(1, Math.ceil(12.5 * S));
      var FS13 = Math.max(1, Math.ceil(13.5 * S));
      var dotR = Math.max(3, Math.round(6*S));
      var cx, cy, R;
      if (narrow){ cx = W/2; R = 200; cy = R + dotR + 8; }
      else { cx = 180; R = 130; cy = Math.min(170, H - R - dotR - 4); }
      ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2); ctx.stroke();

      ctx.textAlign = 'center'; ctx.font = 'bold ' + FS13 + 'px sans-serif';
      ctx.fillStyle = md === 'naive' ? '#c0392b' : '#2471a3';
      ctx.fillText(md === 'naive' ? 'naive' : 'BYOL', cx, cy - Math.round(16*S));

      if (collapsed){
        var q = pt(cx, cy, R, 0);
        ctx.fillStyle = '#c0392b';
        ctx.beginPath(); ctx.arc(q[0], q[1], Math.round(10*S), 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#5d6d7e'; ctx.font = FS + 'px sans-serif';
        ctx.fillText('all points are here', cx, cy + Math.round(FS*0.9));
      } else {
        ctx.fillStyle = '#5d6d7e'; ctx.font = FS + 'px sans-serif';
        ctx.fillText('each line joins', cx, cy + Math.round(FS*0.6));
        ctx.fillText('one image\u2019s two views', cx, cy + Math.round(FS*1.85));
        if (t === 0){
          /* Result at rest: a faint copy of this mode's step-100 state. */
          var endS = stateAt(STEPS, md);
          ctx.globalAlpha = 0.3;
          /* At step 100 each pair has met, so one dot per image (naive: one dot). */
          for (var g = 0; g < (md === 'naive' ? 1 : NI); g++){
            ctx.fillStyle = md === 'naive' ? '#c0392b' : HUES[g];
            var gp = pt(cx, cy, R, endS.pairs[g][0]);
            ctx.beginPath(); ctx.arc(gp[0], gp[1], Math.round(dotR*1.6), 0, Math.PI*2); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        for (var i = 0; i < NI; i++){
          var a = pt(cx, cy, R, res.pairs[i][0]), b = pt(cx, cy, R, res.pairs[i][1]);
          ctx.strokeStyle = HUES[i]; ctx.lineWidth = Math.max(2, Math.round(2.5*S));
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          ctx.fillStyle = HUES[i];
          ctx.beginPath(); ctx.arc(a[0], a[1], dotR, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.arc(b[0], b[1], dotR, 0, Math.PI*2); ctx.fill();
        }
      }

      var col = md === 'naive' ? '#c0392b' : '#2471a3';
      var bh = Math.round(16*S);
      function bar(label, note, frac, x0, x1, yTop){
        ctx.textAlign = 'left'; ctx.fillStyle = '#2c3e50'; ctx.font = 'bold ' + FS13 + 'px sans-serif';
        ctx.fillText(label, x0, yTop - Math.round(6*S));
        ctx.fillStyle = '#ecf0f1'; ctx.fillRect(x0, yTop, x1 - x0, bh);
        ctx.fillStyle = col; ctx.fillRect(x0, yTop, (x1 - x0) * Math.max(0, Math.min(1, frac)), bh);
        ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 1; ctx.strokeRect(x0, yTop, x1 - x0, bh);
        ctx.fillStyle = '#5d6d7e'; ctx.font = FS + 'px sans-serif';
        ctx.fillText(note, x0, yTop + bh + FS + Math.round(2*S));
      }
      if (narrow){
        var yb = cy + R + dotR + Math.round(30*S);
        bar('spread', '0 = one dot', res.spread, 8, W/2 - 14, yb);
        bar('loss', '0 = pairs match', res.loss / 1.2, W/2 + 14, W - 8, yb);
      } else {
        bar('spread', '0 = one dot', res.spread, 345, 552, 80);
        bar('loss', '0 = pairs match', res.loss / 1.2, 345, 552, 168);
      }
    }

    slider.addEventListener('input', draw);
    var radios = document.querySelectorAll('input[name="colMode"]');
    for (var r = 0; r < radios.length; r++){
      /* A mode change starts that run from step 0, so Play shows it happen. */
      radios[r].addEventListener('change', function(){ stop(); slider.value = 0; draw(); });
    }
    function stop(){ if (timer){ clearTimeout(timer); timer = null; } playBtn.textContent = 'Play'; }
    playBtn.addEventListener('click', function(){
      if (timer){ stop(); return; }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        var now = parseInt(slider.value, 10);
        slider.value = now >= STEPS ? 0 : Math.min(STEPS, now + 10);
        draw(); return;
      }
      if (parseInt(slider.value, 10) >= STEPS){ slider.value = 0; draw(); }
      playBtn.textContent = 'Pause';
      var demo = playBtn.closest('.demo');
      if (demo) playScrollEnsure(demo);
      /* One step every 100 ms: the full run takes about 10 seconds. */
      (function tick(){
        timer = setTimeout(function(){
          var t = parseInt(slider.value, 10);
          if (t >= STEPS){ stop(); return; }
          slider.value = t + 1; draw();
          tick();
        }, 100);
      })();
    });
    /* Reset: stop and return to step 0, keeping the chosen mode. */
    document.getElementById('colReset').addEventListener('click', function(){
      stop();
      slider.value = 0;
      draw();
    });
    var colRzT = null;
    window.addEventListener('resize', function(){
      if (colRzT) clearTimeout(colRzT);
      colRzT = setTimeout(function(){ reserveStats(); draw(); }, 150);
    });
    reserveStats();
    draw();
    var wtDemo = document.getElementById('colDemo');
    if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
      stop();
      var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 1;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      draw();
    };
  })();
  