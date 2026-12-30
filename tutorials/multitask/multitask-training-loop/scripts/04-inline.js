
/* multitask-training-loop.html tools (builder newpage). Data for tool 2 is baked from
   training-loop-toys/tool2-turn-paths.npz by build.py; no external fetches. */
(function () {
  /* ---------------- Tool 1: one training step, six stages ---------------- */
  var root = document.getElementById('t1Demo');
  if (root) {
    var STEPS = [
      { parts: ['fwd', 'lw'], html: 'Loss weights multiply each task\'s loss here, so every gradient further down the loop already carries them.' },
      { parts: ['bwd', 'gn', 'a0'], html: 'GradNorm also reads each task\'s gradient size at layer <var>W</var> and uses it to update its loss weights in Forward.' },
      { parts: ['bal', 'gm', 'a1'], html: 'Only gradient methods work here; for loss-weighting methods the weighted gradients simply add up.' },
      { parts: ['clip', 'a2'], html: 'The form of clipping decides whether the balanced direction survives, as compared in <a href="#clipping">Section 10, Gradient clipping</a>.' },
      { parts: ['opt', 'wd', 'a3'], html: 'Weight decay comes in two forms: coupled L2 adds to the gradient, and decoupled decay shrinks the weights directly. Both act after the balancer, so neither passes through it.' },
      { parts: ['log', 'a4'], html: 'The Log stage changes nothing; it records what the other five did, as listed in <a href="#logging">Section 13, What to log</a>.' }
    ];
    var svg1 = root.querySelector('svg');
    var parts = svg1.querySelectorAll('.t1-part');
    var dots = root.querySelectorAll('.t1-dot');
    var prev = root.querySelector('[data-act="prev"]');
    var next = root.querySelector('[data-act="next"]');
    var read = root.querySelector('.t1-read');
    var cur = 0;
    function show(i) {
      cur = Math.max(0, Math.min(STEPS.length - 1, i));
      var on = STEPS[cur].parts;
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j].getAttribute('data-part');
        var lit = on.indexOf(p) >= 0;
        parts[j].classList.toggle('eq-dim', !lit);
        parts[j].classList.toggle('on', lit);
      }
      for (var d = 0; d < dots.length; d++) {
        dots[d].classList.toggle('active', d === cur);
        dots[d].setAttribute('aria-pressed', d === cur ? 'true' : 'false');
      }
      prev.disabled = cur === 0;
      next.disabled = cur === STEPS.length - 1;
      read.innerHTML = STEPS[cur].html;
    }
    prev.addEventListener('click', function () { show(cur - 1); });
    next.addEventListener('click', function () { show(cur + 1); });
    for (var d = 0; d < dots.length; d++) {
      dots[d].addEventListener('click', function () { show(parseInt(this.getAttribute('data-i'), 10)); });
    }
    show(0);
    root.wtStep = function (ordinal) { show(ordinal | 0); };
  }

  /* ---------------- Tool 3: scale one task's loss ---------------- */
  var slider = document.getElementById('t3Slider');
  if (slider) {
    var NS = 'http://www.w3.org/2000/svg';
    var OX = 160, OY = 215;
    var G1 = [3, 1], G2 = [-1, 2];
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
    function nrm(a) { return Math.sqrt(dot(a, a)); }
    function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
    function mul(a, k) { return [a[0] * k, a[1] * k]; }
    function pcgrad(a, b) {
      var c = dot(a, b), ea = a, eb = b;
      if (c < 0) { ea = add(a, mul(b, -c / dot(b, b))); eb = add(b, mul(a, -c / dot(a, a))); }
      return add(ea, eb);
    }
    function mgda(a, b) {
      var df = [a[0] - b[0], a[1] - b[1]], n = dot(df, df);
      var w = n < 1e-20 ? 0.5 : Math.max(0, Math.min(1, dot(b, [b[0] - a[0], b[1] - a[1]]) / n));
      return add(mul(a, w), mul(b, 1 - w));
    }
    function ang(v) { return Math.atan2(v[1], v[0]); }
    function setLine(el, a, L) {
      el.setAttribute('x1', OX); el.setAttribute('y1', OY);
      el.setAttribute('x2', (OX + L * Math.cos(a)).toFixed(1)); el.setAttribute('y2', (OY - L * Math.sin(a)).toFixed(1));
    }
    var a1 = ang(G1), a2 = ang(G2);
    setLine(document.getElementById('t3G1'), a1, 160);  /* 160 keeps the line inside the 320-wide viewBox */
    setLine(document.getElementById('t3G2'), a2, 170);
    var t1 = document.getElementById('t3G1t'), t2 = document.getElementById('t3G2t');
    /* two-line tags: the task name, then "direction" (the dashed lines are fixed directions) */
    function tag2(el, x, y, name) {
      el.setAttribute('x', x.toFixed(1)); el.setAttribute('y', y.toFixed(1)); el.setAttribute('text-anchor', 'end');
      el.textContent = '';
      [name, 'direction'].forEach(function (w, n) {
        var ts = document.createElementNS(NS, 'tspan'); ts.setAttribute('x', x.toFixed(1));
        if (n) ts.setAttribute('dy', '15'); ts.textContent = w; el.appendChild(ts);
      });
    }
    tag2(t1, OX + 170 * Math.cos(a1) - 8, OY - 170 * Math.sin(a1) + 34, 'task 1');
    tag2(t2, OX + 170 * Math.cos(a2) - 6, OY - 170 * Math.sin(a2) + 4, 'task 2');
    var grp = document.getElementById('t3Arrows');
    function mk(cls, w, L) {
      var l = document.createElementNS(NS, 'line'); l.setAttribute('class', cls); l.style.strokeWidth = w + 'px';
      var h = document.createElementNS(NS, 'polygon'); h.setAttribute('class', cls + '-h');
      grp.appendChild(l); grp.appendChild(h); return { l: l, h: h, w: w, L: L };
    }
    /* Round 15: three drawn lengths, so each head sits in its own band
       (GradNorm 119 to 140, PCGrad 94 to 112, MGDA 73 to 88) and no head
       can touch another at any angle. The tool shows directions only. */
    var AR = { gn: mk('t3-gn', 8, 140), pc: mk('t3-pc', 5.5, 112), mg: mk('t3-mg', 3.5, 88) };
    function place(o, a) {
      var hl = 10 + o.w * 1.4, hw = 4.5 + o.w * 0.75;
      var tx = OX + o.L * Math.cos(a), ty = OY - o.L * Math.sin(a);
      var bx = OX + (o.L - hl) * Math.cos(a), by = OY - (o.L - hl) * Math.sin(a);
      var px = Math.sin(a) * hw, py = Math.cos(a) * hw;
      o.l.setAttribute('x1', OX); o.l.setAttribute('y1', OY); o.l.setAttribute('x2', bx.toFixed(1)); o.l.setAttribute('y2', by.toFixed(1));
      o.h.setAttribute('points', tx.toFixed(1) + ',' + ty.toFixed(1) + ' ' + (bx + px).toFixed(1) + ',' + (by + py).toFixed(1) + ' ' + (bx - px).toFixed(1) + ',' + (by - py).toFixed(1));
    }
    var bar = document.getElementById('t3Bar');
    function upd() {
      var lg = parseFloat(slider.value), s = Math.pow(10, lg);
      var a = mul(G1, s);
      var gn = add(mul(a, 1 / nrm(a)), mul(G2, 1 / nrm(G2)));
      place(AR.gn, ang(gn)); place(AR.pc, ang(pcgrad(a, G2))); place(AR.mg, ang(mgda(a, G2)));
      bar.style.width = ((lg + 2) / 4 * 100).toFixed(1) + '%';  /* log bar floor at 0.01x, so 0.1x still shows one decade */
    }
    slider.addEventListener('input', upd);
    upd();
    var t3 = document.getElementById('t3Demo');
    if (t3) t3.wtStep = function (ordinal) {
      var lo = +slider.min || -1, hi = +slider.max || lo, stepN = +slider.step || 0.01;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      upd();
    };
  }

  /* ---------------- Tool 2: Adam momentum self-running loop ---------------- */
  var cv = document.getElementById('t2Canvas');
  if (cv && window.T2DATA) {
    var D = window.T2DATA, N = D.g.length, TURN = D.turn;
    var ctx = cv.getContext('2d');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var beta = '0.9', xf = null;  /* xf: {from, t} momentum and trail crossfade */
    var mode = reduce ? 'still' : 'opening', k = reduce ? 169 : 129, acc = 0, holdT = 0, fT = 0, fade = 1;
    var onScreen = false, halfSeen = false, last = null, W = 0, dpr = 1, paused = false;
    var SPS = 6, BG = [255, 255, 255], TINT = [44, 62, 80];
    var BAL = '125,60,152', ADAM = '41,128,185';
    function resize() {
      var r = cv.getBoundingClientRect(); dpr = window.devicePixelRatio || 1;
      W = Math.max(10, r.width); cv.width = Math.round(W * dpr); cv.height = Math.round(W * dpr);
    }
    function rad(d) { return d * Math.PI / 180; }
    function sdiff(a0, a1) { var d = ((a1 - a0) % 360 + 540) % 360 - 180; if (d === -180) d = 180; return d; }
    function guideAt(i) { return i < TURN ? 45 : -45; }
    function arrowC(a, L, w, rgb, alpha) {
      if (alpha <= 0.002) return;
      var cx = W / 2, cy = W / 2, hl = Math.max(9, w * 2.4), hw = Math.max(4.5, w * 1.35);
      var c = Math.cos(rad(a)), s = Math.sin(rad(a));
      var tx = cx + L * c, ty = cy - L * s, bx = cx + (L - hl) * c, by = cy - (L - hl) * s;
      ctx.globalAlpha = alpha; ctx.strokeStyle = 'rgb(' + rgb + ')'; ctx.fillStyle = 'rgb(' + rgb + ')';
      ctx.lineWidth = w; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx, by); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx - s * hw, by - c * hw); ctx.lineTo(bx + s * hw, by + c * hw); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
    function interp(a0, a1, p, L, w, rgb, alpha) {
      var d = sdiff(a0, a1);
      if (Math.abs(d) <= 90) arrowC(a0 + d * p, L, w, rgb, alpha);
      else { arrowC(a0, L, w, rgb, alpha * (1 - p)); arrowC(a1, L, w, rgb, alpha * p); }
    }
    function trail(i, b, mult, L) {
      /* past balanced arrows, weight b^age, drawn if weight >= 5%, opacity 0.3 x weight,
         max blend: each arrow is an opaque pre-mixed color under 'darken' compositing */
      var bb = parseFloat(b); if (bb <= 0 || mult <= 0.002) return;
      ctx.globalCompositeOperation = 'darken';
      var w = 1, cx = W / 2, cy = W / 2;
      for (var age = 1; age <= i; age++) {
        w *= bb; if (w < 0.05) break;
        var a = 0.3 * w * mult;
        var col = 'rgb(' + Math.round(BG[0] * (1 - a) + TINT[0] * a) + ',' + Math.round(BG[1] * (1 - a) + TINT[1] * a) + ',' + Math.round(BG[2] * (1 - a) + TINT[2] * a) + ')';
        var ang = rad(D.g[i - age]), c = Math.cos(ang), s = Math.sin(ang);
        var hl = 9, hw = 4.5, bx = cx + (L - hl) * c, by = cy - (L - hl) * s;
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx, by); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + L * c, cy - L * s); ctx.lineTo(bx - s * hw, by - c * hw); ctx.lineTo(bx + s * hw, by + c * hw); ctx.closePath(); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    function draw() {
      if (!W) resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgb(255,255,255)'; ctx.fillRect(0, 0, W, W);
      var L = W * 0.4, p = (mode === 'play') ? acc : 0, k1 = Math.min(N - 1, k + 1);
      var q = xf ? Math.min(1, xf.t / 250) : 1;
      /* trail layer (never above 0.3) */
      if (xf) { trail(k, xf.from, fade * (1 - q) * (1 - p), L); trail(k1, xf.from, fade * (1 - q) * p, L); }
      trail(k, beta, fade * q * (1 - p), L); trail(k1, beta, fade * q * p, L);
      /* faint guide: the noise-free balanced direction */
      ctx.save(); ctx.setLineDash([6, 6]);
      var ga = guideAt(k), gb = guideAt(k1), gd = sdiff(ga, gb), gang = rad(ga + gd * p);
      ctx.globalAlpha = 0.9 * fade; ctx.strokeStyle = 'rgb(139,151,155)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W / 2, W / 2); ctx.lineTo(W / 2 + L * 1.15 * Math.cos(gang), W / 2 - L * 1.15 * Math.sin(gang)); ctx.stroke();
      ctx.restore();
      /* this step's balanced gradient first, about twice the width; momentum on top */
      interp(D.g[k], D.g[k1], p, L, 9, BAL, fade);
      if (xf) interp(D['m' + xf.from][k], D['m' + xf.from][k1], p, L, 4.5, ADAM, fade * (1 - q));
      interp(D['m' + beta][k], D['m' + beta][k1], p, L, 4.5, ADAM, fade * q);
      ctx.beginPath(); ctx.fillStyle = 'rgb(44,62,80)'; ctx.arc(W / 2, W / 2, 4, 0, Math.PI * 2); ctx.fill();
      labels(k1);
    }
    /* On-figure labels in the corners, clear of every arrow (arrows reach 0.46 W from the
       centre, the corners lie beyond). Each tag stays pinned in its own corner. */
    var FAM = getComputedStyle(cv).fontFamily || 'sans-serif';
    function labels(i) {
      ctx.save(); ctx.globalAlpha = 1; ctx.setLineDash([]);
      ctx.font = '700 13px ' + FAM; ctx.textBaseline = 'middle';
      function key(txt, x, y, rgb, w, dashed, right) {
        var tw = ctx.measureText(txt).width, sx = right ? x - tw - 22 : x;
        ctx.strokeStyle = 'rgb(' + rgb + ')'; ctx.lineWidth = w; ctx.lineCap = 'butt';
        if (dashed) ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + 16, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = 'rgb(' + rgb + ')'; ctx.textAlign = 'left'; ctx.fillText(txt, sx + 22, y);
      }
      key('balanced gradient', 8, 16, BAL, 5, false, false);
      key('momentum', 8, W - 16, ADAM, 3, false, false);
      key('noise-free', W - 8, 16, '110,122,126', 2, true, true);
      /* past balanced gradients (the fading grey trail): solid swatch in the trail tint */
      var tw2 = ctx.measureText('past gradients').width, sx2 = W - 8 - tw2 - 22;
      ctx.strokeStyle = 'rgb(170,177,184)'; ctx.lineWidth = 3; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(sx2, W - 16); ctx.lineTo(sx2 + 16, W - 16); ctx.stroke();
      ctx.fillStyle = 'rgb(110,122,126)'; ctx.textAlign = 'left'; ctx.fillText('past gradients', sx2 + 22, W - 16);
      /* Step track along the bottom edge (no text): it fills as the steps run, and a
         tick marks the step where the noise-free direction turns. */
      var x0 = 8, x1 = W - 8, ty = W - 4, fx = x0 + (x1 - x0) * Math.min(1, i / (N - 1));
      ctx.lineCap = 'round'; ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgb(225,228,232)'; ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(x1, ty); ctx.stroke();
      ctx.strokeStyle = 'rgb(110,122,126)'; ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(fx, ty); ctx.stroke();
      var tkx = x0 + (x1 - x0) * TURN / (N - 1);
      ctx.lineCap = 'butt'; ctx.lineWidth = 2; ctx.strokeStyle = 'rgb(44,62,80)';
      ctx.beginPath(); ctx.moveTo(tkx, ty - 6); ctx.lineTo(tkx, ty + 3); ctx.stroke();
      /* the tick's label, 12 px, just right of the tick, between the corner keys */
      ctx.font = '600 12px ' + FAM; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgb(110,122,126)'; ctx.fillText('turn', tkx + 5, ty - 4);
      ctx.restore();
    }
    function tick(ts) {
      var dt = last === null ? 16 : Math.min(100, ts - last); last = ts;
      if ((onScreen || mode === 'still') && !paused) {
        if (xf) { xf.t += dt; if (xf.t >= 250) xf = null; }
        if (mode === 'opening') { if (halfSeen) { mode = 'hold'; holdT = 0; } }
        else if (mode === 'hold') { holdT += dt; if (holdT >= 1000) { mode = 'play'; acc = 0; } }
        else if (mode === 'play') {
          acc += dt * SPS / 1000;
          while (acc >= 1) { k++; acc -= 1; }
          if (k >= N - 1) { k = N - 1; acc = 0; mode = 'endhold'; holdT = 0; }
        } else if (mode === 'endhold') { holdT += dt; if (holdT >= 1000 / SPS) { mode = 'fadeout'; fT = 0; } }
        else if (mode === 'fadeout') { fT += dt; fade = Math.max(0, 1 - fT / 250); if (fT >= 250) { k = 0; acc = 0; mode = 'fadein'; fT = 0; fade = 0; } }
        else if (mode === 'fadein') { fT += dt; fade = Math.min(1, fT / 250); if (fT >= 250) { fade = 1; mode = 'play'; } }
        if (onScreen) draw();
      }
      if (mode !== 'still' || xf) requestAnimationFrame(tick); else { last = null; }
    }
    var bs = document.querySelectorAll('#t2Demo .t2-b[data-b]');  /* the beta radios only, not Pause */
    var memEl = document.getElementById('t2Mem');
    var MEM = { '0.0': 'remembers only this step', '0.5': 'remembers about 2 steps', '0.9': 'remembers about 10 steps', '0.99': 'remembers about 100 steps' };
    function setBeta(b, animate) {
      if (b === beta) return;
      if (animate && !reduce) xf = { from: beta, t: 0 }; else xf = null;
      beta = b;
      for (var i = 0; i < bs.length; i++) {
        var on = bs[i].getAttribute('data-b') === beta;
        bs[i].classList.toggle('active', on); bs[i].setAttribute('aria-checked', on ? 'true' : 'false');
        bs[i].tabIndex = on ? 0 : -1;
      }
      if (memEl) memEl.textContent = MEM[beta];
      /* A new beta restarts the loop from step 0, so the reader sees the turn come. */
      if (!reduce && mode !== 'opening') {
        xf = null; k = 0; acc = 0; holdT = 0; fT = 0;
        if (paused) { mode = 'play'; fade = 1; draw(); } else { mode = 'fadein'; fade = 0; }
      }
      if (reduce) draw();
    }
    for (var i = 0; i < bs.length; i++) {
      var on0 = bs[i].getAttribute('data-b') === beta;
      bs[i].classList.toggle('active', on0); bs[i].setAttribute('aria-checked', on0 ? 'true' : 'false');
      bs[i].tabIndex = on0 ? 0 : -1;
      bs[i].addEventListener('click', function () { setBeta(this.getAttribute('data-b'), true); });
    }
    /* Radio group keys: Left/Up and Right/Down move the choice (wrapping), Home and End jump
       to the ends; focus follows, and the choice goes through the same handler as a click. */
    bs[0].parentNode.addEventListener('keydown', function (e) {
      var cur = Array.prototype.indexOf.call(bs, document.activeElement);
      if (cur < 0) return;
      var n = bs.length, to = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (cur + 1) % n;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (cur + n - 1) % n;
      else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = n - 1;
      if (to < 0) return;
      e.preventDefault();
      bs[to].focus();
      setBeta(bs[to].getAttribute('data-b'), true);
    });
    var pb = document.getElementById('t2Pause');
    if (pb) {
      if (reduce) pb.hidden = true;
      pb.addEventListener('click', function () {
        paused = !paused; last = null;
        pb.textContent = paused ? 'Play' : 'Pause';
        pb.setAttribute('aria-pressed', paused ? 'true' : 'false');
      });
    }
    resize(); draw();
    window.addEventListener('resize', function () { resize(); draw(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          onScreen = e.isIntersecting && e.intersectionRatio > 0;
          if (e.intersectionRatio >= 0.5) halfSeen = true;
        });
      }, { threshold: [0, 0.5, 1] }).observe(cv);
    } else { onScreen = true; halfSeen = true; }
    if (!reduce) requestAnimationFrame(tick);
    window.__t2 = { state: function () { return { mode: mode, frame: k + 1, beta: beta, fade: fade, onScreen: onScreen, paused: paused }; } };
    var t2 = document.getElementById('t2Demo');
    if (t2) t2.wtStep = function (ordinal) {
      var betas = ['0.0', '0.5', '0.9', '0.99'];
      var next = betas[Math.max(0, Math.min(betas.length - 1, ordinal | 0))];
      paused = true;
      mode = 'still';
      xf = null;
      fade = 1;
      k = 0;
      if (next !== beta) setBeta(next, false);
      paused = true;
      mode = 'still';
      draw();
    };
  }
})();
