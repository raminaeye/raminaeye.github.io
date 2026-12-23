
/* Tool 1: step size and when to stop. Log loss, depth-2 trees, Newton leaf steps. */
(function () {
  var mapCv = document.getElementById('gbMap'), curCv = document.getElementById('gbCurve');
  var rounds = document.getElementById('gbRounds'), play = document.getElementById('gbPlay');
  var nuBtns = Array.prototype.slice.call(document.querySelectorAll('#gbNu button'));
  var out = document.getElementById('gbOut'), barsEl = document.getElementById('gbBars'), live = document.getElementById('gbLive');
  if (!mapCv || !curCv || !rounds || !play || !window.TL) return;
  var Tr = TL.har(51, 240, 0.06), Te = TL.har(52, 300, 0.06), M = 200, NUS = [0.03, 0.1, 0.5], CELLS = 64;
  var cache = {};
  function loss(y, F) { var s = 0; for (var i = 0; i < y.length; i++) { var p = GBT.sig(F[i]); p = Math.min(1 - 1e-9, Math.max(1e-9, p)); s -= y[i] ? Math.log(p) : Math.log(1 - p); } return s / y.length; }
  function accOf(y, F) { var ok = 0; for (var i = 0; i < y.length; i++) ok += ((F[i] > 0 ? 1 : 0) === y[i]) ? 1 : 0; return ok / y.length; }
  function run(k) {
    if (cache[k]) return cache[k];
    var nu = NUS[k], ybar = Tr.y.reduce(function (a, b) { return a + b; }, 0) / Tr.y.length, F0 = Math.log(ybar / (1 - ybar));
    var F = Tr.y.map(function () { return F0; }), G = Te.y.map(function () { return F0; });
    var trees = [], trL = [loss(Tr.y, F)], teL = [loss(Te.y, G)], trA = [accOf(Tr.y, F)], teA = [accOf(Te.y, G)], Fs = [F.slice()];
    for (var m = 0; m < M; m++) {
      var r = [], w = [];
      for (var i = 0; i < F.length; i++) { var p = GBT.sig(F[i]); r.push(Tr.y[i] - p); w.push(Math.max(p * (1 - p), 1e-6)); }
      var t = GBT.fit(Tr.X, r, w, 2, 8); trees.push(t);
      for (i = 0; i < F.length; i++) F[i] += nu * GBT.pred(t, Tr.X[i]);
      for (i = 0; i < G.length; i++) G[i] += nu * GBT.pred(t, Te.X[i]);
      trL.push(loss(Tr.y, F)); teL.push(loss(Te.y, G)); trA.push(accOf(Tr.y, F)); teA.push(accOf(Te.y, G)); Fs.push(F.slice());
    }
    var best = 0; for (m = 1; m <= M; m++) if (teL[m] < teL[best]) best = m;
    return (cache[k] = { F0: F0, nu: nu, trees: trees, trL: trL, teL: teL, trA: trA, teA: teA, Fs: Fs, best: best });
  }
  var nuK = 1;
  function drawMap(m, R) {
    var W = 600, H = 320, ctx = TL.canvasFit(mapCv, W, H); ctx.fillStyle = TL.tok('--fig-bg'); ctx.fillRect(0, 0, W, H);
    var F = TL.frame(ctx, W, H, { l: 30, r: 10, t: 10, b: 30 });
    TL.shade(ctx, F, function (x) { var z = R.F0; for (var k = 0; k < m; k++) z += R.nu * GBT.pred(R.trees[k], x); return GBT.sig(z); }, CELLS);
    var Fm = R.Fs[m];
    for (var i = 0; i < Tr.X.length; i++) {
      var p = GBT.sig(Fm[i]), bad = Tr.y[i] ? p < 0.3 : p > 0.7;
      TL.point(ctx, F, Tr.X[i], Tr.y[i], { r: 3.8, ring: bad });
    }
    TL.axes(ctx, F, 'how hard the phone shakes \u2192', 'tilt \u2192');
  }
  function drawCurve(m, R) {
    var c2 = TL.canvasFit(curCv, 600, 160), k = c2._k; c2.fillStyle = TL.tok('--fig-bg'); c2.fillRect(0, 0, 600, 160);
    var Rr = { x0: 54 * k, x1: 600 - 70 * k, y0: 8 + 14 * k, y1: 160 - 13 * k - 12 }, hi = Math.max(R.trL[0], R.teL[0]) * 1.05, lo = Infinity;
    R.trL.concat(R.teL).forEach(function (v) { lo = Math.min(lo, v); }); lo = Math.max(0, lo - 0.02); hi = Math.min(hi, lo + (hi - lo));
    var xs = function (i) { return i / M; };
    c2.save(); c2.beginPath(); c2.rect(Rr.x0 - 2, Rr.y0 - 4, Rr.x1 - Rr.x0 + 4, Rr.y1 - Rr.y0 + 6); c2.clip();
    TL.chart(c2, Rr, [{ ys: R.trL, color: TL.tok('--fig-muted'), width: 2.4 }, { ys: R.teL.map(function (v) { return Math.min(v, hi); }), color: TL.tok('--fig-teal'), width: 2.8 }], { lo: lo, hi: hi, xs: xs });
    c2.restore();
    function yv(v) { return Rr.y1 - (v - lo) / (hi - lo) * (Rr.y1 - Rr.y0); }
    var yt = yv(R.trL[M]), ye = yv(Math.min(hi, R.teL[M])); if (Math.abs(yt - ye) < 16 * k) { var mid = (yt + ye) / 2; if (yt > ye) { yt = mid + 8 * k; ye = mid - 8 * k; } else { yt = mid - 8 * k; ye = mid + 8 * k; } }
    c2.font = '400 14px sans-serif'; c2.textAlign = 'left'; c2.textBaseline = 'middle';
    c2.fillStyle = TL.tok('--fig-muted'); c2.fillText('train', Rr.x1 + 6, yt); c2.fillStyle = TL.tok('--fig-teal'); c2.fillText('held-out', Rr.x1 + 6, ye);
    var bx = Rr.x0 + xs(R.best) * (Rr.x1 - Rr.x0), by = yv(R.teL[R.best]);
    c2.fillStyle = TL.tok('--fig-teal'); c2.beginPath(); c2.arc(bx, by, 5.5 * Math.sqrt(k), 0, 2 * Math.PI); c2.fill();
    c2.font = '400 13px sans-serif'; c2.textBaseline = 'top';
    /* place the label where neither curve passes: scan the whole plot, keep a clear margin
       around the ink (descenders and halo included), keep off the marker,
       and take the clear spot nearest the marker */
    var lw = c2.measureText('stop here').width, lh = 16 * k, pad = 7 * k, step = 4 * k;
    var pw = Rr.x1 - Rr.x0;
    function cost(x0, tp) {
      var x1 = x0 + lw, n = 0, ia = Math.max(1, Math.floor((x0 - pad - Rr.x0) / pw * M)), ib = Math.min(M, Math.ceil((x1 + pad - Rr.x0) / pw * M) + 1);
      [R.trL, R.teL].forEach(function (ys) { for (var i = ia; i <= ib; i++) { var ya = yv(Math.min(hi, ys[i - 1])), yb = yv(Math.min(hi, ys[i])); if (Math.max(ya, yb) > tp - pad && Math.min(ya, yb) < tp + lh + pad) n++; } });
      return n;
    }
    var pick = [bx + 8 * k, Math.max(Rr.y0 + 2, by - 5 * k - lh)], best = Infinity;
    for (var tp = Rr.y0 + 2; tp <= Rr.y1 - lh; tp += step) for (var x0 = Rr.x0 + 4; x0 + lw <= Rr.x1 - 12 * k; x0 += step) {
      var sc = cost(x0, tp) * 1e6;
      if (bx > x0 - 9 * k && bx < x0 + lw + 9 * k && by > tp - 9 * k && by < tp + lh + 9 * k) sc += 1e5;
      sc += Math.hypot(x0 + lw / 2 - bx, tp + lh / 2 - by);
      if (sc < best) { best = sc; pick = [x0, tp]; }
    }
    /* leader from the label box edge nearest the dot to the dot edge,
       so the label stays attached to the held-out minimum at any step */
    var ax = Math.max(pick[0], Math.min(pick[0] + lw, bx)), ay = Math.max(pick[1], Math.min(pick[1] + lh, by));
    var dx = bx - ax, dy = by - ay, dl = Math.hypot(dx, dy);
    if (dl > 9 * k) {
      var ex = bx - dx / dl * 7 * Math.sqrt(k), ey = by - dy / dl * 7 * Math.sqrt(k);
      c2.lineCap = 'round';
      c2.strokeStyle = TL.tok('--fig-bg'); c2.lineWidth = 4.5; c2.beginPath(); c2.moveTo(ax, ay); c2.lineTo(ex, ey); c2.stroke();
      c2.strokeStyle = TL.tok('--fig-teal'); c2.lineWidth = 2; c2.beginPath(); c2.moveTo(ax, ay); c2.lineTo(ex, ey); c2.stroke();
    }
    c2.textAlign = 'left'; c2.lineJoin = 'round'; c2.strokeStyle = TL.tok('--fig-bg'); c2.lineWidth = 4; c2.strokeText('stop here', pick[0], pick[1]); c2.fillStyle = TL.tok('--fig-teal'); c2.fillText('stop here', pick[0], pick[1]);
    var cx = Rr.x0 + xs(m) * (Rr.x1 - Rr.x0);
    c2.strokeStyle = TL.tok('--fig-ink'); c2.lineWidth = 2.5; c2.setLineDash([6, 4]); c2.beginPath(); c2.moveTo(cx, Rr.y0); c2.lineTo(cx, Rr.y1); c2.stroke(); c2.setLineDash([]);
    c2.fillStyle = TL.tok('--fig-ink'); c2.font = '400 13px sans-serif'; c2.textBaseline = 'top'; c2.textAlign = 'center';
    [0, 100, 200].forEach(function (v) { c2.fillText(String(v), Rr.x0 + xs(v) * (Rr.x1 - Rr.x0), Rr.y1 + 8); });
    c2.textAlign = 'right'; c2.textBaseline = 'bottom'; c2.fillText(lo.toFixed(2), Rr.x0 - 6, Rr.y1); c2.textBaseline = 'top'; c2.fillText(hi.toFixed(2), Rr.x0 - 6, Rr.y0);
    c2.font = '400 13px sans-serif'; c2.textAlign = 'left'; c2.textBaseline = 'top'; c2.fillText('log loss', Rr.x0, 2);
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
    var R = run(nuK), m = +rounds.value;
    drawMap(m, R); drawCurve(m, R);
    TL.bars(barsEl, [{ label: 'train accuracy', v: R.trA[m], color: TL.tok('--fig-muted') }, { label: 'held-out accuracy', v: R.teA[m], color: TL.tok('--fig-teal') }]);
    document.getElementById('gbRoundsVal').textContent = String(m);
    rounds.setAttribute('aria-valuetext', m + (m === 1 ? ' round' : ' rounds') + ' at learning rate ' + R.nu);
    var vals = ' Learning rate ' + R.nu + ', round ' + m + ' of 0 to 200, held-out minimum at round ' + R.best +
      '. Train log loss ' + R.trL[m].toFixed(3) + ' and held-out log loss ' + R.teL[m].toFixed(3) +
      '. Train accuracy ' + Math.round(R.trA[m] * Tr.y.length) + ' of ' + Tr.y.length +
      ' (' + (R.trA[m] * 100).toFixed(1) + '%), held-out accuracy ' + Math.round(R.teA[m] * Te.y.length) +
      ' of ' + Te.y.length + ' (' + (R.teA[m] * 100).toFixed(1) + '%).';
    var near = Math.abs(m - R.best) <= Math.max(2, Math.round(R.best * 0.08));
    var msg;
    if (m === 0) msg = 'Round zero: one constant guess for every window, so the whole map is one shade.';
    else if (near) msg = 'At the held-out minimum: stop here. More rounds would fit the training windows better and new windows worse.';
    else if (m < R.best) msg = 'Still improving: each round fixes more of the hard windows and both losses fall.';
    else msg = 'Past the stopping point: the training loss keeps falling, but the held-out loss has turned up.';
    setOut(msg + vals, msg);
  }
  function lbl() { play.textContent = timer ? 'Pause' : (+rounds.value >= M ? 'Replay' : 'Play'); }
  function stop(finished, silent) {
    if (timer) clearInterval(timer); timer = null;
    if (finished && !silent) {
      var wait = 2150 - (performance.now() - lastAnnT);
      if (wait > 0) {
        endPending = true;
        if (!annTimer) annTimer = setTimeout(flushAnn, wait);
        lbl(); return;
      }
    }
    if (annTimer) { clearTimeout(annTimer); annTimer = null; }
    endPending = false;
    if (!silent && latestOut) { lastPhase = latestPhase; announce(latestOut); }
    lbl();
  }
  play.addEventListener('click', function () {
    if (timer) { stop(); return; }
    if (+rounds.value >= M || play.dataset.fresh !== '0') rounds.value = 0;
    play.dataset.fresh = '0'; lastPhase = ''; endPending = false; if (annTimer) { clearTimeout(annTimer); annTimer = null; }
    timer = setInterval(function () { var m = Math.min(M, +rounds.value + 2); rounds.value = m; draw(); if (m >= M) stop(true); }, 105);
    lbl();
  });
  rounds.addEventListener('input', function () { play.dataset.fresh = '0'; if (timer || endPending) stop(false, true); draw(); lbl(); });
  nuBtns.forEach(function (b, k) {
    b.addEventListener('click', function () {
      if (endPending) stop(false, true);
      nuK = k; nuBtns.forEach(function (c, j) { c.setAttribute('aria-pressed', j === k); });
      if (play.dataset.fresh !== '0') rounds.value = run(k).best;
      draw(); lbl();
    });
  });
  play.dataset.fresh = '1';
  rounds.max = String(M);
  rounds.value = run(1).best;
  var demoEl = document.getElementById('boostDemo');
  if (demoEl) demoEl.wtStep = function (ordinal) {
    var stages = [[1, run(1).best], [1, 0], [1, run(1).best], [1, M], [0, run(0).best], [2, run(2).best]];
    var o = Math.max(0, Math.min(stages.length - 1, Math.round(ordinal) || 0));
    if (timer || endPending) stop(false, true);
    nuK = stages[o][0];
    nuBtns.forEach(function (c, j) { c.setAttribute('aria-pressed', j === nuK); });
    rounds.value = stages[o][1]; draw(); lbl();
  };
    if (window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('resize', draw);
  draw(); lbl();
})();
