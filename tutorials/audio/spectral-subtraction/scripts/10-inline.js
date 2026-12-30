

/* draws noisy (top) and processed (bottom) spectrograms with shared axes; returns nothing */
function c2TwoSpecs(cv, top, bottom, refDb, labels, floorDb) {
  var fl = floorDb || -35;
  var c = C2P.fit(cv, 360), ctx = c.ctx, l = 44, r = 6, ph = 140;
  ctx.clearRect(0, 0, c.w, c.h);
  var b1 = { x0: l, y0: 18, x1: c.w - r, y1: 18 + ph }, b2 = { x0: l, y0: 18 + ph + 26, x1: c.w - r, y1: 18 + 2 * ph + 26 };
  C2P.spectrogram(ctx, b1, top, refDb, fl);
  C2P.spectrogram(ctx, b2, bottom, refDb, fl);
  ctx.save(); ctx.fillStyle = '#2c3e50'; ctx.font = '12px sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  ctx.fillText(labels[0], l, b1.y0 - 3); ctx.fillText(labels[1], l, b2.y0 - 3); fw3Mark(ctx, 1, l + ctx.measureText(labels[0]).width + 14, b1.y0 - 10); fw3Mark(ctx, 2, l + ctx.measureText(labels[1]).width + 14, b2.y0 - 10);
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  [b1, b2].forEach(function (b) { [0, 2, 4].forEach(function (f) { ctx.fillText(f ? f + 'k' : '0', b.x0 - 4, C2P.sy(b, f, 0, 4)); }); });
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  [0, 0.25, 0.5, 0.75, 1].forEach(function (t) { ctx.fillText(String(t), C2P.sx(b2, t, 0, 1), b2.y1 + 4); });
  ctx.fillText('time (s)', (b2.x0 + b2.x1) / 2, b2.y1 + 18);
  ctx.save(); ctx.translate(11, (b1.y0 + b2.y1) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('frequency (Hz)', 0, -6); ctx.restore();
  ctx.restore();
}

(function () {
  var sig = C2.dnSignals(), Y2 = C2.stftPower(sig.y), S2 = C2.stftPower(sig.s), PD = C2.noisePSD(Y2), refDb = -1e9;
  Y2.forEach(function (row) { row.forEach(function (v) { refDb = Math.max(refDb, C2.db(v)); }); });
  /* ---- T1: all 21 states on load ---- */
  var alphas = [1, 1.5, 2, 2.5, 3, 3.5, 4], betas = [0, 0.01, 0.1], cache = {};
  alphas.forEach(function (a) { betas.forEach(function (b) { cache[a + '|' + b] = C2.subtract(Y2, PD, a, b); }); });
  var aS = document.getElementById('ssA'), cv = document.getElementById('ssCv'), key = document.getElementById('ssKey'), beta = 0;
  var bBtns = document.querySelectorAll('#ssB button');
  function drawT1() {
    var a = +aS.value;
    /* key floor at -45 dB: the beta = 0.01 floor sits near -39 dB, so a -35 dB key would hide it */
    c2TwoSpecs(cv, Y2, cache[a + '|' + beta], refDb, ['noisy', 'after subtraction'], -45);
    C2P.key(key, -45);
  }
  aS.addEventListener('input', drawT1);
  Array.prototype.forEach.call(bBtns, function (btn) {
    btn.addEventListener('click', function () {
      beta = +btn.getAttribute('data-b');
      Array.prototype.forEach.call(bBtns, function (x) { x.classList.toggle('on', x === btn); });
      drawT1();
    });
  });
  /* ---- W1: one frame, five steps ---- */
  var M = 21, A = 2, B = 0.01, y2 = Y2[M], s2 = S2[M], K = y2.length;
  var sub = [], fl = [], k; for (k = 0; k < K; k++) { sub.push(y2[k] - A * PD[k]); fl.push(Math.max(y2[k] - A * PD[k], B * PD[k])); }
  var names = ['noisy', 'noise', 'subtract', 'floor', 'rebuild'];
  var texts = [
    'One noisy frame in the first syllable, with two tone peaks <span class="mk" aria-label="marker 1">1</span><span class="mk" aria-label="marker 2">2</span> on a ragged noise floor.',
    'The noise estimate <var>\\(P_{D}\\)</var>, learned in the pauses, runs through the ragged floor.',
    'Subtracting <var>\\(\\alpha P_{D}\\)</var> barely moves the peaks, and most noise bins drop below zero (red ticks).',
    'Bins under the floor <var>\\(\\beta P_{D}\\)</var> are lifted to it; a few noise bins survive.',
    'Rebuilt with the noisy angle, the cleaned frame sits against the clean speech (dark, dashed).'
  ];
  var eqMap = [[3, ['Y']], [4, ['PD']], [0, ['S', 'Y', 'PD']], [1, ['S', 'fl']], [2, ['S', 'Y']]];   /* fix wave 11: the subtraction card shows from step 3 */
  var step = 0, timer = null, wcv = document.getElementById('ssWCv'), wtx = document.getElementById('ssWText'), dots = document.getElementById('ssDots');
  for (k = 0; k < 5; k++) { (function (i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = String(i + 1); b.setAttribute('aria-label', 'Go to step ' + (i + 1)); b.addEventListener('click', function () { stop(); go(i); }); dots.appendChild(b); })(k); }   /* fix wave 2: numbered step dots, the series stepper style */
  var YLO = -35, YHI = 22;
  function drawW() {
    var c = C2P.fit(wcv, 290), ctx = c.ctx; ctx.clearRect(0, 0, c.w, c.h);
    var bw = (c.w - 8) / 5;
    /* fix wave 13: columns sized from each label's bold width, so the bold active label always keeps at least
       10 px to its neighbours; equal columns when they already give that room, else equal gaps between labels */
    ctx.save(); ctx.font = '700 12px sans-serif';
    var lw13 = names.map(function (n, i) { return ctx.measureText((i + 1) + ' ' + n).width; }); ctx.restore();
    var col13 = [], x13 = 4;
    if (lw13.every(function (w) { return bw - w >= 10; })) names.forEach(function (n, i) { col13.push([4 + i * bw, bw]); });
    else {
      /* first label flush left, last flush right, the room left over split into the four gaps; each bar runs from
         the midpoint of one gap to the next */
      var gap13 = (c.w - 12 - lw13.reduce(function (a, b) { return a + b; }, 0)) / 4, L13 = []; x13 = 6;   /* labels start and end over the bars (6 px in) */
      lw13.forEach(function (w) { L13.push(x13); x13 += w + gap13; });
      lw13.forEach(function (w, i) { var a = i ? L13[i] - gap13 / 2 : 4, b = i < 4 ? L13[i] + w + gap13 / 2 : c.w - 4; col13.push([a, b - a, L13[i] + w / 2]); });
    }
    names.forEach(function (n, i) {
      /* a progress strip, not buttons: plain labels, a bar under the current step */
      ctx.save();
      ctx.fillStyle = i <= step ? '#1f618d' : '#d5dbdf'; ctx.fillRect(col13[i][0] + 2, 28, col13[i][1] - 4, i === step ? 5 : 3);
      ctx.fillStyle = i === step ? '#1f618d' : '#5f6b6d'; ctx.font = (i === step ? '700 ' : '400 ') + '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((i + 1) + ' ' + n, col13[i].length > 2 ? col13[i][2] : col13[i][0] + col13[i][1] / 2, 15); ctx.restore();
    });
    var items = step < 4 ? [{ label: 'noisy', color: '#1f618d' }] : [];
    if (step >= 1 && step < 4) items.push({ label: step === 1 ? 'noise estimate' : '2\u00d7noise', color: '#a04000', dash: [6, 4] });
    if (step === 3) items.push({ label: 'floor', color: '#7d3c98', dash: [2, 3] });
    if (step >= 2) items.push({ label: 'cleaned', color: '#0e6b59' });
    if (step === 4) items.push({ label: 'clean speech', color: '#2c3e50', dash: [5, 3] });
    C2P.legend(ctx, items, 8, 46, c.w - 6, true);
    var b = { x0: 40, y0: 86, x1: c.w - 8, y1: c.h - 40 };
    var xt = [0, 1000, 2000, 3000, 4000].map(function (f) { return { px: C2P.sx(b, f, 0, 4000), label: f ? (f / 1000) + 'k' : '0' }; });
    var yt = [-30, -15, 0, 15].map(function (v) { return { px: C2P.sy(b, v, YLO, YHI), label: v < 0 ? '\u2212' + (-v) : String(v) }; });
    C2P.axes(ctx, b, xt, yt, 'frequency (Hz)', 'dB');
    function tr(arr, color, w, dash, alpha) {
      var xs = [], ys = [];
      for (var q = 0; q < K; q++) { xs.push(C2P.sx(b, q * 8000 / 256, 0, 4000)); ys.push(C2P.sy(b, Math.max(YLO, Math.min(YHI, C2.db(Math.max(arr[q], 1e-12)))), YLO, YHI)); }
      C2P.line(ctx, xs, ys, color, w, dash, alpha);
    }
    var fade = function (s) { return step === s ? 1 : 0.3; };
    if (step < 4) tr(y2, '#1f618d', 1.6, null, step <= 2 ? (step === 0 ? 1 : 0.55) : 0.25);
    if (step >= 1 && step < 4) tr(PD.map(function (v) { return A * v / (step === 1 ? A : 1); }), '#a04000', 2, [6, 4], fade(1) > 0.5 || step === 2 ? 1 : 0.35);
    if (step === 2) {
      ctx.save(); ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
      for (var q = 0; q < K; q++) if (sub[q] < 0) { var px = C2P.sx(b, q * 8000 / 256, 0, 4000); ctx.beginPath(); ctx.moveTo(px, b.y1 - 1); ctx.lineTo(px, b.y1 - 9); ctx.stroke(); }
      ctx.restore();
      tr(sub.map(function (v) { return Math.max(v, 1e-12); }), '#0e6b59', 1.6, null, 0.9);
    }
    if (step === 3) tr(PD.map(function (v) { return B * v; }), '#7d3c98', 2, [2, 3], 1);
    [[1, 16], [2, 48]].forEach(function (m) { fw3Mark(ctx, m[0], C2P.sx(b, m[1] * 8000 / 256, 0, 4000) + 14, C2P.sy(b, Math.min(YHI, C2.db(y2[m[1]])), YLO, YHI) - 6); });
    if (step >= 3) tr(fl, '#0e6b59', 2, null, 1);
    if (step === 4) tr(s2, '#2c3e50', 1.8, [5, 3], 1);
    wtx.innerHTML = texts[step]; if (window.siteMath) siteMath.typeset(wtx);
    document.getElementById('ssPrev').disabled = step === 0; document.getElementById('ssNext').disabled = step === 4;
    Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === step); d.setAttribute('aria-current', i === step ? 'true' : 'false'); });
    var lines = document.querySelectorAll('#ssE2 .eq-line, #ssE2 .eq-why');
    Array.prototype.forEach.call(lines, function (el) { el.classList.toggle('eq-active', +el.getAttribute('data-eqline') === eqMap[step][0]); });
    Array.prototype.forEach.call(document.querySelectorAll('#ssE2 .eqt'), function (el) { var kd = el.querySelector('[data-k]'), kk = kd ? kd.getAttribute('data-k') : el.getAttribute('data-k'); el.classList.toggle('eqt-active', eqMap[step][1].indexOf(kk) >= 0); });
  }
  function go(s) { step = Math.max(0, Math.min(4, s)); drawW(); }
  function holdHeight() {   /* keep the card and text at their tallest step so the tool never jumps */
    var card = document.getElementById('ssE2'), keep = step, h = 0, t = 0, s;
    card.style.minHeight = ''; wtx.style.minHeight = '';
    for (s = 0; s < 5; s++) { step = s; drawW(); h = Math.max(h, card.offsetHeight); t = Math.max(t, wtx.offsetHeight); }
    step = keep; drawW(); card.style.minHeight = h + 'px'; wtx.style.minHeight = t + 'px';
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } document.getElementById('ssPlay').textContent = 'Play'; }
  document.getElementById('ssPrev').addEventListener('click', function () { stop(); go(step - 1); });
  document.getElementById('ssNext').addEventListener('click', function () { stop(); go(step + 1); });
  document.getElementById('ssReset').addEventListener('click', function () { stop(); go(0); });
  document.getElementById('ssPlay').addEventListener('click', function () {
    if (timer) { stop(); return; }
    if (step === 4) go(0);
    this.textContent = 'Pause';
    timer = setInterval(function () { if (step >= 4) { stop(); return; } go(step + 1); if (step >= 4) stop(); }, 2400);
  });
  window.addEventListener('resize', function () { drawT1(); holdHeight(); });
  drawT1(); holdHeight();
  document.addEventListener('sitemath:ready', function () { holdHeight(); });   /* P88: re-measure and re-highlight once KaTeX has rendered */
  var wtT1 = document.getElementById('ssT1');
  if (wtT1 && aS) wtT1.wtStep = function (ordinal) {
    var lo = +aS.min || 1, hi = +aS.max || lo, stepN = +aS.step || 0.5;
    aS.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    drawT1();
  };
  var wtW = document.getElementById('ssW1');
  if (wtW) wtW.wtStep = function (ordinal) { stop(); go(ordinal | 0); };
})();

