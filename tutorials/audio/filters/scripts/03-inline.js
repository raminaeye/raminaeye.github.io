
/* C1 page-local DSP helpers (audio-signals, aliasing, fourier, filters, stft), 2026-11-02.
   Needs the shared fft(). Not part of shared/: C2 pages do not depend on it. */
var DSP = (function () {
  function hann(L) { var w = new Float64Array(L); for (var n = 0; n < L; n++) w[n] = 0.5 * (1 - Math.cos(2 * Math.PI * n / L)); return w; }
  function blackmanSym(L) { var w = new Float64Array(L); for (var n = 0; n < L; n++) { var t = 2 * Math.PI * n / (L - 1); w[n] = 0.42 - 0.5 * Math.cos(t) + 0.08 * Math.cos(2 * t); } return w; }
  function hammingSym(L) { var w = new Float64Array(L); for (var n = 0; n < L; n++) w[n] = 0.54 - 0.46 * Math.cos(2 * Math.PI * n / (L - 1)); return w; }
  /* windowed-sinc low-pass, odd length, unity gain at DC */
  function lowpassFIR(taps, fc, fs, win) {
    var w = win === 'blackman' ? blackmanSym(taps) : hammingSym(taps), b = new Float64Array(taps), M = (taps - 1) / 2, s = 0;
    for (var n = 0; n < taps; n++) { var t = n - M, v = t === 0 ? 2 * fc / fs : Math.sin(2 * Math.PI * fc / fs * t) / (Math.PI * t); b[n] = v * w[n]; s += b[n]; }
    for (n = 0; n < taps; n++) b[n] /= s;
    return b;
  }
  function firFilter(x, b) {
    var y = new Float64Array(x.length);
    for (var n = 0; n < x.length; n++) { var acc = 0; for (var i = 0; i < b.length && i <= n; i++) acc += b[i] * x[n - i]; y[n] = acc; }
    return y;
  }
  /* digital Butterworth low-pass as second-order sections (bilinear, prewarped so -3 dB sits at fc) */
  function butterLowSOS(order, fc, fs) {
    var Wc = 2 * fs * Math.tan(Math.PI * fc / fs), sos = [], k;
    for (k = 1; k <= order / 2; k++) {
      var th = Math.PI * (2 * k + order - 1) / (2 * order), pr = Wc * Math.cos(th), pi = Wc * Math.sin(th);
      /* z = (2fs + s) / (2fs - s) */
      var nr = 2 * fs + pr, ni = pi, dr = 2 * fs - pr, di = -pi, dd = dr * dr + di * di;
      var zr = (nr * dr + ni * di) / dd, zi = (ni * dr - nr * di) / dd;
      var a1 = -2 * zr, a2 = zr * zr + zi * zi, g = (1 + a1 + a2) / 4;
      sos.push([g, 2 * g, g, a1, a2]);
    }
    return sos;
  }
  function sosFilter(x, sos) {
    var y = Float64Array.from(x);
    sos.forEach(function (s) {
      var z1 = 0, z2 = 0;
      for (var n = 0; n < y.length; n++) { var xn = y[n], yn = s[0] * xn + z1; z1 = s[1] * xn - s[3] * yn + z2; z2 = s[2] * xn - s[4] * yn; y[n] = yn; }
    });
    return y;
  }
  /* complex response helpers: return [re, im] at frequency f */
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cdiv(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function polyAt(c, w) { var r = 0, i = 0; for (var k = 0; k < c.length; k++) { r += c[k] * Math.cos(-w * k); i += c[k] * Math.sin(-w * k); } return [r, i]; }
  function respFIR(b, f, fs) { return polyAt(b, 2 * Math.PI * f / fs); }
  function respSOS(sos, f, fs) {
    var w = 2 * Math.PI * f / fs, h = [1, 0];
    sos.forEach(function (s) { h = cmul(h, cdiv(polyAt([s[0], s[1], s[2]], w), polyAt([1, s[3], s[4]], w))); });
    return h;
  }
  function respOnePole(a, f, fs) { return cdiv([1 - a, 0], polyAt([1, -a], 2 * Math.PI * f / fs)); }
  function mag(h) { return Math.sqrt(h[0] * h[0] + h[1] * h[1]); }
  function db(v) { return 20 * Math.log10(v + 1e-12); }
  /* unwrapped phase over a frequency grid */
  function phaseCurve(respFn, freqs) {
    var out = [], prev = 0, off = 0;
    for (var i = 0; i < freqs.length; i++) {
      var h = respFn(freqs[i]), p = Math.atan2(h[1], h[0]);
      if (i > 0) { while (p + off - prev > Math.PI) off -= 2 * Math.PI; while (p + off - prev < -Math.PI) off += 2 * Math.PI; }
      prev = p + off; out.push(prev);
    }
    return out;
  }
  /* magnitude spectrum in dB (relative to a reference) of x windowed by w, zero-padded to N */
  function spectrumDb(x, w, N) {
    var re = new Float64Array(N), im = new Float64Array(N), L = x.length, out = new Float64Array(N / 2 + 1);
    for (var n = 0; n < L && n < N; n++) re[n] = x[n] * (w ? w[n] : 1);
    fft(re, im);
    for (var k = 0; k <= N / 2; k++) out[k] = 10 * Math.log10(re[k] * re[k] + im[k] * im[k] + 1e-12);
    return out;
  }
  /* spectrogram power in dB relative to its max: frames[m][k] */
  function spectrogram(x, L, R, N) {
    var w = hann(L), frames = [], mx = -1e9;
    for (var start = 0; start + L <= x.length; start += R) {
      var re = new Float64Array(N), im = new Float64Array(N), col = new Float64Array(N / 2 + 1);
      for (var n = 0; n < L; n++) re[n] = x[start + n] * w[n];
      fft(re, im);
      for (var k = 0; k <= N / 2; k++) { col[k] = 10 * Math.log10(re[k] * re[k] + im[k] * im[k] + 1e-12); if (col[k] > mx) mx = col[k]; }
      frames.push(col);
    }
    frames.forEach(function (c) { for (var k = 0; k < c.length; k++) c[k] -= mx; });
    return frames;
  }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function gauss(r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  return { hann: hann, blackmanSym: blackmanSym, hammingSym: hammingSym, lowpassFIR: lowpassFIR, firFilter: firFilter,
    butterLowSOS: butterLowSOS, sosFilter: sosFilter, respFIR: respFIR, respSOS: respSOS, respOnePole: respOnePole,
    mag: mag, db: db, phaseCurve: phaseCurve, spectrumDb: spectrumDb, spectrogram: spectrogram, rng: rng, gauss: gauss };
})();
