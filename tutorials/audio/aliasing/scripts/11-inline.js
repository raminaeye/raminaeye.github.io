
(function () {
  var e = fftSelfCheck(128); if (!(e < 1e-6)) console.error('fft self-check failed', e); else console.log('fft self-check ok', e);
  var FS = 8000, Q = 4, FS2 = FS / Q, N = 2 * FS, x = new Float64Array(N), n;
  for (n = 0; n < N; n++) { var t = n / FS; x[n] = Math.cos(2 * Math.PI * (0.5 * 1900 * t * t)); }  /* 0 to 3.8 kHz in 2 s */
  var lp = DSP.lowpassFIR(161, 760, FS, 'blackman'), xf = DSP.firFilter(x, lp);
  function down(v) { var y = new Float64Array(N / Q); for (var i = 0; i < y.length; i++) y[i] = v[i * Q]; return y; }
  var L = 128, R = 32, NF = 128;
  var specs = [DSP.spectrogram(down(x), L, R, NF), DSP.spectrogram(down(xf), L, R, NF)];
  var mode = 0, cv = document.getElementById('t3-cv'), read = document.getElementById('t3-read'), btns = document.querySelectorAll('#t3 .aud-btn');
  var READ = ['With no filter, <span class="mk" aria-label="marker 2">2</span>the tone folds back at the new Nyquist limit.', 'With a low-pass first, the tone fades out just below the new Nyquist limit and <span class="mk" aria-label="marker 2">2</span>no folded tone is left.'];
  function draw() {
    var g = AUI.setup(cv, 230), F = AUI.frame(g, { l: 40, r: 10, t: 10, b: 26 }, [0, 2], [0, 1000]), c = g.ctx;
    var fr = specs[mode]; AUI.spec(g, F, fr, NF / 2, -60);
    /* time axis: frame m starts at m R samples; its center is at (mR + L/2)/FS2 seconds */
    AUI.axes(g, F, '', ''); [0, 1, 2].forEach(function (s) { AUI.tick(g, F, F.X(s) - (s === 2 ? 8 : 0), s === 2 ? '2\u00a0s' : String(s)); });
    [0, 500, 1000].forEach(function (f) { AUI.tick(g, F, F.Y(f), f === 1000 ? '1\u00a0kHz' : String(f), true); });
    /* dashed white line on the true tone while it is below 1 kHz */
    c.save(); c.setLineDash([6, 4]); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.55)';
    c.beginPath(); c.moveTo(F.X(0), F.Y(0)); c.lineTo(F.X(1000 / 1900), F.Y(1000)); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = '#ffffff'; c.beginPath(); c.moveTo(F.X(0), F.Y(0)); c.lineTo(F.X(1000 / 1900), F.Y(1000)); c.stroke(); c.restore();
    /* fix wave 1 (T3): the true tone leaves the top at 1 kHz; say where it goes */
    c.save(); c.font = '600 13px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.75)'; c.fillStyle = '#ffffff';
    var tl = '\u2191 onward', tx = F.X(1000 / 1900) + 6, ty = F.Y(1000) + 3; c.strokeText(tl, tx, ty); c.fillText(tl, tx, ty); c.restore();
    fw3Mark(c, 1, F.X(0.25) + 16, F.Y(475) + 6); fw3Mark(c, 2, F.X(0.8) + 18, F.Y(480));   /* fix wave 13: marker 2 in both states, where the fold lands (dark once low-passed) */
    btns.forEach(function (b, j) { b.classList.toggle('on', j === mode); b.setAttribute('aria-pressed', j === mode ? 'true' : 'false'); });
    read.innerHTML = READ[mode];
    AUI.key(document.getElementById('t3-key'));
  }
  btns.forEach(function (b, j) { b.addEventListener('click', function () { mode = j; draw(); }); });
  AUI.onResize(draw); draw();
})();
