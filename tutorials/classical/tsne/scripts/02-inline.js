
   (function () {
     /* Seeded RNG so the data is fixed; Reset restores the load-time seed. */
     function mulberry32(a) {
       return function () {
         a |= 0; a = a + 0x6D2B79F5 | 0;
         var t = Math.imul(a ^ a >>> 15, 1 | a);
         t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
         return ((t ^ t >>> 14) >>> 0) / 4294967296;
       };
     }
     function makeNormal(rng) {
       var spare = null;
       return function () {
         if (spare !== null) { var v = spare; spare = null; return v; }
         var u = 0, v = 0;
         while (u === 0) u = rng();
         while (v === 0) v = rng();
         var r = Math.sqrt(-2 * Math.log(u)), th = 2 * Math.PI * v;
         spare = r * Math.sin(th);
         return r * Math.cos(th);
       };
     }

     var N = 300, D = 24, NB = 4;
     /* Canvas colours come from the --fig-* theme tokens, read fresh on
        every draw so a theme flip repaints in the new palette. The rgb
        fallbacks only cover a page without the token sheet. */
     function tokenRgb(name, fallback) {
       var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
       var m = v.match(/^#([0-9a-f]{6})$/i);
       if (m) { var n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
       m = v.match(/rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/);
       if (m) return [+m[1], +m[2], +m[3]];
       return fallback;
     }
     function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
     function rgbStr(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
     var PAL = null;
     function refreshPalette() {
       PAL = {
         bg: tokenRgb('--fig-bg', [248, 250, 252]),
         panel: tokenRgb('--fig-panel', [255, 255, 255]),
         border: tokenRgb('--fig-border', [203, 213, 225]),
         ink: tokenRgb('--fig-ink', [30, 41, 59]),
         muted: tokenRgb('--fig-muted', [100, 116, 139]),
         violet: tokenRgb('--fig-violet', [109, 40, 217]),
         labels: [tokenRgb('--fig-blue', [37, 99, 235]), tokenRgb('--fig-amber', [180, 83, 9]),
                  tokenRgb('--fig-teal', [15, 118, 110]), tokenRgb('--fig-rose', [190, 18, 60])]
       };
       GRAYRGB = PAL.muted;
       COLRGB = PAL.labels;
     }
     var SCALE = 60; /* hard clamp on embedding coords; the camera auto-fits separately */

     var canvas = document.getElementById('tsneCanvas');
     var statsEl = document.getElementById('tsneStats');
     var statsLiveEl = document.getElementById('tsneStatsLive');
     var playBtn = document.getElementById('tsnePlay');
     var resetBtn = document.getElementById('tsneReset');
     var pcaBtn = document.getElementById('tsnePca');
     var perpSlider = document.getElementById('perpSlider');

     var legendGray = document.getElementById('tsneLegendGray');
     var legendColors = document.getElementById('tsneLegendColors');
     if (!canvas || !canvas.getContext) return;
     var ctx = canvas.getContext('2d');
     var W = 560, H = 370;   /* logical drawing units; the backing store follows the displayed size x devicePixelRatio */
     var FSZ = 22;           /* logical font size that renders about 12 css px at the current displayed width */
     function fitCanvas() {
       var cssW = canvas.clientWidth || W;
       var dpr = window.devicePixelRatio || 1;
       var bw = Math.round(cssW * dpr), bh = Math.round(cssW * H / W * dpr);
       if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
       ctx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
       FSZ = Math.max(14, Math.ceil(12.0 * W / cssW));
     }

     /* ---- camera: zoom-to-fit so the cloud fills the frame.
        Snapped at rest (dead still); eased while the dots crawl so it follows
        the spread smoothly instead of jumping. No motion streaks, ever. ---- */
     var view = { cx: 0, cy: 0, half: 1, halfX: 1, halfY: 1 };
     var MAP_W = 404; /* main map width; the right strip is the reserved zoom panel, so the zoom never covers map points */
     function fitBounds(gx, gy, halfMin) {
       var mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity, i, x, y;
       for (i = 0; i < N; i++) {
         x = gx(i); y = gy(i);
         if (x < mnx) mnx = x; if (x > mxx) mxx = x;
         if (y < mny) mny = y; if (y > mxy) mxy = y;
       }
       var halfX = Math.max((mxx - mnx) / 2 * 1.12, halfMin);
       var halfY = Math.max((mxy - mny) / 2 * 1.12, halfMin);
       var half = Math.max(halfX, halfY);
       if (half > 85) { half = 85; halfX = Math.min(halfX, 85); halfY = Math.min(halfY, 85); }
       return { cx: (mnx + mxx) / 2, cy: (mny + mxy) / 2, half: half, halfX: halfX, halfY: halfY };
     }
     function snapTsneView(halfMin) {
       function gx(i) { return Y[2 * i]; }
       function gy(i) { return Y[2 * i + 1]; }
       var t = fitBounds(gx, gy, halfMin);
       view.cx = t.cx; view.cy = t.cy; view.half = t.half; view.halfX = t.halfX; view.halfY = t.halfY;
     }
     function easeView() {
       function gx(i) { return Y[2 * i]; }
       function gy(i) { return Y[2 * i + 1]; }
       var t = fitBounds(gx, gy, 8);
       var dh = t.half / view.half;
       var f = (dh > 2 || dh < 0.5) ? 0.55 : 0.20;
       view.cx += (t.cx - view.cx) * f;
       view.cy += (t.cy - view.cy) * f;
       view.half += (t.half - view.half) * f;
       view.halfX += (t.halfX - view.halfX) * f;
       view.halfY += (t.halfY - view.halfY) * f;
     }

     /* ---- data: 4 clusters in 24-D, each with 3 sub-clusters (fixed seed) ---- */
     var X = new Float64Array(N * D);
     var lab = new Uint8Array(N);
     function buildData() {
       var rng = mulberry32(2026);
       var g = makeNormal(rng);
       var b, s, k, d, i;
       i = 0;
       for (b = 0; b < NB; b++) {
         var mm = [];
         for (d = 0; d < D; d++) mm.push((rng() * 2 - 1) * 4);
         for (s = 0; s < 3; s++) {
           var off = [], nrm = 0;
           for (d = 0; d < D; d++) { off.push(g()); nrm += off[d] * off[d]; }
           nrm = Math.sqrt(nrm) || 1;
           var sm = [];
           for (d = 0; d < D; d++) sm.push(mm[d] + off[d] / nrm * 3.0);
           for (k = 0; k < 25; k++) {
             lab[i] = b;
             for (d = 0; d < D; d++) X[i * D + d] = sm[d] + g();
             i++;
           }
         }
       }
     }

     var dist2 = new Float64Array(N * N);
     function buildDist() {
       for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
         var s = 0;
         for (var d = 0; d < D; d++) { var t = X[i * D + d] - X[j * D + d]; s += t * t; }
         dist2[i * N + j] = s;
       }
     }

     /* ---- P matrix: binary search on sigma_i per point.
        Runs in small row chunks via setTimeout so the page stays responsive.
        A token cancels a stale run when a newer one starts. ---- */
     var S = null;
     var pJobToken = 0;
     var P_ROWS_PER_CHUNK = 10;
     function computePRow(P, i, logPerp, row) {
       var lo = 1e-10, hi = 1e10, sigma = 1, it, j;
       for (it = 0; it < 50; it++) {
         sigma = Math.sqrt(lo * hi);
         var sum = 0;
         for (j = 0; j < N; j++) {
           if (j === i) continue;
           var v = Math.exp(-dist2[i * N + j] / (2 * sigma * sigma));
           row[j] = v; sum += v;
         }
         if (!(sum > 0)) sum = 1;
         var H = 0;
         for (j = 0; j < N; j++) {
           if (j === i) continue;
           var p = row[j] / sum;
           if (p > 0) H -= p * Math.log(p) / Math.LN2;
         }
         if (H > logPerp) hi = sigma; else lo = sigma;
       }
       sigma = Math.sqrt(lo * hi);
       var sum2 = 0;
       for (j = 0; j < N; j++) {
         if (j === i) continue;
         var v2 = Math.exp(-dist2[i * N + j] / (2 * sigma * sigma));
         row[j] = v2; sum2 += v2;
       }
       if (!(sum2 > 0)) sum2 = 1;
       for (j = 0; j < N; j++) { if (j === i) continue; P[i * N + j] = row[j] / sum2; }
     }
     function computePChunked(perpV, onProgress, onDone) {
       var token = ++pJobToken;
       var P = new Float64Array(N * N);
       var row = new Float64Array(N);
       var logPerp = Math.log(perpV) / Math.LN2;
       var i = 0;
       function chunk() {
         if (token !== pJobToken) return; /* superseded by a newer run */
         var end = Math.min(i + P_ROWS_PER_CHUNK, N);
         for (; i < end; i++) computePRow(P, i, logPerp, row);
         if (onProgress) onProgress(i / N);
         if (i < N) { setTimeout(chunk, 0); return; }
         var SJ = new Float64Array(N * N);
         for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
           if (a !== b) SJ[a * N + b] = (P[a * N + b] + P[b * N + a]) / (2 * N);
         }
         S = SJ; sCache[perpV] = SJ;
         onDone();
       }
       chunk();
     }

     /* ---- run state: rest -> s1 -> s2 -> s3 -> done.
        Dots start gray; label colors fade in as the clusters form. ---- */
     var Y = new Float64Array(2 * N), V = new Float64Array(2 * N);
     var scatter = new Float64Array(2 * N); /* the raw start draws, kept so the PCA view can start from the same scatter */
     var scatterVersion = 0;
     var num = new Float64Array(N * N), grad = new Float64Array(2 * N);
     var iter = 0, seedCount = 0, blewUp = false;
     var perp = 30, lr = 200, exagg = 4;
     var mode = 'tsne';            /* 'tsne' | 'pca' */
     var stage = 'rest';           /* rest | s1 | s2 | s3 | done */
     var colorFade = 0;            /* 0 = all gray, 1 = full label colors */
     var previewKind = null;       /* null | 'perp' */
     var computingPerp = null;     /* perplexity whose finished map is computing; canvas shows a computing panel, never the old map under the new label */
     var finishedCache = {};       /* perplexity -> finished Y, so returning to a value is instant */
     var sCache = {};              /* perplexity -> neighbor probabilities S */
     var statsNote = null;         /* one-shot message overriding the stage text */
     var pProgress = null;         /* null when the P matrix is ready */
     var pStale = false;
     var timer = null;
     var STEP_MS = 50, ITERS_PER_TICK = 9; /* smooth motion: 9 iterations per 50 ms frame, 1500 iterations in about 10 s. The visual status updates every tick so the printed iteration agrees with the canvas; the aria-live region announces settled states only. */
     var S1_END = 250, S2_END = 1000, MAX_ITER = 1500;
     var TRACK = 0;                /* the ringed dot: the one focal highlight per stage */

     function seedTiny(seed) {
       var rng = mulberry32(seed);
       var g = makeNormal(rng);
       for (var k = 0; k < 2 * N; k++) { var d = g(); scatter[k] = d; Y[k] = d * 1e-4; V[k] = 0; }
       scatterVersion++;
     }
     function freshStart(seed) {
       stopTimer();
       seedTiny(seed);
       iter = 0; colorFade = 0; stage = 'rest';
       pcaProgress = 1;
       previewKind = null; statsNote = null; blewUp = false;
       snapTsneView(1e-9);
       playBtn.textContent = 'Play';
       updateLegend();
     }

     /* The rest map: the finished run from seed 2026 at perplexity 30, made by
        running this same code headlessly (records/c/build/b_tsne.py). */
     var REST_Y = [17.651,-6.855,16.990,-6.242,17.791,-6.273,18.179,-8.530,19.670,-7.316,17.908,-7.520,18.900,-4.625,19.588,-7.742,18.115,-5.617,19.060,-6.576,18.251,-6.567,17.092,-7.024,18.290,-6.856,18.556,-8.915,17.898,-6.045,17.345,-7.789,17.975,-9.198,18.591,-6.077,19.110,-8.254,18.960,-7.844,18.096,-7.657,18.540,-7.196,18.172,-7.276,16.941,-7.288,18.875,-6.511,20.276,-6.469,21.550,-10.114,20.645,-10.546,21.769,-9.083,21.278,-8.615,20.594,-9.015,20.665,-8.836,22.284,-8.465,20.539,-10.177,21.108,-9.420,21.616,-9.495,20.494,-8.009,19.498,-8.553,21.603,-8.109,21.172,-8.872,23.055,-7.632,22.144,-9.679,20.639,-10.463,22.236,-9.779,22.694,-9.024,20.294,-8.421,19.914,-9.083,21.483,-8.614,22.152,-8.491,21.871,-10.088,22.012,-5.129,20.945,-4.768,21.088,-5.281,21.679,-4.599,21.134,-6.599,21.900,-4.390,19.787,-5.487,22.751,-6.596,21.597,-3.889,21.858,-6.757,20.315,-5.799,19.754,-5.321,19.988,-6.784,20.751,-5.782,20.469,-4.632,22.649,-4.656,22.033,-5.562,20.908,-7.159,22.193,-7.236,21.277,-6.483,21.015,-4.941,20.309,-3.916,19.085,-5.889,20.124,-5.229,21.810,-5.697,-19.799,10.103,-19.409,8.815,-19.989,9.239,-17.368,8.192,-19.895,7.745,-20.603,10.004,-21.467,9.104,-21.116,9.012,-20.624,8.673,-20.791,7.796,-18.784,9.271,-19.546,8.487,-21.974,9.286,-20.221,7.812,-19.705,9.075,-18.608,8.998,-20.984,5.586,-19.903,9.318,-18.968,10.324,-19.431,8.203,-18.726,9.587,-20.222,8.202,-20.743,10.136,-18.709,8.551,-19.715,7.748,-21.022,5.834,-16.918,6.324,-18.962,4.900,-17.085,7.018,-18.571,7.432,-19.105,6.519,-18.084,7.114,-18.331,5.377,-18.139,4.869,-18.641,6.712,-17.478,5.048,-17.248,6.661,-18.540,7.154,-17.996,6.253,-17.949,6.120,-20.153,6.557,-18.055,7.392,-18.429,6.577,-17.703,7.799,-19.050,6.371,-22.823,8.785,-19.419,5.689,-19.811,6.322,-17.609,6.093,-19.801,4.813,-23.588,6.461,-21.068,7.144,-23.328,6.893,-21.534,6.607,-21.924,7.256,-23.040,7.392,-22.322,7.553,-22.090,6.744,-21.200,6.773,-21.664,5.894,-22.639,7.589,-22.284,5.289,-22.406,6.370,-24.269,7.166,-23.475,5.515,-21.499,7.502,-21.583,4.715,-23.058,8.389,-22.116,4.731,-23.580,5.971,-21.718,7.877,-21.045,6.715,-23.063,6.921,-21.966,6.492,-22.565,5.937,-9.064,-22.227,-8.452,-22.939,-9.451,-23.343,-8.029,-25.173,-9.307,-23.269,-7.696,-23.258,-9.353,-22.682,-8.411,-22.853,-8.140,-23.729,-8.421,-22.383,-9.639,-23.015,-10.277,-22.677,-7.940,-23.737,-9.651,-24.426,-8.823,-24.076,-9.806,-20.921,-9.054,-24.579,-10.036,-23.073,-8.679,-24.256,-7.255,-23.598,-8.471,-22.610,-9.114,-23.627,-7.905,-21.504,-9.276,-21.794,-9.220,-22.524,-4.769,-20.665,-6.760,-21.298,-5.007,-22.389,-5.926,-19.427,-6.250,-22.747,-4.902,-21.512,-4.461,-21.723,-5.590,-23.069,-6.267,-21.997,-6.194,-21.986,-5.199,-22.821,-5.325,-21.793,-5.812,-22.176,-6.163,-20.963,-4.307,-22.873,-5.896,-20.892,-6.823,-19.746,-5.105,-20.773,-5.267,-21.495,-4.055,-21.623,-4.557,-21.914,-5.874,-22.441,-6.506,-22.045,-6.552,-21.997,-5.365,-21.813,-8.938,-18.543,-9.015,-19.238,-6.461,-18.301,-7.020,-19.172,-7.964,-17.673,-7.693,-18.881,-8.833,-18.946,-7.655,-18.926,-8.977,-19.665,-8.954,-19.664,-8.049,-19.332,-7.883,-19.608,-8.738,-20.505,-7.224,-18.616,-7.220,-19.563,-8.372,-19.407,-9.441,-20.698,-9.935,-19.243,-8.320,-18.769,-9.263,-19.304,-7.732,-18.566,-8.549,-20.922,-7.573,-20.429,-9.129,-18.871,-9.023,-18.227,9.979,23.502,7.511,23.595,8.525,23.015,7.038,23.984,7.558,22.830,9.169,24.170,6.613,22.328,7.383,22.175,8.761,24.534,6.018,23.006,7.549,21.952,7.814,22.173,8.991,23.316,5.520,22.913,6.524,22.290,8.120,23.875,9.718,18.351,7.887,22.622,6.369,23.375,6.947,23.892,8.240,24.435,7.066,22.976,7.289,22.956,7.715,23.194,6.156,22.816,4.961,19.264,5.498,18.666,6.179,21.453,5.036,19.909,8.108,19.625,4.918,20.295,6.175,19.813,6.754,19.020,6.399,19.805,6.024,18.527,6.750,19.385,7.160,20.642,6.243,20.520,8.016,21.144,6.070,19.340,5.885,19.537,5.900,18.670,5.866,20.728,6.122,20.095,6.679,19.861,5.259,19.847,5.158,20.563,6.925,18.913,5.417,20.105,7.412,18.088,9.974,20.238,7.898,19.035,9.222,21.452,9.752,23.311,9.325,21.746,10.484,22.366,6.583,24.200,10.443,20.089,10.500,21.876,8.984,20.781,9.604,20.716,9.034,23.645,9.193,20.661,10.726,20.577,8.930,19.426,8.125,20.647,8.931,19.949,10.307,23.339,10.194,19.711,10.732,21.501,7.154,20.343,8.886,20.577,8.747,21.218,8.710,21.914,8.254,20.646];
     function restFinished() {
       freshStart(2026);
       if (REST_Y.length === 2 * N) {
         for (var k = 0; k < 2 * N; k++) { Y[k] = REST_Y[k]; V[k] = 0; }
         iter = MAX_ITER; stage = 'done'; colorFade = 1;
         snapTsneView(1e-9);
       }
       updateLegend();
     }
     function stepTsne(steps) {
       if (!S) return;
       for (var s = 0; s < steps; s++) {
         var e = (iter < 250) ? exagg : 1; /* early exaggeration only */
         var alpha = (iter < 250) ? 0.5 : 0.8;
         var Z = 0, i, j, k;
         /* symmetric pairs only: S and the Student-t values are symmetric,
            so each pair is computed once and its force applied to both ends */
         for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) {
           var dx = Y[2 * i] - Y[2 * j], dy = Y[2 * i + 1] - Y[2 * j + 1];
           var w = 1 / (1 + dx * dx + dy * dy);
           num[i * N + j] = w; Z += 2 * w;
         }
         for (k = 0; k < 2 * N; k++) grad[k] = 0;
         for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) {
           var pij = S[i * N + j] * e, q = num[i * N + j] / Z;
           var f = 4 * (pij - q) * num[i * N + j];
           var fx = f * (Y[2 * i] - Y[2 * j]), fy = f * (Y[2 * i + 1] - Y[2 * j + 1]);
           grad[2 * i] += fx; grad[2 * i + 1] += fy;
           grad[2 * j] -= fx; grad[2 * j + 1] -= fy;
         }
         for (k = 0; k < 2 * N; k++) {
           /* gradient DESCENT: step down the gradient */
           V[k] = alpha * V[k] - lr * grad[k];
           Y[k] += V[k];
           if (Y[k] > SCALE) Y[k] = SCALE; else if (Y[k] < -SCALE) Y[k] = -SCALE;
         }
         var bad = false;
         for (k = 0; k < 2 * N; k++) if (!isFinite(Y[k])) { bad = true; break; }
         if (bad) {
           /* step size too high: take a fresh random start and say so */
           seedCount++;
           seedTiny(2026 * 1000 + seedCount * 7919 + 13);
           iter = 0; stage = 's1'; blewUp = true;
         } else iter++;
       }
     }

     /* ---- PCA baseline: power iteration on the 24x24 covariance ---- */
     var pcaXY = null;
     function computePCA() {
       var mean = new Float64Array(D), C = new Float64Array(D * D);
       var i, a, b, d;
       for (i = 0; i < N; i++) for (d = 0; d < D; d++) mean[d] += X[i * D + d];
       for (d = 0; d < D; d++) mean[d] /= N;
       for (i = 0; i < N; i++) for (a = 0; a < D; a++) {
         var xa = X[i * D + a] - mean[a];
         for (b = 0; b < D; b++) C[a * D + b] += xa * (X[i * D + b] - mean[b]);
       }
       function topVec(M) {
         var v = new Float64Array(D), nv = new Float64Array(D);
         var r = mulberry32(5), d;
         for (d = 0; d < D; d++) v[d] = r() - 0.5;
         for (var it = 0; it < 200; it++) {
           for (var x = 0; x < D; x++) { var s = 0; for (var y = 0; y < D; y++) s += M[x * D + y] * v[y]; nv[x] = s; }
           var nrm = 0;
           for (d = 0; d < D; d++) nrm += nv[d] * nv[d];
           nrm = Math.sqrt(nrm) || 1;
           for (d = 0; d < D; d++) v[d] = nv[d] / nrm;
         }
         return v;
       }
       var v1 = topVec(C);
       var Cv1 = new Float64Array(D), lam = 0;
       for (a = 0; a < D; a++) { var s = 0; for (b = 0; b < D; b++) s += C[a * D + b] * v1[b]; Cv1[a] = s; lam += v1[a] * s; }
       for (a = 0; a < D; a++) for (b = 0; b < D; b++) C[a * D + b] -= lam * v1[a] * v1[b];
       var v2 = topVec(C);
       var px = new Float64Array(N), py = new Float64Array(N), mx = 0;
       for (i = 0; i < N; i++) {
         var s1 = 0, s2 = 0;
         for (d = 0; d < D; d++) { s1 += (X[i * D + d] - mean[d]) * v1[d]; s2 += (X[i * D + d] - mean[d]) * v2[d]; }
         px[i] = s1; py[i] = s2;
         if (Math.abs(s1) > mx) mx = Math.abs(s1);
         if (Math.abs(s2) > mx) mx = Math.abs(s2);
       }
       pcaXY = { x: px, y: py, s: (mx > 0 ? 55 / mx : 1) };
     }
     function snapPcaView() {
       if (!pcaXY) return;
       syncPcaPositions();
       function gx(i) { return pcaCurX[i]; }
       function gy(i) { return pcaCurY[i]; }
       var t = fitBounds(gx, gy, 8);
       view.cx = t.cx; view.cy = t.cy; view.half = t.half; view.halfX = t.halfX; view.halfY = t.halfY;
     }

     /* ---- PCA view animation: Play runs the same random scatter the t-SNE
        view starts from and glides it into the linear shadow, so the two
        views stay comparable. pcaProgress 1 is the formed shadow, which is
        what the PCA view shows at rest; Play replays the arrival from 0. ---- */
     var pcaProgress = 1;
     var pcaTimer = null;
     var pcaStart = null;          /* start positions, in PCA units */
     var pcaStartVersion = -1;
     var pcaCurX = null, pcaCurY = null;
     var PCA_ANIM_MS = 10000, PCA_FRAME_MS = 100;
     function pcaEase(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
     function buildPcaStart() {
       if (!pcaXY) return;
       function gx(i) { return pcaXY.x[i]; }
       function gy(i) { return pcaXY.y[i]; }
       var t = fitBounds(gx, gy, 8);
       var k = t.half / 1.30 * 0.45;
       pcaStart = new Float64Array(2 * N);
       for (var i = 0; i < N; i++) {
         pcaStart[2 * i] = t.cx + scatter[2 * i] * k;
         pcaStart[2 * i + 1] = t.cy + scatter[2 * i + 1] * k;
       }
       pcaStartVersion = scatterVersion;
     }
     function syncPcaPositions() {
       if (!pcaXY) return;
       if (!pcaStart || pcaStartVersion !== scatterVersion) buildPcaStart();
       if (!pcaCurX) { pcaCurX = new Float64Array(N); pcaCurY = new Float64Array(N); }
       var e = pcaEase(pcaProgress);
       for (var i = 0; i < N; i++) {
         pcaCurX[i] = pcaStart[2 * i] + (pcaXY.x[i] - pcaStart[2 * i]) * e;
         pcaCurY[i] = pcaStart[2 * i + 1] + (pcaXY.y[i] - pcaStart[2 * i + 1]) * e;
       }
     }
     function easePcaView() {
       syncPcaPositions();
       function gx(i) { return pcaCurX[i]; }
       function gy(i) { return pcaCurY[i]; }
       var t = fitBounds(gx, gy, 8);
       var dh = t.half / view.half;
       var f = (dh > 2 || dh < 0.5) ? 0.55 : 0.35;
       view.cx += (t.cx - view.cx) * f;
       view.cy += (t.cy - view.cy) * f;
       view.half += (t.half - view.half) * f;
       view.halfX += (t.halfX - view.halfX) * f;
       view.halfY += (t.halfY - view.halfY) * f;
     }
     function stopPcaTimer() {
       if (pcaTimer) { clearTimeout(pcaTimer); pcaTimer = null; }
     }
     function pcaFrame() {
       pcaTimer = null;
       pcaProgress = Math.min(1, pcaProgress + PCA_FRAME_MS / PCA_ANIM_MS);
       easePcaView();
       if (pcaProgress >= 1) {
         playBtn.textContent = 'Play';
         /* snap exactly to the PCA rest state before the final draw, so the
            replay ends on the rest frame itself, not an eased approximation */
         snapPcaView();
       }
       else pcaTimer = setTimeout(pcaFrame, PCA_FRAME_MS);
       draw(); updateStats();
     }
     function togglePcaPlay() {
       if (pcaTimer) {
         stopPcaTimer();
         playBtn.textContent = 'Play';
         draw(); updateStats();
         return;
       }
       if (!pcaXY) computePCA();
       if (pcaProgress >= 1) {
         /* a formed shadow: replay the arrival from the start scatter */
         pcaProgress = 0;
         snapPcaView();
       }
       playBtn.textContent = 'Pause';
       draw(); updateStats();
       pcaTimer = setTimeout(pcaFrame, PCA_FRAME_MS);
     }

     /* ---- color: gray at the start; label colors fade in with cluster formation ---- */
     var GRAYRGB = [100, 116, 139];
     var COLRGB = [[37, 99, 235], [180, 83, 9], [15, 118, 110], [190, 18, 60]];
     /* Each label hides 3 sub-groups (data order: 25 points per sub-group).
        Shade them dark / base / light so the drawing shows whether a view
        keeps the sub-groups apart (t-SNE) or blurs them together (PCA). */
     function shadeRgb(c, sub) {
       if (sub === 0) return [Math.round(c[0] * 0.62), Math.round(c[1] * 0.62), Math.round(c[2] * 0.62)];
       if (sub === 2) return [Math.round(c[0] + (255 - c[0]) * 0.5), Math.round(c[1] + (255 - c[1]) * 0.5), Math.round(c[2] + (255 - c[2]) * 0.5)];
       return c;
     }
     function subOf(i) { return Math.floor(i / 25) % 3; }
     function dotColor(i) {
       /* In PCA mode the colors key on the PCA arrival itself, not on the
          t-SNE run's fade: full label colors at rest, fading in with the
          eased progress as the replay forms the shadow. */
       var f = (mode === 'pca') ? pcaEase(pcaProgress) : colorFade;
       if (f <= 0) return rgbStr(GRAYRGB);
       var c = shadeRgb(COLRGB[lab[i]], subOf(i));
       if (f >= 1) return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
       var r = Math.round(GRAYRGB[0] + (c[0] - GRAYRGB[0]) * f);
       var g = Math.round(GRAYRGB[1] + (c[1] - GRAYRGB[1]) * f);
       var b = Math.round(GRAYRGB[2] + (c[2] - GRAYRGB[2]) * f);
       return 'rgb(' + r + ',' + g + ',' + b + ')';
     }

     /* ---- high-D nearest neighbors of one point (for the at-rest previews) ---- */
     function nearestK(ref, k) {
       var arr = [], j;
       for (j = 0; j < N; j++) {
         if (j === ref) continue;
         arr.push([dist2[ref * N + j], j]);
       }
       arr.sort(function (a, b) { return a[0] - b[0]; });
       var out = [];
       for (var m = 0; m < k && m < arr.length; m++) out.push(arr[m][1]);
       return out;
     }

     function roundRectPath(x, y, w, h, r) {
       ctx.beginPath();
       ctx.moveTo(x + r, y);
       ctx.arcTo(x + w, y, x + w, y + h, r);
       ctx.arcTo(x + w, y + h, x, y + h, r);
       ctx.arcTo(x, y + h, x, y, r);
       ctx.arcTo(x, y, x + w, y, r);
       ctx.closePath();
     }
     /* On-canvas corner card. 22px type so it stays 12px+ at 390px wide. */
     var lastCard = null;
     function drawCard(lines, opts) {
       var fs = (opts && opts.fs) || 22;
       ctx.font = fs + 'px sans-serif';
       var wMax = 0, i;
       for (i = 0; i < lines.length; i++) {
         ctx.font = fs + 'px sans-serif';
         var w = ctx.measureText(lines[i].t).width;
         if (w > wMax) wMax = w;
       }
       var pad = 14, lh = fs + 8;
       var cw = wMax + pad * 2, ch = lines.length * lh + pad * 2 - 6;
       var x0 = 12, y0 = (opts && opts.bottom) ? H - ch - 12 : 12;
       if (opts && opts.avoid) {
         /* Pick the corner with the fewest points under the card, so the
            card never sits on a cluster wherever the clusters landed. */
         var corners = [[12, H - ch - 12], [MAP_W - cw - 12, H - ch - 12], [12, 12], [MAP_W - cw - 12, 12]];
         var best = Infinity, ci, pi, cnt, cx0, cy0;
         for (ci = 0; ci < corners.length; ci++) {
           cx0 = corners[ci][0]; cy0 = corners[ci][1]; cnt = 0;
           for (pi = 0; pi < opts.avoid.length; pi++) {
             if (opts.avoid[pi][0] >= cx0 - 6 && opts.avoid[pi][0] <= cx0 + cw + 6 &&
                 opts.avoid[pi][1] >= cy0 - 6 && opts.avoid[pi][1] <= cy0 + ch + 6) cnt++;
           }
           if (cnt < best) { best = cnt; x0 = cx0; y0 = cy0; }
         }
       }
       ctx.fillStyle = rgba(PAL.panel, 0.94);
       ctx.strokeStyle = rgbStr(PAL.border);
       ctx.lineWidth = 1;
       roundRectPath(x0, y0, cw, ch, 10);
       ctx.fill(); ctx.stroke();
       lastCard = [x0, y0, cw, ch];
       ctx.fillStyle = rgbStr(PAL.ink);
       ctx.textAlign = 'left';
       ctx.textBaseline = 'alphabetic';
       for (i = 0; i < lines.length; i++) {
         ctx.font = fs + 'px sans-serif';
         ctx.fillText(lines[i].t, x0 + pad, y0 + pad + (i + 1) * lh - 7);
       }
     }
     /* ---- zoomed box: label A's 75 points refit to fill a box, so its three
        sub-group shades read at phone width (fix wave 2026-11-02). Placed
        where the fewest dots sit, clear of the corner card. ---- */
     function drawZoom(gx, gy, pts) {
       /* Reserved right panel: label A's 75 points refit to fill it, so its
          three sub-group shades read at phone width and the panel never
          covers a map point, at any perplexity. */
       var bw = W - MAP_W - 24, bh = H - 24, tl = FSZ + 10, i;
       var bx = MAP_W + 12, by = 12;
       var mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity, x, y;
       for (i = 0; i < 75; i++) {
         x = gx(i); y = gy(i);
         if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y;
       }
       var halfX = Math.max((mxx - mnx) / 2, 1e-9), halfY = Math.max((mxy - mny) / 2, 1e-9);
       var ccx = (mnx + mxx) / 2, ccy = (mny + mxy) / 2;
       var ih = bh - tl - 44;
       /* fixed scale across perplexities in t-SNE mode, so a packed label A
          really looks packed and a split one really looks split; PCA units
          differ, so that view refits */
       var sc = (mode === 'pca')
         ? Math.min((bw - 20) / (2 * halfX), ih / (2 * halfY))
         : Math.min((bw - 20) / 9, ih / 9);
       var ox = bx + bw / 2, oy = by + tl + 8 + ih / 2;
       ctx.fillStyle = rgbStr(PAL.panel); ctx.strokeStyle = rgbStr(PAL.muted); ctx.lineWidth = 2;
       roundRectPath(bx, by, bw, bh, 10); ctx.fill(); ctx.stroke();
       ctx.fillStyle = rgbStr(PAL.ink);
       var tfs = FSZ;
       ctx.font = tfs + 'px sans-serif';
       while (ctx.measureText('A, zoomed').width > bw - 12 && tfs > 12) {
         tfs--; ctx.font = tfs + 'px sans-serif';
       }
       ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
       ctx.fillText('A, zoomed', bx + bw / 2, by + FSZ + 4);
       ctx.save();
       roundRectPath(bx + 2, by + tl + 2, bw - 4, bh - tl - 42, 8); ctx.clip();
       for (i = 0; i < 75; i++) {
         ctx.fillStyle = dotColor(i);
         ctx.beginPath();
         ctx.arc(ox + (gx(i) - ccx) * sc, oy - (gy(i) - ccy) * sc, 5, 0, 6.2832);
         ctx.fill();
       }
       ctx.restore();
       ctx.font = Math.max(14, FSZ - 2) + 'px sans-serif';
       ctx.fillStyle = rgbStr(PAL.ink);
       ctx.fillText('75 points,', bx + bw / 2, by + bh - 28);
       ctx.fillText(mode === 'pca' ? 'refit here' : 'same scale', bx + bw / 2, by + bh - 6);
     }
     /* ---- drawing: gray dots, one ringed beacon, preview ghosts, stage cards ---- */
     function draw() {
       lastCard = null;
       refreshPalette();
       fitCanvas();
       ctx.fillStyle = rgbStr(PAL.bg);
       ctx.fillRect(0, 0, W, H);
       if (computingPerp !== null) {
         /* Label, legend, and picture agree while computing: the canvas
            names the perplexity being computed and shows no old map. */
         ctx.fillStyle = rgbStr(PAL.panel); ctx.strokeStyle = rgbStr(PAL.border); ctx.lineWidth = 2;
         roundRectPath(12, 12, W - 24, H - 24, 12); ctx.fill(); ctx.stroke();
         ctx.fillStyle = rgbStr(PAL.ink); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
         ctx.font = FSZ + 'px sans-serif';
         ctx.fillText('Computing the finished map', W / 2, H / 2 - 16);
         ctx.font = FSZ + 'px sans-serif';
         ctx.fillText('at perplexity ' + computingPerp + '...', W / 2, H / 2 + 22);
         return;
       }
       var usePca = (mode === 'pca' && pcaXY);
       if (usePca) syncPcaPositions();
       function gx(i) { return usePca ? pcaCurX[i] : Y[2 * i]; }
       function gy(i) { return usePca ? pcaCurY[i] : Y[2 * i + 1]; }
       var sc = Math.min(MAP_W * 0.96 / (2 * view.halfX), H * 0.96 / (2 * view.halfY));
       function X_(x) { return MAP_W / 2 + (x - view.cx) * sc; }
       function Y_(y) { return H / 2 - (y - view.cy) * sc; }
       var i;
       var pts = [];
       for (i = 0; i < N; i++) {
         pts.push([X_(gx(i)), Y_(gy(i))]);
         ctx.fillStyle = dotColor(i);
         ctx.beginPath();
         ctx.arc(pts[i][0], pts[i][1], 4.5, 0, 6.2832);
         ctx.fill();
       }
       if (usePca) {
         drawCard([{ t: 'PCA projection', b: true }], { fs: FSZ, avoid: pts });
         drawZoom(gx, gy, pts);
         return;
       }
       var tx = X_(Y[2 * TRACK]), ty = Y_(Y[2 * TRACK + 1]);
       /* At-rest preview ghosts: the touched knob's effect, drawn around the
          beacon dot. The beacon ring stays the one focal highlight; ghosts are
          subordinate annotations that name the knob's effect. */
       function drawPreview(kind) {
         var idx, k, j;
         if (kind === 'perp') {
           /* ring the beacon's `perp` nearest true neighbors: drag perplexity
              and watch the ringed neighbors multiply or shrink */
           idx = nearestK(TRACK, perp);
           ctx.strokeStyle = rgbStr(PAL.muted);
           ctx.lineWidth = 2;
           for (k = 0; k < idx.length; k++) {
             j = idx[k];
             ctx.beginPath();
             ctx.arc(X_(Y[2 * j]), Y_(Y[2 * j + 1]), 7, 0, 6.2832);
             ctx.stroke();
           }
         } /* only the 'perp' preview survives: the 'lr' and 'ex' previews
             were drawn from knobs this demo no longer has */
       }
       var showGhost = previewKind && !timer && stage === 'rest';
       if (showGhost) drawPreview(previewKind);
       /* the one focal highlight: the ringed tracking beacon (not at the end:
          the finished map belongs to the colors) */
       if (stage !== 'done') {
         ctx.strokeStyle = rgbStr(PAL.violet);
         ctx.lineWidth = 3;
         ctx.beginPath();
         ctx.arc(tx, ty, 9, 0, 6.2832);
         ctx.stroke();
       }
       /* one short tag names the view; the reveal itself lives in the legend */
       drawCard([{ t: 't-SNE map', b: true }], { fs: FSZ, avoid: pts });
       drawZoom(gx, gy, pts);
       /* name the beacon (or the perplexity preview rings) on the canvas,
          placed clear of the corner card */
       if (stage !== 'done') {
         var blab = showGhost ? ('rings mark its ' + perp + ' nearest neighbors') : 'follow this dot';
         ctx.font = FSZ + 'px sans-serif';
         var bw = ctx.measureText(blab).width, bh = FSZ;
         var cands = [[tx + 16, ty - 14], [tx - 16 - bw, ty - 14], [tx - bw / 2, ty + 18 + bh], [tx - bw / 2, ty - 18],
                      [tx + 16, ty + bh + 8], [tx - 16 - bw, ty + bh + 8]];
         /* pick the clear spot with the fewest dots under the label */
         var bx = cands[0][0], by = cands[0][1], ci2, bestN = Infinity;
         for (ci2 = 0; ci2 < cands.length; ci2++) {
           var cx2 = Math.max(8, Math.min(MAP_W - 8 - bw, cands[ci2][0])), cy2 = Math.max(bh + 6, Math.min(H - 8, cands[ci2][1]));
           var hitCard = lastCard && (cx2 < lastCard[0] + lastCard[2] && cx2 + bw > lastCard[0] && cy2 - bh < lastCard[1] + lastCard[3] && cy2 + 4 > lastCard[1]);
           if (hitCard) continue;
           var nUnder = 0;
           for (var pi2 = 0; pi2 < pts.length; pi2++) {
             if (pts[pi2][0] > cx2 - 5 && pts[pi2][0] < cx2 + bw + 5 && pts[pi2][1] > cy2 - bh - 5 && pts[pi2][1] < cy2 + 6) nUnder++;
           }
           if (nUnder < bestN) { bestN = nUnder; bx = cx2; by = cy2; }
         }
         ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
         ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = rgba(PAL.bg, 0.92);
         ctx.strokeText(blab, bx, by);
         ctx.fillStyle = rgbStr(PAL.violet);
         ctx.fillText(blab, bx, by);
       }
     }

     function updateLegend() {
       if (computingPerp !== null) {
         legendGray.style.visibility = 'hidden';
         legendColors.style.visibility = 'hidden';
         return;
       }
       /* PCA mode shows the label colors, so its legend is the color one;
          in t-SNE mode the colors count as revealed only at full fade. */
       var revealed = (mode === 'pca') || colorFade >= 0.4;   /* switch keys once the label colors are plainly visible */
       legendGray.style.visibility = revealed ? 'hidden' : 'visible';
       legendColors.style.visibility = revealed ? 'visible' : 'hidden';
     }

     function updateStats() {
       var s;
       if (computingPerp !== null && statsNote) {
         s = statsNote;
       } else if (pProgress !== null) {
         s = 'Computing neighbor probabilities... ' + Math.round(pProgress * 100) + '%';
       } else if (mode === 'pca') {
         s = (pcaProgress < 1)
           ? 'In the PCA replay, the points glide from the random scatter into the PCA projection.'
           : 'PCA shows the same points in one linear projection.';
       } else if (statsNote) {
         s = statsNote;
       } else if (stage === 'rest') {
         s = 'Random start at iteration 0 of ' + MAX_ITER + '.';
       } else if (stage === 's1' || stage === 's2' || stage === 's3') {
         if (!timer) s = 'Paused at iteration ' + iter + ' of ' + MAX_ITER + '.';
         else if (stage === 's1') s = 'Spreading out (iteration ' + iter + ' of ' + MAX_ITER + ').';
         else if (stage === 's2') s = 'Clusters forming (iteration ' + iter + ' of ' + MAX_ITER + ').';
         else s = 'Settling (iteration ' + iter + ' of ' + MAX_ITER + ').';
       } else if (stage === 'done') {
         s = 'Done. The clusters come from distances alone, never from the labels.';
       } else {
         s = '';
       }
       if (blewUp) s += ' (The map diverged, so it restarted.)';
       statsEl.textContent = s;
       /* Settled announcements only: computing percentages and running
          iteration counts stay visual, so a screen reader hears the
          finished, paused, PCA, and reset states, not every tick. */
       if (statsLiveEl && /^(Done\.|Finished map|PCA shows|Random start|Paused at|Replayed all)/.test(s) &&
           statsLiveEl.textContent !== s) statsLiveEl.textContent = s;
     }

     /* Reserve the tallest stats string up front so Play/Reset never changes
        the demo's height (the no-scroll rule: not even one pixel). */
     var STATS_CANDIDATES = [
       'Random start at iteration 0 of 1500.',
       'Computing neighbor probabilities... 100%',
       'PCA shows the same points in one linear projection.',
       'In the PCA replay, the points glide from the random scatter into the PCA projection.',
       'Computing the finished map at perplexity 100... 99%',
       'Finished map at perplexity 100. Play replays the run.',
       'Replayed all 1500 iterations at once from the same start, giving the same finished map.',
       'Spreading out (iteration 1500 of 1500).',
       'Clusters forming (iteration 1500 of 1500).',
       'Settling (iteration 1500 of 1500).',
       'Spreading out (iteration 1500 of 1500). (The map diverged, so it restarted.)',
       'Clusters forming (iteration 1500 of 1500). (The map diverged, so it restarted.)',
       'Settling (iteration 1500 of 1500). (The map diverged, so it restarted.)',
       'Paused at iteration 1500 of 1500.',
       'Done. The clusters come from distances alone, never from the labels.'
     ];
     function reserveStatsSpace() {
       var prev = statsEl.textContent, max = 0, i;
       for (i = 0; i < STATS_CANDIDATES.length; i++) {
         statsEl.textContent = STATS_CANDIDATES[i];
         max = Math.max(max, statsEl.getBoundingClientRect().height);
       }
       statsEl.textContent = prev;
       statsEl.style.minHeight = Math.ceil(max + 2) + 'px';
     }

     function stopTimer() {
       if (timer) { clearTimeout(timer); timer = null; }
       stopPcaTimer();
     }
     function tick() {
       timer = null;
       if (mode !== 'tsne') { playBtn.textContent = 'Play'; draw(); updateStats(); return; }
       var keepGoing = true;
       if (stage === 's1' || stage === 's2' || stage === 's3') {
         stepTsne(ITERS_PER_TICK);
         easeView();
         /* color follows the formation: gray while the cloud spreads, then a
            smooth fade as clusters form, full as the layout settles */
         var fp = (iter - S1_END) / (MAX_ITER - S1_END);
         if (fp < 0) fp = 0; else if (fp > 1) fp = 1;
         colorFade = fp * fp * (3 - 2 * fp);
         if (stage === 's1' && iter >= S1_END) stage = 's2';
         else if (stage === 's2' && iter >= S2_END) stage = 's3';
         if (iter >= MAX_ITER) {
           colorFade = 1; stage = 'done'; keepGoing = false;
           updateLegend();
         }
       } else {
         keepGoing = false;
         playBtn.textContent = 'Play';
       }
       /* reschedule BEFORE draw/updateStats: the readout must describe the
          running stage, not flash "Paused" on every tick */
       if (keepGoing) timer = setTimeout(tick, STEP_MS);
       draw(); updateLegend(); updateStats();
       if (!keepGoing && stage === 'done') playBtn.textContent = 'Play';
     }
     function beginPlay() {
       stopTimer();
       previewKind = null;
       statsNote = null;
       if (stage === 'rest') stage = 's1';
       playBtn.textContent = 'Pause';
       /* schedule BEFORE draw/updateStats: the readout must say Stage 1,
          never "Paused", while the run is going */
       timer = setTimeout(tick, STEP_MS);
       draw(); updateStats();
     }

     /* Run P for the current perplexity, then call fn. Play stays disabled
        while the matrix builds; nothing autoplays. */
     function ensurePThen(fn) {
       if (sCache[perp]) { S = sCache[perp]; pStale = false; fn(); return; }
       if (S && !pStale) { fn(); return; }
       stopTimer();
       playBtn.disabled = true; playBtn.textContent = 'Play';
       pProgress = 0; updateStats();
       computePChunked(perp,
         function (frac) { pProgress = frac; updateStats(); },
         function () {
           pProgress = null; pStale = false;
           playBtn.disabled = false;
           updateStats();
           fn();
         });
     }
     function cancelP() {
       pJobToken++;
       if (pProgress !== null) { pProgress = null; playBtn.disabled = false; updateStats(); }
     }
     /* Finished map for the current perplexity, from the same seed Play uses,
        computed in small chunks so the page stays responsive. note: text
        shown when it lands. A newer request cancels an older one. */
     var runToken = 0;
     function computeFinished(note) {
       var tok = ++runToken;
       stopTimer();
       computingPerp = perp;
       playBtn.disabled = true; playBtn.textContent = 'Play'; pcaBtn.disabled = true;
       draw(); updateLegend();
       if (finishedCache[perp]) {
         var cached = finishedCache[perp];
         freshStart(2026);
         for (var k = 0; k < 2 * N; k++) { Y[k] = cached[k]; V[k] = 0; }
         iter = MAX_ITER; stage = 'done'; colorFade = 1;
         computingPerp = null;
         snapTsneView(1e-9);
         statsNote = note;
         playBtn.disabled = false; pcaBtn.disabled = false; playBtn.textContent = 'Play';
         draw(); updateStats(); updateLegend();
         return;
       }
       ensurePThen(function () {
         if (tok !== runToken) return;
         playBtn.disabled = true; playBtn.textContent = 'Play';
         freshStart(2026); stage = 's1';
         computingPerp = perp;
         draw(); updateLegend();
         (function chunk() {
           if (tok !== runToken) return;
           var t0 = Date.now();
           while (iter < MAX_ITER && Date.now() - t0 < 24) stepTsne(30);
           statsNote = 'Computing the finished map at perplexity ' + perp + '... ' + Math.min(99, Math.round(iter / MAX_ITER * 100)) + '%';
           updateStats();
           if (iter < MAX_ITER) { setTimeout(chunk, 0); return; }
           stage = 'done'; colorFade = 1; snapTsneView(1e-9);
           finishedCache[perp] = Y.slice();
           computingPerp = null;
           statsNote = note;
           playBtn.disabled = false; pcaBtn.disabled = false; playBtn.textContent = 'Play';
           draw(); updateStats(); updateLegend();
         })();
       });
     }
     function backToRest(why) {
       cancelP();
       mode = 'tsne';
       pcaBtn.textContent = 'Show PCA';
       seedCount = 0;
       freshStart(2026);
       statsNote = why + ' changed, so the map restarts from a fresh gray scatter.';
       playBtn.disabled = false;
       draw(); updateStats();
     }

     playBtn.addEventListener('click', function () {
       if (playBtn.disabled) return;
       if (mode === 'pca') { togglePcaPlay(); return; }
       if (timer) {
         stopTimer();
         playBtn.textContent = 'Play';
         updateStats();
         return;
       }
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
         /* reduced motion: rerun the whole thing at once and say so */
         computeFinished('Replayed all 1500 iterations at once from the same start, giving the same finished map.');
         return;
       }
       statsNote = null;
       if (stage === 'done') {
         /* a finished run: replay from the same start the rest map came from */
         seedCount = 0;
         freshStart(2026);
         draw(); updateStats();
       }
       ensurePThen(beginPlay);
     });

     resetBtn.addEventListener('click', function () {
       runToken++; computingPerp = null; pcaBtn.disabled = false;
       if (perpT) { clearTimeout(perpT); perpT = null; }
       cancelP();
       mode = 'tsne';
       pcaBtn.textContent = 'Show PCA';
       /* Full initial state: perplexity 30, step size 200, exaggeration 4,
          and the exact initial scatter, restored from the same seed the page
          loads with (2026), not a fresh one. */
       perpSlider.value = '30'; perp = 30;
       var pv2 = document.getElementById('perpVal'); if (pv2) pv2.textContent = '30';
       perpSlider.setAttribute('aria-valuetext', 'perplexity 30 of 5 to 100');
       seedCount = 0;
       restFinished();
       S = null; pStale = true;
       draw(); updateStats();
       /* rebuild P for the default perplexity in the background: no autoplay */
       ensurePThen(function () { /* P ready; the tool waits at rest */ });
     });

     pcaBtn.addEventListener('click', function () {
       cancelP();
       if (mode === 'tsne') {
         if (!pcaXY) computePCA();
         mode = 'pca';
         stopTimer();
         playBtn.textContent = 'Play';
         pcaBtn.textContent = 'Back to t-SNE';
         playBtn.disabled = false;
         previewKind = null;
         snapPcaView();
       } else {
         mode = 'tsne';
         stopTimer();
         playBtn.textContent = 'Play';
         pcaBtn.textContent = 'Show PCA';
         playBtn.disabled = false;
         snapTsneView(stage === 'rest' ? 1e-9 : 8);
         /* the run stays paused where it was: press Play to resume */
       }
       draw(); updateStats(); updateLegend();
     });

     /* Each perplexity gets its finished map at rest: after the slider stops
        for 250 ms the run is computed in the background (about 2 s), then
        shown in color. Play replays that same run from the same start. */
     var perpT = null;
     perpSlider.addEventListener('input', function () {
       perp = parseInt(perpSlider.value, 10) || 30;
       var pv = document.getElementById('perpVal'); if (pv) pv.textContent = perp;
       perpSlider.setAttribute('aria-valuetext', 'perplexity ' + perp + ' of 5 to 100');

       runToken++;
       cancelP();
       S = null; pStale = true;
       stopTimer();
       mode = 'tsne'; pcaBtn.textContent = 'Show PCA';
       playBtn.disabled = true; playBtn.textContent = 'Play'; pcaBtn.disabled = true;
       computingPerp = perp;
       statsNote = 'Computing the finished map at perplexity ' + perp + '... 0%';
       draw(); updateLegend(); updateStats();
       if (perpT) clearTimeout(perpT);
       perpT = setTimeout(function () {
         perpT = null;
         computeFinished('Finished map at perplexity ' + perp + '. Play replays the run.');
       }, 250);
     });

     /* Narration stages, idempotent and clamped: 0 finished map at
        perplexity 30 (rest), 1 random start, 2 finished map at the current
        perplexity, 3 PCA projection. Repeating a stage changes nothing. */
     var tsneDemoEl = document.getElementById('tsneDemo');
     if (tsneDemoEl) tsneDemoEl.wtStep = function (ordinal) {
       var stageN = Math.max(0, Math.min(3, Math.round(ordinal) || 0));
       if (stageN === 0) {
         if (mode === 'tsne' && stage === 'done' && perp === 30 && computingPerp === null) return;
         runToken++; computingPerp = null; cancelP();
         mode = 'tsne'; pcaBtn.textContent = 'Show PCA';
         perpSlider.value = '30'; perp = 30;
         var pv = document.getElementById('perpVal'); if (pv) pv.textContent = '30';
         perpSlider.setAttribute('aria-valuetext', 'perplexity 30 of 5 to 100');
         seedCount = 0; restFinished(); statsNote = null;
         playBtn.disabled = false; pcaBtn.disabled = false;
         draw(); updateStats(); updateLegend();
       } else if (stageN === 1) {
         if (mode === 'tsne' && stage === 'rest' && iter === 0 && computingPerp === null) return;
         runToken++; computingPerp = null; cancelP();
         mode = 'tsne'; pcaBtn.textContent = 'Show PCA';
         seedCount = 0; freshStart(2026); statsNote = null;
         playBtn.disabled = false; pcaBtn.disabled = false;
         draw(); updateStats(); updateLegend();
       } else if (stageN === 2) {
         if (mode === 'tsne' && stage === 'done' && computingPerp === null) return;
         if (computingPerp === perp) return;
         mode = 'tsne'; pcaBtn.textContent = 'Show PCA';
         computeFinished('Finished map at perplexity ' + perp + '. Play replays the run.');
       } else {
         if (mode === 'pca' && pcaProgress >= 1) return;
         runToken++; computingPerp = null; cancelP();
         if (!pcaXY) computePCA();
         mode = 'pca'; stopTimer();
         playBtn.textContent = 'Play'; pcaBtn.textContent = 'Back to t-SNE';
         playBtn.disabled = false; pcaBtn.disabled = false;
         previewKind = null; pcaProgress = 1; syncPcaPositions();
         snapPcaView();
         draw(); updateStats(); updateLegend();
       }
     };

     /* ---- init: draw the rest frame immediately. The P matrix builds in the
        background; nothing moves until Play is pressed. No autoplay, ever. ---- */
     buildData();
     buildDist();
     seedCount = 0;
     restFinished();
     finishedCache[30] = Y.slice();
     canvas.setAttribute('data-theme-canvas', 'adaptive');
     draw(); updateStats(); updateLegend();
     if (window.MutationObserver) {
       new MutationObserver(function () { draw(); }).observe(document.documentElement,
         { attributes: true, attributeFilter: ['data-theme'] });
     }
     /* Reserve stats space after layout so Play/Reset never moves the page. */
     reserveStatsSpace();
     window.addEventListener('load', reserveStatsSpace);
     var rsT = null;
     window.addEventListener('resize', function () {
       if (rsT) clearTimeout(rsT);
       rsT = setTimeout(reserveStatsSpace, 200);
     });
     ensurePThen(function () { /* P ready; the tool waits at rest */ });
   })();

   