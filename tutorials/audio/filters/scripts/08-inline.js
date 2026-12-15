
(function () {
  var X = [0, 4, 8, 4, 0, 0], root = document.getElementById('tp'), cv = document.getElementById('tp-cv'), read = document.getElementById('tp-read'), card = document.getElementById('firEq');
  var LINES = [[0], [0], [0, 1], [0, 1], [0, 1]], cur = 0;   /* P88: every step names y[n], so line 0 stays in view and y[n] is highlighted */
  var hlTerms = function (card, keys) { card.querySelectorAll('.eqt').forEach(function (e) { var k = e.querySelector('[data-k]') || e; k = k.getAttribute('data-k'); e.classList.toggle('eqt-active', keys.indexOf(k) >= 0); }); };
  var TXT = ['The bump enters the window, so <var>\\(y[n]\\)</var> starts to rise.', 'The peak joins the window and <var>\\(y[n]\\)</var> climbs, but stays below the peak.', 'The whole bump is in the window, so <var>\\(y[n]\\)</var> reaches its top, the average of the bump.', 'The window still holds the whole bump, so <var>\\(y[n]\\)</var> stays at its top: the output is wider.', 'The bump leaves the window and <var>\\(y[n]\\)</var> falls. The sharp bump came out lower and wider.'];
  function taps(n) { return [0, 1, 2, 3].map(function (i) { return n - i >= 0 ? X[n - i] : 0; }); }
  function yv(n) { return taps(n).reduce(function (a, b) { return a + b; }, 0) / 4; }
  function draw() {
    var n = cur + 1, g = AUI.setup(cv, 250), c = g.ctx, w = g.w, tv = taps(n), y = yv(n);
    var bx = function (i) { return 18 + i * (w - 36) / 4 + (w - 36) / 8; }, bw = Math.max(20, Math.min(54, (w - 36) / 4 - 42));   /* fix wave 12: narrower boxes on a phone, so "delay" fits the gap */
    c.font = '13px sans-serif'; c.textAlign = 'center';
    for (var i = 0; i < 4; i++) {
      c.strokeStyle = '#1f618d'; c.lineWidth = 1.5; c.fillStyle = i === 0 ? '#eaf2f8' : '#fff'; c.fillRect(bx(i) - bw / 2, 26, bw, 30); c.strokeRect(bx(i) - bw / 2, 26, bw, 30);
      if (tv[i] > 0) { c.fillStyle = '#1f618d'; var bh = 24 * tv[i] / 8; c.fillRect(bx(i) - 4, 53 - bh, 8, bh); }   /* P87: a bar for the sample, no number */
      c.font = '12px sans-serif'; c.fillStyle = '#555'; AUI.vtext(c, i === 0 ? '<var>x[n]</var>' : '<var>x[n\u2212' + i + ']</var>', bx(i), 18);
      if (i < 3) { c.strokeStyle = '#95a5a6'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(bx(i) + bw / 2, 41); c.lineTo(bx(i + 1) - bw / 2 - 2, 41); c.stroke(); c.fillStyle = '#95a5a6'; c.beginPath(); c.moveTo(bx(i + 1) - bw / 2, 41); c.lineTo(bx(i + 1) - bw / 2 - 7, 37); c.lineTo(bx(i + 1) - bw / 2 - 7, 45); c.fill(); c.fillStyle = '#5f6b6d'; c.save(); c.font = '13px sans-serif'; if (c.measureText('delay').width + 8 > bx(i + 1) - bx(i) - bw) c.font = '12px sans-serif'; c.textBaseline = 'top'; c.fillText('delay', (bx(i) + bx(i + 1)) / 2, 48); c.restore(); }   /* fix wave 12: under the arrow, 4 px clear of both boxes */
      c.strokeStyle = '#a04000'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(bx(i), 56); c.lineTo(bx(i), 78); c.stroke();
      c.beginPath(); c.arc(bx(i), 92, 14, 0, 2 * Math.PI); c.fillStyle = '#fef5e7'; c.fill(); c.stroke();
      c.fillStyle = '#a3540f'; c.font = 'bold 12px sans-serif'; c.fillText('\u00d7', bx(i), 96);
      c.strokeStyle = '#a04000'; c.beginPath(); c.moveTo(bx(i), 106); c.lineTo(w / 2 + (bx(i) - w / 2) * 0.12, 128); c.stroke();
    }
    c.beginPath(); c.arc(w / 2, 142, 15, 0, 2 * Math.PI); c.fillStyle = '#f4ecf7'; c.fill(); c.strokeStyle = '#7d3c98'; c.stroke();
    c.fillStyle = '#7d3c98'; c.font = 'bold 15px sans-serif'; c.fillText('\u03a3', w / 2, 147); fw3Mark(c, 1, bx(0) - bw / 2 - 6, 56); fw3Mark(c, 2, w / 2 - 32, 142);   /* fix wave 14 (F5): marker 1 on the box's lower corner, clear of the x[n] label and the tap line; marker 2 left of the sum, off the tap lines */
    c.font = 'bold 14px sans-serif'; AUI.vtext(c, '<var>y[n]</var>', w / 2 + 40, 147);
    /* input and output stems */
    var F = { l: 40, r: w - 10 }, sx = function (k) { return F.l + (k + 0.5) * (F.r - F.l) / 6; }, base = 236;
    c.font = '12px sans-serif'; c.textAlign = 'right'; c.fillStyle = '#555'; c.fillText('x', F.l - 10, base - 34); c.fillText('y', F.l - 10, base - 4);
    c.strokeStyle = '#dfe3e6'; c.lineWidth = 1; c.beginPath(); c.moveTo(F.l, base - 30); c.lineTo(F.r, base - 30); c.moveTo(F.l, base); c.lineTo(F.r, base); c.stroke();
    for (var k = 0; k < 6; k++) {
      c.strokeStyle = k === n ? '#1f618d' : '#aab2b8'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx(k) - 6, base - 30); c.lineTo(sx(k) - 6, base - 30 - X[k] * 4.5); c.stroke();
      if (k <= n) { c.strokeStyle = k === n ? '#7d3c98' : '#c39bd3'; c.beginPath(); c.moveTo(sx(k) + 6, base); c.lineTo(sx(k) + 6, base - yv(k) * 6); c.stroke(); }
    }
    read.innerHTML = TXT[cur]; if (window.siteMath) siteMath.typeset(read);
    AUI.syncEq(card, LINES[cur]); hlTerms(card, ['y']);
  }
  var st = AUI.stepper(root, 5, function (k) { cur = k; draw(); });
  var play = AUI.player(document.getElementById('tp-play'), 5, 2400, function (k) { st.go(k, false); });
  st.onUser = function () { play.stop(); };
  document.addEventListener('sitemath:ready', draw);
  AUI.onResize(draw);
})();
