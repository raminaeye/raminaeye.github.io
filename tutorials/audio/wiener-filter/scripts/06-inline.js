
/* audio-series shared FFT v1 (2026-11-02). Copy byte-identical into each audio page.
   fft(re, im): in-place iterative radix-2 FFT, forward, unscaled (numpy "backward" norm).
   re, im: Float64Array of equal length N, N a power of two, 2 <= N <= 2048. */
function fft(re, im) {
  var N = re.length, i, j, k, len, half, step, t;
  if (N < 2 || N > 2048 || (N & (N - 1)) !== 0 || im.length !== N) throw new Error("fft: N must be a power of two, 2..2048");
  for (i = 1, j = 0; i < N; i++) {            /* bit-reversal permutation */
    var bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (len = 2; len <= N; len <<= 1) {        /* butterflies, log2 N stages */
    half = len >> 1; step = -2 * Math.PI / len;
    for (i = 0; i < N; i += len) {
      for (k = 0; k < half; k++) {
        var c = Math.cos(step * k), s = Math.sin(step * k);
        var a = i + k, b = a + half;
        var xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
        re[b] = re[a] - xr; im[b] = im[a] - xi;
        re[a] += xr; im[a] += xi;
      }
    }
  }
}
/* Slow DFT for the in-page self-check (PLAN 4.12). Returns max abs error vs fft. */
function fftSelfCheck(N) {
  var re = new Float64Array(N), im = new Float64Array(N), x = new Float64Array(N), n, k, err = 0;
  for (n = 0; n < N; n++) { x[n] = Math.sin(0.37 * n) + 0.5 * Math.cos(1.9 * n + 0.3); re[n] = x[n]; }
  fft(re, im);
  for (k = 0; k < N; k++) {
    var sr = 0, si = 0;
    for (n = 0; n < N; n++) { sr += x[n] * Math.cos(-2 * Math.PI * k * n / N); si += x[n] * Math.sin(-2 * Math.PI * k * n / N); }
    err = Math.max(err, Math.abs(sr - re[k]), Math.abs(si - im[k]));
  }
  return err;
}

