
/* C2 audio helpers (psd, spectral-subtraction, wiener-filter, audio-features), 2026-11-02.
   Needs the shared fft() from fft.js. Everything is seeded, so every load draws the same picture. */
var C2 = (function () {
  function rng(seed) {                       /* mulberry32 */
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gaussNoise(n, seed) {             /* Box-Muller, unit variance */
    var r = rng(seed), out = new Float64Array(n), i, u, v;
    for (i = 0; i < n; i += 2) {
      u = r(); v = r(); if (u < 1e-12) u = 1e-12;
      var m = Math.sqrt(-2 * Math.log(u));
      out[i] = m * Math.cos(2 * Math.PI * v);
      if (i + 1 < n) out[i + 1] = m * Math.sin(2 * Math.PI * v);
    }
    return out;
  }
  function hann(L) {                         /* periodic Hann, as scipy's default 'hann' */
    var w = new Float64Array(L), i;
    for (i = 0; i < L; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / L);
    return w;
  }
  /* power |X[k]|^2 for k = 0..N/2 of x[start..start+N) times window w */
  function power(x, start, w) {
    var N = w.length, re = new Float64Array(N), im = new Float64Array(N), i, out = new Float64Array(N / 2 + 1);
    for (i = 0; i < N; i++) re[i] = (x[start + i] || 0) * w[i];
    fft(re, im);
    for (i = 0; i <= N / 2; i++) out[i] = re[i] * re[i] + im[i] * im[i];
    return out;
  }
  function complexFrame(x, start, w) {
    var N = w.length, re = new Float64Array(N), im = new Float64Array(N), i;
    for (i = 0; i < N; i++) re[i] = (x[start + i] || 0) * w[i];
    fft(re, im);
    return { re: re.slice(0, N / 2 + 1), im: im.slice(0, N / 2 + 1) };
  }
  function db(p) { return 10 * Math.log10(p + 1e-12); }

  /* ---------- PSD page ---------- */
  var PSD = { fs: 8000, N: 2048, a: 0.8, A: 0.43, f1: 1000, f2: 1200 };
  function psdSignal() {
    var N = PSD.N, x = gaussNoise(N, 11), y = new Float64Array(N), prev = 0, n, r = rng(12);
    var p1 = 2 * Math.PI * r(), p2 = 2 * Math.PI * r();
    for (n = 0; n < N; n++) {
      prev = (1 - PSD.a) * x[n] + PSD.a * prev;
      y[n] = prev + PSD.A * Math.sin(2 * Math.PI * PSD.f1 * n / PSD.fs + p1) + PSD.A * Math.sin(2 * Math.PI * PSD.f2 * n / PSD.fs + p2);
    }
    return y;
  }
  /* Welch with K non-overlapping Hann segments, one-sided density (V^2/Hz) */
  function welch(x, K, fs) {
    var L = x.length / K, w = hann(L), s2 = 0, i, k, acc = new Float64Array(L / 2 + 1);
    for (i = 0; i < L; i++) s2 += w[i] * w[i];
    for (i = 0; i < K; i++) {
      var p = power(x, i * L, w);
      for (k = 0; k <= L / 2; k++) acc[k] += p[k];
    }
    var out = new Float64Array(L / 2 + 1);
    for (k = 0; k <= L / 2; k++) out[k] = acc[k] / K / (fs * s2) * ((k === 0 || k === L / 2) ? 1 : 2);
    return { P: out, df: fs / L, L: L };
  }
  function psdTrue(f) {                      /* one-sided density of unit white noise through the one-pole */
    var a = PSD.a, th = 2 * Math.PI * f / PSD.fs;
    return (2 / PSD.fs) * (1 - a) * (1 - a) / (1 - 2 * a * Math.cos(th) + a * a);
  }

  /* ---------- denoising pages ---------- */
  var DN = { fs: 8000, len: 8000, L: 256, R: 128, sigma: 0.1, A: 0.12, noiseFrames: [2, 11] };
  function syllableEnv(t) {                  /* two syllables with 20 ms raised-cosine ramps */
    function seg(t0, t1) {
      var r = 0.02;
      if (t < t0 || t > t1) return 0;
      if (t < t0 + r) return 0.5 - 0.5 * Math.cos(Math.PI * (t - t0) / r);
      if (t > t1 - r) return 0.5 - 0.5 * Math.cos(Math.PI * (t1 - t) / r);
      return 1;
    }
    return seg(0.25, 0.45) + seg(0.55, 0.80);
  }
  function dnSignals() {
    var n, N = DN.len, d = gaussNoise(N, 7), s = new Float64Array(N), y = new Float64Array(N);
    for (n = 0; n < N; n++) {
      var t = n / DN.fs, e = syllableEnv(t);
      s[n] = DN.A * e * (Math.sin(2 * Math.PI * 500 * t) + Math.sin(2 * Math.PI * 1500 * t + 1.1));
      d[n] *= DN.sigma;
      y[n] = s[n] + d[n];
    }
    return { s: s, d: d, y: y };
  }
  function stftPower(x) {                    /* frames m start at m*R, no padding; returns [m][k] */
    var w = hann(DN.L), M = Math.floor((x.length - DN.L) / DN.R) + 1, out = [], m;
    for (m = 0; m < M; m++) out.push(power(x, m * DN.R, w));
    return out;
  }
  function noisePSD(Y2) {
    var K = Y2[0].length, P = new Float64Array(K), m, k, c = 0;
    for (m = DN.noiseFrames[0]; m <= DN.noiseFrames[1]; m++) { c++; for (k = 0; k < K; k++) P[k] += Y2[m][k]; }
    for (k = 0; k < K; k++) P[k] /= c;
    return P;
  }
  function subtract(Y2, PD, alpha, beta) {   /* power form, |S^|^2 */
    return Y2.map(function (row) {
      var o = new Float64Array(row.length), k;
      for (k = 0; k < row.length; k++) o[k] = Math.max(row[k] - alpha * PD[k], beta * PD[k]);
      return o;
    });
  }
  function wiener(Y2, PD, smooth, aDD, xiMin) {  /* returns |S^|^2 = G^2 |Y|^2 */
    var out = [], m, k, K = PD.length, prevS2 = null;
    for (m = 0; m < Y2.length; m++) {
      var o = new Float64Array(K);
      for (k = 0; k < K; k++) {
        var g = Y2[m][k] / PD[k], ml = Math.max(g - 1, 0), xi;
        if (smooth && prevS2) xi = aDD * prevS2[k] / PD[k] + (1 - aDD) * ml; else xi = ml;
        xi = Math.max(xi, xiMin);
        var G = xi / (1 + xi);
        o[k] = G * G * Y2[m][k];
      }
      out.push(o); prevS2 = o;
    }
    return out;
  }

  /* ---------- features page ---------- */
  var FT = { fs: 16000, N: 512, bands: 40, fmin: 100, fmax: 8000, floorDb: -50, breathDb: -20 };
  function hzToMel(f) { return 2595 * Math.log10(1 + f / 700); }
  function melToHz(m) { return 700 * (Math.pow(10, m / 2595) - 1); }
  function envelopeDb(f) {                   /* smooth vowel-like envelope, peaks near 700, 1200, 2600 Hz */
    function pk(fc, bw) { return 1 / (1 + Math.pow((f - fc) / bw, 2)); }
    var lin = 1.0 * pk(700, 130) + 0.6 * pk(1200, 150) + 0.25 * pk(2600, 220) + 0.004;
    return 10 * Math.log10(lin) - 6 * Math.log2(1 + f / 500);
  }
  function vowelFrame(f0, N, fs, seed) {
    var r = rng(seed || 3), x = new Float64Array(N), h, n, tot = 0;
    for (h = 1; h * f0 < fs / 2; h++) {
      var f = h * f0, amp = Math.pow(10, envelopeDb(f) / 20), ph = 2 * Math.PI * r();
      for (n = 0; n < N; n++) x[n] += amp * Math.sin(2 * Math.PI * f * n / fs + ph);
    }
    for (n = 0; n < N; n++) tot += x[n] * x[n];
    var sc = 1 / Math.sqrt(tot / N);         /* same loudness whatever the pitch */
    for (n = 0; n < N; n++) x[n] *= sc;
    return x;
  }
  function melBank(nb, N, fs, fmin, fmax) {  /* HTK-style triangles, peak 1 */
    var mlo = hzToMel(fmin), mhi = hzToMel(fmax), edges = [], j, k, bank = [];
    for (j = 0; j < nb + 2; j++) edges.push(melToHz(mlo + (mhi - mlo) * j / (nb + 1)));
    for (j = 0; j < nb; j++) {
      var row = new Float64Array(N / 2 + 1), lo = edges[j], c = edges[j + 1], hi = edges[j + 2];
      for (k = 0; k <= N / 2; k++) {
        var f = k * fs / N;
        if (f > lo && f <= c) row[k] = (f - lo) / (c - lo);
        else if (f > c && f < hi) row[k] = (hi - f) / (hi - c);
      }
      bank.push({ w: row, lo: lo, c: c, hi: hi });
    }
    return bank;
  }
  function bandEnergies(P, bank) {
    return bank.map(function (b) { var s = 0, k; for (k = 0; k < P.length; k++) s += b.w[k] * P[k]; return s; });
  }
  function logBands(E, floorDb) {
    var d = E.map(db), mx = Math.max.apply(null, d);
    return d.map(function (v) { return Math.max(v, mx + floorDb); });
  }
  function dct(v) {                          /* DCT-II, orthonormal */
    var J = v.length, c = [], i, j;
    for (i = 0; i < J; i++) {
      var s = 0;
      for (j = 0; j < J; j++) s += v[j] * Math.cos(Math.PI * i * (j + 0.5) / J);
      c.push(s * Math.sqrt((i === 0 ? 1 : 2) / J));
    }
    return c;
  }
  function idct(c, keep, J) {                /* inverse of the above using the first `keep` coefficients */
    var v = [], i, j;
    for (j = 0; j < J; j++) {
      var s = 0;
      for (i = 0; i < keep; i++) s += c[i] * Math.sqrt((i === 0 ? 1 : 2) / J) * Math.cos(Math.PI * i * (j + 0.5) / J);
      v.push(s);
    }
    return v;
  }
  /* breath noise: a smooth floor that follows the envelope, breathDb below the strongest harmonic,
     so the valleys between harmonics are not empty (real voices are never perfectly harmonic) */
  function breath(P, N, fs, breathDb) {
    var k, mx = 0, me = 0, out = new Float64Array(P.length);
    for (k = 0; k < P.length; k++) { mx = Math.max(mx, P[k]); me = Math.max(me, Math.pow(10, envelopeDb(k * fs / N) / 10)); }
    for (k = 0; k < P.length; k++) out[k] = P[k] + mx / me * Math.pow(10, envelopeDb(k * fs / N) / 10) * Math.pow(10, breathDb / 10);
    return out;
  }
  function mfccChain(f0, opts) {
    var o = opts || {}, nb = o.bands || FT.bands, fmin = (o.fmin === undefined) ? FT.fmin : o.fmin, floorDb = o.floorDb || FT.floorDb;
    var x = vowelFrame(f0, FT.N, FT.fs, o.seed), w = hann(FT.N), P = breath(power(x, 0, w), FT.N, FT.fs, (o.breathDb === undefined) ? FT.breathDb : o.breathDb);
    var bank = melBank(nb, FT.N, FT.fs, fmin, FT.fmax), E = bandEnergies(P, bank), lE = logBands(E, floorDb), c = dct(lE);
    return { x: x, P: P, bank: bank, E: E, logE: lE, c: c };
  }

  /* ---------- feature sounds (64 ms at 16 kHz) ---------- */
  function sound(name) {
    var N = 1024, fs = 16000, x = new Float64Array(N), n, r;
    if (name === 'vowel') x = vowelFrame(150, N, fs, 3);
    else if (name === 'hiss') {
      var g = gaussNoise(N + 1, 5);
      for (n = 0; n < N; n++) x[n] = g[n + 1] - 0.5 * g[n];   /* white noise tilted toward the highs */
    } else if (name === 'drum') {
      var g2 = gaussNoise(N, 9);
      for (n = 0; n < N; n++) {
        var t = n / fs;
        x[n] = Math.exp(-t / 0.012) * Math.sin(2 * Math.PI * 100 * t) + 0.6 * Math.exp(-t / 0.002) * g2[n];
      }
    } else if (name === 'chord') {
      var fr = [261.63, 329.63, 392.00], i, h; r = rng(21);
      for (i = 0; i < 3; i++) for (h = 1; h <= 2; h++) {
        var ph = 2 * Math.PI * r(), a = 1 / h;
        for (n = 0; n < N; n++) x[n] += a * Math.sin(2 * Math.PI * fr[i] * h * n / fs + ph);
      }
    }
    var tot = 0; for (n = 0; n < N; n++) tot += x[n] * x[n];
    var sc = 0.3 / Math.sqrt(tot / N); for (n = 0; n < N; n++) x[n] *= sc;
    return x;
  }
  function features(x) {
    var N = x.length, fs = 16000, w = hann(N), P = power(x, 0, w), M = P.map(Math.sqrt), k, n;
    var sM = 0, sMf = 0; for (k = 0; k < M.length; k++) { sM += M[k]; sMf += M[k] * k * fs / N; }
    var centroid = sMf / sM, cum = 0, roll = 0;
    for (k = 0; k < M.length; k++) { cum += M[k]; if (cum >= 0.85 * sM) { roll = k * fs / N; break; } }
    var lg = 0, ar = 0; for (k = 0; k < P.length; k++) { var p = Math.max(P[k], 1e-10); lg += Math.log(p); ar += p; }
    var flat = Math.exp(lg / P.length) / (ar / P.length);
    var zc = [], z = 0, Z = 320; for (n = 1; n < N; n++) { if ((x[n - 1] >= 0) !== (x[n] >= 0)) { z++; if (n < Z) zc.push(n); } }
    var rms = 0; for (n = 0; n < N; n++) rms += x[n] * x[n]; rms = Math.sqrt(rms / N);
    var chroma = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    /* fix wave 2: fold each spectral peak (frequency refined by a parabola on log power) to its nearest note,
       so a 64 ms window's leakage into the neighboring semitones does not light them up */
    for (k = 2; k < P.length - 1; k++) {
      if (!(P[k] > P[k - 1] && P[k] >= P[k + 1])) continue;
      var la = Math.log(P[k - 1] + 1e-20), lb = Math.log(P[k] + 1e-20), lc = Math.log(P[k + 1] + 1e-20), den = la - 2 * lb + lc;
      var f = (k + (den !== 0 ? 0.5 * (la - lc) / den : 0)) * fs / N; if (f < 55) continue;
      var pc = ((Math.round(12 * Math.log2(f / 440)) + 9) % 12 + 12) % 12;
      chroma[pc] += P[k - 1] + P[k] + P[k + 1];
    }
    return { P: P, centroid: centroid, rolloff: roll, flatness: flat, zcr: z / (N - 1), zc: zc, rms: rms, chroma: chroma };
  }

  return { rng: rng, gaussNoise: gaussNoise, hann: hann, power: power, complexFrame: complexFrame, db: db,
    PSD: PSD, psdSignal: psdSignal, welch: welch, psdTrue: psdTrue,
    DN: DN, dnSignals: dnSignals, stftPower: stftPower, noisePSD: noisePSD, subtract: subtract, wiener: wiener,
    FT: FT, hzToMel: hzToMel, melToHz: melToHz, envelopeDb: envelopeDb, vowelFrame: vowelFrame, melBank: melBank,
    bandEnergies: bandEnergies, logBands: logBands, dct: dct, idct: idct, mfccChain: mfccChain, breath: breath, sound: sound, features: features };
})();

