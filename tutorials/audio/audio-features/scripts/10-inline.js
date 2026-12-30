

(function () {
  var BL = '#1f618d', OR = '#a04000', PU = '#7d3c98', GR = '#0e6b59', RD = '#c0392b', DIM = 0.32;
  var FT = C2.FT, NB = FT.bands, fs = FT.fs, N = FT.N;
  function melTicks(b) {   /* Hz labels placed on a band-index axis spaced evenly in mel */
    var mlo = C2.hzToMel(FT.fmin), mhi = C2.hzToMel(FT.fmax);
    return [250, 500, 1000, 2000, 4000, 8000].map(function (f) {
      var j = (C2.hzToMel(f) - mlo) / (mhi - mlo) * (NB + 1) - 1;
      return { px: C2P.sx(b, j, -0.5, NB - 0.5), label: f >= 1000 ? (f / 1000) + 'k' : String(f) };
    }).filter(function (t) { return t.px <= b.x1 + 1; }).reverse().filter(function (t, i, a) {
      var mc = melTicks.mc || (melTicks.mc = document.createElement('canvas').getContext('2d')); mc.font = '12px sans-serif'; var w = mc.measureText(t.label).width; if (i === 0) { this.last = t.px; this.lw = w; return true; } if (this.last - this.lw / 2 - (t.px + w / 2) < 12) return false; this.last = t.px; this.lw = w; return true; }, {}).reverse();
  }
  function mx(a) { return Math.max.apply(null, a); }
  /* ---- W1 ---- */
  var ch = C2.mfccChain(220), Pdb = Array.prototype.map.call(ch.P, C2.db), top = mx(Pdb), K = ch.P.length;
  var Emax = mx(ch.E), rebuilt = C2.idct(ch.c, 13, NB);
  var texts = [
    '<span class="mk" aria-label="marker 1">1</span>One frame’s power spectrum, a voice’s harmonics under a smooth envelope (gray).',
    '<span class="mk" aria-label="marker 1">1</span>40 triangles, evenly spaced in mel, narrow at the bottom and wide at the top.',
    '<span class="mk" aria-label="marker 1">1</span>Each triangle sums the power under it into a band energy <var>\\(E_{\\ell}\\)</var>. A few bands at the first envelope peak dwarf the rest.',
    '<span class="mk" aria-label="marker 2">2</span>Taking the log gives the 40 band energies in dB, on a mel-spaced axis.',
    '<span class="mk" aria-label="marker 3">3</span>The DCT turns them into 40 coefficients <var>\\(c_{q}\\)</var>; the first 13 (red) are kept.',
    '<span class="mk" aria-label="marker 2">2</span>Rebuilt from those 13, the red curve follows the envelope and skips the pitch ripple.'
  ];
  var eqMap = [[0, ['X']], [0, ['F']], [0, ['E', 'F', 'X']], [1, ['L', 'E']], [2, ['C', 'L']], [2, ['C']]];
  var step = 0, timer = null, wcv = document.getElementById('ftWCv'), wtx = document.getElementById('ftWText'), dots = document.getElementById('ftDots'), k;
  for (k = 0; k < 6; k++) { (function (i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = String(i + 1); b.setAttribute('aria-label', 'Go to step ' + (i + 1)); b.addEventListener('click', function () { stop(); go(i); }); dots.appendChild(b); })(k); }   /* fix wave 2: numbered step dots, the series stepper style */
  function lit(on) { return on ? 1 : DIM; }
  function drawW() {
    var c = C2P.fit(wcv, 350), ctx = c.ctx; ctx.clearRect(0, 0, c.w, c.h);
    if (!ctx.__tf) { var _ft = ctx.fillText; ctx.fillText = function (t, x, y, m) { var a = ctx.globalAlpha; if (a < 0.75) ctx.globalAlpha = 0.75; if (m === undefined) _ft.call(ctx, t, x, y); else _ft.call(ctx, t, x, y, m); ctx.globalAlpha = a; }; ctx.__tf = 1; }   /* fix wave 3: dimmed panels keep their text at 4.5:1 */
    var A = { x0: 40, y0: 18, x1: c.w - 8, y1: 120 }, B = { x0: 40, y0: 160, x1: c.w - 8, y1: 232 }, Cc = { x0: 40, y0: 270, x1: c.w - 8, y1: 330 };
    ctx.save(); ctx.font = '600 12px sans-serif'; ctx.fillStyle = '#2c3e50'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.globalAlpha = lit(step <= 2); ctx.fillText('spectrum (dB) and mel bands', A.x0, A.y0 - 3);
    ctx.globalAlpha = lit(step === 3 || step === 5); ctx.fillText('log band energies (dB)', B.x0, B.y0 - 3);
    ctx.globalAlpha = lit(step >= 4); C2P.vtext(ctx, 'DCT coefficients <var>c</var>', Cc.x0, Cc.y0 - 3); ctx.restore();
    ctx.save(); ctx.font = '600 12px sans-serif'; fw3Mark(ctx, 1, A.x0 + ctx.measureText('spectrum (dB) and mel bands').width + 16, A.y0 - 9); fw3Mark(ctx, 2, B.x0 + ctx.measureText('log band energies (dB)').width + 16, B.y0 - 9); fw3Mark(ctx, 3, Cc.x0 + ctx.measureText('DCT coefficients c').width + 18, Cc.y0 - 9); ctx.restore();
    /* panel A */
    ctx.save(); ctx.globalAlpha = lit(step <= 2);
    var xa = [0, 2000, 4000, 6000, 8000].map(function (f) { return { px: C2P.sx(A, f, 0, 8000), label: f ? (f / 1000) + 'k' : '0' }; });
    C2P.axes(ctx, A, xa, [{ px: C2P.sy(A, 0, -70, 5), label: '0' }, { px: C2P.sy(A, -60, -70, 5), label: '\u221260' }], null, null);
    var xs = [], ys = [], ye = [];
    for (k = 0; k < K; k++) { xs.push(C2P.sx(A, k * fs / N, 0, 8000)); ys.push(C2P.sy(A, Math.max(-70, Pdb[k] - top), -70, 5)); }
    var envTop = -1e9; for (k = 0; k < K; k++) envTop = Math.max(envTop, C2.envelopeDb(k * fs / N));
    for (k = 0; k < K; k++) ye.push(C2P.sy(A, C2.envelopeDb(k * fs / N) - envTop, -70, 5));
    C2P.line(ctx, xs, ye, '#95a5a6', 3, null, 0.6);
    C2P.line(ctx, xs, ys, BL, 1.4, null, step === 0 ? 1 : 0.6);
    if (step >= 1) ch.bank.forEach(function (b) {
      C2P.line(ctx, [C2P.sx(A, b.lo, 0, 8000), C2P.sx(A, b.c, 0, 8000), C2P.sx(A, b.hi, 0, 8000)], [A.y1, A.y0 + 40, A.y1], OR, 1.2, null, step === 1 ? 0.9 : 0.4);
    });
    if (step >= 2) {
      ctx.fillStyle = PU;
      ch.bank.forEach(function (b, j) {
        var h = (ch.E[j] / Emax) * (A.y1 - A.y0 - 6), x = C2P.sx(A, b.c, 0, 8000);
        ctx.globalAlpha = lit(step === 2) * 0.85; ctx.fillRect(x - 2, A.y1 - h, 4, h);
      });
    }
    ctx.restore();
    /* panel B */
    ctx.save(); ctx.globalAlpha = lit(step === 3 || step === 5);
    var lmax = mx(ch.logE), lmin = lmax + FT.floorDb;
    C2P.axes(ctx, B, melTicks(B), [{ px: C2P.sy(B, 0, -52, 4), label: '0' }, { px: C2P.sy(B, -40, -52, 4), label: '\u221240' }], null, null);
    if (step >= 3) {
      ctx.fillStyle = GR;
      ch.logE.forEach(function (v, j) { ctx.beginPath(); ctx.arc(C2P.sx(B, j, -0.5, NB - 0.5), C2P.sy(B, v - lmax, -52, 4), 3, 0, 2 * Math.PI); ctx.fill(); });
    }
    if (step === 5) {
      var rx = [], ry = []; rebuilt.forEach(function (v, j) { rx.push(C2P.sx(B, j, -0.5, NB - 0.5)); ry.push(C2P.sy(B, v - lmax, -52, 4)); });
      C2P.line(ctx, rx, ry, RD, 2.6);
    }
    ctx.restore();
    /* panel C */
    ctx.save(); ctx.globalAlpha = lit(step >= 4);
    var cm = 0; ch.c.forEach(function (v, i) { if (i > 1) cm = Math.max(cm, Math.abs(v)); });
    var y0 = (Cc.y0 + Cc.y1) / 2;
    C2P.axes(ctx, Cc, [0, 13, 39].map(function (i) { return { px: C2P.sx(Cc, i, -0.5, NB - 0.5), label: String(i) }; }), [], null, null);
    ctx.strokeStyle = '#bdc3c7'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Cc.x0, y0); ctx.lineTo(Cc.x1, y0); ctx.stroke();
    if (step >= 4) ch.c.forEach(function (v, i) {
      if (i === 0) return;   /* c0 is the level; drawn as a tick so the others stay readable */
      var x = C2P.sx(Cc, i, -0.5, NB - 0.5), y = y0 - Math.max(-1, Math.min(1, v / cm)) * (Cc.y1 - Cc.y0) / 2 * 0.95;
      ctx.strokeStyle = i < 13 ? RD : '#95a5a6'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 2 * Math.PI); ctx.fill();
    });
    if (step >= 4) { ctx.fillStyle = '#2c3e50'; ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; C2P.vtext(ctx, '<var>c<sub>0</sub></var> and <var>c<sub>1</sub></var> are taller (clipped)', C2P.sx(Cc, 14, -0.5, NB - 0.5), Cc.y0); }
    ctx.restore();
    wtx.innerHTML = texts[step]; if (window.siteMath) siteMath.typeset(wtx);
    document.getElementById('ftPrev').disabled = step === 0; document.getElementById('ftNext').disabled = step === 5;
    Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === step); d.setAttribute('aria-current', i === step ? 'true' : 'false'); });
    Array.prototype.forEach.call(document.querySelectorAll('#ftE .eq-line, #ftE .eq-why'), function (el) { el.classList.toggle('eq-active', +el.getAttribute('data-eqline') === eqMap[step][0]); });
    Array.prototype.forEach.call(document.querySelectorAll('#ftE .eqt'), function (el) { var kk = el.hasAttribute('data-k') ? el : el.querySelector('[data-k]'); el.classList.toggle('eqt-active', !!kk && eqMap[step][1].indexOf(kk.getAttribute('data-k')) >= 0); });
  }
  function go(s) { step = Math.max(0, Math.min(5, s)); drawW(); }
  function holdHeight() {
    var card = document.getElementById('ftE'), keep = step, h = 0, t = 0, s;
    card.style.minHeight = ''; wtx.style.minHeight = '';
    for (s = 0; s < 6; s++) { step = s; drawW(); h = Math.max(h, card.offsetHeight); t = Math.max(t, wtx.offsetHeight); }
    step = keep; drawW(); card.style.minHeight = h + 'px'; wtx.style.minHeight = t + 'px';
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } document.getElementById('ftPlay').textContent = 'Play'; }
  document.getElementById('ftPrev').addEventListener('click', function () { stop(); go(step - 1); });
  document.getElementById('ftNext').addEventListener('click', function () { stop(); go(step + 1); });
  document.getElementById('ftReset').addEventListener('click', function () { stop(); go(0); });
  document.getElementById('ftPlay').addEventListener('click', function () {
    if (timer) { stop(); return; }
    if (step === 5) go(0);
    this.textContent = 'Pause';
    timer = setInterval(function () { if (step >= 5) { stop(); return; } go(step + 1); if (step >= 5) stop(); }, 2400);
  });

  /* ---- T2 ---- */
  var chains = { 120: C2.mfccChain(120), 220: C2.mfccChain(220) }, pitch = 120;
  var sl = document.getElementById('ftK'), cv2 = document.getElementById('ftT2Cv'), pb = document.querySelectorAll('#ftPitch button');
  function drawT2() {
    var keep = +sl.value, chn = chains[pitch], lmax = mx(chn.logE), r = C2.idct(chn.c, keep, NB);
    var c = C2P.fit(cv2, 270), ctx = c.ctx; ctx.clearRect(0, 0, c.w, c.h);
    var b = { x0: 44, y0: 26, x1: c.w - 8, y1: c.h - 40 };
    C2P.axes(ctx, b, melTicks(b), [0, -20, -40].map(function (v) { return { px: C2P.sy(b, v, -52, 4), label: v ? '\u2212' + (-v) : '0' }; }), 'frequency (Hz), spaced in mel', 'dB');
    ctx.save(); ctx.fillStyle = GR;
    chn.logE.forEach(function (v, j) { ctx.beginPath(); ctx.arc(C2P.sx(b, j, -0.5, NB - 0.5), C2P.sy(b, v - lmax, -52, 4), 3.2, 0, 2 * Math.PI); ctx.fill(); });
    ctx.restore();
    var rx = [], ry = []; r.forEach(function (v, j) { rx.push(C2P.sx(b, j, -0.5, NB - 0.5)); ry.push(C2P.sy(b, v - lmax, -52, 4)); });
    C2P.line(ctx, rx, ry, RD, 2.6);
    C2P.legend(ctx, [{ label: 'log band energies', color: GR, kind: 'box' }, { label: 'rebuilt curve', color: RD }], b.x0 + 4, 10, c.w - 6);
  }
  sl.addEventListener('input', drawT2);
  Array.prototype.forEach.call(pb, function (btn) {
    btn.addEventListener('click', function () {
      pitch = +btn.getAttribute('data-p');
      Array.prototype.forEach.call(pb, function (x) { x.classList.toggle('on', x === btn); });
      drawT2();
    });
  });

  /* ---- T3 ---- */
  var snd = {}, names = ['vowel', 'hiss', 'drum', 'chord'];
  names.forEach(function (n) { var x = C2.sound(n); snd[n] = { x: x, f: C2.features(x) }; });
  var cur = 'vowel', cv3 = document.getElementById('ftT3Cv'), rd3 = document.getElementById('ftT3Read'), sb = document.querySelectorAll('#ftSnd button');
  var NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  function drawT3() {
    var s = snd[cur], f = s.f, x = s.x;
    var c = C2P.fit(cv3, 400), ctx = c.ctx; ctx.clearRect(0, 0, c.w, c.h);
    var Wv = { x0: 40, y0: 22, x1: c.w - 8, y1: 108 }, Sp = { x0: 40, y0: 146, x1: c.w - 8, y1: 296 }, Ch = { x0: 40, y0: 352, x1: c.w - 8, y1: 376 };   /* fix wave 12: 8 px more room under the spectrum's axis title. fix wave 14: waveform 4 px lower and the panels below 6 px lower, so markers 1 to 3 keep 4 px from the waveform, the tick labels and the lines */
    ctx.save(); ctx.font = '600 12px sans-serif'; ctx.fillStyle = '#2c3e50'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText('first 20\u00a0ms', Wv.x0, Wv.y0 - 3); var fw1 = ctx.measureText('first 20\u00a0ms').width; ctx.fillText('spectrum', Sp.x0, Sp.y0 - 3); ctx.fillText('chroma', Ch.x0, Ch.y0 - 3); fw3Mark(ctx, 4, Ch.x0 + ctx.measureText('chroma').width + 14, Ch.y0 - 9);
    ctx.textAlign = 'right'; ctx.font = '12px sans-serif';
    var rw1 = ctx.measureText('red ticks, zero crossings').width; if (Wv.x0 + fw1 + 4 + 18 + 4 + rw1 > Wv.x1) Wv.y0 += 16;   /* fix wave 14: when the key and marker 1 do not fit beside the title with 4 px gaps, they take their own row under it and the waveform moves down (the fix wave 8 rule) */
    ctx.fillStyle = RD; ctx.fillText('red ticks, zero crossings', Wv.x1, Wv.y0 - 3); fw3Mark(ctx, 1, Wv.x1 - rw1 - 14, Wv.y0 - 11);   /* fix wave 14: 11 px up, 4 px clear of the waveform's top */
    ctx.fillStyle = '#2c3e50'; ctx.fillText('brighter cell, more energy', Ch.x1, Ch.y0 - 3); ctx.restore();
    /* fix wave 8: a key that would not fit beside the title gets its own row under it, and the plot moves down */
    ctx.save(); ctx.font = '600 12px sans-serif';
    if (Sp.x1 - (ctx.measureText('centroid').width + ctx.measureText('roll-off').width + 62) < Sp.x0 + ctx.measureText('spectrum').width + 10) Sp.y0 += 18;
    ctx.restore();
    /* waveform */
    var am = 0, n; for (n = 0; n < 320; n++) am = Math.max(am, Math.abs(x[n]));
    var yc = (Wv.y0 + Wv.y1) / 2, sc = (Wv.y1 - Wv.y0) / 2 / am * 0.95;
    ctx.save(); ctx.fillStyle = 'rgba(202,111,30,0.32)'; ctx.fillRect(Wv.x0, yc - f.rms * sc, Wv.x1 - Wv.x0, 2 * f.rms * sc); ctx.restore();
    C2P.axes(ctx, Wv, [0, 5, 10, 15, 20].map(function (t) { return { px: C2P.sx(Wv, t, 0, 20), label: String(t) }; }), [], null, null);
    var px = [], py = []; for (n = 0; n < 320; n++) { px.push(C2P.sx(Wv, n / 16, 0, 20)); py.push(yc - x[n] * sc); }
    C2P.line(ctx, px, py, BL, 1.3);
    ctx.save(); ctx.strokeStyle = RD; ctx.lineWidth = 1.6;
    f.zc.forEach(function (i) { var q = C2P.sx(Wv, i / 16, 0, 20); ctx.beginPath(); ctx.moveTo(q, yc - 8); ctx.lineTo(q, yc + 8); ctx.stroke(); });
    ctx.restore();
    /* spectrum with flatness tint, centroid and roll-off */
    var P = f.P, KK = P.length, pd = Array.prototype.map.call(P, C2.db), tp = mx(pd), lo = -80;
    var sxs = [], sys = [];
    for (k = 0; k < KK; k++) { sxs.push(C2P.sx(Sp, k * 16000 / 1024, 0, 8000)); sys.push(C2P.sy(Sp, Math.max(lo, pd[k] - tp), lo, 5)); }
    var fdb = Math.max(-60, Math.min(0, C2.db(f.flatness))), tint = (fdb + 60) / 60;
    ctx.save(); ctx.globalAlpha = 0.12 + 0.6 * tint; ctx.fillStyle = '#76d7c4'; ctx.beginPath(); ctx.moveTo(sxs[0], Sp.y1);
    for (k = 0; k < KK; k++) ctx.lineTo(sxs[k], sys[k]); ctx.lineTo(sxs[KK - 1], Sp.y1); ctx.closePath(); ctx.fill(); ctx.restore();
    C2P.axes(ctx, Sp, [0, 2000, 4000, 6000, 8000].map(function (q) { return { px: C2P.sx(Sp, q, 0, 8000), label: q ? (q / 1000) + 'k' : '0' }; }),
      [0, -40, -80].map(function (v) { return { px: C2P.sy(Sp, v, lo, 5), label: v ? '\u2212' + (-v) : '0\u00a0dB' }; }), 'frequency (Hz)', null);
    C2P.line(ctx, sxs, sys, BL, 1.2);
    /* both lines first, then the labels on white boxes: the lower line's label goes left of it and the
       higher line's label right of it where they fit, so no label is crossed by the other line */
    function vx(fq) { return C2P.sx(Sp, fq, 0, 8000); }
    function vline(fq, col) { var q = vx(fq); C2P.line(ctx, [q, q], [Sp.y0 + 6, Sp.y1], col, 2.4, [5, 3]); }   /* fix wave 14: starts 6 px down, clear of the key markers above the plot */
    function vlabel(fq, col, label, row, preferLeft) {
      var q = vx(fq);
      ctx.save(); ctx.font = '600 12px sans-serif'; ctx.textBaseline = 'top';
      var tw = ctx.measureText(label).width;
      var fitL = q - 4 - tw >= Sp.x0 + 2, fitR = q + 4 + tw <= Sp.x1;
      var left = preferLeft ? fitL : !fitR;
      var lx = left ? q - 4 - tw : q + 4, ly = Sp.y0 + 2 + row * 15;
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(lx - 2, ly - 1, tw + 4, 15);
      ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(label, lx, ly); ctx.restore();
    }
    var cfirst = f.centroid <= f.rolloff;
    vline(f.centroid, RD); vline(f.rolloff, PU);
    /* fix wave 2: the two line names sit in a key on the panel's title row, never on the spectrum's peaks */
    ctx.save(); ctx.font = '600 12px sans-serif'; ctx.textBaseline = 'bottom'; ctx.textAlign = 'left';
    var kw1 = ctx.measureText('centroid').width, kw2 = ctx.measureText('roll-off').width, gap = 10, tEnd = Sp.x0 + ctx.measureText('spectrum').width + 10;
    var xk = Sp.x1 - (kw1 + 26 + gap + kw2 + 26), yk = Sp.y0 - 3;
    [['centroid', RD, kw1, 2], ['roll-off', PU, kw2, 3]].forEach(function (e) { ctx.fillStyle = e[1]; ctx.fillText(e[0], xk, yk); fw3Mark(ctx, e[3], xk + e[2] + 13, yk - 6); xk += e[2] + 26 + gap; });
    ctx.restore();
    /* chroma */
    var cm = mx(f.chroma), cw = (Ch.x1 - Ch.x0) / 12;   /* fix wave 2: linear power over the largest class, so leakage stays dark */
    ctx.save();
    f.chroma.forEach(function (v, i) {
      var col = specColor(Math.max(0, Math.min(1, v / cm)));
      ctx.fillStyle = 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')';
      ctx.fillRect(Ch.x0 + i * cw + 1, Ch.y0, cw - 2, Ch.y1 - Ch.y0);
      ctx.fillStyle = '#2c3e50'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(NOTES[i], Ch.x0 + i * cw + cw / 2, Ch.y1 + 3);
    });
    ctx.restore();
    /* one sentence per sound, naming the feature that sets it apart (values measured on these frames) */
    var SAYS = {
      vowel: 'The vowel\u2019s energy sits in a few harmonic peaks, so its flatness is near zero and the tint stays faint.',
      hiss: 'Hiss spreads its energy over every frequency, so it crosses zero most often <span class="mk" aria-label="marker 1">1</span>.',
      drum: 'The drum hit keeps nearly all its energy at the lowest frequencies, so its roll-off <span class="mk" aria-label="marker 3">3</span>is the lowest.',
      chord: 'The chord lights C, E and G in the chroma strip <span class="mk" aria-label="marker 4">4</span>, the three notes it plays.'
    };
    rd3.innerHTML = SAYS[cur];
  }
  Array.prototype.forEach.call(sb, function (btn) {
    btn.addEventListener('click', function () {
      cur = btn.getAttribute('data-s');
      Array.prototype.forEach.call(sb, function (x) { x.classList.toggle('on', x === btn); });
      drawT3();
    });
  });
  window.addEventListener('resize', function () { holdHeight(); drawT2(); drawT3(); });
  holdHeight(); drawT2(); drawT3();
  document.addEventListener('sitemath:ready', function () { holdHeight(); });
  var wtW = document.getElementById('ftW1');
  if (wtW) wtW.wtStep = function (ordinal) { stop(); go(ordinal | 0); };
  var wtT2 = document.getElementById('ftT2');
  if (wtT2 && sl) wtT2.wtStep = function (ordinal) {
    var lo = +sl.min || 1, hi = +sl.max || lo, stepN = +sl.step || 1;
    sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    drawT2();
  };
  var wtT3 = document.getElementById('ftT3');
  if (wtT3) wtT3.wtStep = function (ordinal) {
    cur = names[Math.max(0, Math.min(names.length - 1, ordinal | 0))];
    Array.prototype.forEach.call(sb, function (x) { x.classList.toggle('on', x.getAttribute('data-s') === cur); });
    drawT3();
  };
})();

