
  (function() {
    var canvas = document.getElementById('ppCanvas');
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;

    /* Simulation math: anchor at angle 0, twin starts 0.55 rad away and is pulled
       in, 12 negatives start scattered and spread to even spacing. Deterministic. */
    function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    var TAU = 0.1, N_NEG = 12, STEPS = 200;
    var rng = mulberry32(7);
    var pos0 = 0.55;
    var negStart = [];
    for (var i = 0; i < N_NEG; i++) negStart.push(rng() * Math.PI * 2);
    /* Fix wave: the three seeded negatives nearest the anchor sat under the
       anchor dot and against the twin ring at rest; move them clear (order kept). */
    negStart[0] = 0.17; negStart[1] = 0.31; negStart[2] = 2 * Math.PI - 0.17;
    (function(){
      var best = 1e9;
      for (var i = 0; i < N_NEG; i++){
        var d = Math.abs(negStart[i]) % (Math.PI * 2);
        d = Math.min(d, Math.PI * 2 - d);
        if (d < best) best = d;
      }
      if (best > pos0) negStart[0] = 0.30;
    })();
    /* Final slots are handed out in the negatives' own angular order, measured
       from the anchor (0) round to 2*pi, and every move stays inside (0, 2*pi):
       no negative ever passes the anchor, so once the twin is the nearest
       neighbor it stays the nearest neighbor (the readout never flips back). */
    var order = negStart.map(function(a, i){ return i; }).sort(function(x, y){ return negStart[x] - negStart[y]; });
    var negFinal = new Array(N_NEG);
    order.forEach(function(idx, r){ negFinal[idx] = Math.PI/6 + (r + 0.5)/N_NEG * (Math.PI*2 - Math.PI/3); });
    /* Ease-out: fast early moves, then the loss visibly levels off. */
    function ease(u){ return 1 - Math.pow(1 - u, 3); }

    function wrapDelta(a, b){ var d = (b - a) % (Math.PI*2); if (d > Math.PI) d -= Math.PI*2; if (d < -Math.PI) d += Math.PI*2; return d; }
    function stateAt(t){
      var u = ease(t / STEPS);
      var pos = 0.03 + (pos0 - 0.03) * (1 - u);
      var negs = [];
      for (var i = 0; i < N_NEG; i++) negs.push(negStart[i] + (negFinal[i] - negStart[i]) * u);
      return { pos: pos, negs: negs };
    }
    function simsOf(st){
      var s = [Math.cos(st.pos)];
      for (var i = 0; i < N_NEG; i++) s.push(Math.cos(st.negs[i]));
      return s;
    }
    function lossOf(sims){
      var m = -1e9, i, v;
      for (i = 0; i < sims.length; i++){ v = sims[i]/TAU; if (v > m) m = v; }
      var sum = 0;
      for (i = 0; i < sims.length; i++) sum += Math.exp(sims[i]/TAU - m);
      return -(sims[0]/TAU - m) + Math.log(sum);
    }
    /* Per-step loss so the trail draws smoothly at any slider position. */
    var lossCurve = [], YMIN = 0, YMAX = 1, YSTEP = 0.5;
    /* Fix wave 2026-11-02: one fixed y axis for both temperatures, from 0 to
       the highest loss either curve reaches, so the two runs compare by eye. */
    function curveFor(tau){
      var keep = TAU, c = [];
      TAU = tau;
      for (var s = 0; s <= STEPS; s++) c.push(lossOf(simsOf(stateAt(s))));
      TAU = keep;
      return c;
    }
    (function(){
      var hi = Math.max(Math.max.apply(null, curveFor(0.1)), Math.max.apply(null, curveFor(0.5)));
      YMAX = Math.ceil(hi / YSTEP) * YSTEP;
    })();
    function buildCurve(){ lossCurve = curveFor(TAU); }
    buildCurve();
    /* Each negative's share of the push: its softmax weight over the negatives. */
    function pushShares(sims){
      var m = -1e9, i, w = [], tot = 0;
      for (i = 1; i < sims.length; i++) m = Math.max(m, sims[i] / TAU);
      for (i = 1; i < sims.length; i++){ var e = Math.exp(sims[i] / TAU - m); w.push(e); tot += e; }
      return w.map(function(v){ return v / tot; });
    }

    /* Responsive layout: side-by-side on desktop, disk on top and loss below
       when the canvas shows smaller than about 480 CSS px. */
    function computeLayout(cssW){
      var small = cssW < 480;
      var L;
      if (small){
        L = { W: 400, H: 588, small: true,
              cx: 200, cy: 156, R: 108,
              px0: 66, px1: 380, py0: 372, py1: 528, titleY: 350 };
      } else {
        L = { W: 560, H: 380, small: false,
              cx: 170, cy: 180, R: 130,
              px0: 404, px1: 548, py0: 60, py1: 300, titleY: 34 };
      }
      /* attnDemo pattern: draw text at 12*S attribute px so it renders ~12 CSS px. */
      var S = L.W / cssW;
      return { L: L, S: S, FS: Math.max(1, Math.ceil(12.5 * S)) };
    }
    function setup(){
      canvas.style.width = '100%';
      canvas.style.height = 'auto';
      /* Round 6: the first draw used FS=8 because computeLayout read
         clientWidth before maxWidth capped the canvas (S~0.65), while every
         redraw recomputed S=1 (FS=12). Pass one picks the layout and applies
         maxWidth; pass two re-measures, so the FIRST draw gets the same
         scale as every redraw. */
      var lay = computeLayout(canvas.clientWidth || 560);
      var aw = Math.round(lay.L.W * dpr), ah = Math.round(lay.L.H * dpr);
      if (canvas.width !== aw || canvas.height !== ah){
        canvas.width = aw; canvas.height = ah;
        canvas.style.maxWidth = lay.L.W + 'px';
      }
      lay = computeLayout(canvas.clientWidth || lay.L.W);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return lay;
    }

    var slider = document.getElementById('ppSteps');
    var valLab = document.getElementById('ppStepsVal');
    var stats = document.getElementById('ppStats');
    var live = document.getElementById('ppLive');
    var liveTimer = null, liveFirst = true;
    /* Visible readout updates in draw() at once. The polite region is a
       separate element: a slider drag announces once it settles, while a
       discrete control (temperature, Pause, Reset, slider release, Play
       reaching the end) announces its settled state at once, so the region
       never keeps an older step or temperature. */
    function announce(msg, now){
      if (msg === live.textContent){ liveFirst = false; if (liveTimer) clearTimeout(liveTimer); liveTimer = null; return; }
      if (liveFirst || now){ liveFirst = false; if (liveTimer) clearTimeout(liveTimer); liveTimer = null; live.textContent = msg; return; }
      if (liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(function(){ liveTimer = null; live.textContent = msg; }, 700);
    }
    function reserveH(el, list){ if (el.__rw === el.clientWidth) return; el.__rw = el.clientWidth; var keep = el.innerHTML, mx = 0; el.style.minHeight = ''; el.style.boxSizing = 'border-box'; list.forEach(function(t){ el.innerHTML = t; mx = Math.max(mx, el.getBoundingClientRect().height); }); el.innerHTML = keep; el.style.minHeight = Math.ceil(mx) + 'px'; }

    var playBtn = document.getElementById('ppPlay');
    var timer = null;
    /* Scroll-stability (2026-10-09): the Play label widens to "Pause" mid-tour;
       the width change reflows the wrapping flex row by 1px at 390px (99.6->98.6),
       moving the page. Fix the button's width to the widest label variant.
       Follows the r4scroll reserve pattern. */
    (function () {
      var prev = playBtn.textContent, max = 0;
      ['Play', 'Pause'].forEach(function (t) {
        playBtn.textContent = t;
        max = Math.max(max, playBtn.getBoundingClientRect().width);
      });
      playBtn.textContent = prev;
      /* Buttons are border-box in this UA stylesheet, so minWidth floors the
         measured border-box width directly. */
      playBtn.style.minWidth = Math.ceil(max) + 'px';
    })();

    function pt(cx, cy, R, a){ return [cx + R*Math.cos(a), cy - R*Math.sin(a)]; }

    function draw(mode){
      var lay = setup();
      var L = lay.L, S = lay.S, FS = lay.FS;
      var t = parseInt(slider.value, 10);
      valLab.textContent = t;
      var st = stateAt(t), sims = simsOf(st), loss = lossOf(sims);
      var mx = sims[0], top1 = true, i;
      for (i = 1; i < sims.length; i++) if (sims[i] > mx){ mx = sims[i]; top1 = false; }
      var shares = pushShares(sims), srt = shares.slice().sort(function(a, b){ return b - a; }), top2 = srt[0] + srt[1];
      var ppTxt = function(a, b){ return '<strong style="color:' + (a ? '#1a7a3a' : '#c0392b') + '">' + (a ? 'The positive' : 'A negative') + '</strong> is nearest; ' +
        (b ? 'the two ringed negatives take most of the push.' : 'the push spreads over several negatives.'); };
      reserveH(stats, [ppTxt(true, true), ppTxt(true, false), ppTxt(false, true), ppTxt(false, false)]);
      stats.innerHTML = ppTxt(top1, top2 > 0.7);
      var plain = stats.textContent;
      slider.setAttribute('aria-valuetext', 'Step ' + t + ' of 200, temperature ' + TAU + ', ' + (top1 ? 'the positive is nearest' : 'a negative is nearest'));
      canvas.setAttribute('aria-label', 'Step ' + t + ' of 200 at temperature ' + TAU + '. Embeddings on a circle: the anchor, its positive, and twelve negatives. ' + plain + ' The loss curve is drawn to step ' + t + ', loss ' + loss.toFixed(2) + '.');
      if (mode !== 'silent') announce('Step ' + t + ' of 200, temperature ' + TAU + '. ' + plain, mode === 'now');

      ctx.clearRect(0, 0, L.W, L.H);
      var cx = L.cx, cy = L.cy, R = L.R;
      ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2); ctx.stroke();
      /* Name the circle in-visual. (The old center dot is gone: on a unit circle
         of L2-normalized embeddings no point can live inside the circle, so a
         center mark only reads as a stray data point.) */
      ctx.fillStyle = '#7f8c8d'; ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('every embedding lives on this circle', cx, cy + R + Math.round(38*S));

      var pa = pt(cx, cy, R, 0), pp = pt(cx, cy, R, st.pos);
      ctx.strokeStyle = 'rgba(39,174,96,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([5,4]);
      /* Fix wave: the gap runs on an inner arc so negatives on the circle never cover it. */
      var ri = R - Math.round(14*S);
      ctx.beginPath(); ctx.arc(cx, cy, ri, 0, -st.pos, st.pos > 0); ctx.stroke();
      ctx.setLineDash([]);
      /* Name the dashed chord where it is drawn: the gap training closes. */
      if (Math.abs(wrapDelta(0, st.pos)) > 0.35){
        ctx.fillStyle = '#1e8449'; ctx.font = FS + 'px sans-serif'; ctx.textAlign = 'right';
        var gm = pt(cx, cy, ri, st.pos / 2);
        ctx.fillText('gap', gm[0] - Math.round(7*S), gm[1] + Math.round(5*S));
      }

      ctx.fillStyle = '#e74c3c';
      for (i = 0; i < N_NEG; i++){
        var q = pt(cx, cy, R, st.negs[i]);
        ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(3, Math.round(5*S)), 0, Math.PI*2); ctx.fill();
      }
      /* Push arrows (fix wave 2026-11-02): one on EVERY negative, drawn on a
         track just outside the circle so no arrow hides under a dot or the
         twin ring. Each runs along the circle away from the anchor; its
         length is a small floor plus a term that grows with the square root
         of the negative's share, so small shares stay visible. */
      ctx.strokeStyle = '#c0392b'; ctx.fillStyle = '#c0392b'; ctx.lineWidth = Math.max(2, Math.round(2.5*S));
      var RT = R + Math.round(17*S);
      for (i = 0; i < N_NEG; i++){
        /* Fix wave 2: a negative with almost no share gets no arrow, so no
           stray arrowhead sits outside the circle. */
        if (92 * Math.sqrt(shares[i]) < 9) continue;
        var len = (4 + 92 * Math.sqrt(shares[i])) * S;
        var a = st.negs[i], dir = wrapDelta(0, a) >= 0 ? 1 : -1;
        var a1 = a + dir * len / RT, hl = Math.min(len * 0.8, 9 * S);
        var aStem = a1 - dir * (hl * 0.6) / RT;
        ctx.beginPath();
        ctx.arc(cx, cy, RT, -a, -aStem, dir > 0);
        ctx.stroke();
        var e = pt(cx, cy, RT, a1), tx = -Math.sin(a1) * dir, ty = -Math.cos(a1) * dir;
        ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(e[0] - tx * hl - ty * hl * 0.5, e[1] - ty * hl + tx * hl * 0.5); ctx.lineTo(e[0] - tx * hl + ty * hl * 0.5, e[1] - ty * hl - tx * hl * 0.5); ctx.closePath(); ctx.fill();
      }
      if (top2 > 0.7){
        var big = shares.map(function(v, k){ return [v, k]; }).sort(function(u, w){ return w[0] - u[0]; }).slice(0, 2);
        ctx.strokeStyle = '#c0392b'; ctx.lineWidth = Math.max(1.5, 2*S); ctx.setLineDash([3, 3]);
        big.forEach(function(q){ var c = pt(cx, cy, R, st.negs[q[1]]); ctx.beginPath(); ctx.arc(c[0], c[1], Math.max(8, Math.round(12*S)), 0, Math.PI*2); ctx.stroke(); });
        ctx.setLineDash([]);
      }
      ctx.fillStyle = '#2980b9';
      ctx.beginPath(); ctx.arc(pa[0], pa[1], Math.max(4, Math.round(8*S)), 0, Math.PI*2); ctx.fill();
      /* The positive is drawn last, as a green ring, so it stays visible on top of the anchor. */
      ctx.strokeStyle = '#1e8449'; ctx.lineWidth = Math.max(2, Math.round(3*S));
      ctx.beginPath(); ctx.arc(pp[0], pp[1], Math.max(6, Math.round(9*S)), 0, Math.PI*2); ctx.stroke();

      ctx.font = FS + 'px sans-serif'; ctx.fillStyle = '#2c3e50'; ctx.textAlign = 'left';
      var sep = Math.abs(wrapDelta(0, st.pos));
      /* One merged label only once the green ring sits on the anchor dot
         (ring overlaps the dot), never while a gap is visible. */
      var cdist = Math.hypot(pa[0] - pp[0], pa[1] - pp[1]);
      var touch = cdist <= Math.max(6, Math.round(9*S)) + 0.5 * Math.max(4, Math.round(8*S));
      if (!touch){
        ctx.textAlign = 'right';
        ctx.fillStyle = '#2471a3';
        ctx.fillText('anchor', pa[0] - Math.round(20*S), pa[1] + Math.round(16*S));
        ctx.fillStyle = '#1e8449';
        ctx.fillText('positive', pp[0] - Math.round(20*S), pp[1] + Math.round(2*S));
      } else {
        /* Merged: one label only, never two stacked on each other. */
        ctx.textAlign = 'right';
        ctx.fillStyle = '#1a7a3a';
        ctx.fillText('anchor and', pa[0] - Math.round(20*S), pa[1] - Math.round(4*S));
        ctx.fillText('its positive', pa[0] - Math.round(20*S), pa[1] + Math.round(12*S));
      }

      ctx.textAlign = 'center'; ctx.font = FS + 'px sans-serif';
      ctx.fillStyle = '#c0392b';
      ctx.fillText('red dots are', cx, cy + Math.round(34*S));
      ctx.fillText('other photos', cx, cy + Math.round(52*S));
      ctx.textAlign = 'left';
      /* Loss plot. The trail draws only up to the current step: no future shown. */
      var px0 = L.px0, px1 = L.px1, py0 = L.py0, py1 = L.py1;
      function xOf(sv){ return px0 + (sv/STEPS)*(px1-px0); }
      function yOf(lv){ return py1 - ((lv - YMIN)/(YMAX - YMIN))*(py1-py0); }
      ctx.fillStyle = '#2c3e50'; ctx.font = 'bold ' + Math.max(1, Math.round(13*S)) + 'px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('InfoNCE loss', (px0+px1)/2, L.titleY);
      ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 1;
      ctx.strokeRect(px0, py0, px1-px0, py1-py0);
      ctx.font = FS + 'px sans-serif';
      var yt;
      for (yt = YMIN; yt <= YMAX + 1e-9; yt += YSTEP){
        var yy = yOf(yt);
        ctx.strokeStyle = '#ecf0f1';
        ctx.beginPath(); ctx.moveTo(px0, yy); ctx.lineTo(px1, yy); ctx.stroke();
        ctx.fillStyle = '#7f8c8d'; ctx.textAlign = 'right';
        ctx.fillText(yt.toFixed(1), px0 - Math.round(6*S), yy + Math.round(4*S));
      }
      ctx.fillStyle = '#7f8c8d'; ctx.textAlign = 'center';
      [0, 100, 200].forEach(function(sv){
        ctx.fillText(sv, xOf(sv), py1 + Math.round(16*S));
      });
      ctx.fillText('steps', (px0+px1)/2, py1 + Math.round(32*S));
      /* Trail: steps 0..t only. The future stays blank until you get there.
         Clipped to the plot rect so the marker can never streak into the margin. */
      ctx.save();
      ctx.beginPath(); ctx.rect(px0, py0, px1-px0, py1-py0); ctx.clip();
      ctx.strokeStyle = '#2980b9'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (var k = 0; k <= t; k++){
        var kx = xOf(k), ky = yOf(lossCurve[k]);
        if (k === 0) ctx.moveTo(kx, ky); else ctx.lineTo(kx, ky);
      }
      if (t > 0) ctx.stroke();
      var mxp = xOf(t), myp = yOf(loss);
      ctx.restore();
      var dotR = Math.max(4, Math.round(5*S));
      mxp = Math.min(Math.max(mxp, px0 + dotR), px1 - dotR);
      myp = Math.min(Math.max(myp, py0 + dotR), py1 - dotR);
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath(); ctx.arc(mxp, myp, dotR, 0, Math.PI*2); ctx.fill();
      /* No numeric loss label on the curve: the readout below the canvas
         says in words which side is nearest. The curve itself still draws. */
    }
    slider.addEventListener('input', function(){
      if (timer){ cancelAnimationFrame(timer); timer = null; playBtn.textContent = 'Play'; }
      draw();
    });
    /* Release, or a keyboard step settling, announces the state at once. */
    slider.addEventListener('change', function(){ draw('now'); });
    playBtn.addEventListener('click', function(){
      if (timer){ cancelAnimationFrame(timer); timer = null; playBtn.textContent = 'Play'; draw('now'); return; }
      if (parseInt(slider.value, 10) >= STEPS){ slider.value = 0; draw(); }
      playBtn.textContent = 'Pause';
      var demo = playBtn.closest('.demo');
      if (demo) playScrollEnsure(demo);
      /* Continuous run: the remaining steps play out over about 10 s in total. */
      var t0 = parseInt(slider.value, 10), start = null, DUR = 10000 * (STEPS - t0) / STEPS;
      function frame(ts){
        if (start === null) start = ts;
        var t = Math.min(STEPS, Math.round(t0 + (ts - start) / DUR * (STEPS - t0)));
        if (t !== parseInt(slider.value, 10)){ slider.value = t; draw(t >= STEPS ? 'now' : undefined); }
        if (t >= STEPS){ timer = null; playBtn.textContent = 'Play'; return; }
        timer = requestAnimationFrame(frame);
      }
      timer = requestAnimationFrame(frame);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tau-btn'), function(b){
      b.addEventListener('click', function(){
        TAU = parseFloat(b.getAttribute('data-tau'));
        Array.prototype.forEach.call(document.querySelectorAll('.tau-btn'), function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        buildCurve(); draw('now');
      });
    });
    /* Reset: stop the run and put the disk back at step 0, the opening state. */
    document.getElementById('ppReset').addEventListener('click', function(){
      if (timer){ cancelAnimationFrame(timer); timer = null; }
      playBtn.textContent = 'Play';
      slider.value = 0;
      draw('now');
    });
    var rzT = null;
    window.addEventListener('resize', function(){
      if (rzT) clearTimeout(rzT);
      rzT = setTimeout(function(){ draw('silent'); }, 150);
    });
    draw();
    var wtDemo = document.getElementById('tauDemo');
    if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
      var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 1;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      draw('now');
    };
  })();

  