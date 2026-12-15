
(function () {
  var e = fftSelfCheck(256); if (!(e < 1e-6)) console.error('fft self-check failed', e); else console.log('fft self-check ok', e);
  var FS = 8000, NS = 1664, L = 256, R = 128, x = new Float64Array(NS), n, ph = 0;
  for (n = 0; n < NS; n++) { ph += 2 * Math.PI * (n < NS / 2 ? 500 : 1500) / FS; x[n] = Math.sin(ph); }
  var spec = DSP.spectrogram(x, L, R, L), M = spec.length, w = DSP.hann(L);
  var root = document.getElementById('tw'), cv = document.getElementById('tw-cv'), read = document.getElementById('tw-read'), card = document.getElementById('stftEq'), cur = 0;
  var STEP = [
    { m: 0, txt: 'Cut frame 0, the first <var>\\(L\\)</var>\u00a0samples.', lines: [0] },
    { m: 0, txt: 'Fade its edges with the Hann window (Section 4), so the cut makes no jump.', lines: [0] },
    { m: 0, txt: 'The DFT of the faded frame becomes column 0.', lines: [1] },
    { m: 3, txt: 'Hop <var>\\(R\\)</var>\u00a0samples and repeat, so the next frame gives the next column.', lines: [0] },
    { m: M - 1, txt: 'With all the columns side by side, the pitch jump shows as a step.', lines: [1] }];
  function draw() {
    var s = STEP[cur], g = AUI.setup(cv, 290), c = g.ctx, W = g.w;   /* fix wave 14: 18 px taller, the frame and spectrogram rows move down so markers 2 and 3 keep 4 px from the frame box and the column box */
    var T = { l: 12, r: W - 12, t: 22, b: 72 }, tx = function (i) { return T.l + i / NS * (T.r - T.l); }, ty = function (v) { return (T.t + T.b) / 2 - v * (T.b - T.t) / 2.3; };
    c.font = 'bold 12px sans-serif'; c.fillStyle = '#2c3e50'; c.textAlign = 'left'; c.fillText('signal', T.l, 14);
    c.strokeStyle = '#aab2b8'; c.lineWidth = 1; c.beginPath(); for (n = 0; n < NS; n += 2) { if (n === 0) c.moveTo(tx(n), ty(x[n])); else c.lineTo(tx(n), ty(x[n])); } c.stroke();
    var a0 = s.m * R; c.fillStyle = 'rgba(202,111,30,0.14)'; c.fillRect(tx(a0), T.t - 4, tx(a0 + L) - tx(a0), T.b - T.t + 8);
    c.strokeStyle = '#a04000'; c.lineWidth = 2; c.strokeRect(tx(a0), T.t - 4, tx(a0 + L) - tx(a0), T.b - T.t + 8);
    if (cur >= 1) { c.beginPath(); for (n = 0; n < L; n++) { var yy = T.b + 4 - w[n] * (T.b - T.t + 8); if (n === 0) c.moveTo(tx(a0 + n), yy); else c.lineTo(tx(a0 + n), yy); } c.strokeStyle = '#7d3c98'; c.stroke(); }
    fw3Mark(c, 1, tx(a0 + L) + 13 + 9 <= W - 1 ? tx(a0 + L) + 13 : tx(a0) - 13, 10);   /* fix wave 15: in the top margin, above the waveform */   /* fix wave 12: right of the frame box when it fits, else left of it, 4 px clear of the outline */
    /* windowed frame, stretched */
    var Fr = { l: 12, r: W - 12, t: 104, b: 154 };
    c.font = 'bold 12px sans-serif'; c.fillStyle = '#2c3e50'; c.fillText(cur >= 1 ? 'frame ' + s.m + ', windowed' : 'frame ' + s.m, Fr.l, 98); fw3Mark(c, 2, Fr.l + c.measureText(cur >= 1 ? 'frame ' + s.m + ', windowed' : 'frame ' + s.m).width + 14, 92);
    c.strokeStyle = '#1f618d'; c.lineWidth = 1.4; c.beginPath();
    for (n = 0; n < L; n++) { var v = x[a0 + n] * (cur >= 1 ? w[n] : 1), px = Fr.l + n / (L - 1) * (Fr.r - Fr.l), py = (Fr.t + Fr.b) / 2 - v * (Fr.b - Fr.t) / 2.2; if (n === 0) c.moveTo(px, py); else c.lineTo(px, py); } c.stroke();
    /* spectrogram 0 to 2 kHz, columns up to s.m once transformed */
    var S = { l: 40, r: W - 12, t: 188, b: 270 }, kmax = Math.round(2000 / FS * L);
    c.font = 'bold 12px sans-serif'; c.fillStyle = '#2c3e50'; c.fillText('spectrogram, 0 to 2\u00a0kHz', S.l, S.t - 10); fw3Mark(c, 3, S.l + c.measureText('spectrogram, 0 to 2\u00a0kHz').width + 14, S.t - 14);
    c.fillStyle = '#f2f4f6'; c.fillRect(S.l, S.t, S.r - S.l, S.b - S.t);
    if (cur >= 2) { var cw = (S.r - S.l) / M, ch = (S.b - S.t) / (kmax + 1); for (var m = 0; m <= s.m; m++) for (var k = 0; k <= kmax; k++) { var col = specColor(dbToUnit(spec[m][k], -60)); c.fillStyle = 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')'; c.fillRect(S.l + m * cw, S.b - (k + 1) * ch, cw + 0.5, ch + 0.5); }
      c.strokeStyle = '#a04000'; c.lineWidth = 2; c.strokeRect(S.l + s.m * cw, S.t, cw, S.b - S.t); }
    c.font = '12px sans-serif'; c.fillStyle = '#555'; c.textAlign = 'right'; c.fillText('2\u00a0kHz', S.l - 4, S.t + 10); c.fillText('0', S.l - 4, S.b);
    c.textAlign = 'left'; c.fillText('frame 0', S.l, S.b + 15); c.textAlign = 'right'; c.fillText('frame ' + (M - 1), S.r, S.b + 15);
    read.innerHTML = s.txt; if (window.siteMath) siteMath.typeset(read); AUI.syncEq(card, s.lines);
  }
  var st = AUI.stepper(root, 5, function (k) { cur = k; draw(); });
  var play = AUI.player(document.getElementById('tw-play'), 5, 2400, function (k) { st.go(k, false); });
  st.onUser = function () { play.stop(); };
  AUI.onResize(draw);
})();
