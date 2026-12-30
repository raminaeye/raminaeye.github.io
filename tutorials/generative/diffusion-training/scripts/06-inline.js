
(function(){
  // Walkthrough: one training step (Figure 2); the loss card closes the demo
  var wsvg = document.getElementById('dtWtSvg');
  if (wsvg) {
    var steps = [
      {on: ['x0'], k: [], txt: 'Pick a clean training image <var>\\(x_{0}\\)</var>', aria: 'Pick a clean training image x0.'},
      {on: ['x0', 't'], k: [], txt: 'Pick a step <var>\\(t\\)</var> uniformly over the schedule.', aria: 'Pick a step t uniformly over the schedule.'},
      {on: ['x0', 't', 'eps'], k: ['real'], txt: 'Draw a noise image <var>\\(\\varepsilon\\)</var> from N(0, <var>\\(I\\)</var>); it is the answer key.', aria: 'Draw a noise image epsilon from the standard Gaussian; it is the answer key.'},
      {on: ['xt'], k: [], txt: 'The jump mixes the image and the noise in one shot into <var>\\(x_{t}\\)</var>.', aria: 'The jump mixes the image and the noise in one shot into x sub t.'},
      {on: ['xt', 'net'], k: ['fake'], txt: 'The network sees <var>\\(x_{t}\\)</var> and <var>\\(t\\)</var> and guesses the noise.', aria: 'The network sees x sub t and t and guesses the noise.'},
      {on: ['eps', 'net', 'loss'], k: ['real', 'fake'], txt: 'Score the guess with squared error against <var>\\(\\varepsilon\\)</var>, then update <var>\\(\\theta\\)</var>.', aria: 'Score the guess with squared error against epsilon, then update theta.'}
    ];
    var k = 0, parts = wsvg.querySelectorAll('.wt-part');
    var card = document.getElementById('dtEqLoss');
    var out = document.getElementById('dtWtOut'), cnt = document.getElementById('dtWtCount');
    var back = document.getElementById('dtWtBack'), next = document.getElementById('dtWtNext');
    function show(){
      var s = steps[k], i;
      for (i = 0; i < parts.length; i++){
        var on = s.on.indexOf(parts[i].getAttribute('data-part')) >= 0;
        parts[i].classList.toggle('eq-dim', !on); parts[i].classList.toggle('eq-hl', on);
      }
      var terms = card.querySelectorAll('.eq-line .eqt');
      for (i = 0; i < terms.length; i++){ var kk = terms[i].getAttribute('data-k'); if (!kk){ var ch = terms[i].querySelector('[data-k]'); kk = ch ? ch.getAttribute('data-k') : null; } terms[i].classList.toggle('eqt-active', s.k.indexOf(kk) >= 0); }
      out.innerHTML = s.txt; if (window.siteMath) siteMath.typeset(out); cnt.textContent = 'Step ' + (k + 1) + ' of ' + steps.length;
      wsvg.setAttribute('aria-label', 'Step ' + (k + 1) + ' of ' + steps.length + ': ' + s.aria + ' The full diagram shows a clean image, a step, a noise image, the jump into the noisy image, the network guess, and the squared error with one weight update.');
      back.disabled = k === 0; next.disabled = k === steps.length - 1;
      if (back.disabled && document.activeElement === back) next.focus();
      if (next.disabled && document.activeElement === next) back.focus();
    }
    back.addEventListener('click', function(){ if (k > 0) { k--; show(); } });
    next.addEventListener('click', function(){ if (k < steps.length - 1) { k++; show(); } });
    show();
    document.addEventListener('sitemath:ready', function(){ show(); });
  }


  var wtDemo = document.getElementById('dtWt');
  if (wtDemo) wtDemo.wtStep = function (ordinal) {
    k = Math.max(0, Math.min(steps.length - 1, ordinal | 0));
    show();
  };
})();
(function(){
  // Tool: the best denoiser over the 10 site-made digits (Figure 11)
  var svg = document.getElementById('dtToolSvg');
  if (!svg) return;
  function dec(id){ var s = atob(document.getElementById(id).textContent.trim()), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  var dig = dec('dt-digits'), epsb = dec('dt-eps'), N = 784, X = [], eps = new Float64Array(N), i, d;
  for (d = 0; d < 10; d++){ var r = new Float64Array(N); for (i = 0; i < N; i++) r[i] = dig[d * N + i] / 127.5 - 1; X.push(r); }
  for (i = 0; i < N; i++){ var e = epsb[i]; eps[i] = (e > 127 ? e - 256 : e) / 32; }
  var T = 1000, ab = new Float64Array(T + 1); ab[0] = 1;
  for (var t = 1; t <= T; t++) ab[t] = ab[t - 1] * (1 - (1e-4 + (0.02 - 1e-4) * (t - 1) / (T - 1)));
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, txt, par){ var e = document.createElementNS(NS, tag); for (var q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; (par || svg).appendChild(e); return e; }
  var cv = document.createElement('canvas'); cv.width = 28; cv.height = 28; var cx = cv.getContext('2d'), im = cx.createImageData(28, 28);
  function url(v){ for (var i = 0; i < N; i++){ var g = Math.max(0, Math.min(255, Math.round((v[i] + 1) * 127.5))); im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = g; im.data[4 * i + 3] = 255; } cx.putImageData(im, 0, 0); return cv.toDataURL(); }
  // row of the training digits
  var TS = 30, TG = 34.4, TX = 8, sel = 7, selR;
  el('text', {x: 8, y: 16, 'class': 'tm'}, 'the training digits; tap one');
  for (d = 0; d < 10; d++) (function(d){
    var g = el('g', {'class': 'thumb', role: 'button', tabindex: '0', 'aria-label': 'Choose digit ' + d});
    el('image', {x: TX + d * TG, y: 20, width: TS, height: TS, href: url(X[d]), 'class': 'pix', preserveAspectRatio: 'none'}, null, g);
    el('rect', {x: TX + d * TG, y: 20, width: TS, height: TS, 'class': 'frame'}, null, g);
    g.addEventListener('click', function(){ sel = d; draw(); });
    g.addEventListener('keydown', function(ev){ if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); sel = d; draw(); } });
  })(d);
  selR = el('rect', {y: 18, width: TS + 4, height: TS + 4, 'class': 'sel'});
  // noisy input and the best guess
  var IS = 112, Y1 = 78;
  var imN = el('image', {x: 30, y: Y1, width: IS, height: IS, 'class': 'pix', preserveAspectRatio: 'none'}); el('rect', {x: 30, y: Y1, width: IS, height: IS, 'class': 'frame'});
  var imG = el('image', {x: 218, y: Y1, width: IS, height: IS, 'class': 'pix', preserveAspectRatio: 'none'}); el('rect', {x: 218, y: Y1, width: IS, height: IS, 'class': 'frame'});
  var lN = el('text', {x: 86, y: Y1 - 8, 'class': 'ts mid'}, ''); el('text', {x: 274, y: Y1 - 8, 'class': 'ts mid'}, 'best guess of the clean image');
  var aw = el('g', {}); el('line', {x1: 150, y1: Y1 + IS / 2, x2: 200, y2: Y1 + IS / 2, 'class': 'arr'}, null, aw); el('polygon', {points: '210,' + (Y1 + IS / 2) + ' 198,' + (Y1 + IS / 2 - 6) + ' 198,' + (Y1 + IS / 2 + 6), 'class': 'head'}, null, aw);
  // bars
  // bars sit right of the "one half" label, so no bar can rise through it
  var BY0 = 214, BY1 = 292, BW = 20, BG = 28.8, BX = 64, bars = [];
  el('line', {x1: BX, y1: BY1, x2: 352, y2: BY1, 'class': 'axis'});
  var half = BY1 - 0.5 * (BY1 - BY0);
  el('line', {x1: BX, y1: half, x2: 352, y2: half, 'class': 'guide'}); el('text', {x: BX - 6, y: half + 4, 'class': 'tm end'}, 'one half');
  for (d = 0; d < 10; d++){ var x = BX + d * BG + (BG - BW) / 2; bars.push(el('rect', {x: x, y: BY1, width: BW, height: 0, 'class': 'bar-b'})); el('text', {x: x + BW / 2, y: BY1 + 14, 'class': 'tm mid'}, String(d)); }
  el('text', {x: 8, y: BY0 - 9, 'class': 'tm'}, 'each digit\u2019s chance, given the image at step t');
  var slider = document.getElementById('dtT'), val = document.getElementById('dtTVal'), out = document.getElementById('dtToolOut'), live = document.getElementById('dtToolLive'), liveTimer = null;
  var xt = new Float64Array(N), g = new Float64Array(N);
  function draw(){
    var t = +slider.value, a = ab[t], sa = Math.sqrt(a), sb = Math.sqrt(1 - a), w = new Float64Array(10), mx = -Infinity, k, i;
    for (i = 0; i < N; i++) xt[i] = sa * X[sel][i] + sb * eps[i];
    if (t === 0){ for (k = 0; k < 10; k++) w[k] = k === sel ? 1 : 0; }
    else {
      for (k = 0; k < 10; k++){ var s = 0; for (i = 0; i < N; i++){ var dd = xt[i] - sa * X[k][i]; s += dd * dd; } w[k] = -s / (2 * (1 - a)); if (w[k] > mx) mx = w[k]; }
      var z = 0; for (k = 0; k < 10; k++){ w[k] = Math.exp(w[k] - mx); z += w[k]; } for (k = 0; k < 10; k++) w[k] /= z;
    }
    for (i = 0; i < N; i++){ var m = 0; for (k = 0; k < 10; k++) m += w[k] * X[k][i]; g[i] = m; }
    imN.setAttribute('href', url(xt)); imG.setAttribute('href', url(g));
    lN.textContent = t === 0 ? 'the ' + sel + ', clean' : 'the ' + sel + ' noised';
    selR.setAttribute('x', TX + sel * TG - 2);
    var top = 0; for (k = 0; k < 10; k++){ if (w[k] > w[top]) top = k; var h = w[k] * (BY1 - BY0); bars[k].setAttribute('y', BY1 - h); bars[k].setAttribute('height', h); bars[k].setAttribute('class', k === sel ? 'bar-o' : 'bar-b'); }
    if (val) val.textContent = t;
    slider.setAttribute('aria-valuetext', 't = ' + t);
    var verdict = w[top] >= 0.5
      ? 'the guess commits to digit ' + top + (top === sel ? ', the right digit.' : ', the wrong digit.')
      : 'the guess spreads across digits and commits\u00a0to\u00a0none.';
    out.textContent = t === 0 ? 'At t = 0, with the ' + sel + ' clean and no noise added, ' + verdict : 'At t = ' + t + ', with the ' + sel + ' noised, ' + verdict;
    svg.setAttribute('aria-label', (t === 0 ? 'At t = 0, digit ' + sel + ' clean, no noise added: ' : 'At t = ' + t + ', digit ' + sel + ' noised: ') + verdict + ' Top: the 10 training digits, tap one to choose it. Middle: the digit at step t and the best guess, exact only for this toy set of 10 digits. Bottom: 10 bars, each digit chance, dashed line at one half.');
    if (live) { clearTimeout(liveTimer); liveTimer = setTimeout(function(){ live.textContent = out.textContent; }, 600); }
  }
  slider.addEventListener('input', draw);
  draw();

  var wtDemo = document.getElementById('dtTool');
  if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
    var lo = +slider.min || 0, hi = +slider.max || lo, step = +slider.step || 1;
    slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * step));
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    draw();
  };
})();

