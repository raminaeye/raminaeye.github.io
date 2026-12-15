
(function () {
  var FS = 8000, a = 0.8, sl = document.getElementById('t3-a');
  function cut(a) { if (a <= 0) return null; var c = 1 - (1 - a) * (1 - a) / (2 * a); if (c < -1) return null; return Math.acos(c) * FS / (2 * Math.PI); }
  function draw() {
    var g = AUI.setup(document.getElementById('t3-imp'), 130), F = AUI.frame(g, { l: 30, r: 8, t: 22, b: 22 }, [-0.5, 39.5], [0, 1.05]), c = g.ctx, n;
    AUI.axes(g, F, '', ''); [0, 10, 20, 30, 39].forEach(function (m) { AUI.tick(g, F, F.X(m), m === 39 ? '39' : String(m)); }); AUI.tick(g, F, F.Y(1), '1', true);
    for (n = 0; n < 40; n++) { var v = n === 0 ? 1 : Math.pow(a, n); c.strokeStyle = '#1f618d'; c.lineWidth = 2; c.beginPath(); c.moveTo(F.X(n), F.Y(0)); c.lineTo(F.X(n), F.Y(Math.min(1, v))); c.stroke(); c.fillStyle = '#1f618d'; c.beginPath(); c.arc(F.X(n), F.Y(Math.min(1, v)), 2.6, 0, 2 * Math.PI); c.fill(); }
    AUI.label(g, 'echo of one click', F.X(39), 14, '#2c3e50', 'right', true); fw3Mark(c, 1, F.X(2) + 12, Math.max(10, Math.min(F.Y(0.9), F.Y(Math.min(1, a)) - 13)));
    var gm = AUI.setup(document.getElementById('t3-mag'), 150), FM = AUI.frame(gm, { l: 52, r: 10, t: 12, b: 22 }, [0, 4000], [-50, 2]), xm = [], ym = [], q;   /* fix wave 1 row 14: floor -46 dB at a = 0.99 */
    for (q = 0; q <= 4000; q += 10) { xm.push(FM.X(q)); ym.push(FM.Y(Math.max(-50, DSP.db(DSP.mag(DSP.respOnePole(a, q, FS)))))); }
    AUI.axes(gm, FM, '', ''); [0, 1000, 2000, 3000, 4000].forEach(function (qq) { AUI.tick(gm, FM, FM.X(qq) - (qq === 4000 ? 14 : 0), qq === 0 ? '0' : (qq / 1000) + (qq === 4000 ? '\u00a0kHz' : '')); });
    [0, -20, -40].forEach(function (d) { AUI.tick(gm, FM, FM.Y(d), String(d).replace('-', '\u2212') + '\u00a0dB', true); });
    var cm = gm.ctx; cm.save(); cm.setLineDash([4, 3]); cm.strokeStyle = '#95a5a6'; cm.beginPath(); cm.moveTo(FM.X(0), FM.Y(-3)); cm.lineTo(FM.X(4000), FM.Y(-3)); cm.stroke(); cm.restore();
    AUI.path(gm, xm, ym, '#1f618d', 2);
    var fcut = cut(a);
    if (fcut !== null) { cm.fillStyle = '#a04000'; cm.beginPath(); cm.arc(FM.X(fcut), FM.Y(-3), 6, 0, 2 * Math.PI); cm.fill(); cm.font = 'bold ' + cm.font; var fl9 = FM.X(fcut) + 24 + cm.measureText('\u22123\u00a0dB').width > gm.w - 2; cm.font = cm.font.replace(/^bold /, ''); AUI.label(gm, '\u22123\u00a0dB', FM.X(fcut) + (fl9 ? -24 : 24), FM.Y(-3) + (fl9 ? 18 : -8), '#a04000', fl9 ? 'right' : 'left', true); fw3Mark(cm, 2, FM.X(fcut) + (fl9 ? -13 : 13), FM.Y(-3) + (fl9 ? 15 : -15)); }   /* fix wave 14: marker 2 4 px clear of the dot, its label 2 px further out */
    var r3 = document.getElementById('t3-read'); r3.innerHTML = a === 0 ? 'No feedback: everything passes.' : (fcut === null || !isFinite(fcut)) ? 'The curve never drops <var>\\(3\\,\\text{dB}\\)</var> on this plot, so there is no <var>\\(-3\\,\\text{dB}\\)</var> point.' : '<span class="mk" aria-label="marker 2">2</span><var>\\(-3\\,\\text{dB}\\)</var> point near <strong>' + Math.round(fcut) + '\u00a0Hz</strong>'; if (window.siteMath) siteMath.typeset(r3);
  }
  sl.addEventListener('input', function () { var v = parseFloat(sl.value); a = v >= 0 && v <= 0.99 ? v : 0.8; draw(); });
  AUI.onResize(draw); draw();
})();
