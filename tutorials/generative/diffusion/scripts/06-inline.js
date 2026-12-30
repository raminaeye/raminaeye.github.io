
(function(){
  // Walkthrough: the jump (Figure 7), with the jump's card last in its demo
  var wsvg = document.getElementById('dfWtSvg');
  if (wsvg) {
    var steps = [
      {on: ['t'], eq: [0], txt: 'Pick a step.', aria: 'A handwritten 7 with one bright pixel circled. Beside it one box: a step t to pick.'},
      {on: ['t', 'ab'], eq: [0], txt: 'Look up <var>\\(\\bar\\alpha_{t}\\)</var> for the picked step in the schedule.', aria: 'A handwritten 7 with one bright pixel circled. Beside it two boxes: a step t, and the alpha-bar at that step looked up in the schedule.'},
      {on: ['eps'], eq: [2], txt: 'Draw one noise value <var>\\(\\varepsilon\\)</var>.', aria: 'A handwritten 7 with one bright pixel circled. Beside it one box: one noise draw epsilon.'},
      {on: ['ab', 'eps', 'mix'], eq: [1, 2], txt: 'One mix gives the noisy pixel. A later step keeps a smaller alpha-bar share and adds more noise.', aria: 'A handwritten 7 with one bright pixel circled. Beside it two boxes: the alpha-bar at the picked step and one noise draw epsilon. Below, the mix of the scaled clean pixel and the scaled noise gives the noised pixel.'}
    ];
    var k = 0, parts = wsvg.querySelectorAll('.wt-part');
    var card = document.getElementById('dfEqJump'), rows = card.querySelectorAll('.eq-line, .eq-why');
    var out = document.getElementById('dfWtOut'), cnt = document.getElementById('dfWtCount');
    var back = document.getElementById('dfWtBack'), next = document.getElementById('dfWtNext');
    function show(){
      var s = steps[k], i;
      for (i = 0; i < parts.length; i++){
        var on = s.on.indexOf(parts[i].getAttribute('data-part')) >= 0;
        parts[i].style.visibility = on ? 'visible' : 'hidden';
        parts[i].classList.toggle('eq-hl', on);
      }
      for (i = 0; i < rows.length; i++) rows[i].classList.toggle('eq-active', s.eq.indexOf(+rows[i].getAttribute('data-eqline')) >= 0);
      wsvg.setAttribute('aria-label', s.aria);
      out.innerHTML = s.txt; if (window.siteMath) siteMath.typeset(out); cnt.textContent = 'Step ' + (k + 1) + ' of ' + steps.length;
      back.disabled = k === 0; next.disabled = k === steps.length - 1;
      if (back.disabled && document.activeElement === back) next.focus();
      else if (next.disabled && document.activeElement === next) back.focus();
    }
    back.addEventListener('click', function(){ if (k > 0) { k--; show(); } });
    next.addEventListener('click', function(){ if (k < steps.length - 1) { k++; show(); } });
    show();
  }


  var wtDemo = document.getElementById('dfWt');
  if (wtDemo) wtDemo.wtStep = function (ordinal) {
    k = Math.max(0, Math.min(steps.length - 1, ordinal | 0));
    show();
  };
})();
(function(){
  // Tool: the 7 noised to step t with one fixed noise image
  var svgRoot = document.getElementById('dfToolSvg');
  var svg = document.getElementById('dfToolInner') || svgRoot;
  if (!svg) return;
  function dec(id){ var s = atob(document.getElementById(id).textContent.trim()), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  var dig = dec('df-digits'), epsb = dec('df-eps'), N = 784, x0 = new Float64Array(N), eps = new Float64Array(N), i;
  for (i = 0; i < N; i++){ x0[i] = dig[7 * N + i] / 127.5 - 1; var e = epsb[i]; eps[i] = (e > 127 ? e - 256 : e) / 32; }
  // schedules: linear beta 1e-4 to 0.02 (DDPM) and cosine with s = 0.008, beta clipped at 0.999 (Improved DDPM Eq. 17)
  var T = 1000, abL = new Float64Array(T + 1), abC = new Float64Array(T + 1), s = 0.008;
  function fc(t){ var c = Math.cos(((t / T + s) / (1 + s)) * Math.PI / 2); return c * c; }
  abL[0] = 1; abC[0] = 1;
  var pc = 1;
  for (var t = 1; t <= T; t++){
    abL[t] = abL[t - 1] * (1 - (1e-4 + (0.02 - 1e-4) * (t - 1) / (T - 1)));
    var raw = fc(t) / fc(0), b = Math.min(1 - raw / pc, 0.999); pc = raw;
    abC[t] = abC[t - 1] * (1 - b);
  }
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, txt, par){ var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; (par || svg).appendChild(e); return e; }
  var cv = document.createElement('canvas'); cv.width = 28; cv.height = 28; var cx = cv.getContext('2d'), im = cx.createImageData(28, 28);
  var IX = 110, IY = 6, IS = 140;
  var img = el('image', {x: IX, y: IY, width: IS, height: IS, 'class': 'pix', preserveAspectRatio: 'none'});
  el('rect', {x: IX, y: IY, width: IS, height: IS, 'class': 'frame'});
  // the alpha-bar plot
  var X0 = 48, X1 = 340, YT = 176, YB = 290;
  function px(t){ return X0 + 10 + t / T * (X1 - X0 - 10); } function py(v){ return YB - v * (YB - YT); }
  el('line', {x1: X0, y1: YT, x2: X0, y2: YB, 'class': 'axis'}); el('line', {x1: X0, y1: YB, x2: X1, y2: YB, 'class': 'axis'});
  el('text', {x: X0 - 6, y: YT + 5, 'class': 'tm end'}, '1'); el('text', {x: X0 - 6, y: YB + 4, 'class': 'tm end'}, '0');
  [0, 500, 1000].forEach(function(v){ el('text', {x: px(v), y: YB + 21, 'class': 'tm mid'}, String(v)); });
  el('text', {x: (X0 + X1) / 2, y: YB + 38, 'class': 'tm mid'}, 'step t');
  el('text', {x: 24, y: (YT + YB) / 2, 'class': 'tm mid', transform: 'rotate(-90 24 ' + (YT + YB) / 2 + ')'}, '\u1fb1, variance share left');
  function path(ab){ var d = ''; for (var t = 0; t <= T; t += 10) d += (t ? ' L' : 'M') + px(t).toFixed(1) + ',' + py(ab[t]).toFixed(1); return d; }
  var pL = el('path', {d: path(abL), 'class': 's-b'}), pC = el('path', {d: path(abC), 'class': 's-o'});
  // legend row above the plot, where the step guide never runs
  var lgL = el('line', {x1: X0, y1: 158, x2: X0 + 18, y2: 158, 'class': 's-b'}), lL = el('text', {x: X0 + 24, y: 162, 'class': 'ts t-b'}, 'linear');
  var lgC = el('line', {x1: X0 + 80, y1: 158, x2: X0 + 98, y2: 158, 'class': 's-o'}), lC = el('text', {x: X0 + 104, y: 162, 'class': 'ts t-o'}, 'cosine');
  var guide = el('line', {x1: 0, y1: YT, x2: 0, y2: YB, 'class': 'guide'});
  var mL = el('circle', {r: 5, 'class': 'dot-b'}), mC = el('circle', {r: 5, 'class': 'mk-t'});
  var slider = document.getElementById('dfT'), val = document.getElementById('dfTVal'), out = document.getElementById('dfToolOut'), live = document.getElementById('dfToolLive');
  var bL = document.getElementById('dfLin'), bC = document.getElementById('dfCos'), sched = 1;
  function f3(v){ return v >= 0.1 ? v.toFixed(3) : v >= 0.001 ? v.toPrecision(3) : v.toExponential(1).replace('e-', '\u00d710\u207b').replace(/\u207b(\d)/, function(m, d){ return '\u207b' + '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079'[+d]; }); }
  function draw(){
    var t = +slider.value, ab = (sched ? abC : abL)[t], a = Math.sqrt(ab), b = Math.sqrt(1 - ab);
    for (var i = 0; i < N; i++){ var v = a * x0[i] + b * eps[i], g = Math.max(0, Math.min(255, Math.round((v + 1) * 127.5))); im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = g; im.data[4 * i + 3] = 255; }
    cx.putImageData(im, 0, 0); img.setAttribute('href', cv.toDataURL());
    var x = px(t); guide.setAttribute('x1', x); guide.setAttribute('x2', x);
    mL.setAttribute('cx', x); mL.setAttribute('cy', py(abL[t])); mC.setAttribute('cx', x); mC.setAttribute('cy', py(abC[t]));
    pL.style.opacity = sched ? 0.45 : 1; pC.style.opacity = sched ? 1 : 0.45; lL.style.opacity = lgL.style.opacity = pL.style.opacity; lC.style.opacity = lgC.style.opacity = pC.style.opacity;
    if (val) val.textContent = t;
    svgRoot.setAttribute('aria-label', 'Top: the handwritten 7 noised to step ' + t + ' with one fixed noise image. Bottom: alpha-bar against the step for the linear and cosine schedules, with a marker at step ' + t + ' on each. The ' + (sched ? 'cosine' : 'linear') + ' schedule is selected and its alpha-bar at step ' + t + ' is ' + (t === 0 ? '1' : f3(ab)) + '.');
    var sentence = 'At step ' + t + ' the ' + (sched ? 'cosine' : 'linear') + ' schedule has alpha-bar at ' + (t === 0 ? '1' : f3(ab)) + '.';
    out.textContent = sentence;
    clearTimeout(draw.liveTimer);
    draw.liveTimer = setTimeout(function(){
      live.textContent = sentence;
    }, 400);
  }
  slider.addEventListener('input', draw);
  bL.addEventListener('click', function(){ sched = 0; bL.classList.add('on'); bC.classList.remove('on'); bL.setAttribute('aria-pressed', 'true'); bC.setAttribute('aria-pressed', 'false'); draw(); });
  bC.addEventListener('click', function(){ sched = 1; bC.classList.add('on'); bL.classList.remove('on'); bC.setAttribute('aria-pressed', 'true'); bL.setAttribute('aria-pressed', 'false'); draw(); });
  draw();

  var wtDemo = document.getElementById('dfTool');
  if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
    var lo = +slider.min || 0, hi = +slider.max || lo, step = +slider.step || 1;
    slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * step));
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    draw();
  };
})();

