
/* Tool 1: forest vote with test and out-of-bag curves. */
(function () {
  var mapCv = document.getElementById('rfMap'), curCv = document.getElementById('rfCurve');
  var nT = document.getElementById('rfTrees'), dep = document.getElementById('rfDepth'), play = document.getElementById('rfPlay');
  var out = document.getElementById('rfOut'), barsEl = document.getElementById('rfBars'), live = document.getElementById('rfLive');
  if (!mapCv || !curCv || !nT || !dep || !play || !window.TL) return;
  var Tr = TL.har(31, 220, 0.1), Te = TL.har(32, 220, 0.1), N = Tr.X.length, BMAX = 50, CELLS = 72;
  var r0 = TL.rng(99), BOOT = [];
  for (var t = 0; t < BMAX; t++) { var idx = []; for (var i = 0; i < N; i++) idx.push(Math.floor(r0() * N)); BOOT.push(idx); }
  var cache = {};
  function forest(d) {
    if (cache[d]) return cache[d];
    var r = TL.rng(500 + d), trees = [], grid = [], inb = [];
    for (var t = 0; t < BMAX; t++) {
      var tr = TL.tree(Tr.X, Tr.y, BOOT[t], { maxDepth: d, mtry: 1, rnd: r });
      trees.push(tr);
      var g = new Float32Array(CELLS * CELLS);
      for (var a = 0; a < CELLS; a++) for (var b = 0; b < CELLS; b++) g[a * CELLS + b] = TL.prob(tr, [(a + 0.5) / CELLS, 1 - (b + 0.5) / CELLS]) >= 0.5 ? 1 : 0;
      grid.push(g);
      var m = new Uint8Array(N); BOOT[t].forEach(function (j) { m[j] = 1; }); inb.push(m);
    }
    /* curves */
    var te = [], oob = [], trA = [], sumTe = new Float32Array(Te.X.length), sumTr = new Float32Array(N), oS = new Float32Array(N), oC = new Uint16Array(N);
    for (t = 0; t < BMAX; t++) {
      for (var k = 0; k < Te.X.length; k++) sumTe[k] += TL.prob(trees[t], Te.X[k]) >= 0.5 ? 1 : 0;
      for (k = 0; k < N; k++) { var c = TL.prob(trees[t], Tr.X[k]) >= 0.5 ? 1 : 0; sumTr[k] += c; if (!inb[t][k]) { oS[k] += c; oC[k]++; } }
      var ok = 0; for (k = 0; k < Te.X.length; k++) ok += ((sumTe[k] / (t + 1) > 0.5 ? 1 : 0) === Te.y[k]) ? 1 : 0; te.push(ok / Te.X.length);
      ok = 0; for (k = 0; k < N; k++) ok += ((sumTr[k] / (t + 1) > 0.5 ? 1 : 0) === Tr.y[k]) ? 1 : 0; trA.push(ok / N);
      var all = true, ok2 = 0; for (k = 0; k < N; k++) { if (!oC[k]) { all = false; break; } ok2 += ((oS[k] / oC[k] > 0.5 ? 1 : 0) === Tr.y[k]) ? 1 : 0; }
      oob.push(all ? ok2 / N : null);
    }
    return (cache[d] = { trees: trees, grid: grid, te: te, oob: oob, tr: trA });
  }
  function drawMap(B, f) {
    var W = 600, H = 320, ctx = TL.canvasFit(mapCv, W, H);
    ctx.fillStyle = TL.col().bg; ctx.fillRect(0, 0, W, H);
    var F = TL.frame(ctx, W, H, { l: 30, r: 10, t: 10, b: 30 });
    var cw = (F.x1 - F.x0) / CELLS, ch = (F.y1 - F.y0) / CELLS, i, k;
    if (B === 0) { ctx.fillStyle = TL.col().grid; ctx.fillRect(F.x0, F.y0, F.x1 - F.x0, F.y1 - F.y0); }
    else {
      for (var a = 0; a < CELLS; a++) for (var b = 0; b < CELLS; b++) {
        var s = 0; for (k = 0; k < B; k++) s += f.grid[k][a * CELLS + b];
        var p = s / B, al = Math.abs(p - 0.5) * 2;
        ctx.fillStyle = TL.shadeA(p > 0.5 ? 1 : 0, (0.12 + 0.38 * al).toFixed(3));
        ctx.fillRect(F.x0 + a * cw, F.y0 + b * ch, cw + 0.6, ch + 0.6);
      }
    }
    for (i = 0; i < N; i += 2) TL.point(ctx, F, Tr.X[i], Tr.y[i], { r: 3.8, gray: B === 0 });
    if (B > 0) for (i = 0; i < Te.X.length; i += 2) {
      var v = 0; for (k = 0; k < B; k++) v += TL.prob(f.trees[k], Te.X[i]) >= 0.5 ? 1 : 0;
      if ((v / B > 0.5 ? 1 : 0) !== Te.y[i]) TL.point(ctx, F, Te.X[i], Te.y[i], { r: 3.8, hollow: true, ring: true });
    }
    TL.axes(ctx, F, 'how hard the phone shakes \u2192', 'tilt \u2192');
  }
  function drawCurve(B, f) {
    var c2 = TL.canvasFit(curCv, 600, 160), k = c2._k; c2.fillStyle = TL.col().bg; c2.fillRect(0, 0, 600, 160);
    var R = { x0: 46 * k, x1: 600 - 80 * k, y0: 10 + 15 * k, y1: 160 - 13 * k - 12 }, lo = 1;
    f.te.concat(f.oob).forEach(function (v) { if (v != null) lo = Math.min(lo, v); });
    lo = Math.max(0, lo - 0.03); var hi = 1;
    var xs = function (i) { return i / (BMAX - 1); };
    if (B > 0) TL.chart(c2, R, [{ ys: f.te, color: TL.col().teal, width: 2.8 }, { ys: f.oob, color: TL.col().violet, dash: [7, 5], width: 2.6 }], { lo: lo, hi: hi, xs: xs });
    else { c2.strokeStyle = TL.col().muted; c2.lineWidth = 1; c2.beginPath(); c2.moveTo(R.x0, R.y0); c2.lineTo(R.x0, R.y1); c2.lineTo(R.x1, R.y1); c2.stroke(); c2.fillStyle = TL.col().ink; c2.font = '400 15px sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText('no trees yet', (R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2); }
    function yv(v) { return R.y1 - (v - lo) / (hi - lo) * (R.y1 - R.y0); }
    var yt = yv(f.te[BMAX - 1]), yo = yv(f.oob[BMAX - 1]);
    if (Math.abs(yt - yo) < 16 * k) { var mid = (yt + yo) / 2; if (yt < yo) { yt = mid - 8 * k; yo = mid + 8 * k; } else { yt = mid + 8 * k; yo = mid - 8 * k; } }
    c2.font = '400 14px sans-serif'; c2.textAlign = 'left'; c2.textBaseline = 'middle';
    if (B > 0) { c2.fillStyle = TL.col().teal; c2.fillText('test', R.x1 + 8, yt); c2.fillStyle = TL.col().violet; c2.fillText('out-of-bag', R.x1 + 8, yo); }
    if (B > 0) {
      var cx = R.x0 + xs(B - 1) * (R.x1 - R.x0);
      c2.strokeStyle = TL.col().ink; c2.lineWidth = 2.5; c2.setLineDash([6, 4]); c2.beginPath(); c2.moveTo(cx, R.y0); c2.lineTo(cx, R.y1); c2.stroke(); c2.setLineDash([]);
    } else {
      c2.fillStyle = TL.col().ink; c2.beginPath(); c2.arc(R.x0, R.y1, 5 * Math.sqrt(k), 0, 2 * Math.PI); c2.fill();
    }
    c2.fillStyle = TL.col().ink; c2.font = '400 13px sans-serif'; c2.textBaseline = 'top'; c2.textAlign = 'center';
    c2.textAlign = 'center'; [1, 25, 50].forEach(function (v) { c2.fillText(String(v), R.x0 + xs(v - 1) * (R.x1 - R.x0), R.y1 + 8); });
    if (B === 0) return;
    c2.textAlign = 'right'; c2.textBaseline = 'bottom'; c2.fillText(Math.round(lo * 100) + '%', R.x0 - 6, R.y1); c2.textBaseline = 'top'; c2.fillText('100%', R.x0 - 6, R.y0);
  }
  var timer = null, lastAnnT = 0, annTimer = null, latestOut = '', latestPhase = '', lastPhase = '', endPending = false;
  /* Visual readout updates at every Play tick so it always agrees with the
     slider and bars. The separate live region announces settled phases
     only, at least 2150 ms apart, and the full settled state on pause,
     on Play end, and on any non-Play change. */
  function announce(text) {
    if (live && live.textContent !== text) live.textContent = text;
    lastAnnT = performance.now();
  }
  function flushAnn() {
    annTimer = null;
    if (endPending) { endPending = false; lastPhase = latestPhase; announce(latestOut); }
    else if (latestPhase !== lastPhase) { lastPhase = latestPhase; announce(latestPhase); }
  }
  function setOut(text, phase) {
    latestOut = text; latestPhase = phase;
    if (out.textContent !== text) out.textContent = text;
    if (!timer) {
      if (annTimer) { clearTimeout(annTimer); annTimer = null; }
      endPending = false; lastPhase = phase; announce(text);
      return;
    }
    if (phase === lastPhase) return;
    var wait = 2150 - (performance.now() - lastAnnT);
    if (wait <= 0) { lastPhase = phase; announce(phase); }
    else if (!annTimer) annTimer = setTimeout(flushAnn, wait);
  }
  function draw() {
    var B = +nT.value, d = +dep.value, f = forest(d);
    drawMap(B, f); drawCurve(B, f);
    if (B === 0) TL.bars(barsEl, [{ label: 'train accuracy', v: null, color: 'var(--fig-muted)' }, { label: 'test accuracy', v: null, color: 'var(--fig-teal)' }]);
    else TL.bars(barsEl, [{ label: 'train accuracy', v: f.tr[B - 1], color: 'var(--fig-muted)' }, { label: 'test accuracy', v: f.te[B - 1], color: 'var(--fig-teal)' }]);
    document.getElementById('rfTreesVal').textContent = String(B);
    document.getElementById('rfDepthVal').textContent = String(d);
    nT.setAttribute('aria-valuetext', B + (B === 1 ? ' tree' : ' trees') + ' voting');
    dep.setAttribute('aria-valuetext', 'depth ' + d + ' per tree');
    var vals = '';
    if (B > 0) {
      vals = ' Trees ' + B + ' of 0 to 50, depth ' + d + ' of 1 to 12. Train accuracy ' +
        Math.round(f.tr[B - 1] * N) + ' of ' + N + ' (' + (f.tr[B - 1] * 100).toFixed(1) + '%), test accuracy ' +
        Math.round(f.te[B - 1] * Te.X.length) + ' of ' + Te.X.length + ' (' + (f.te[B - 1] * 100).toFixed(1) + '%), out-of-bag accuracy ' +
        (f.oob[B - 1] == null ? 'not yet, since some window was left out by no tree' :
          Math.round(f.oob[B - 1] * N) + ' of ' + N + ' (' + (f.oob[B - 1] * 100).toFixed(1) + '%)') + '.';
    }
    var msg;
    if (B === 0) msg = 'No trees yet, so every window is gray, there is no accuracy yet, and depth ' + d + ' has nothing to act on. Press Play to add trees one at a time.';
    else if (d === 1) msg = 'Depth one trees ask a single question and all miss the same structure, so their average stays biased however many vote.';
    else if (d === 2) msg = 'Depth two trees are still shallow and the boundary stays coarse, even though the vote can settle.';
    else if (B <= 3) msg = 'A few trees: the boundary is still jagged around stray windows.';
    else if (B < 10) msg = 'The quirks of single trees are averaging out and the test curve is still climbing.';
    else if (B < 20) msg = 'The test curve has mostly levelled off; more trees mainly steady the vote.';
    else msg = 'The vote has settled: more trees barely move the boundary, and the out-of-bag line agrees with the test line.';
    setOut(msg + vals, msg);
  }
  function setPlay(lbl) { play.textContent = lbl; }
  function stop(finished, silent) {
    if (timer) { clearInterval(timer); timer = null; }
    if (finished && !silent) {
      var wait = 2150 - (performance.now() - lastAnnT);
      if (wait > 0) {
        endPending = true;
        if (!annTimer) annTimer = setTimeout(flushAnn, wait);
        setPlay(+nT.value >= BMAX ? 'Replay' : 'Play');
        return;
      }
    }
    if (annTimer) { clearTimeout(annTimer); annTimer = null; }
    endPending = false;
    if (!silent && latestOut) { lastPhase = latestPhase; announce(latestOut); }
    setPlay(+nT.value >= BMAX ? 'Replay' : 'Play');
  }
  play.addEventListener('click', function () {
    if (timer) { stop(); return; }
    if (+nT.value >= BMAX || play.dataset.fresh !== '0') nT.value = 0;
    play.dataset.fresh = '0';
    setPlay('Pause'); lastPhase = ''; endPending = false; if (annTimer) { clearTimeout(annTimer); annTimer = null; }
    timer = setInterval(function () {
      var B = +nT.value + 1; nT.value = B; draw();
      if (B >= BMAX) stop(true);
    }, 200);
  });
  play.dataset.fresh = '1';
  nT.addEventListener('input', function () { play.dataset.fresh = '0'; if (timer || endPending) stop(false, true); draw(); setPlay(+nT.value >= BMAX ? 'Replay' : 'Play'); });
  dep.addEventListener('input', function () { play.dataset.fresh = '0'; if (endPending) stop(false, true); draw(); });
  var demoEl = document.getElementById('forestDemo');
  if (demoEl) demoEl.wtStep = function (ordinal) {
    var stages = [[20, 10], [0, 10], [3, 10], [50, 10], [50, 1]];
    var o = Math.max(0, Math.min(stages.length - 1, Math.round(ordinal) || 0));
    if (timer || endPending) stop(false, true);
    nT.value = stages[o][0]; dep.value = stages[o][1]; draw();
    setPlay(+nT.value >= BMAX ? 'Replay' : 'Play');
  };
  mapCv.setAttribute('data-theme-canvas', 'adaptive');
  curCv.setAttribute('data-theme-canvas', 'adaptive');
  window.addEventListener('resize', draw);
  TL.onTheme(draw);
  draw();
})();
