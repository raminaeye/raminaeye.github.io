
function dgArt(d) { var s = String(d); return (s[0] === '8' || (s.length % 3 === 2 && /^1[18]/.test(s))) ? 'an ' : 'a '; }
(function(){
  // Walkthrough: one classifier-free guided step (Figure 4); the classifier-free guidance card closes the demo
  var wsvg = document.getElementById('dgWtSvg');
  if (!wsvg) return;
  var steps = [
    {on: ['u'], k: ['u'], txt: 'Ask the network without the prompt: its guess is 0.20.', aria: 'Stage 1 of 6. Without the prompt the noise guess is 0.20, shown on the number line. Later stages are hidden.'},
    {on: ['u', 'c'], k: ['c'], txt: 'Asked again with the prompt &#8220;a red apple&#8221;, it guesses 0.50 instead.', aria: 'Stage 2 of 6. Without the prompt the guess is 0.20 and with the prompt it is 0.50, both shown on the number line. Later stages are hidden.'},
    {on: ['u', 'c', 'd'], k: ['d'], txt: 'The prompt raised the guess by 0.30, from 0.20 to 0.50.', aria: 'Stage 3 of 6. The difference between the prompted guess 0.50 and the unprompted guess 0.20 is plus 0.30. Later stages are hidden.'},
    {on: ['u', 'c', 'd', 'w'], k: ['w', 'd'], txt: 'Step <var>\\(w = 3\\)</var> times that change: 3 times 0.30 is 0.90, past the prompted guess.', aria: 'Stage 4 of 6. The weight w equals 3, so the step is 3 times the difference 0.30, which is 0.90. Later stages are hidden.'},
    {on: ['u', 'c', 'd', 'w', 'g'], k: ['u', 'w', 'd'], txt: 'Adding 0.90 to the unprompted 0.20 gives the guided guess 1.10, past the prompted 0.50.', aria: 'Stage 5 of 6. The guided guess is the unprompted 0.20 plus 0.90, which is 1.10, shown past the prompted 0.50 on the number line. The last stage is hidden.'},
    {on: ['u', 'c', 'd', 'w', 'g', 's'], k: ['u', 'w', 'd'], txt: 'The DDIM step of <a href="diffusion-sampling.html#ddim">Faster Sampling, section&nbsp;3</a>, uses the guided guess 1.10 as its noise guess; nothing else changes.', aria: 'Stage 6 of 6. The DDIM step uses the guided guess 1.10 as its noise guess. The number line shows 0.20 without the prompt, 0.50 with it, and the guided 1.10.'}
  ];
  var k = 0, parts = wsvg.querySelectorAll('.wt-part');
  var card = document.getElementById('dgEqCfg');
  var out = document.getElementById('dgWtOut'), cnt = document.getElementById('dgWtCount');
  var back = document.getElementById('dgWtBack'), next = document.getElementById('dgWtNext');
  function show(){
    var s = steps[k], i;
    for (i = 0; i < parts.length; i++){
      var on = s.on.indexOf(parts[i].getAttribute('data-part')) >= 0;
      parts[i].classList.toggle('wt-hidden', !on); parts[i].classList.toggle('eq-hl', on);
    }
    wsvg.setAttribute('aria-label', s.aria);
    var rows = [1, 2, 3, 4, 5, 6][k], dy = (38 + 42 * (rows - 1)) + 18 - 271;
    wsvg.querySelectorAll(':scope > line.axis, :scope > text, :scope > g.wt-part').forEach(function(el){
      if (el.tagName === 'g' && !el.querySelector('circle')) return;
      el.setAttribute('transform', 'translate(0 ' + dy + ')');
    });
    wsvg.setAttribute('viewBox', '0 0 360 ' + (334 + dy));
    var terms = card.querySelectorAll('.eq-line .eqt');
    for (i = 0; i < terms.length; i++){ var kk = terms[i].getAttribute('data-k'); if (!kk){ var ch = terms[i].querySelector('[data-k]'); kk = ch ? ch.getAttribute('data-k') : null; } terms[i].classList.toggle('eqt-active', s.k.indexOf(kk) >= 0); }
    out.innerHTML = s.txt; if (window.siteMath) siteMath.typeset(out); cnt.textContent = 'Step ' + (k + 1) + ' of ' + steps.length;
    back.disabled = k === 0; next.disabled = k === steps.length - 1;
    if (document.activeElement === back && back.disabled) next.focus();
    if (document.activeElement === next && next.disabled) back.focus();
  }
  back.addEventListener('click', function(){ if (k > 0) { k--; show(); } });
  next.addEventListener('click', function(){ if (k < steps.length - 1) { k++; show(); } });
  show();
  document.addEventListener('sitemath:ready', function(){ show(); });
})();

(function(){
  // Tool: classifier-free guidance on 30 digits (Figure 5); same method as numbers/diffusion_guidance_numbers.py
  var svg = document.getElementById('dgToolSvg');
  if (!svg) return;
  function dec(b){ var s = atob(b.trim()), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  var N = 784, ND = 30, i, j;
  var raw = dec(document.getElementById('dg-digits').textContent);
  var lab = JSON.parse(document.getElementById('dg-labels').textContent);
  var NZ = JSON.parse(document.getElementById('dg-noise').textContent).noise;
  var X = []; for (j = 0; j < ND; j++){ var r = new Float64Array(N); for (i = 0; i < N; i++) r[i] = raw[j * N + i] / 127.5 - 1; X.push(r); }
  var Z = NZ.map(function(b){ var q = dec(b), r = new Float64Array(N); for (var i = 0; i < N; i++) r[i] = (q[i] > 127 ? q[i] - 256 : q[i]) / 32; return r; });
  var T = 1000, ab = new Float64Array(T), p = 1;
  for (i = 0; i < T; i++){ p *= 1 - (1e-4 + (0.02 - 1e-4) * i / (T - 1)); ab[i] = p; }
  var TS = []; for (i = 0; i < 20; i++) TS.push(Math.round(T + (1 - T) * i / 19));
  function x0hat(x, a, idx){
    var sa = Math.sqrt(a), lw = [], m = -Infinity, q, d, n;
    for (q = 0; q < idx.length; q++){ var D = X[idx[q]], s = 0; for (n = 0; n < N; n++){ d = x[n] - sa * D[n]; s += d * d; } s = -s / (2 * (1 - a)); lw.push(s); if (s > m) m = s; }
    var tot = 0; for (q = 0; q < lw.length; q++){ lw[q] = Math.exp(lw[q] - m); tot += lw[q]; }
    var o = new Float64Array(N); for (q = 0; q < idx.length; q++){ var wq = lw[q] / tot, D2 = X[idx[q]]; for (n = 0; n < N; n++) o[n] += wq * D2[n]; }
    return o;
  }
  var ALL = []; for (j = 0; j < ND; j++) ALL.push(j);
  function sample(z, cls, w){
    var idc = [], x = new Float64Array(z), n; for (j = 0; j < ND; j++) if (lab[j] === cls) idc.push(j);
    for (var s = 0; s < TS.length; s++){
      var a = ab[TS[s] - 1], ap = s + 1 < TS.length ? ab[TS[s + 1] - 1] : 1, sa = Math.sqrt(a), sb = Math.sqrt(1 - a);
      var u = x0hat(x, a, ALL), c = x0hat(x, a, idc), nx = new Float64Array(N);
      for (n = 0; n < N; n++){
        var eu = (x[n] - sa * u[n]) / sb, ec = (x[n] - sa * c[n]) / sb, e = eu + w * (ec - eu);
        var x0 = Math.max(-1, Math.min(1, (x[n] - sb * e) / sa));
        nx[n] = Math.sqrt(ap) * x0 + Math.sqrt(1 - ap) * e;
      }
      x = nx;
    }
    var best = 0, bd = Infinity; for (j = 0; j < ND; j++){ var dd = 0; for (n = 0; n < N; n++){ var df = X[j][n] - x[n]; dd += df * df; } if (dd < bd){ bd = dd; best = j; } }
    return {x: x, near: best, rms: Math.sqrt(bd / N)};
  }
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, txt, par){ var e = document.createElementNS(NS, tag); for (var q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; (par || svg).appendChild(e); return e; }
  var cv = document.createElement('canvas'); cv.width = 28; cv.height = 28; var cx = cv.getContext('2d'), im = cx.createImageData(28, 28);
  function url(v){ for (var i = 0; i < N; i++){ var g = Math.max(0, Math.min(255, Math.round((v[i] + 1) * 127.5))); im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = g; im.data[4 * i + 3] = 255; } cx.putImageData(im, 0, 0); return cv.toDataURL(); }
  el('text', {x: 8, y: 14, 'class': 'tm'}, 'asked digit: its 3 training'); el('text', {x: 8, y: 30, 'class': 'tm'}, 'examples, called styles');
  var sty = []; for (j = 0; j < 3; j++){ var sx = 220 + j * 46; sty.push(el('image', {x: sx, y: 2, width: 40, height: 40, 'class': 'pix', preserveAspectRatio: 'none'})); el('rect', {x: sx, y: 2, width: 40, height: 40, 'class': 'frame'}); }
  el('text', {x: 8, y: 60, 'class': 'tm'}, 'guided samples');
  var S = 64, cells = [];
  for (j = 0; j < 8; j++) (function(j){
    var x = 22 + (j % 4) * 84, y = 68 + Math.floor(j / 4) * 96;
    var img = el('image', {x: x, y: y, width: S, height: S, 'class': 'pix', preserveAspectRatio: 'none'});
    el('rect', {x: x, y: y, width: S, height: S, 'class': 'frame'});
    el('rect', {x: x, y: y + S + 6, width: S, height: 6, 'class': 'grid'});
    var bar = el('rect', {x: x, y: y + S + 6, width: 0, height: 6, 'class': 'c-o'});
    var lt = el('text', {x: x + S / 2, y: y + S + 27, 'class': 'tm mid'}, '');
    cells.push([img, bar, lt]);
  })(j);
  el('text', {x: 180, y: 275, 'class': 'tm mid'}, 'Bar length is the distance to the nearest'); el('text', {x: 180, y: 291, 'class': 'tm mid'}, 'training digit, full at 0.5.');
  el('text', {x: 180, y: 314, 'class': 'tm mid'}, 'Exact denoiser: the true average'); el('text', {x: 180, y: 330, 'class': 'tm mid'}, 'over the training digits, a toy;'); el('text', {x: 180, y: 346, 'class': 'tm mid'}, 'DDIM steps from fixed noises, clipped to \u00b11.');
  var WS = [0, 0.5, 1, 2, 3, 5, 7.5, 10];
  var slider = document.getElementById('dgW'), val = document.getElementById('dgWVal'), out = document.getElementById('dgToolOut'), live = document.getElementById('dgToolLive'), liveT = null;
  var grp = document.getElementById('dgCls'), cls = 7, btns = [], cache = {};
  for (j = 0; j < 10; j++) (function(j){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'step-dot'; b.textContent = String(j); b.setAttribute('aria-label', 'Ask for digit ' + j);
    b.addEventListener('click', function(){ cls = j; draw(); }); grp.appendChild(b); btns.push(b);
  })(j);
  function fmt(w){ return String(w); }
  function draw(){
    var w = WS[+slider.value], key = cls + '_' + w, res = cache[key];
    if (!res){ res = Z.map(function(z){ return sample(z, cls, w); }); cache[key] = res; }
    var idc = []; for (j = 0; j < ND; j++) if (lab[j] === cls) idc.push(j);
    for (j = 0; j < 3; j++) sty[j].setAttribute('href', url(X[idc[j]]));
    var match = 0, styles = {}, far = 0;
    for (j = 0; j < 8; j++){
      var r = res[j], d = lab[r.near];
      cells[j][0].setAttribute('href', url(r.x));
      cells[j][1].setAttribute('width', (Math.min(r.rms, 0.5) / 0.5 * S).toFixed(1));
      cells[j][2].textContent = dgArt(d) + d;
      if (d === cls){ match++; styles[r.near] = 1; }
      if (r.rms > far) far = r.rms;
    }
    var ns = Object.keys(styles).length;
    if (val) val.textContent = 'w = ' + fmt(w);
    slider.setAttribute('aria-valuetext', 'w equals ' + fmt(w));
    for (j = 0; j < 10; j++){ btns[j].classList.toggle('on', j === cls); btns[j].setAttribute('aria-pressed', j === cls); }
    var farTxt = far < 0.005 ? 'each sample nearly on a training\u00a0digit' : 'the farthest sample ' + far.toFixed(2) + ' from a training\u00a0digit';
    var matchTxt = match === 0 ? 'none of the 8 samples is asked digit ' + cls : match === 1 ? '1 of 8 samples is asked digit ' + cls : match + ' of 8 samples are asked digit ' + cls;
    var styleTxt = ns === 0 ? 'none of its 3 styles appears' : ns === 1 ? 'using 1 of its 3 styles' : 'using ' + ns + ' of its 3 styles';
    var msg = 'At w = ' + fmt(w) + ', ' + matchTxt + ', ' + styleTxt + ', ' + farTxt + '.';
    out.textContent = msg;
    svg.setAttribute('aria-label', 'Asked digit ' + cls + ' at guidance weight w equals ' + fmt(w) + '. Top: its three training examples, called styles. Below: eight guided samples, ' + matchTxt + ', ' + styleTxt + ', each with a bar for its distance to the nearest training digit, ' + farTxt + '.');
    if (live){ clearTimeout(liveT); liveT = setTimeout(function(){ live.textContent = msg; }, 450); }
  }
  slider.addEventListener('input', draw);
  draw();
})();

