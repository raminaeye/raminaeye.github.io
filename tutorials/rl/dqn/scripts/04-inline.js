
    /* #dTool: a linear Q-network on the warehouse floor (one-hot plus neighbour-bump features plus a bias),
       sweeping row by row with a small exploring chance, trained from replay memory with a soft target copy.
       Knobs: batch drawn from recent steps or at random from memory; step size small or large. Every run trains for
       20,000 steps in 200 chunks of 100 and then stops. The truth (dashed line) is the ringed square's value under best play.
       Seeds and outcomes were checked in node with the same code (BUILD-NOTES). */
    (function () {
function makeSim(randomDraw, lr, seed, opt) {
  opt = opt || {};
  var R = 4, C = 12, GAMMA = 0.9, B = 32, TAU = 0.01, CAP = 20000, OVL = 0.5, WATCH = 1 * 12 + 5;
  var DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var rnd = mulberry32(seed);
  function step(s, a) {
    var r = Math.floor(s / C), c = s % C;
    var nr = Math.min(R - 1, Math.max(0, r + DR[a])), nc = Math.min(C - 1, Math.max(0, c + DC[a]));
    if (nr === 3 && nc >= 1 && nc <= 10) return { s: 36, r: -100, done: false, to: nr * C + nc };
    var ns = nr * C + nc; return { s: ns, r: -1, done: ns === 47, to: ns };
  }
  /* exact truth by value iteration */
  var V = new Float64Array(48);
  for (var it = 0; it < 400; it++) {
    var Vn = new Float64Array(48);
    for (var s = 0; s < 48; s++) {
      if (s === 47) continue; var best = -1e9;
      for (var a = 0; a < 4; a++) { var o = step(s, a); var q = o.r + (o.done ? 0 : GAMMA * V[o.s]); if (q > best) best = q; }
      Vn[s] = best;
    }
    V = Vn;
  }
  /* sparse features */
  var NF = 2 * 48 + 1, FI = [], FV = [];
  for (s = 0; s < 48; s++) {
    var r0 = Math.floor(s / C), c0 = s % C, idx = [s], val = [1];
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var rr = r0 + dr, cc = c0 + dc;
      if (rr >= 0 && rr < R && cc >= 0 && cc < C) { idx.push(48 + rr * C + cc); val.push(OVL); }
    }
    idx.push(NF - 1); val.push(1); FI.push(idx); FV.push(val);
  }
  var W = [], Wt = [];
  for (a = 0; a < 4; a++) { W.push(new Float64Array(NF)); Wt.push(new Float64Array(NF)); }
  function qv(Wm, s, a) { var w = Wm[a], f = FI[s], v = FV[s], t = 0; for (var i = 0; i < f.length; i++) t += w[f[i]] * v[i]; return t; }
  function qmax(Wm, s) { var m = -Infinity; for (var a = 0; a < 4; a++) { var q = qv(Wm, s, a); if (q > m) m = q; } return m; }
  var CELLS = []; for (s = 0; s < 48; s++) { var rr2 = Math.floor(s / C), cc2 = s % C; if (!(rr2 === 3 && cc2 > 0 && cc2 < 11)) CELLS.push(s); }
  var S = new Int32Array(CAP), TO = new Int32Array(CAP), A = new Int32Array(CAP), Rw = new Float64Array(CAP), S2 = new Int32Array(CAP), D = new Uint8Array(CAP);
  var n = 0, p = CELLS[Math.floor(rnd() * CELLS.length)], dir = 1, t = 0, lastBatch = [], blown = false, blownPos = 0;
  var G = []; for (a = 0; a < 4; a++) G.push(new Float64Array(NF));
  function behave(p) {
    if (rnd() < 0.1) return Math.floor(rnd() * 4);
    var c = p % C;
    if ((dir === 1 && c === C - 1) || (dir === 3 && c === 0)) { dir = 4 - dir; return rnd() < 0.5 ? 0 : 2; }
    return dir;
  }
  function one() {
    var a = behave(p), o = step(p, a), k = n % CAP;
    S[k] = p; TO[k] = o.to; A[k] = a; Rw[k] = o.r; S2[k] = o.s; D[k] = o.done ? 1 : 0; n++;
    p = o.done ? CELLS[Math.floor(rnd() * CELLS.length)] : o.s;
    if (n >= B && !blown) {
      var m = Math.min(n, CAP), batch = [];
      if (randomDraw) {
        var seen = {};
        while (batch.length < B) { var j = Math.floor(rnd() * m); if (!seen[j]) { seen[j] = 1; batch.push(j); } }
      } else { for (var i = n - B; i < n; i++) batch.push(i % CAP); }
      for (a = 0; a < 4; a++) G[a].fill(0);
      for (i = 0; i < B; i++) {
        var j2 = batch[i];
        var y = Rw[j2] + (D[j2] ? 0 : GAMMA * qmax(Wt, S2[j2]));
        var d = y - qv(W, S[j2], A[j2]), f = FI[S[j2]], v = FV[S[j2]], g = G[A[j2]];
        for (var q = 0; q < f.length; q++) g[f[q]] += d * v[q];
      }
      for (a = 0; a < 4; a++) { var w = W[a], wt = Wt[a], gg = G[a]; for (i = 0; i < NF; i++) { w[i] += lr * gg[i] / B; wt[i] = TAU * w[i] + (1 - TAU) * wt[i]; } }
      lastBatch = batch.map(function (j) { return [S[j], TO[j]]; });
      var chk = qmax(W, WATCH); if (!isFinite(chk) || Math.abs(chk) > 1e6) { blown = true; blownPos = p; }
    }
    t++;
  }
  return {
    truth: V[WATCH], V: V, watch: WATCH,
    run: function (k) { for (var i = 0; i < k; i++) one(); },
    guess: function () { return qmax(W, WATCH); },
    pos: function () { return blown ? blownPos : p; }, batch: function () { return lastBatch; }, t: function () { return t; }, blown: function () { return blown; }
  };
}
      function range(v) { return { lo: v * 2.2, hi: -v * 3.8 }; }
      function off(q, v) { var g = range(v); return !isFinite(q) || q > g.hi || q < g.lo; }
      function cls(tr, v) {
        var s = Math.abs(v), n = tr.length, q = n >> 2, i, el = 0, mu = 0, sd = 0;
        for (i = 0; i < n; i++) if (off(tr[i], v)) return 'blows';
        for (i = n - q; i < n; i++) { el += Math.abs(tr[i] - v); mu += tr[i]; } el /= q; mu /= q;
        for (i = n - q; i < n; i++) sd += (tr[i] - mu) * (tr[i] - mu); sd = Math.sqrt(sd / q);
        if (el < 0.05 * s && sd < 0.05 * s) return 'settles';
        if (Math.abs(tr[n - 1] - v) < 0.3 * s && el < 0.3 * s) return 'closing';
        return 'away';
      }
      var SEEDS = [11, 2, 3, 6, 21], LR = [0.5, 0.8], CHUNKS = 200, CH = 100, K = 150, TOT_PTS = CHUNKS * K;
      var OUT = {
        settles: 'The estimate settles on the truth by the end of the run.',
        closing: 'The estimate is closing in on the truth by the end of the run.',
        away: 'The estimate is still away from the truth by the end of the run.',
        blows: 'The estimate blows up, so the run stops there.'
      };
      var NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('dtSvg');
      if (!svg) return;
      function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
      function txt(p, x, y, s, st, anchor, c) { var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'middle', style: st || 'font-size:13px' }, p); if (c) t.setAttribute('class', c); t.textContent = s; return t; }
      var btnR = document.getElementById('dtRandom'), btnC = document.getElementById('dtRecent'), btnLs = document.getElementById('dtLrSmall'), btnLl = document.getElementById('dtLrLarge');
      var play = document.getElementById('dtPlay'), again = document.getElementById('dtNew'), out = document.getElementById('dtOut');
      var randomDraw = true, lrIdx = 1, seedIdx = 0, sim = null, trace = [], chunkVals = [], chunkEnded = false, raf = 0, running = false, ended = false;
      var CELL = 26, FX = 34, FY = 6;
      function cx(c) { return FX + c * CELL + CELL / 2; }
      function cy(r) { return FY + r * CELL + CELL / 2; }
      var CX0 = 40, CX1 = 370, CY0 = 172, CY1 = 280;
      /* the batch label holds each wording at least 2000 ms (P33): the latest batch
         flips between one square and several at frame rate, so the label follows the
         held wording, not the transient batch */
      var batchLabel = '', batchLabelAt = 0;
      function holdLabel(want) {
        var now = performance.now();
        if (want !== batchLabel && (!batchLabel || now - batchLabelAt >= 2000)) { batchLabel = want; batchLabelAt = now; }
        return batchLabel;
      }
      function draw(mode) {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var r, c;
        for (r = 0; r < 4; r++) for (c = 0; c < 12; c++) {
          var k = r === 3 && c >= 1 && c <= 10 ? 'qf-ledge' : r === 3 && c === 11 ? 'qf-dock' : 'qf-floor';
          el('rect', { 'class': k, x: FX + c * CELL, y: FY + r * CELL, width: CELL, height: CELL }, svg);
        }
        txt(svg, 47, 122, 'start', 'font-size:13px', 'middle');
        txt(svg, 190, 122, 'ledge', 'font-size:13px', 'middle');
        txt(svg, 333, 122, 'dock', 'font-size:13px', 'middle');
        var b = sim.batch(), p = sim.pos(), i, oneStep = false;
        if (randomDraw) {
          /* a random batch: scattered dots, nudged apart so repeats stay visible */
          for (i = 0; i < b.length; i++) {
            var s = b[i][0], jx = ((i * 7) % 5 - 2) * 3.2, jy = ((i * 3) % 5 - 2) * 3.2;
            el('circle', { 'class': 'dt-dot', cx: cx(s % 12) + jx, cy: cy(Math.floor(s / 12)) + jy, r: 3.2 }, svg);
          }
        } else if (b.length) {
          /* a recent batch: one trail in step order, each step drawn from its square to where it went (a ledge square when it fell) */
          var seg = '', pen = -1, seenC = {}, nC = 0;
          function pt(k) { return cx(k % 12).toFixed(1) + ',' + cy(Math.floor(k / 12)).toFixed(1); }
          for (i = 0; i < b.length; i++) {
            var fr = b[i][0], to = b[i][1];
            if (fr !== pen) seg += ' M' + pt(fr);
            if (to !== fr) seg += ' L' + pt(to);
            pen = to;
            if (!seenC[fr]) { seenC[fr] = 1; nC++; el('rect', { 'class': 'dt-visit', x: FX + (fr % 12) * CELL + 1, y: FY + Math.floor(fr / 12) * CELL + 1, width: CELL - 2, height: CELL - 2 }, svg); }
            if (to !== fr && Math.floor(to / 12) === 3 && to % 12 >= 1 && to % 12 <= 10) el('circle', { 'class': 'dt-dot', cx: cx(to % 12), cy: cy(3), r: 3.6 }, svg);
          }
          if (pen !== p && Math.abs(pen % 12 - p % 12) + Math.abs(Math.floor(pen / 12) - Math.floor(p / 12)) <= 1) seg += ' L' + pt(p);
          oneStep = nC === 1;
          el('path', { 'class': 'dt-trail', d: seg.trim() }, svg);
        }
        el('rect', { 'class': 'dt-watch', x: FX + 5 * CELL + 2, y: FY + CELL + 2, width: CELL - 4, height: CELL - 4, rx: 3 }, svg);
        el('circle', { 'class': 'qf-robot', cx: cx(p % 12), cy: cy(Math.floor(p / 12)), r: 7 }, svg);
        txt(svg, 190, 142, holdLabel(randomDraw ? 'orange: the latest batch, scattered' : oneStep ? 'orange: the latest batch, one step repeated' : 'orange: the latest batch, one trail'), 'font-size:17px', 'middle', 'mtd-sub');
        /* chart */
        el('rect', { 'class': 'dt-frame', x: CX0, y: CY0, width: CX1 - CX0, height: CY1 - CY0 }, svg);
        /* range: every run that does not blow up stays inside it (node check in BUILD-NOTES, peak 3.3 times the truth's size) */
        var v = sim.truth, g = range(v), lo = g.lo, hi = g.hi;
        function Y(q) { return CY1 - (q - lo) / (hi - lo) * (CY1 - CY0); }
        var yt = Y(v);
        txt(svg, CX0, CY0 - 8, 'best move value on the ringed square', 'font-size:17px', 'start', 'mtd-sub');
        el('line', { 'class': 'dt-truth', x1: CX0, y1: yt, x2: CX1, y2: yt }, svg);
        txt(svg, CX0 + 6, yt + 15, 'best play', 'font-size:16px;font-weight:600', 'start', 'mtd-grn');
        /* the line ends at its last point inside the frame; a run that leaves it ends with a red marker.
           trace holds K display points per chunk, so the plotted line is thinned to
           one point per screen pixel; the marker still lands on the exact exit point. */
        var pts = [CX0.toFixed(1) + ',' + Y(0).toFixed(1)], left = false, lx = CX0, ly = Y(0);
        var dStep = Math.max(1, Math.ceil(trace.length / 400));
        for (i = 0; i < trace.length; i++) {
          var q = trace[i], x = CX0 + (CX1 - CX0) * (i + 1) / TOT_PTS;
          lx = x;
          if (off(q, v)) { left = true; ly = q < lo ? CY1 : CY0; pts.push(lx.toFixed(1) + ',' + ly.toFixed(1)); break; }
          ly = Y(q);
          if (i % dStep === 0 || i === trace.length - 1) pts.push(lx.toFixed(1) + ',' + ly.toFixed(1));
        }
        el('polyline', { 'class': 'dt-line', points: pts.join(' ') }, svg);
        if (left) {
          lx = Math.max(CX0 + 9, lx);
          var my = Math.max(CY0 + 9, Math.min(CY1 - 9, ly));
          el('circle', { 'class': 'dt-blow', cx: lx.toFixed(1), cy: my.toFixed(1), r: 6 }, svg);
          el('path', { 'class': 'dt-blowx', d: 'M' + (lx - 3.2).toFixed(1) + ',' + (my - 3.2).toFixed(1) + ' l6.4,6.4 M' + (lx + 3.2).toFixed(1) + ',' + (my - 3.2).toFixed(1) + ' l-6.4,6.4' }, svg);
        }
        txt(svg, CX1, CY1 + 17, 'training time', 'font-size:16px', 'end');
        el('rect', { 'class': 'dt-prog-bg', x: CX0, y: CY1 + 24, width: CX1 - CX0, height: 5, rx: 2 }, svg);
        el('rect', { 'class': 'dt-prog', x: CX0, y: CY1 + 24, width: (CX1 - CX0) * trace.length / TOT_PTS, height: 5, rx: 2 }, svg);
        out.textContent = mode === 'done' ? OUT[cls(chunkVals, v)] : mode === 'stopped' ? 'Stopped part way through the run.' : 'Still training.';
      }
      function fresh() { sim = makeSim(randomDraw, LR[lrIdx], SEEDS[seedIdx]); trace = []; chunkVals = []; chunkEnded = false; ended = false; }
      /* one chunk of training; its value joins chunkVals, one value per chunk.
         A run whose estimate leaves the chart ends there: chunkEnded marks it,
         and the display points of that chunk climb off the chart instead. */
      function chunk() { sim.run(CH); var q = sim.blown() ? Infinity : sim.guess(); chunkVals.push(q); if (off(q, sim.truth) || chunkVals.length >= CHUNKS) chunkEnded = true; }
      /* one point of the chart line, linearly interpolated between the chunk
         values, so the line grows steadily instead of jumping once per chunk.
         The last point of a chunk is the chunk value itself. Returns 'ok',
         or 'ended' when the line has left the chart or there is no next chunk. */
      function interpPt(v0, v1, f, last, v) {
        if (last) return v1;
        if (!isFinite(v1)) return v0 + ((v1 > 0 ? range(v).hi : range(v).lo) - v0) * f;
        return v0 + (v1 - v0) * f;
      }
      function pushPoint(throughEnd) {
        var j = trace.length, c = Math.floor(j / K), k = j % K;
        if (k === 0) {
          if (chunkVals.length >= CHUNKS) return 'ended';
          chunk();
          if (chunkEnded && !throughEnd) return 'ended';
        }
        var v0 = c === 0 ? 0 : chunkVals[c - 1], v1 = chunkVals[c];
        trace.push(interpPt(v0, v1, (k + 1) / K, k === K - 1, sim.truth));
        if (off(trace[trace.length - 1], sim.truth)) return 'ended';
        return 'ok';
      }
      function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; running = false; play.textContent = 'Play'; }
      /* at rest the run is part way through, a partial curve with a "Still training" readout,
         so Play replays an ending the reader has not already seen */
      function rest() { stop(); fresh(); batchLabel = ''; batchLabelAt = 0; while (trace.length < 40 * K) { if (pushPoint(false) !== 'ok') break; } draw(ended ? 'done' : 'run'); }
      /* wall-clock pacing: display points run on elapsed time, never on a frame count,
         so the full run takes 11.5 s on any machine, at any refresh rate.
         A run that blows up early is paced slower, so the climb off the chart
         still takes about ten seconds to watch instead of flashing past, and the
         line moves at least every 200 ms because the points are interpolated
         between the chunk values instead of jumping once per chunk. */
      var runStart = 0, PACE_MS = 11500 / TOT_PTS;
      /* display points until this run's line first leaves the chart, counted on a
         throwaway copy of the sim, so the blow-up can be paced to ten seconds */
      function ptsToBlow() {
        var s2 = makeSim(randomDraw, LR[lrIdx], SEEDS[seedIdx]), vals = [], pts = 0, c, k;
        while (vals.length < CHUNKS) {
          s2.run(CH);
          var q = s2.blown() ? Infinity : s2.guess();
          vals.push(q);
          if (off(q, s2.truth)) break;
        }
        for (c = 0; c < vals.length; c++) {
          var v0 = c === 0 ? 0 : vals[c - 1], v1 = vals[c];
          for (k = 0; k < K; k++) {
            pts++;
            if (off(interpPt(v0, v1, (k + 1) / K, k === K - 1, s2.truth), s2.truth)) return pts;
          }
        }
        return TOT_PTS;
      }
      function frame() {
        if (!running) return;
        var due = Math.min(TOT_PTS, Math.floor((performance.now() - runStart) / PACE_MS));
        while (trace.length < due && !ended) { if (pushPoint(true) !== 'ok') { ended = true; break; } }
        if (trace.length >= TOT_PTS) ended = true;
        if (ended) { stop(); draw('done'); return; }
        draw('run');
        raf = requestAnimationFrame(frame);
      }
      function syncCtl() {
        btnR.setAttribute('aria-pressed', randomDraw ? 'true' : 'false');
        btnC.setAttribute('aria-pressed', randomDraw ? 'false' : 'true');
        btnLs.setAttribute('aria-pressed', lrIdx ? 'false' : 'true');
        btnLl.setAttribute('aria-pressed', lrIdx ? 'true' : 'false');
      }
      btnR.addEventListener('click', function () { randomDraw = true; syncCtl(); rest(); });
      btnC.addEventListener('click', function () { randomDraw = false; syncCtl(); rest(); });
      btnLs.addEventListener('click', function () { lrIdx = 0; syncCtl(); rest(); });
      btnLl.addEventListener('click', function () { lrIdx = 1; syncCtl(); rest(); });
      again.addEventListener('click', function () { seedIdx = (seedIdx + 1) % SEEDS.length; rest(); });
      play.addEventListener('click', function () {
        if (running) { stop(); draw(ended ? 'done' : 'stopped'); return; }
        stop(); fresh(); running = true; play.textContent = 'Stop';
        PACE_MS = Math.max(11500 / TOT_PTS, 10500 / ptsToBlow());
        runStart = performance.now(); draw('run'); raf = requestAnimationFrame(frame);
      });
      syncCtl(); rest();
      window.dqnTool = { state: function () { return { randomDraw: randomDraw, lr: LR[lrIdx], seed: SEEDS[seedIdx], t: sim.t(), outcome: ended ? cls(chunkVals, sim.truth) : running ? 'running' : 'stopped', chunks: trace.length }; } };
      var wtDemo = document.getElementById('dTool');
      if (wtDemo) wtDemo.wtStep = function (ordinal) {
        randomDraw = (ordinal | 0) === 0;
        syncCtl();
        rest();
      };
    })();
    