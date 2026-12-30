
(function(){
  // Walkthrough: one training step (Figure 8)
  var wsvg = document.getElementById('gansWtSvg');
  if (wsvg) {
    var steps = [
      {on: ['noise'], txt: 'Draw noise <var>\\(z\\)</var> from&nbsp;<var>\\(p_{z}\\)</var>.'},
      {on: ['noise', 'G', 'gen'], txt: 'G turns each <var>\\(z\\)</var> into a digit image.'},
      {on: ['gen', 'real', 'D', 'out'], txt: 'D scores real and generated images and steps up <a href="#d-loss">the value</a>.'},
      {on: ['noise'], txt: 'Draw fresh noise <var>\\(z\\)</var>.'},
      {on: ['noise', 'G', 'gen', 'D', 'out'], frozen: true, txt: 'G steps down <a href="#nonsat">the non-saturating loss</a> through D, with D&#8217;s weights held fixed.'}
    ];
    var k = 0, parts = wsvg.querySelectorAll('.wt-part'), frozen = wsvg.querySelector('.wt-frozen');
    var out = document.getElementById('gansWtOut'), cnt = document.getElementById('gansWtCount');
    var back = document.getElementById('gansWtBack'), next = document.getElementById('gansWtNext');
    function show(){
      var s = steps[k];
      for (var i = 0; i < parts.length; i++){
        var on = s.on.indexOf(parts[i].getAttribute('data-part')) >= 0;
        parts[i].classList.toggle('eq-dim', !on); parts[i].classList.toggle('eq-hl', on);
      }
      frozen.style.display = s.frozen ? '' : 'none';
      var names = {noise: 'noise', G: 'generator', gen: 'generated digit', real: 'real digit', D: 'discriminator', out: 'discriminator output'};
      var lit = s.on.map(function(p){ return names[p]; }).join(', ');
      wsvg.setAttribute('aria-label', 'Step ' + (k + 1) + ' of ' + steps.length + '. Lit boxes: ' + lit + '.' + (s.frozen ? ' Discriminator weights held fixed.' : ''));
      out.innerHTML = s.txt; if (window.siteMath) siteMath.typeset(out); cnt.textContent = 'Step ' + (k + 1) + ' of ' + steps.length;
      back.disabled = k === 0; next.disabled = k === steps.length - 1;
    }
    back.addEventListener('click', function(){ if (k > 0) { k--; show(); } });
    next.addEventListener('click', function(){ if (k < steps.length - 1) { k++; show(); } });
    show();
    var wtWalk = document.getElementById('gansWt');
    if (wtWalk) wtWalk.wtStep = function (ordinal) {
      k = Math.max(0, Math.min(steps.length - 1, ordinal | 0));
      show();
    };
  }

  // Tool: a 1-D GAN on one pixel (Figure 9)
  var svg = document.getElementById('gansToySvg');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg', S = 0.15, MD = 0.5, R1 = (1 / (S * S));
  var out2 = document.getElementById('gansToyOut');
  var live2 = document.getElementById('gansToyLive');
  function announce(){ if (live2) { live2.setAttribute('aria-live', 'polite'); live2.textContent = out2.textContent; } }
  var annT = null;
  function announceSoon(){ if (annT) clearTimeout(annT); annT = setTimeout(announce, 300); }
  function halt(){ var was = !!anim; stopTrain(); note = was ? 'Training stopped.' : ''; }
  var bTrain = document.getElementById('gansTrain'), bReset = document.getElementById('gansReset');
  var bMM = document.getElementById('gansMM'), bNS = document.getElementById('gansNS');
  function invPhi(p){
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00],
        b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01],
        c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00],
        d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00], q, r;
    if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
    if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
    q = p - 0.5; r = q * q; return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5]) * q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); }
  var ZS = []; for (var i = 0; i < 200; i++) ZS.push(invPhi((i + 0.5) / 200));
  function sig(t){ return t >= 0 ? 1 / (1 + Math.exp(-t)) : Math.exp(t) / (1 + Math.exp(t)); }
  // slope of the generator loss with respect to the bump's mean, D held at D* for the current bump
  function slope(mu, kind){
    var rp = (MD - mu) * R1, acc = 0;
    for (var j = 0; j < ZS.length; j++){
      var x = mu + S * ZS[j], r = ((x - mu) * (x - mu) - (x - MD) * (x - MD)) / (2 * S * S), D = sig(r);
      acc += kind === 'mm' ? -D : -(1 - D);
    }
    return acc / ZS.length * rp;
  }
  var X0 = 30, X1 = 340, YD0 = 112, YD1 = 52, YB = 262, BH = 92;
  function sx(x){ return X0 + (x + 1) / 2 * (X1 - X0); }
  function ix(px){ return (px - X0) / (X1 - X0) * 2 - 1; }
  function pdf(x, m){ return Math.exp(-0.5 * ((x - m) / S) * ((x - m) / S)); }
  function el(tag, at, txt, par){ var e = document.createElementNS(NS, tag); for (var q in at) e.setAttribute(q, at[q]); if (txt != null) e.textContent = txt; (par || svg).appendChild(e); return e; }
  el('text', {x: 8, y: 16, 'class': 'tm'}, 'D held at its best bumps.');
  [1, 0.5, 0].forEach(function(v){ var y = YD0 + v * (YD1 - YD0); el('line', {x1: X0, y1: y, x2: X1, y2: y, 'class': 'grid'}); });
  el('text', {x: X0 + 2, y: YD1 - 8, 'class': 'tb t-p'}, 'D*, best discriminator');
  // D axis labels left of the plot, where the D* curve never runs
  el('text', {x: X0 - 6, y: YD1 + 4, 'class': 'tm end'}, '1');
  el('text', {x: X0 - 6, y: YD0 + 4, 'class': 'tm end'}, '0');
  el('text', {x: X0 - 6, y: (YD0 + YD1) / 2 + 4, 'class': 'tm end'}, '0.5');
  el('text', {x: 14, y: (YB + YB - BH) / 2, 'class': 'ts mid', transform: 'rotate(-90 14 ' + ((YB + YB - BH) / 2) + ')'}, 'density');
  el('line', {x1: X0, y1: YB, x2: X1, y2: YB, 'class': 'axis'});
  [-1, -0.5, 0, 0.5, 1].forEach(function(v){ el('text', {x: sx(v), y: YB + 16, 'class': 'ts mid'}, v < 0 ? '\u2212' + Math.abs(v) : String(v)); });
  el('text', {x: (X0 + X1) / 2, y: YB + 34, 'class': 'ts mid'}, 'one pixel\u2019s brightness');
  function bump(m){ var d = 'M' + sx(-1) + ',' + YB; for (var t = 0; t <= 200; t++){ var x = -1 + t / 100; d += ' L' + sx(x).toFixed(1) + ',' + (YB - BH * pdf(x, m)).toFixed(1); } return d + ' L' + sx(1) + ',' + YB + ' Z'; }
  el('path', {d: bump(MD), 'class': 'c-grey', style: 'opacity:.45'});
  el('text', {x: sx(MD) + 30, y: YB - BH + 12, 'class': 'tb'}, 'data');
  var dcurve = el('path', {'class': 's-p'});
  var gb = el('path', {'class': 'c-o', style: 'opacity:.55'});
  var gl = el('text', {'class': 'tb t-o mid'}, 'G');
  var arr = el('line', {'class': 'arr-o'}), ah = el('polygon', {'class': 'head-o'});
  var hit = el('path', {'class': 'hit'});
  var handleHit = el('circle', {r: 27, 'class': 'hit-handle'});
  var handle = el('circle', {r: 13, 'class': 'dot', tabindex: 0, role: 'slider', 'aria-label': 'Generator bump position', 'aria-valuemin': -0.55, 'aria-valuemax': 0.55});
  var mu = -0.5, kind = 'ns', anim = null, LO = -0.55, HI = 0.55, note = '';
  function clampMu(v){ return Math.max(LO, Math.min(HI, v)); }
  function draw(){
    var d = 'M';
    for (var t = 0; t <= 200; t++){ var x = -1 + t / 100, pd = pdf(x, MD), pg = pdf(x, mu), ds = pd / (pd + pg + 1e-300); d += (t ? ' L' : '') + sx(x).toFixed(1) + ',' + (YD0 + ds * (YD1 - YD0)).toFixed(1); }
    dcurve.setAttribute('d', d);
    gb.setAttribute('d', bump(mu)); hit.setAttribute('d', bump(mu));
    var px = sx(mu), py = YB - BH - 14;
    handle.setAttribute('cx', px); handle.setAttribute('cy', YB - BH); handle.setAttribute('aria-valuenow', mu.toFixed(2));
    handleHit.setAttribute('cx', px); handleHit.setAttribute('cy', YB - BH);
    handle.setAttribute('aria-valuetext', 'generator bump at ' + mu.toFixed(2) + ', data bump at 0.50');
    gl.setAttribute('x', px); gl.setAttribute('y', YB - BH - 26);
    var s = slope(mu, kind), len = Math.max(26, Math.min(120, Math.abs(s) * 2.4)), dir = s < 0 ? 1 : -1;
    if (Math.abs(s) * 2.4 < 1.5) { arr.style.display = 'none'; ah.style.display = 'none'; }
    else {
      arr.style.display = ''; ah.style.display = '';
      var ex = px + 18 * dir + dir * len;
      arr.setAttribute('x1', px + 16 * dir); arr.setAttribute('y1', py + 40); arr.setAttribute('x2', ex - dir * 10); arr.setAttribute('y2', py + 40);
      ah.setAttribute('points', ex + ',' + (py + 40) + ' ' + (ex - dir * 12) + ',' + (py + 33.5) + ' ' + (ex - dir * 12) + ',' + (py + 46.5));
    }
    var a = Math.abs(s);
    var strength = Math.abs(mu - MD) < 1e-9 ? 'gone, because the bump covers the data and the discriminator can only guess' : Math.abs(mu - MD) < 0.02 ? 'nearly gone, because the bump nearly covers the data' : (a > 5 ? 'strong' : a > 0.5 ? 'weak' : 'nearly zero');
    out2.textContent = 'Generator bump at ' + mu.toFixed(2) + '. Its gradient toward the data is ' + strength + '.' + (note ? ' ' + note : '');
    svg.setAttribute('aria-label', 'One pixel brightness from minus 1 to 1. The grey data bump sits at 0.50. The orange generator bump sits at ' + mu.toFixed(2) + ' and can be dragged or moved with the keyboard. Above them the best discriminator D star is drawn. The chosen generator loss is ' + (kind === 'mm' ? 'minimax' : 'non-saturating') + ' and its gradient toward the data is ' + strength + '.' + (note ? ' ' + note : ''));
  }
  function stopTrain(){
    if (anim) clearTimeout(anim);
    anim = null; bTrain.textContent = 'Train';
  }
  function stepOnce(){
    var move = -0.005 * slope(mu, kind);
    move = Math.max(-0.02, Math.min(0.02, move));
    mu = clampMu(mu + move);
    return Math.abs(move);
  }
  function train(){
    if (anim) { stopTrain(); note = 'Training stopped.'; draw(); announce(); return; }
    note = '';
    var start = mu, n = 0, moved = 0;
    function finish(){
      anim = null; bTrain.textContent = 'Train';
      if (Math.abs(mu - MD) < 0.005) { mu = MD; note = 'Train finished: the bump covers the data.'; }
      else note = 'Train gave up: the gradient is too weak to move the bump to the data. Switch to the non-saturating loss or drag the bump closer.';
      draw(); announce();
    }
    function oneStep(){
      moved += stepOnce(); n++;
      if (Math.abs(mu - MD) < 0.005 || n >= 400) { finish(); return true; }
      if (n >= 25 && Math.abs(mu - start) < 0.01) { finish(); return true; }
      return false;
    }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      while (!oneStep()) {}
      return;
    }
    bTrain.textContent = 'Stop'; if (live2) live2.setAttribute('aria-live', 'off');
    (function frame(){
      if (oneStep()) return;
      draw(); if (live2) live2.textContent = out2.textContent;
      anim = setTimeout(frame, 100);
    })();
  }
  bTrain.addEventListener('click', train);
  bReset.addEventListener('click', function(){ stopTrain(); note = ''; mu = -0.5; setKind('ns'); announce(); });
  function setKind(k){
    kind = k; var was = !!anim; if (was) stopTrain(); note = was ? 'Training stopped.' : ''; bMM.classList.toggle('on', k === 'mm'); bNS.classList.toggle('on', k === 'ns');
    bMM.setAttribute('aria-pressed', k === 'mm'); bNS.setAttribute('aria-pressed', k === 'ns');
    draw(); announce();
  }
  bMM.addEventListener('click', function(){ setKind('mm'); });
  bNS.addEventListener('click', function(){ setKind('ns'); });
  function toX(ev){ var r = svg.getBoundingClientRect(); return ix((ev.clientX - r.left) / r.width * 360); }
  var dragging = false;
  function down(ev){ halt(); dragging = true; svg.setPointerCapture && svg.setPointerCapture(ev.pointerId); mu = clampMu(toX(ev)); draw(); announceSoon(); ev.preventDefault(); }
  hit.addEventListener('pointerdown', down); handle.addEventListener('pointerdown', down); handleHit.addEventListener('pointerdown', down);
  svg.addEventListener('pointermove', function(ev){ if (!dragging) return; mu = clampMu(toX(ev)); draw(); announceSoon(); });
  function up(){ if (!dragging) return; dragging = false; announce(); }
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  handle.addEventListener('keydown', function(ev){
    var st = ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -0.05
      : ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 0.05
      : ev.key === 'PageDown' ? -0.25
      : ev.key === 'PageUp' ? 0.25 : 0;
    if (ev.key === 'Home') { ev.preventDefault(); halt(); mu = LO; draw(); announce(); return; }
    if (ev.key === 'End') { ev.preventDefault(); halt(); mu = HI; draw(); announce(); return; }
    if (!st) return; ev.preventDefault(); halt();
    mu = clampMu(Math.round((mu + st) * 100) / 100); draw(); announce();
  });
  setKind('ns');

  var wtToy = document.getElementById('gansToy');
  if (wtToy) wtToy.wtStep = function (ordinal) {
    var n = Math.max(0, ordinal | 0);
    mu = clampMu(LO + Math.min(n, 22) * 0.05);
    draw();
  };
})();

