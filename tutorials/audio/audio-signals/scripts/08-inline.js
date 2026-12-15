
(function () {
  var e = fftSelfCheck(64); if (!(e < 1e-6)) console.error('fft self-check failed', e); else console.log('fft self-check ok', e);
  /* the page's own clip (a three-note chord and a click, as in Figure 1) before sampling, drawn at a higher rate
     as a stand-in for the analog voltage, plus hiss and a whistle above Nyquist */
  var FS = 32000, N = 2048, n, i;
  var r = DSP.rng(7);
  var x0 = new Float64Array(N), CLICK = Math.round(0.030 * FS);
  for (n = 0; n < N; n++) {
    var t = n / FS;
    x0[n] = Math.sin(2 * Math.PI * 220 * t) + 0.8 * Math.sin(2 * Math.PI * 277 * t + 0.4) + 0.7 * Math.sin(2 * Math.PI * 330 * t + 0.9)
          + 0.5 * Math.sin(2 * Math.PI * 5200 * t) + 0.12 * DSP.gauss(r);
    if (n >= CLICK && n < CLICK + 3) x0[n] += 2.6;
  }
  var GAIN = 15, SMALL = 1 / GAIN;
  var s1 = new Float64Array(N), s2 = x0;
  for (n = 0; n < N; n++) s1[n] = s2[n] * SMALL;
  var M = N / 4, STEP = 0.25, hw32 = DSP.hann(N), hw8 = DSP.hann(M);
  function spec(x, w, len) { return DSP.spectrumDb(x, w, len); }
  var REF = Math.max.apply(null, Array.prototype.slice.call(spec(s2, hw32, N)));
  var REF8 = REF - 20 * Math.log10(4); /* same tone, a quarter of the samples */
  /* P86: the anti-alias cutoff is the reader's knob. Stops 2, 3 (default), 4, 5, 6 kHz and off (0).
     Every number in the texts below is computed by build-as-p86/chain.py, an exact port of this chain. */
  var FCS = [2000, 3000, 4000, 5000, 6000, 0];
  var FOLD = { 5000: 1, 6000: 1, 0: 1 };
  var CUT = {
    2000: 'A low cutoff cuts the whistle to almost nothing, before any sampling.',
    3000: 'The anti-alias filter cuts the whistle well, before any sampling.',
    4000: 'A higher cutoff cuts the whistle only a little, before any sampling.',
    5000: 'A still higher cutoff barely cuts the whistle, so it reaches the ADC almost whole.',
    6000: 'The highest cutoff lets the whistle through almost untouched, before any sampling.',
    0: 'With no anti-alias filter, the whistle reaches the ADC at full strength, before any sampling.'
  };
  var ADC_LOW = 'The ADC keeps one rounded number per sample. The little left above Nyquist folds back far below the rounding error, too faint to see.';
  var ADC_4K = 'The ADC keeps one rounded number per sample. What is left of the whistle folds inside the band but hides in the rounding noise.';
  var ADC_FOLD = 'The ADC keeps one rounded number per sample. The whistle folds inside the band and wobbles the samples.';
  var SPEC = 'The spectrum shows the chord as three peaks.';
  var DEN = 'Denoising lowers the flat floor and the click, and keeps the chord.';
  var DEN_3K = DEN + ' The lone peak is noise that survived, the musical noise of <a href="#wrong">Section 4</a>.';
  var DEN_FOLD = 'Denoising lowers only what sits far below the peaks, so the folded whistle stays. Nothing after sampling can tell it from a real sound in the band.';
  var STAGES;
  function build(fc) {
    var fold = !!FOLD[fc];
    var s3 = fc ? DSP.sosFilter(s2, DSP.butterLowSOS(10, fc, FS)) : Float64Array.from(s2);
    /* ADC: keep every 4th sample (8 kHz) and round to a coarse staircase so the steps show */
    var s4 = new Float64Array(M), i;
    for (i = 0; i < M; i++) s4[i] = Math.round(s3[4 * i] / STEP) * STEP;
    /* denoise for display: lower every bin far below the peaks by 20 dB, then back to time */
    var re = new Float64Array(M), im = new Float64Array(M);
    for (i = 0; i < M; i++) re[i] = s4[i];
    fft(re, im);
    var pk = 0, pw = []; for (i = 0; i < M; i++) { pw[i] = re[i] * re[i] + im[i] * im[i]; if (pw[i] > pk) pk = pw[i]; }
    for (i = 0; i < M; i++) if (pw[i] < pk * 1e-3) { re[i] *= 0.1; im[i] *= 0.1; }
    for (i = 0; i < M; i++) im[i] = -im[i];
    fft(re, im);
    var s6 = new Float64Array(M); for (i = 0; i < M; i++) s6[i] = re[i] / M;
    var sp4 = spec(s4, hw8, M);
    STAGES = [
      { x: s1, rate: FS, sp: spec(s1, hw32, N), ref: REF, whistle: 1, text: 'The sensor gives a tiny voltage holding the chord, the click, faint hiss and the whistle.' },
      { x: s2, rate: FS, sp: spec(s2, hw32, N), ref: REF, whistle: 1, text: 'Gain makes it big enough to measure. The whole spectrum rises and keeps its shape.' },
      { x: s3, rate: FS, sp: spec(s3, hw32, N), ref: REF, whistle: fc && fc <= 4000 ? 2 : 1, text: CUT[fc] },
      { x: s4, rate: 8000, sp: sp4, ref: REF8, fold: fold, text: fold ? ADC_FOLD : fc === 4000 ? ADC_4K : ADC_LOW, dots: true },
      { x: s4, rate: 8000, sp: sp4, ref: REF8, fold: fold, text: fold ? SPEC + ' The folded whistle looks like a real sound.' : SPEC, dots: true, peaks: true },
      { x: s6, rate: 8000, sp: spec(s6, hw8, M), ref: REF8, fold: fold, text: fold ? DEN_FOLD : fc === 3000 ? DEN_3K : DEN, dots: false, peaks: true }
    ];
  }
  build(3000);
  var root = document.getElementById('t0'), chips = root.querySelectorAll('#t0-chips .aud-btn');
  var cvT = document.getElementById('t0-time'), cvF = document.getElementById('t0-freq'), txt = document.getElementById('t0-text');
  var cur = 0, FLO = 50, FHI = 8000, fcEl = document.getElementById('t0-fc');
  function LX(F, f) { return F.X(Math.log(f / FLO) / Math.log(FHI / FLO)); }
  function drawTime(st) {
    var g = AUI.setup(cvT, 150), F = AUI.frame(g, { l: 34, r: 10, t: 22, b: 26 }, [20, 40], [-3.6, 3.6]), c = g.ctx;
    c.fillStyle = '#2c3e50'; c.font = 'bold ' + AUI.FONT; c.fillText('Time view', F.l, 15);
    c.strokeStyle = '#e5e8e8'; c.beginPath(); c.moveTo(F.l, F.Y(0)); c.lineTo(F.r, F.Y(0)); c.stroke();
    AUI.axes(g, F, '', ''); [20, 30, 40].forEach(function (ms) { AUI.tick(g, F, F.X(ms), ms === 40 ? '40\u00a0ms' : String(ms), false, ms === 40 ? 'right' : ''); });   /* fix wave 3: true x, edge label right-aligned */
    var k0 = Math.round(0.020 * st.rate), cnt = Math.round(0.040 * st.rate), xs = [], ys = [];
    for (var k = k0; k < cnt; k++) { var ms = k / st.rate * 1000, v = st.x[k]; if (st.dots) { if (xs.length) { xs.push(F.X(ms)); ys.push(ys[ys.length - 1]); } } xs.push(F.X(ms)); ys.push(F.Y(Math.max(-3.6, Math.min(3.6, v)))); }
    AUI.path(g, xs, ys, '#1f618d', st.dots ? 1.4 : 1.4);
  }
  function drawFreq(st) {
    var g = AUI.setup(cvF, 150), F = AUI.frame(g, { l: 34, r: 10, t: 22, b: 26 }, [0, 1], [-80, 16]), c = g.ctx;   /* P86: 16 dB headroom so a folded whistle peak stays clear of the Nyquist label row */
    c.fillStyle = '#2c3e50'; c.font = 'bold ' + AUI.FONT; c.fillText('Frequency view in Hz, level in dB', F.l, 15);
    if (st.rate === 8000) { c.fillStyle = '#eef1f4'; c.fillRect(LX(F, 4000), F.t, F.r - LX(F, 4000), F.b - F.t); }
    c.lineWidth = 1.2; c.strokeStyle = '#c0392b'; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(LX(F, 4000), F.t); c.lineTo(LX(F, 4000), F.b); c.stroke(); c.setLineDash([]);
    AUI.label(g, 'Nyquist', LX(F, 4000) - 4, F.t + 12, '#c0392b', 'right'); c.font = AUI.FONT;
    /* P86: after the ADC, marker 1 sits in the empty band right of the line, clear of a folded peak */
    fw3Mark(c, 1, st.rate === 8000 ? LX(F, 4000) + 14 : LX(F, 4000) - 16 - c.measureText('Nyquist').width, F.t + 8);
    AUI.axes(g, F, '', ''); [[100, '100'], [300, '300'], [1000, '1k'], [3000, '3k'], [5000, '5k'], [8000, '8k', 'right']].forEach(function (q) { AUI.tick(g, F, LX(F, q[0]), q[1], false, q[2]); });   /* fix wave 3: true x for every tick; on a phone the guard drops the 8k edge label, never 3k or the 5k by the whistle */
    var L = st.sp.length, len = (L - 1) * 2, xs = [], ys = [];
    for (var k = 1; k < L; k++) { var f = k * st.rate / len; if (f < FLO) continue; if (f > FHI) break; xs.push(LX(F, f)); ys.push(F.Y(Math.max(-80, Math.min(0, st.sp[k] - st.ref)))); }
    AUI.path(g, xs, ys, '#1f618d', 1.4);
    if (st.fold) {   /* P86: the folded whistle, drawn in the whistle's orange, marker 3 */
      var fx = [], fy = [], top = F.b;
      for (k = 1; k < L; k++) { f = k * st.rate / len; if (f < 2600) continue; if (f > 3000) break; fx.push(LX(F, f)); fy.push(F.Y(Math.max(-80, Math.min(0, st.sp[k] - st.ref)))); top = Math.min(top, fy[fy.length - 1]); }
      AUI.path(g, fx, fy, '#a04000', 2.2);
      var ly = Math.max(F.t + 12, top + 5), lx = LX(F, 2600) - 2;
      AUI.label(g, 'folded \u25B8', lx, ly, '#a04000', 'right', true); c.font = 'bold ' + AUI.FONT; fw3Mark(c, 3, lx - 12 - c.measureText('folded \u25B8').width, ly - 4);
    }
    /* labels sit left of the Nyquist line and point right, so they never cross it */
    if (st.whistle === 1) { AUI.label(g, 'whistle \u25B8', LX(F, 4000) - 4, F.t + 32, '#a04000', 'right', true); c.font = 'bold ' + AUI.FONT; fw3Mark(c, 2, LX(F, 4000) - 16 - c.measureText('whistle \u25B8').width, F.t + 28); }   /* fix wave 14: this row 4 px lower, so markers 1 and 2 keep 4 px apart and from the labels */
    if (st.whistle === 2) { AUI.label(g, 'whistle cut \u25B8', LX(F, 4000) - 4, F.t + 32, '#5d6d7e', 'right', true); c.font = 'bold ' + AUI.FONT; fw3Mark(c, 2, LX(F, 4000) - 16 - c.measureText('whistle cut \u25B8').width, F.t + 28); }
    if (st.peaks) { c.fillStyle = '#c0392b'; [220, 277, 330].forEach(function (f) { var x = LX(F, f), y = F.t + 2; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 4, y); c.lineTo(x, y + 8); c.closePath(); c.fill(); }); }
  }
  function show(k) {
    cur = k; chips.forEach(function (b, j) { b.classList.toggle('on', j === k); b.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
    root.querySelector('.aud-prev').disabled = k === 0; root.querySelector('.aud-next').disabled = k === STAGES.length - 1;
    txt.innerHTML = STAGES[k].text; drawTime(STAGES[k]); drawFreq(STAGES[k]);
  }
  var play = AUI.player(document.getElementById('t0-play'), STAGES.length, 2400, show);
  chips.forEach(function (b, j) { b.addEventListener('click', function () { play.stop(); show(j); }); });
  root.querySelector('.aud-prev').addEventListener('click', function () { play.stop(); show(Math.max(0, cur - 1)); });
  root.querySelector('.aud-next').addEventListener('click', function () { play.stop(); show(Math.min(STAGES.length - 1, cur + 1)); });
  fcEl.addEventListener('input', function () {
    var fc = FCS[+fcEl.value], t = fc ? 'Anti-alias cutoff on' : 'No filter';
    fcEl.setAttribute('aria-valuetext', t.replace('\u00a0', ' '));
    build(fc);
    /* the cutoff cannot change Sensor or Amplifier, so the knob jumps there to the ADC, where the fold shows */
    show(cur < 2 && !play.running() ? 3 : cur);
  });
  AUI.onResize(function () { show(cur); });
  show(0);
})();
