
/* T3: Undo a muffled mic. The Wiener deconvolution gain |W| = |H| / (|H|^2 + 1/xi) on log axes, with the plain inverse 1/|H| dashed and clipped */
(function () {
  var sl = document.getElementById('wXi3'), cv = document.getElementById('wT3Cv'), rd = document.getElementById('wT3Read');
  if (!sl || !cv) return;
  function fmt(v) { var t = Number(v.toPrecision(2)); return String(t); }
  function draw() {
    var xdb = +sl.value, xi = Math.pow(10, xdb / 10);
    var c = C2P.fit(cv, 260), ctx = c.ctx; ctx.clearRect(0, 0, c.w, c.h);
    var b = { x0: 46, y0: 30, x1: c.w - 10, y1: c.h - 44 };
    var xt = [-3, -2, -1, 0].map(function (v) { return { px: C2P.sx(b, v, -3, 0), label: v === -3 ? '' : String(Math.pow(10, v)) }; });
    var yt = [-2, -1, 0, 1, 2].map(function (v) { return { px: C2P.sy(b, v, -2, 2), label: String(Math.pow(10, v)) }; });
    C2P.axes(ctx, b, xt, yt, null, null);
    /* the corner x tick sits left-aligned on its tick, clear of the y tick 0.01 */
    ctx.save(); ctx.fillStyle = '#2c3e50'; ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('0.001', b.x0 + 2, b.y1 + 4); ctx.restore();
    ctx.save(); ctx.fillStyle = '#2c3e50'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    C2P.vtext(ctx, '|<var>H</var>|, the share the filter keeps', (b.x0 + b.x1) / 2, b.y1 + 34); ctx.restore();
    var xs = [], ys = [], yi = [], e;
    for (e = -3; e <= 0.0001; e += 0.01) {
      var h = Math.pow(10, e), g = h / (h * h + 1 / xi);
      xs.push(C2P.sx(b, e, -3, 0)); ys.push(C2P.sy(b, Math.log10(g), -2, 2)); yi.push(C2P.sy(b, -e, -2, 2));
    }
    ctx.save(); ctx.beginPath(); ctx.rect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); ctx.clip();
    C2P.line(ctx, xs, yi, '#5d6d7e', 2, [6, 4]);
    C2P.line(ctx, xs, ys, '#1f618d', 2.6);
    ctx.restore();
    ctx.save(); ctx.font = '12px sans-serif'; ctx.fillStyle = '#555'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillStyle = '#2c3e50'; ctx.font = '600 12px sans-serif'; ctx.textBaseline = 'bottom';
    C2P.vtext(ctx, 'gain |<var>W</var>|', b.x0 + 4, b.y0 - 8);
    ctx.restore();
    var te = -0.5 * Math.log10(xi), pk = Math.sqrt(xi) / 2;
    var dX = C2P.sx(b, te, -3, 0), dY = C2P.sy(b, Math.log10(pk), -2, 2);
    ctx.save(); ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(dX, dY, 6, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
    fw3Mark(ctx, 1, dX + (te > -0.4 ? -20 : 20), dY + 22);
    var pdb = Math.round(xdb - 6.02), ps = (pdb < 0 ? '\u2212' + (-pdb) : String(pdb)) + '\u00a0dB';
    /* P87: one labelled outcome, where the gain turns */
    if (xdb === 0) rd.innerHTML = '<span class="mk" aria-label="marker 1">1</span>At this SNR the gain never follows <var>\\(1/\\lvert H\\rvert\\)</var> and stays low everywhere.';
    else rd.innerHTML = '<span class="mk" aria-label="marker 1">1</span>The gain follows <var>\\(1/\\lvert H\\rvert\\)</var> down to <var>\\(\\lvert H\\rvert = ' + fmt(Math.pow(10, te)) + '\\)</var>, then turns down.';
    if (window.siteMath) siteMath.typeset(rd);
  }
  sl.addEventListener('input', draw);
  window.addEventListener('resize', draw);
  draw();
  var wtT3 = document.getElementById('wT3');
  if (wtT3 && sl) wtT3.wtStep = function (ordinal) {
    var lo = +sl.min || 0, hi = +sl.max || lo, stepN = +sl.step || 1;
    sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
    draw();
  };
})();
