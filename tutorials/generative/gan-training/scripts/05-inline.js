
(function(){
  // Walkthrough: one WGAN-GP iteration (Figure 7), after its equation card
  var wsvg = document.getElementById('gtWtSvg');
  if (wsvg) {
    var steps = [
      {on: ['real', 'gen'], txt: 'Start with a real batch and a generated batch.', aria: 'Step 1 of 6. The ring of 8 modes, with one real dot on a mode and one generated dot inside the ring.'},
      {on: ['real', 'gen', 'xhat'], txt: 'Pick a mix point at random on the line between a real and a generated sample.', aria: 'Step 2 of 6. The mix point appears on the line between the real and generated dots.'},
      {on: ['real', 'gen', 'xhat', 'slope', 'critic'], txt: 'Score both batches, and measure the critic slope at the mix point.', aria: 'Step 3 of 6. An arrow shows the critic slope at the mix point, and the critic box lights up.'},
      {on: ['xhat', 'slope', 'critic'], txt: 'Take one critic step on the score gap plus the slope penalty.', aria: 'Step 4 of 6. The critic takes one step on the score gap plus the slope penalty.'},
      {on: ['critic', 'loop'], txt: 'Repeat the critic part until five critic steps have run in total.', aria: 'Step 5 of 6. The critic part repeats until five critic steps have run in total.'},
      {on: ['gen', 'G'], txt: 'Take one generator step, raising the critic score on generated samples.', aria: 'Step 6 of 6. The generator takes one step, moving its sample toward the real mode.'}
    ];
    var k = 0, parts = wsvg.querySelectorAll('.wt-part');
    var out = document.getElementById('gtWtOut'), cnt = document.getElementById('gtWtCount');
    var back = document.getElementById('gtWtBack'), next = document.getElementById('gtWtNext');
    var introAt = {real: 0, gen: 0, xhat: 1, slope: 2, critic: 2, loop: 4, G: 5};
    function show(){
      var s = steps[k], i;
      for (i = 0; i < parts.length; i++){
        var name = parts[i].getAttribute('data-part');
        var on = s.on.indexOf(name) >= 0;
        var seen = introAt[name] <= k;
        parts[i].style.visibility = seen ? '' : 'hidden';
        parts[i].classList.toggle('eq-dim', seen && !on); parts[i].classList.toggle('eq-hl', on);
      }
      out.innerHTML = s.txt; wsvg.setAttribute('aria-label', s.aria); if (window.siteMath) siteMath.typeset(out); cnt.textContent = 'Step ' + (k + 1) + ' of ' + steps.length;
      back.disabled = k === 0; next.disabled = k === steps.length - 1;
    }
    back.addEventListener('click', function(){ if (k > 0) { k--; show(); } });
    next.addEventListener('click', function(){ if (k < steps.length - 1) { k++; show(); } });
    show();
    var wtWalk = document.getElementById('gtWt');
    if (wtWalk) wtWalk.wtStep = function (ordinal) {
      k = Math.max(0, Math.min(steps.length - 1, ordinal | 0));
      show();
    };
  }

  // Tool: the 8-mode ring, recorded seeded runs of both judges (Figure 8)
  var svg = document.getElementById('gtRingSvg'), rec = document.getElementById('ring-rec');
  if (!svg || !rec) return;
  var T = {t0: performance.now()};
  var bin = atob(rec.textContent.trim()), n = bin.length, buf = new Uint8Array(n);
  for (var i = 0; i < n; i++) buf[i] = bin.charCodeAt(i);
  var dv = new DataView(buf.buffer);
  var magic = String.fromCharCode(buf[0], buf[1], buf[2], buf[3]);
  var NST = dv.getUint16(6, true), STRIDE = dv.getUint16(8, true), SIDE = dv.getUint16(10, true),
      NS = dv.getUint16(12, true), NCRIT = dv.getUint16(14, true);
  var PER = NS * 2 + SIDE * SIDE + 8 + 16;
  T.decodeMs = performance.now() - T.t0;
  if (magic !== 'RING' || n !== 16 + PER * NST * NCRIT) { svg.textContent = ''; return; }

  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, a, txt){ var e = document.createElementNS(SVGNS, tag); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; }
  // ring panel: [-3, 3] square, 40 px per unit, centre (180, 150); the frame sits 6 px outside the square so edge samples stay inside it
  var X0 = 60, Y0 = 30, U = 40, CX = 180, CY = 150, FM = 6;
  var cell = 240 / SIDE, cells = [];
  for (var r = 0; r < SIDE; r++) for (var c = 0; c < SIDE; c++) {
    // grid row r is the y index from -3 upward, so it is drawn from the bottom
    cells.push(el('rect', {x: (X0 + c * cell).toFixed(1), y: (Y0 + (SIDE - 1 - r) * cell).toFixed(1), width: cell.toFixed(1), height: cell.toFixed(1), 'class': 'c-p', style: 'opacity:0'}));
  }
  el('rect', {x: X0 - FM, y: Y0 - FM, width: 240 + 2 * FM, height: 240 + 2 * FM, 'class': 'frame'});
  for (var m = 0; m < 8; m++) {
    var a = 2 * Math.PI * m / 8, mx = CX + 2 * U * Math.cos(a), my = CY - 2 * U * Math.sin(a);
    el('circle', {cx: mx.toFixed(1), cy: my.toFixed(1), r: (0.3 * U).toFixed(1), 'class': 'guide'});
    // mode labels sit outside the frame like tick labels, in line with their mode, where no sample is drawn
    var lx, ly, an = 'mid';
    if (m === 0) { lx = X0 + 240 + FM + 6; ly = my + 5; an = 'start'; }
    else if (m === 4) { lx = X0 - FM - 6; ly = my + 5; an = 'end'; }
    else if (m < 4) { lx = mx; ly = Y0 - FM - 6; }
    else { lx = mx; ly = Y0 + 240 + FM + 17; }
    el('text', {x: lx.toFixed(1), y: ly.toFixed(1), 'class': 'tb ' + an}, String(m));
  }
  var dots = [];
  for (var s = 0; s < NS; s++) dots.push(el('circle', {cx: 0, cy: 0, r: 1.7, 'class': 'c-o'}));
  el('text', {x: 180, y: 314, 'class': 'tm mid'}, 'darker means scored more real');
  el('circle', {cx: 48, cy: 326, r: 2.6, 'class': 'ring-off'});
  el('text', {x: 56, y: 330, 'class': 'tm'}, 'a sample beyond the square, drawn at its edge');
  // bars panel
  var BB = 448, BH = 70, BMAX = 250, bars = [], vals = [];
  el('text', {x: 8, y: 352, 'class': 'tm'}, 'samples near each mode, bars in mode order 0 to 7');
  el('line', {x1: 30, y1: BB, x2: 340, y2: BB, 'class': 'axis'});
  el('line', {x1: 30, y1: BB - 10 / BMAX * BH, x2: 340, y2: BB - 10 / BMAX * BH, 'class': 'guide'});
  for (m = 0; m < 8; m++) {
    var bx = 42 + m * 38;
    bars.push(el('rect', {x: bx, y: BB, width: 26, height: 0, 'class': 'c-b'}));
    vals.push(el('text', {x: bx + 13, y: BB - 12, 'class': 'tm mid halo'}, ''));
    el('text', {x: bx + 13, y: BB + 18, 'class': 'tb mid'}, String(m));
  }
  el('text', {x: 24, y: BB + 4, 'class': 'tm end'}, '0');
  el('text', {x: 24, y: BB - 125 / BMAX * BH + 4, 'class': 'tm end'}, '125');
  el('text', {x: 24, y: BB - BH + 4, 'class': 'tm end'}, '250');
  el('line', {x1: 30, y1: BB - 125 / BMAX * BH, x2: 340, y2: BB - 125 / BMAX * BH, 'class': 'guide'});
  el('text', {x: 344, y: BB - 10 / BMAX * BH + 4, 'class': 'tm'}, '10');
  el('text', {x: 8, y: 508, 'class': 'tm'}, '512 samples at each step. A mode counts as covered');
  el('text', {x: 8, y: 526, 'class': 'tm'}, 'at 10 or more samples near it, the dashed line.');
  el('text', {x: 8, y: 544, 'class': 'tm'}, 'Bars need not add to 512: the rest sit near no mode.');

  var slider = document.getElementById('gtStep'), sv = document.getElementById('gtStepVal');
  var bG = document.getElementById('gtJudgeGan'), bW = document.getElementById('gtJudgeWgp');
  var ins = document.getElementById('gtRingIns'), l1 = document.getElementById('gtRingL1');
  var live = document.getElementById('gtRingLive'), liveTimer = null, liveReady = false;
  var judge = 0;
  function insText(step, covered){
    var who = judge === 0 ? 'the plain GAN' : 'WGAN-GP';
    var tail = covered === 8 ? ', so every mode is covered.' : ', so some modes are not covered.';
    return 'At step ' + fmt(step) + ' ' + who + ' covers ' + covered + ' of 8 modes' + tail;
  }
  var NAME = ['Plain GAN', 'WGAN-GP'];
  function fmt(v){ return v.toLocaleString('en-US'); }
  function draw(){
    var t1 = performance.now();
    var idx = Math.round(+slider.value / STRIDE), off = 16 + (judge * NST + idx) * PER, i2;
    for (i2 = 0; i2 < NS; i2++) {
      var bx0 = buf[off + 2 * i2], by0 = buf[off + 2 * i2 + 1], x = bx0 / 255 * 6 - 3, y = by0 / 255 * 6 - 3;
      // the recording clamps samples to the [-3, 3] square; a clamped one is drawn as a hollow ring on the square's edge, inside the frame margin
      var outside = bx0 === 0 || bx0 === 255 || by0 === 0 || by0 === 255, lim = 3;
      if (outside) { x = Math.max(-lim, Math.min(lim, x)); y = Math.max(-lim, Math.min(lim, y)); }
      dots[i2].setAttribute('class', outside ? 'ring-off' : 'c-o'); dots[i2].setAttribute('r', outside ? 2.6 : 1.7);
      dots[i2].setAttribute('cx', (CX + x * U).toFixed(1)); dots[i2].setAttribute('cy', (CY - y * U).toFixed(1));
    }
    var mo = off + NS * 2;
    for (i2 = 0; i2 < SIDE * SIDE; i2++) cells[i2].style.opacity = (buf[mo + i2] / 255 * 0.6).toFixed(3);
    var bo = mo + SIDE * SIDE + 8, covered = 0, barSum = 0;
    for (i2 = 0; i2 < 8; i2++) {
      var v = dv.getUint16(bo + 2 * i2, true), h = Math.min(v, BMAX) / BMAX * BH;
      if (v >= 10) covered++; barSum += v;
      bars[i2].setAttribute('y', (BB - h).toFixed(1)); bars[i2].setAttribute('height', h.toFixed(1));
      vals[i2].setAttribute('y', (BB - Math.max(h, 10 / BMAX * BH) - 8).toFixed(1)); vals[i2].textContent = String(v);
    }
    var step = idx * STRIDE;
    if (sv) sv.textContent = fmt(step);
    slider.setAttribute('aria-valuetext', 'Step ' + fmt(step) + ' of 3,000. ' + (judge === 0 ? 'Plain GAN' : 'WGAN-GP') + ' covers ' + covered + ' of 8 modes.');
    svg.setAttribute('aria-label', 'The 8-mode ring at step ' + fmt(step) + ' with the ' + (judge === 0 ? 'plain GAN' : 'WGAN-GP') + ' judge. Modes are labelled 0 to 7 around the frame and 512 generated samples are dots over the judge shading. Below, 8 bars in mode order 0 to 7 count samples near each mode on a scale to 250, with a dashed coverage line at 10. The judge covers ' + covered + ' of 8 modes. The bars add to ' + barSum + ' of 512 samples; the other ' + (512 - barSum) + ' sit near no mode.');
    l1.textContent = 'The ' + (judge === 0 ? 'plain GAN' : 'WGAN-GP') + ' covers ' + covered + ' of 8 modes, from seed 0 (its fixed random starting numbers).';
    if (live && liveReady) { clearTimeout(liveTimer); var settled = insText(step, covered); liveTimer = setTimeout(function(){ live.textContent = settled; }, 600); }
    ins.textContent = insText(step, covered);
    bG.classList.toggle('on', judge === 0); bW.classList.toggle('on', judge === 1);
    bG.setAttribute('aria-pressed', judge === 0); bW.setAttribute('aria-pressed', judge === 1);
    T.drawMs = performance.now() - t1;
  }
  slider.addEventListener('input', function(){ liveReady = true; draw(); });
  bG.addEventListener('click', function(){ judge = 0; liveReady = true; draw(); });
  bW.addEventListener('click', function(){ judge = 1; liveReady = true; draw(); });
  draw();
  T.firstDrawMs = T.drawMs;
  window.__gtRingTiming = T;

  var wtRing = document.getElementById('gtRing');
  if (wtRing && slider) wtRing.wtStep = function (ordinal) {
    var lo = +slider.min || 0, hi = +slider.max || lo, step = +slider.step || 1;
    slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * step));
    draw();
  };
})();

