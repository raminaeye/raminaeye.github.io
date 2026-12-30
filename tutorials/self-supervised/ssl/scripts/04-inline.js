
  /* probeVsTune rev P86 (plan rev 2, fix wave): one insight, a linear probe only
     turns and shifts the line through frozen embeddings; fine-tuning also moves the embeddings
     until a line splits them. Both runs are real full-batch gradient descent
     on the probe cross entropy (PV core below). Setup waits for the
     parser to finish (DOMContentLoaded), so it never forces a layout in the
     middle of the page; the probe run starts then, in pieces of 50 steps. The
     fine-tune run goes in short pieces of 10 steps (tuneRunner), starting when
     the page is idle, or at once on the first Fine-tune click, and that click
     draws on the frame after the last piece. The first draw waits for the next
     frame, and the canvas width is read only then and on resize, so no draw
     forces a layout.
     At rest: linear probe after 300 steps. No Play, no animation. */
/* pv-pure-start */
var PV = (function () {
  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function gauss(r){var u=r()||1e-9,v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
  var N = 30, HID = 8, STEPS = 300, LR_PROBE = 1.0, LR_TUNE = 0.2;
  /* Slider positions: step counts, dense early where the most moves. */
  var POS = [0, 1, 2, 3, 5, 8, 12, 18, 25, 35, 50, 70, 100, 140, 200, 300];
  /* Data: two interleaved arcs (images x, 2 numbers each),
     15 circles (class 0) and 15 squares (class 1). */
  var r = mulberry32(10), X = [], Y = [], i, j;
  for (i = 0; i < N; i++) {
    var c = i % 2, t = Math.PI * ((i >> 1) + 0.5) / (N / 2);
    var x0 = c ? 1 - Math.cos(t) : Math.cos(t), x1 = c ? 0.35 - Math.sin(t) : Math.sin(t) - 0.15;
    X.push([0.62 * (x0 - 0.5) + 0.07 * gauss(r), 0.62 * x1 + 0.07 * gauss(r)]);
    Y.push(c);
  }
  /* Encoder f: h = tanh(S x + V tanh(U x + c)). The pretrained f keeps the
     input layout (S = 1.3 I, V = 0), so its h shows the arcs, which no
     straight line can split. U, c are seeded. */
  function initEnc() {
    var g = mulberry32(7), U = [], cc = [], V = [[], []];
    for (j = 0; j < HID; j++) { U.push([1.6 * gauss(g), 1.6 * gauss(g)]); cc.push(0.5 * gauss(g)); V[0].push(0); V[1].push(0); }
    return { S: [[1.3, 0], [0, 1.3]], U: U, c: cc, V: V };
  }
  /* Untrained probe: small seeded W (2 rows, one per class) and b, as a fresh
     layer starts. */
  function initHead() { return { W: [[0.27, -0.36], [-0.18, 0.12]], b: [0.15, -0.12] }; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fwd(E, x) {
    var a = [], z = [0, 0], k;
    for (k = 0; k < HID; k++) a.push(Math.tanh(E.U[k][0] * x[0] + E.U[k][1] * x[1] + E.c[k]));
    for (var d = 0; d < 2; d++) {
      z[d] = E.S[d][0] * x[0] + E.S[d][1] * x[1];
      for (k = 0; k < HID; k++) z[d] += E.V[d][k] * a[k];
    }
    return { a: a, h: [Math.tanh(z[0]), Math.tanh(z[1])] };
  }
  function probs(Hd, h) {
    var s0 = Hd.W[0][0] * h[0] + Hd.W[0][1] * h[1] + Hd.b[0];
    var s1 = Hd.W[1][0] * h[0] + Hd.W[1][1] * h[1] + Hd.b[1];
    var m = Math.max(s0, s1), e0 = Math.exp(s0 - m), e1 = Math.exp(s1 - m);
    return [e0 / (e0 + e1), e1 / (e0 + e1)];
  }
  /* One full-batch step. tuneEnc false: only W, b move (linear probe). */
  function step(E, Hd, lr, tuneEnc, HC) {
    var gW = [[0, 0], [0, 0]], gb = [0, 0], gS = [[0, 0], [0, 0]], gV = [[], []], gU = [], gc = [], k, d, n;
    if (tuneEnc) for (k = 0; k < HID; k++) { gV[0].push(0); gV[1].push(0); gU.push([0, 0]); gc.push(0); }
    for (n = 0; n < N; n++) {
      var f = HC ? HC[n] : fwd(E, X[n]), h = f.h, p = probs(Hd, h), dz = [p[0] - (Y[n] === 0 ? 1 : 0), p[1] - (Y[n] === 1 ? 1 : 0)];
      for (d = 0; d < 2; d++) { gW[d][0] += dz[d] * h[0] / N; gW[d][1] += dz[d] * h[1] / N; gb[d] += dz[d] / N; }
      if (!tuneEnc) continue;
      var dh = [dz[0] * Hd.W[0][0] + dz[1] * Hd.W[1][0], dz[0] * Hd.W[0][1] + dz[1] * Hd.W[1][1]];
      var dpre = [dh[0] * (1 - h[0] * h[0]), dh[1] * (1 - h[1] * h[1])], da = [];
      for (k = 0; k < HID; k++) da.push(0);
      for (d = 0; d < 2; d++) {
        gS[d][0] += dpre[d] * X[n][0] / N; gS[d][1] += dpre[d] * X[n][1] / N;
        for (k = 0; k < HID; k++) { gV[d][k] += dpre[d] * f.a[k] / N; da[k] += dpre[d] * E.V[d][k]; }
      }
      for (k = 0; k < HID; k++) {
        var du = da[k] * (1 - f.a[k] * f.a[k]);
        gU[k][0] += du * X[n][0] / N; gU[k][1] += du * X[n][1] / N; gc[k] += du / N;
      }
    }
    for (d = 0; d < 2; d++) { Hd.W[d][0] -= lr * gW[d][0]; Hd.W[d][1] -= lr * gW[d][1]; Hd.b[d] -= lr * gb[d]; }
    if (!tuneEnc) return;
    for (d = 0; d < 2; d++) { E.S[d][0] -= lr * gS[d][0]; E.S[d][1] -= lr * gS[d][1]; for (k = 0; k < HID; k++) E.V[d][k] -= lr * gV[d][k]; }
    for (k = 0; k < HID; k++) { E.U[k][0] -= lr * gU[k][0]; E.U[k][1] -= lr * gU[k][1]; E.c[k] -= lr * gc[k]; }
  }
  /* A snapshot: every h, the line (where the two class scores tie),
     the cross entropy and the wrong-side count. */
  function snap(E, Hd, HC) {
    var H = [], ce = 0, wrong = [], n;
    for (n = 0; n < N; n++) {
      var h = (HC ? HC[n] : fwd(E, X[n])).h, p = probs(Hd, h);
      H.push(h); ce -= Math.log(Math.max(1e-12, p[Y[n]])) / N;
      wrong.push((p[1] > p[0] ? 1 : 0) !== Y[n]);
    }
    var a = Hd.W[1][0] - Hd.W[0][0], b = Hd.W[1][1] - Hd.W[0][1], c = Hd.b[1] - Hd.b[0];
    return { H: H, ce: ce, wrong: wrong, nWrong: wrong.filter(Boolean).length, line: [a, b, c] };
  }
  /* The probe trains W, b from the untrained head for 300 steps on the
     frozen f. f never changes, so every h is computed once and reused (the
     same numbers fwd gives at every step; rev 2 speed-up, sim C0b).
     Fine-tuning starts from the probe's finished W, b and the pretrained f,
     and trains all of them for 300 steps. The page runs runProbe at load and
     runTune on first need (sim C0c: the split equals run). Passing `only`
     (the page passes POS) keeps snapshots at those steps alone, indexed by
     step, so the page's work stays small (sim C0d: same snapshots there). */
  function keep(only, s) { return !only || only.indexOf(s) >= 0; }
  /* The probe run in pieces, like tuneRunner below (fix wave; sim C0f). */
  function probeRunner(only) {
    var E = initEnc(), Hd = initHead(), HC = [], out = [], s = 0, n, o = { snaps: out, head: Hd, done: false };
    for (n = 0; n < N; n++) HC.push(fwd(E, X[n]));
    o.advance = function (k) {
      for (var i = 0; i < k && s <= STEPS; i++, s++) { if (keep(only, s)) out[s] = snap(E, Hd, HC); if (s < STEPS) step(E, Hd, LR_PROBE, false, HC); }
      o.done = s > STEPS; return o.done;
    };
    return o;
  }
  function runProbe(only) { var p = probeRunner(only); p.advance(STEPS + 1); return { snaps: p.snaps, head: p.head }; }
  /* The fine-tune run in pieces: advance(n) does the next n iterations of the
     loop in runTune and returns true when all are done, so the page can run it
     in short tasks (fix wave; sim C0e: the same snapshots as runTune). */
  function tuneRunner(probeHead, only) {
    var E2 = initEnc(), H2 = clone(probeHead), out = [], s = 0, o = { snaps: out, done: false };
    o.advance = function (n) {
      for (var k = 0; k < n && s <= STEPS; k++, s++) { if (keep(only, s)) out[s] = snap(E2, H2); if (s < STEPS) step(E2, H2, LR_TUNE, true); }
      o.done = s > STEPS; return o.done;
    };
    return o;
  }
  function runTune(probeHead, only) { var t = tuneRunner(probeHead, only); t.advance(STEPS + 1); return t.snaps; }
  function run() { var P = runProbe(); return { probe: P.snaps, tune: runTune(P.head) }; }
  function ceText(v) { return v < 0.005 ? 'about 0' : v.toFixed(2); }
  function readout(mode, s, S) {
    return s + (s === 1 ? ' step, ' : ' steps, ') + S.nWrong + ' on the wrong side';
  }
  return { N: N, X: X, Y: Y, POS: POS, STEPS: STEPS, run: run, runProbe: runProbe, probeRunner: probeRunner, runTune: runTune, tuneRunner: tuneRunner, LR_PROBE: LR_PROBE, LR_TUNE: LR_TUNE, readout: readout, ceText: ceText, fwd: fwd, initEnc: initEnc };
})();
/* pv-pure-end */
  (function () {
    var root = document.getElementById('probeVsTune');
    if (!root) return;
    var canvas = document.getElementById('pvtCanvas'), ctx = canvas.getContext('2d'), wrap = canvas.parentElement;
    var stats = document.getElementById('pvtStats'), slider = document.getElementById('pvtStep');
    var live = document.getElementById('pvtLive'), liveTimer = null;
    var modeBtns = Array.prototype.slice.call(root.querySelectorAll('button[data-mode]'));
    var PR = null, RUN = { probe: null, tune: null }, PROBE_END = 0, TR = null, pumping = false;
    /* One piece of the fine-tune run per task, so no task is long; when the
       last piece is done, draw if Fine-tune is showing. */
    function pump() {
      if (RUN.tune) { pumping = false; return; }
      if (!TR) TR = PV.tuneRunner(PR.head, PV.POS);
      if (TR.advance(10)) { RUN.tune = TR.snaps; pumping = false; if (mode === 'tune') requestAnimationFrame(draw); return; }
      setTimeout(pump, 0);
    }
    function startTune() { if (!RUN.tune && !pumping) { pumping = true; setTimeout(pump, 0); } }
    var CW = 0;
    function measure() { CW = wrap.clientWidth || 340; }
    var mode = 'probe', pos = +slider.value, CE_TOP = 0.9, EXT = 1.05;
    var INK = '#2c3e50', GREY = '#616a6b', LINE = '#d5dbdf', AXIS = '#aab2b7', BLUE = '#1f618d', ORANGE = '#ca6f1e',
        RED = '#c0392b';            /* TABLE rev 3: red is reserved for loss; here cross entropy */
    var SYM = { h: '#8e44ad',       /* TABLE rev 3 row h, --sym-hidden (purple on ssl) */
                W: '#196f3d',       /* TABLE rev 3 row W, --sym-wmat (green) */
                b: '#a3520f',       /* TABLE rev 3 row b, --sym-bias */
                f: '#616a6b' };     /* page-local: the eq card's f grey */

    /* Like the page's vText, with each {symbol} in its table colour (uses the page's vParts, vWidth). */
    function sText(s, x, y) {
      var base = ctx.font, al = ctx.textAlign, fill = ctx.fillStyle, w = vWidth(ctx, s);
      var x0 = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x;
      ctx.textAlign = 'left';
      s.split(/\{([^}]*)\}/).forEach(function (t, k) {
        if (!t) return;
        var o = vParts(ctx, k % 2 ? '{' + t + '}' : t)[0];
        ctx.font = o.f; ctx.fillStyle = k % 2 ? (SYM[t] || fill) : fill;
        ctx.fillText(t, x0, y); x0 += ctx.measureText(t).width;
        ctx.font = base;
      });
      ctx.textAlign = al; ctx.fillStyle = fill; ctx.font = base;
    }
    function rrect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
    function lock(x, y, col) {
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x + 6, y + 5, 4.5, Math.PI, 0); ctx.stroke();
      ctx.fillRect(x, y + 5, 12, 10);
    }
    function marker(x, y, n) {
      ctx.fillStyle = INK; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(n), x, y + 4.5);
    }

    function draw() {
      if (!PR) return;
      var tune = mode === 'tune';
      if (tune && !RUN.tune) { startTune(); return; }
      if (!CW) measure();
      var W = Math.min(560, Math.max(260, Math.floor(CW)));
      var FS = 13, gap = 36, bw = Math.floor((W - 16 - gap) / 2), bh = 52, by = 6;
      var px = 8, py = by + bh + 12, pw = W - 16, ph = Math.min(pw, W < 480 ? 264 : 300);
      var sy = py + ph + 10, sh = 96, H = sy + sh;
      var dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      }
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var step = PV.POS[pos], S = RUN[mode][step];

      /* Pipeline row: encoder f (frozen or training), arrow h, linear layer W, b (training).
         Training is drawn in ink (bold stroke, bold word); frozen in grey with a lock. */
      var ex = 8, lx = 8 + bw + gap;
      rrect(ex, by, bw, bh, 7);
      ctx.fillStyle = tune ? '#ffffff' : '#f2f4f5'; ctx.fill();
      ctx.lineWidth = tune ? 2.4 : 1.4; ctx.strokeStyle = tune ? INK : '#95a5a6'; ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.font = 'bold ' + FS + 'px sans-serif';
      sText('encoder {f}', ex + bw / 2, by + 22);
      if (tune) {
        ctx.fillStyle = INK; ctx.fillText('training', ex + bw / 2, by + 42);
      } else {
        ctx.font = FS + 'px sans-serif';
        var tw = ctx.measureText('frozen').width, lx0 = ex + bw / 2 - (tw + 18) / 2;
        lock(lx0, by + 30, GREY);
        ctx.fillStyle = GREY; ctx.textAlign = 'left'; ctx.fillText('frozen', lx0 + 18, by + 42); ctx.textAlign = 'center';
      }
      rrect(lx, by, bw, bh, 7);
      ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = INK; ctx.font = 'bold ' + FS + 'px sans-serif';
      if (vWidth(ctx, 'linear layer {W}, {b}') > bw - 12) sText('layer {W}, {b}', lx + bw / 2, by + 22);
      else sText('linear layer {W}, {b}', lx + bw / 2, by + 22);
      ctx.fillStyle = INK; ctx.font = 'bold ' + FS + 'px sans-serif'; ctx.fillText('training', lx + bw / 2, by + 42);
      var ay = by + bh / 2 + 6;
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(ex + bw + 4, ay); ctx.lineTo(lx - 10, ay); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(lx - 2, ay); ctx.lineTo(lx - 11, ay - 5); ctx.lineTo(lx - 11, ay + 5); ctx.closePath(); ctx.fill();
      ctx.font = 'bold ' + FS + 'px sans-serif'; sText('{h}', ex + bw + gap / 2, ay - 8);

      /* Embedding plot: one point per toy image (its h), the line where the two class scores tie.
         Header: marker 2 and the title; the verdict on the title row when it fits, else on a second row. */
      rrect(px, py, pw, ph, 6); ctx.fillStyle = '#fbfcfd'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = LINE; ctx.stroke();
      ctx.font = FS + 'px sans-serif';
      var TITLE = 'toy {h} per image', tW = vWidth(ctx, TITLE);
      ctx.font = 'bold 15px sans-serif';
      var sep = S.nWrong === 0, VERD = sep ? 'separated' : 'mixed', vW = ctx.measureText('separated').width;
      var oneRow = 32 + tW + 14 + vW + 8 <= pw, headH = oneRow ? 28 : 48;
      var top = py + headH + 4, bot = py + ph - 8, innerH = bot - top;
      var s = Math.min((pw - 20) / (2 * EXT), innerH / (2 * EXT)), cx0 = px + pw / 2, cy0 = top + innerH / 2;
      function X(v) { return cx0 + v * s; }
      function Y(v) { return cy0 - v * s; }
      ctx.strokeStyle = AXIS; ctx.lineWidth = 1;          /* axes through h = (0, 0), as in the key */
      ctx.beginPath(); ctx.moveTo(X(-EXT), Y(0) + 0.5); ctx.lineTo(X(EXT), Y(0) + 0.5);
      ctx.moveTo(X(0) + 0.5, Y(-EXT)); ctx.lineTo(X(0) + 0.5, Y(EXT)); ctx.stroke();
      var L = S.line, a = L[0], b = L[1], c = L[2];
      ctx.save(); ctx.beginPath(); ctx.rect(px + 2, top - 4, pw - 4, innerH + 8); ctx.clip();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.beginPath();
      if (Math.abs(b) > Math.abs(a)) { ctx.moveTo(X(-2), Y((-c + 2 * a) / b)); ctx.lineTo(X(2), Y((-c - 2 * a) / b)); }
      else { ctx.moveTo(X((-c + 2 * b) / a), Y(-2)); ctx.lineTo(X((-c - 2 * b) / a), Y(2)); }
      ctx.stroke(); ctx.restore();
      /* Marker 1 sits on the line where it is farthest from every point and from the header,
         kept 14 px inside the plot. */
      var m1 = null, best = -1, x1 = px + 16, x2 = px + pw - 16, y1 = top + 12, y2 = bot - 12;
      for (var q = 0; q <= 60; q++) {
        var mx, my;
        if (Math.abs(b) > Math.abs(a)) { var hx = -EXT + 2 * EXT * q / 60; mx = X(hx); my = Y((-c - a * hx) / b); }
        else { var hy = -EXT + 2 * EXT * q / 60; my = Y(hy); mx = X((-c - b * hy) / a); }
        if (mx < x1 || mx > x2 || my < y1 || my > y2) continue;
        var dmin = 1e9;
        S.H.forEach(function (h) { dmin = Math.min(dmin, Math.hypot(X(h[0]) - mx, Y(h[1]) - my)); });
        if (dmin > best) { best = dmin; m1 = [mx, my]; }
      }
      var order = S.H.map(function (h, n) { return n; }).sort(function (i, j) { return S.wrong[i] - S.wrong[j]; });
      order.forEach(function (n) {
        var h = S.H[n], qx = X(h[0]), qy = Y(h[1]), sq = PV.Y[n] === 1, w = S.wrong[n], col = sq ? ORANGE : BLUE;
        ctx.lineWidth = 2.2; ctx.strokeStyle = col; ctx.fillStyle = w ? '#ffffff' : col; ctx.beginPath();
        if (sq) ctx.rect(qx - 6, qy - 6, 12, 12); else ctx.arc(qx, qy, 6.5, 0, 2 * Math.PI);
        ctx.fill(); ctx.stroke();
      });
      if (m1) marker(m1[0], m1[1], 1);
      marker(px + 16, py + 15, 2);
      ctx.textAlign = 'left'; ctx.font = FS + 'px sans-serif'; ctx.fillStyle = GREY;
      sText(TITLE, px + 32, py + 20);
      ctx.textAlign = 'right'; ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = INK;
      ctx.fillText(VERD, px + pw - 8, oneRow ? py + 21 : py + 41);

      /* Cross-entropy strip: the curve up to this step, one tick per slider notch (the x spacing
         is the slider's, dense early, labelled uneven), a fixed y top 0.9, "lower is better". */
      var gx = px + 4, gw = pw - 8, gy0 = sy + 20, gy1 = sy + sh - 22;
      ctx.textAlign = 'left'; ctx.font = 'bold ' + FS + 'px sans-serif'; ctx.fillStyle = RED;
      ctx.fillText('cross entropy', gx, sy + 12);
      var ceW = ctx.measureText('cross entropy').width;
      ctx.font = FS + 'px sans-serif'; ctx.fillStyle = GREY; ctx.fillText('lower is better', gx + ceW + 10, sy + 12);
      ctx.strokeStyle = LINE; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx, gy1 + 0.5); ctx.lineTo(gx + gw, gy1 + 0.5); ctx.stroke();
      function GX(p) { return gx + 6 + (gw - 12) * p / (PV.POS.length - 1); }
      function GY(v) { return gy1 - (gy1 - gy0) * Math.min(v, CE_TOP) / CE_TOP; }
      ctx.strokeStyle = AXIS; ctx.lineWidth = 1; ctx.beginPath();
      for (var t = 0; t < PV.POS.length; t++) { ctx.moveTo(Math.round(GX(t)) + 0.5, gy1 + 1); ctx.lineTo(Math.round(GX(t)) + 0.5, gy1 + 5); }
      ctx.stroke();
      if (tune) {
        ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#95a5a6'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(GX(0), GY(PROBE_END)); ctx.lineTo(GX(PV.POS.length - 1), GY(PROBE_END)); ctx.stroke(); ctx.restore();
        ctx.textAlign = 'right'; ctx.font = FS + 'px sans-serif'; ctx.fillStyle = GREY;
        ctx.fillText('probe\u2019s end', GX(PV.POS.length - 1), GY(PROBE_END) - 5);
      }
      ctx.strokeStyle = RED; ctx.lineWidth = 2.5; ctx.beginPath();
      for (var p = 0; p <= pos; p++) { var v = RUN[mode][PV.POS[p]].ce; if (p) ctx.lineTo(GX(p), GY(v)); else ctx.moveTo(GX(p), GY(v)); }
      ctx.stroke();
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(GX(pos), GY(S.ce), 5, 0, 2 * Math.PI); ctx.fill();
      ctx.font = FS + 'px sans-serif'; ctx.fillStyle = GREY;
      /* The ticks are one per slider notch, so the axis is uneven (dense early); the labels give the
         real steps and the right end says so. A middle label is dropped if it would touch the end label. */
      var endL = 'uneven steps', endX0 = GX(15) + 6 - ctx.measureText(endL).width;
      [[0, '0'], [3, '3'], [6, '12']].forEach(function (q) {
        if (q[0] && GX(q[0]) + ctx.measureText(q[1]).width / 2 + 8 > endX0) return;
        ctx.textAlign = 'center'; ctx.fillText(q[1], GX(q[0]), gy1 + 18);
      });
      ctx.textAlign = 'right'; ctx.fillText(endL, GX(15) + 6, gy1 + 18);

      /* Readout: one outcome in words; the cross-entropy curve is drawn above. */
      stats.textContent = PV.readout(mode, step, S);
      slider.setAttribute('aria-valuetext', PV.readout(mode, step, S));
      if (liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(function () { live.textContent = stats.textContent; }, 700);
      canvas.setAttribute('aria-label', (tune ? 'Fine-tuning' : 'Linear probe') + ' after ' + step +
        (step === 1 ? ' step' : ' steps') +
        (tune ? ', starting from the probe layer trained for 300 steps. ' : '. ') +
        (tune ? (step === 0 ? 'The points have not moved yet' : 'The points move as the encoder trains')
              : 'The points stay where the frozen encoder put them') +
        ' and ' + S.nWrong + (S.nWrong === 1 ? ' is' : ' are') + ' on the wrong side of the line.');
    }
    function setMode(m) {
      mode = m;
      modeBtns.forEach(function (o) { var on = o.getAttribute('data-mode') === m; o.classList.toggle('active', on); o.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    }
    var started = false, PRR = null;
    function init() {
      if (started) return;
      started = true; PRR = PV.probeRunner(PV.POS); pumpProbe();
    }
    /* The probe run in pieces of 50 steps, one per task; then the first draw on the next frame. */
    function pumpProbe() {
      if (!PRR.advance(50)) { setTimeout(pumpProbe, 0); return; }
      PR = { snaps: PRR.snaps, head: PRR.head }; RUN.probe = PR.snaps; PROBE_END = RUN.probe[PV.STEPS].ce;
      pos = +slider.value;
      var act = root.querySelector('button[data-mode].active') || modeBtns[0];
      setMode(act.getAttribute('data-mode'));
      requestAnimationFrame(function () {
        measure(); draw();
        (window.requestIdleCallback || function (f) { return setTimeout(f, 300); })(startTune, { timeout: 2000 });
      });
    }
    slider.addEventListener('input', function () { init(); pos = +slider.value; draw(); });
    /* Space on a focused range input scrolls the page in Chromium; the slider keeps it. */
    slider.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Spacebar') e.preventDefault(); });
    modeBtns.forEach(function (bt) {
      bt.addEventListener('click', function () { init(); setMode(bt.getAttribute('data-mode')); draw(); });
    });
    /* Back navigation: re-read the slider (a restored thumb) and the pressed button, then redraw. */
    window.addEventListener('pageshow', function () {
      if (!PR) return;
      pos = +slider.value;
      var act = root.querySelector('button[data-mode].active') || modeBtns[0];
      setMode(act.getAttribute('data-mode'));
      measure(); draw();
    });
    var rz = null;
    window.addEventListener('resize', function () { if (!PR) return; if (rz) clearTimeout(rz); rz = setTimeout(function () { measure(); draw(); }, 120); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
    if (root) root.wtStep = function (ordinal) {
      var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 1;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      pos = +slider.value;
      draw();
    };
  })();
