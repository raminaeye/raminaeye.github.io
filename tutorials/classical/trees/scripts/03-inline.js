
(function () {
  var mapCv = document.getElementById('spMap'), gainCv = document.getElementById('spGain');
  var cut = document.getElementById('spCut'), out = document.getElementById('spOut'), barsEl = document.getElementById('spBars');
  var bS = document.getElementById('spShake'), bT = document.getElementById('spTilt');
  if (!mapCv || !gainCv || !cut) return;
  var D = TL.har(11, 120, 0.04), feat = 0, G = 200, LAST = null;
  function ent(a, b) { var n = a + b; if (!n) return 0; var s = 0; [a, b].forEach(function (c) { if (c) { var p = c / n; s -= p * Math.log(p) / Math.LN2; } }); return s; }
  function gin(a, b) { var n = a + b; if (!n) return 0; return 1 - (a * a + b * b) / (n * n); }
  function sideCounts(f, t) {
    var L = [0, 0], R = [0, 0];
    for (var i = 0; i < D.X.length; i++) { var s = D.X[i][f] <= t ? L : R; s[D.y[i]]++; }
    return [L, R];
  }
  function gains(f) {
    var E = [], Gi = [], tot = sideCounts(f, 2), P = [tot[0][0] + tot[1][0], tot[0][1] + tot[1][1]], N = D.X.length;
    for (var g = 0; g <= G; g++) {
      var t = g / G, c = sideCounts(f, t), nl = c[0][0] + c[0][1], nr = N - nl;
      E.push(ent(P[0], P[1]) - (nl / N) * ent(c[0][0], c[0][1]) - (nr / N) * ent(c[1][0], c[1][1]));
      Gi.push(gin(P[0], P[1]) - (nl / N) * gin(c[0][0], c[0][1]) - (nr / N) * gin(c[1][0], c[1][1]));
    }
    return { E: E, G: Gi };
  }
  var GA = [gains(0), gains(1)];
  function argmax(a) { var b = 0; for (var i = 1; i < a.length; i++) if (a[i] > a[b]) b = i; return b; }
  function draw() {
    var t = cut.value / 100;
    var W = 600, H = 290, ctx = TL.canvasFit(mapCv, W, H);
    ctx.fillStyle = TL.tok('--fig-bg', '#F8FAFC'); ctx.fillRect(0, 0, W, H);
    var F = TL.frame(ctx, W, H, { l: 30, r: 10, t: 10, b: 30 }); LAST = F;
    var c = sideCounts(feat, t);
    /* tint each side */
    ctx.fillStyle = TL.tokA('--fig-amber', '#B45309', 0.16);
    if (feat === 0) ctx.fillRect(F.x0, F.y0, TL.px(F, t) - F.x0, F.y1 - F.y0); else ctx.fillRect(F.x0, TL.py(F, t), F.x1 - F.x0, F.y1 - TL.py(F, t));
    ctx.fillStyle = TL.tokA('--fig-teal', '#0F766E', 0.14);
    if (feat === 0) ctx.fillRect(TL.px(F, t), F.y0, F.x1 - TL.px(F, t), F.y1 - F.y0); else ctx.fillRect(F.x0, F.y0, F.x1 - F.x0, TL.py(F, t) - F.y0);
    for (var i = 0; i < D.X.length; i++) TL.point(ctx, F, D.X[i], D.y[i]);
    ctx.strokeStyle = TL.tok('--fig-ink', '#1E293B'); ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.beginPath();
    if (feat === 0) { ctx.moveTo(TL.px(F, t), F.y0); ctx.lineTo(TL.px(F, t), F.y1); } else { ctx.moveTo(F.x0, TL.py(F, t)); ctx.lineTo(F.x1, TL.py(F, t)); }
    ctx.stroke(); ctx.setLineDash([]);
    TL.axes(ctx, F, 'how hard the phone shakes \u2192', 'tilt \u2192');
    ctx.font = '400 15px sans-serif'; ctx.fillStyle = TL.tok('--fig-ink', '#1E293B'); ctx.textBaseline = 'top';
    if (feat === 0) { ctx.textAlign = 'left'; ctx.fillText('left', F.x0 + 6, F.y0 + 6); ctx.textAlign = 'right'; ctx.fillText('right', F.x1 - 6, F.y0 + 6); }
    else { ctx.textAlign = 'left'; ctx.fillText('upper', F.x0 + 6, F.y0 + 6); ctx.textBaseline = 'bottom'; ctx.fillText('lower', F.x0 + 6, F.y1 - 6); }
    /* purity bars: width by share, split by class */
    var N = D.X.length, names = feat === 0 ? ['left side', 'right side'] : ['lower side', 'upper side'];
    barsEl.innerHTML = [0, 1].map(function (s) {
      var n = c[s][0] + c[s][1], w = n / N * 100, m = n ? c[s][1] / n * 100 : 0;
      if (n === 0) return '<div class="tl-bar"><span class="tl-bl">' + names[s] + '</span><span class="tl-bt" style="background:none"></span><span>0 windows</span></div>';
      return '<div class="tl-bar"><span class="tl-bl">' + names[s] + '</span><span class="tl-bt" style="background:none"><span style="display:flex;height:100%;width:' + w.toFixed(1) +
        '%;border-radius:7px;overflow:hidden;border:1px solid var(--fig-ink)"><span style="width:' + m.toFixed(1) + '%;background:var(--fig-blue)"></span><span style="flex:1;background:var(--fig-amber)"></span></span></span><span>' + n + ' windows</span></div>';
    }).join('');
    /* gain curves */
    var g = GA[feat], W2 = 600, H2 = 160, c2 = TL.canvasFit(gainCv, W2, H2), k = c2._k;
    c2.fillStyle = TL.tok('--fig-bg', '#F8FAFC'); c2.fillRect(0, 0, W2, H2);
    var R = { x0: 12, x1: 588, y0: 14 + 15 * k, y1: H2 - 14 * k - 12 };
    var eM = Math.max.apply(null, g.E) || 1, gM = Math.max.apply(null, g.G) || 1;
    var en = g.E.map(function (v) { return v / eM; }), gn = g.G.map(function (v) { return v / gM; });
    TL.chart(c2, R, [{ ys: en, color: TL.tok('--fig-blue', '#2563EB') }, { ys: gn, color: TL.tok('--fig-blue', '#2563EB'), dash: [7, 5], width: 2 }], { lo: 0, hi: 1.05 });
    var pk = argmax(g.E), px = R.x0 + pk / G * (R.x1 - R.x0), cx = R.x0 + t * (R.x1 - R.x0);
    c2.fillStyle = TL.tok('--fig-teal', '#0F766E'); c2.beginPath(); c2.moveTo(px - 7 * k, R.y0 - 10 * k); c2.lineTo(px + 7 * k, R.y0 - 10 * k); c2.lineTo(px, R.y0); c2.fill();
    c2.font = '400 14px sans-serif'; c2.textAlign = px > 420 ? 'right' : 'left'; c2.textBaseline = 'top'; c2.fillText('best cut', px + (px > 420 ? -10 * k : 10 * k), 2);
    c2.strokeStyle = TL.tok('--fig-ink', '#1E293B'); c2.lineWidth = 2.5; c2.setLineDash([6, 4]); c2.beginPath(); c2.moveTo(cx, R.y0); c2.lineTo(cx, R.y1); c2.stroke(); c2.setLineDash([]);
    c2.fillStyle = TL.tok('--fig-ink', '#1E293B'); c2.font = '400 14px sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'top'; c2.fillText('gain at each cut position', 300, R.y1 + 6);
    var gi = Math.round(t * G), gpk = argmax(g.G);
    var featName = feat === 0 ? 'shake' : 'tilt';
    var cutVal = document.getElementById('spCutVal');
    if (cutVal) cutVal.textContent = t.toFixed(2);
    cut.setAttribute('aria-valuetext', 'cut on ' + featName + ' at ' + t.toFixed(2) +
      ', entropy gain ' + g.E[gi].toFixed(3) + ', Gini gain ' + g.G[gi].toFixed(3));
    out.textContent = 'Cut on ' + featName + ' at ' + t.toFixed(2) + ' on the 0 to 1 scale. ' +
      names[0].replace(/^./,function(ch){return ch.toUpperCase();}) + ' holds ' + c[0][0] + ' still and ' + c[0][1] + ' moving. ' +
      names[1].replace(/^./,function(ch){return ch.toUpperCase();}) + ' holds ' + c[1][0] + ' still and ' + c[1][1] + ' moving. ' +
      'Entropy gain ' + g.E[gi].toFixed(3) + ', Gini gain ' + g.G[gi].toFixed(3) + '. ' +
      'Best entropy cut ' + (pk / G).toFixed(2) + ' with gain ' + g.E[pk].toFixed(3) +
      ', best Gini cut ' + (gpk / G).toFixed(2) + ' with gain ' + g.G[gpk].toFixed(3) + '.';
  }
  function setFeat(f) { feat = f; bS.setAttribute('aria-pressed', f === 0); bT.setAttribute('aria-pressed', f === 1); mapCv.classList.toggle('tl-drag', true); mapCv.style.cursor = f === 0 ? 'ew-resize' : 'ns-resize'; draw(); }
  bS.addEventListener('click', function () { setFeat(0); });
  bT.addEventListener('click', function () { setFeat(1); });
  cut.addEventListener('input', draw);
  var dragging = false;
  function fromEvent(e) {
    var r = mapCv.getBoundingClientRect(), W = 600, H = 330, F = LAST;
    if (!F) return;
    var x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    var v = feat === 0 ? (x - F.x0) / (F.x1 - F.x0) : (F.y1 - y) / (F.y1 - F.y0);
    cut.value = Math.round(Math.max(0, Math.min(1, v)) * 100); draw();
  }
  mapCv.addEventListener('pointerdown', function (e) { dragging = true; mapCv.setPointerCapture(e.pointerId); fromEvent(e); });
  mapCv.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
  mapCv.addEventListener('pointerup', function () { dragging = false; });
  mapCv.addEventListener('keydown', function (e) {
    var d = (e.key === 'ArrowRight' || e.key === 'ArrowUp') ? 1 :
            (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    cut.value = String(Math.max(0, Math.min(100, +cut.value + d)));
    draw();
  });
  mapCv.addEventListener('pointercancel', function () { dragging = false; });
  window.addEventListener('resize', draw);
  /* Narration stages, idempotent: 0 rest shake cut, 1 best shake cut,
     2 tilt at the rest cut, 3 best tilt cut. */
  var splitDemoEl = document.getElementById('splitDemo');
  if (splitDemoEl) splitDemoEl.wtStep = function (ordinal) {
    var stages = [[0, 22], [0, argmax(GA[0].E) / 2], [1, 22], [1, argmax(GA[1].E) / 2]];
    var st = stages[Math.max(0, Math.min(stages.length - 1, Math.round(ordinal)))];
    cut.value = String(Math.round(st[1])); setFeat(st[0]);
  };
  if (window.MutationObserver) new MutationObserver(function () { draw(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  draw();
})();
