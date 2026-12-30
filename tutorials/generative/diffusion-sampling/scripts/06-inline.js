
(function(){
  // Walkthrough: one ancestral step (Figure 3); the ancestral-step card closes the demo
  var wsvg = document.getElementById('dsWtSvg');
  if (!wsvg) return;
  var steps = [
    {on: ['xt'], k: [], txt: 'Start with the current noisy image.', aria: 'Step 1 of 6: the current noisy image'},
    {on: ['xt', 'eps'], k: [], txt: 'The network sees the noisy image and the step, and guesses the noise in it.', aria: 'Step 2 of 6: the network guesses the noise'},
    {on: ['eps', 'mu'], k: ['mu'], txt: 'Removing the guessed noise gives the step mean, a small move toward the clean image.', aria: 'Step 3 of 6: the step mean, a small move toward the clean image'},
    {on: ['mu', 'z'], k: ['z'], txt: 'Draw fresh noise and scale it by the spread for this step.', aria: 'Step 4 of 6: fresh noise scaled by the spread'},
    {on: ['mu', 'z', 'xnew'], k: ['mu', 'z'], txt: 'Adding the scaled noise to the mean gives the next image.', aria: 'Step 5 of 6: the mean plus scaled fresh noise gives the next image'},
    {on: ['xt', 'eps', 'mu', 'z', 'xnew', 'rep'], k: ['mu', 'z'], txt: 'Repeat the same small denoise and fresh-noise sprinkle at every step.', aria: 'Step 6 of 6: repeat at every step'}
  ];
  var k = 0, parts = wsvg.querySelectorAll('.wt-part');
  var card = document.getElementById('dsEqAnc');
  var out = document.getElementById('dsWtOut'), cnt = document.getElementById('dsWtCount');
  var back = document.getElementById('dsWtBack'), next = document.getElementById('dsWtNext');
  function show(){
    var s = steps[k], i;
    for (i = 0; i < parts.length; i++){
      var on = s.on.indexOf(parts[i].getAttribute('data-part')) >= 0;
      parts[i].classList.toggle('eq-dim', !on); parts[i].classList.toggle('eq-hl', on);
    }
    var terms = card.querySelectorAll('.eq-line .eqt');
    for (i = 0; i < terms.length; i++){ var kk = terms[i].getAttribute('data-k'); if (!kk){ var ch = terms[i].querySelector('[data-k]'); kk = ch ? ch.getAttribute('data-k') : null; } terms[i].classList.toggle('eqt-active', s.k.indexOf(kk) >= 0); }
    out.innerHTML = s.txt; if (window.siteMath) siteMath.typeset(out); cnt.textContent = 'Step ' + (k + 1) + ' of ' + steps.length;
    wsvg.setAttribute('aria-label', s.aria + '. The tiles show the noisy image, guessed noise, step mean, fresh noise, and next image');
    back.disabled = k === 0; next.disabled = k === steps.length - 1;
    if (document.activeElement === back && back.disabled) next.focus();
    if (document.activeElement === next && next.disabled) back.focus();
  }
  back.addEventListener('click', function(){ if (k > 0) { k--; show(); } });
  next.addEventListener('click', function(){ if (k < steps.length - 1) { k++; show(); } });
  show();
  document.addEventListener('sitemath:ready', function(){ show(); });

  var wtDemo = document.getElementById('dsWt');
  if (wtDemo) wtDemo.wtStep = function (ordinal) {
    k = Math.max(0, Math.min(steps.length - 1, ordinal | 0));
    show();
  };
})();

(function(){
  // Tool: same noise, different step counts (Figure 11); 72 runs precomputed in numbers/diffusion_sampling_numbers.py
  var svg = document.getElementById('dsToolSvg');
  if (!svg) return;
  var D = JSON.parse(document.getElementById('ds-tool').textContent);
  function dec(b){ var s = atob(b.trim()), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  var dig = dec(document.getElementById('ds-digits').textContent), N = 784, i, j;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, txt, par){ var e = document.createElementNS(NS, tag); for (var q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; (par || svg).appendChild(e); return e; }
  var cv = document.createElement('canvas'); cv.width = 28; cv.height = 28; var cx = cv.getContext('2d'), im = cx.createImageData(28, 28);
  function url(f){ for (var i = 0; i < N; i++){ var g = Math.max(0, Math.min(255, Math.round(f(i)))); im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = g; im.data[4 * i + 3] = 255; } cx.putImageData(im, 0, 0); return cv.toDataURL(); }
  var digURL = []; for (j = 0; j < 10; j++) (function(j){ digURL.push(url(function(i){ return dig[j * N + i]; })); })(j);
  var CLS = ['s-b', 's-o', 's-g', 's-p'], DOT = ['c-b', 'c-o', 'c-g', 'c-p'];
  var S = 60, GX = 88, X0 = 28, px = D.pix % 28, py = Math.floor(D.pix / 28);
  el('text', {x: 8, y: 14, 'class': 'tm'}, 'four fixed starting noises');
  el('text', {x: 8, y: 105, 'class': 'tm'}, 'the digit each becomes');
  var fin = [];
  for (j = 0; j < 4; j++) (function(j){
    var nb = dec(D.noise[j]), x = X0 + j * GX;
    el('image', {x: x, y: 18, width: S, height: S, href: url(function(i){ var v = nb[i] > 127 ? nb[i] - 256 : nb[i]; return (v / 32 + 1) * 127.5; }), 'class': 'pix', preserveAspectRatio: 'none'});
    el('rect', {x: x, y: 18, width: S, height: S, 'class': 'frame'});
    el('circle', {cx: x + (px + 0.5) * S / 28, cy: 18 + (py + 0.5) * S / 28, r: 3.5, 'class': DOT[j]});
    el('line', {x1: x + S / 2, y1: 80, x2: x + S / 2, y2: 84, 'class': 'arr'}); el('polygon', {points: (x + S / 2) + ',90 ' + (x + S / 2 - 5) + ',83 ' + (x + S / 2 + 5) + ',83', 'class': 'head'});
    var f = el('image', {x: x, y: 112, width: S, height: S, 'class': 'pix', preserveAspectRatio: 'none'});
    el('rect', {x: x, y: 112, width: S, height: S, 'class': 'frame'});
    var lab = el('text', {x: x + S / 2, y: 186, 'class': 'ts mid'}, '');
    fin.push([f, lab]);
  })(j);
  // pixel path plot: t from 1,000 (left) to 0 (right)
  var PX0 = 40, PX1 = 352, PY0 = 204, PY1 = 280, VM = 2.5;
  var sx = function(t){ return PX0 + (1000 - t) / 1000 * (PX1 - PX0); }, sy = function(v){ v = Math.max(-VM, Math.min(VM, v)); return (PY0 + PY1) / 2 - v / VM * (PY1 - PY0) / 2; };
  el('line', {x1: PX0, y1: PY0, x2: PX0, y2: PY1, 'class': 'axis'}); el('line', {x1: PX0, y1: PY1, x2: PX1, y2: PY1, 'class': 'axis'});
  el('line', {x1: PX0, y1: sy(1), x2: PX1, y2: sy(1), 'class': 'grid'}); el('line', {x1: PX0, y1: sy(-1), x2: PX1, y2: sy(-1), 'class': 'grid'});
  el('text', {x: PX0 - 4, y: sy(1) + 4, 'class': 'tm end'}, '1'); el('text', {x: PX0 - 4, y: sy(-1) + 4, 'class': 'tm end'}, '\u22121');
  el('text', {x: PX0, y: PY1 + 14, 'class': 'tm'}, 'step 1,000'); el('text', {x: PX1, y: PY1 + 14, 'class': 'tm end'}, '0');
  el('text', {x: (PX0 + PX1) / 2, y: PY1 + 14, 'class': 'tm mid'}, 'the dotted pixel, step by step');
  el('text', {x: 180, y: 314, 'class': 'tm mid'}, 'Exact denoiser for site-made digits, a toy.');
  var lines = []; for (j = 0; j < 4; j++) lines.push(el('polyline', {points: '', 'class': CLS[j], style: 'stroke-width:1.6px'}));
  var slider = document.getElementById('dsN'), val = document.getElementById('dsNVal'), out = document.getElementById('dsToolOut'), live = document.getElementById('dsToolLive'), liveTimer = null;
  var bI = document.getElementById('dsDdim'), bP = document.getElementById('dsDdpm'), mode = 'ddim';
  function draw(){
    var n = +slider.value, rows = D[mode], last = D.stops.length - 1, same = 0, ds = [];
    for (j = 0; j < 4; j++){
      var c = rows[j][n], d = c.d; ds.push(d); if (d === rows[j][last].d) same++;
      fin[j][0].setAttribute('href', digURL[d]); fin[j][1].textContent = String(d);
      lines[j].setAttribute('points', c.p.map(function(q){ return sx(q[0]).toFixed(1) + ',' + sy(q[1]).toFixed(1); }).join(' '));
    }
    var st = D.stops[n]; if (val) val.textContent = st;
    slider.setAttribute('aria-valuetext', st + ' steps');
    bI.setAttribute('aria-pressed', mode === 'ddim'); bP.setAttribute('aria-pressed', mode === 'ddpm'); bI.classList.toggle('on', mode === 'ddim'); bP.classList.toggle('on', mode === 'ddpm');
    var name = mode === 'ddim' ? 'DDIM' : 'DDPM';
    var msg = 'With ' + name + ' at ' + st + ' steps, ' + (same === 4 ? 'every noise still gives its full-run digit.' : same === 0 ? 'no noise gives its full-run digit.' : 'some noises drift to a different digit.');
    out.innerHTML = msg;
    svg.setAttribute('aria-label', name + ' at ' + st + ' steps: the four fixed starting noises become digits ' + ds.join(', ') + '. ' + msg + ' Below, one pixel value from step 1,000 to 0 for each noise');
    if (liveTimer) clearTimeout(liveTimer);
    liveTimer = setTimeout(function(){ if (live) live.textContent = msg; }, 600);
  }
  slider.addEventListener('input', draw);
  bI.addEventListener('click', function(){ mode = 'ddim'; draw(); });
  bP.addEventListener('click', function(){ mode = 'ddpm'; draw(); });
  draw();

  var wtDemo = document.getElementById('dsTool');
  if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
    var lo = +slider.min || 0, hi = +slider.max || lo, step = +slider.step || 1;
    slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * step));
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    draw();
  };
})();

