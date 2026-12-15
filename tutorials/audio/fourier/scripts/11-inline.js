
(function () {
  var root = document.getElementById('tf'), cv = document.getElementById('tf-cv'), read = document.getElementById('tf-read'), card = document.getElementById('fftEq');
  var R0 = [0, 1, 2, 3, 4, 5, 6, 7], R1 = [0, 2, 4, 6, 1, 3, 5, 7], R2 = [0, 4, 2, 6, 1, 5, 3, 7];
  var TXT = ['A direct DFT multiplies every sample by every basis wave.',
    'Split into even and odd samples, two smaller DFTs.',
    'Split again into DFTs of pairs.',
    'Combine pairs with <strong>butterflies</strong>; <var>\\(W = e^{-j2\\pi/N}\\)</var> is one turn split <var>\\(N\\)</var> ways.',
    'Three stages of <strong>butterflies</strong> give the\u00a0bins.'];
  var LINES = [[2], [2], [2], [0], [1]], cur = 0;
  function draw() {
    var g = AUI.setup(cv, 268), c = g.ctx, w = g.w, pad = 14, bw = Math.min(40, (w - 2 * pad) / 8 - 6);
    var X = function (i) { return pad + (i + 0.5) * (w - 2 * pad) / 8; };
    var ys = [22, 72, 122], yb = [122, 158, 194, 230], yo = 254;
    function box(i, y, label, col, fill) {
      c.fillStyle = fill; c.strokeStyle = col; c.lineWidth = 1.5;
      c.beginPath(); c.rect(X(i) - bw / 2, y - 12, bw, 24); c.fill(); c.stroke();
      c.fillStyle = '#2c3e50'; c.font = '13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; AUI.vtext(c, label, X(i), y + 5);
    }
    function grp(row, size, y, col) { for (var b = 0; b < 8; b += size) { c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(X(b) - bw / 2 - 3, y - 15, X(b + size - 1) - X(b) + bw + 6, 30); } }
    var rows = [R0, R1, R2];
    for (var r = 0; r <= Math.min(cur, 2); r++) {
      if (r > 0) rows[r].forEach(function (s, i) { var j = rows[r - 1].indexOf(s); c.strokeStyle = '#bfc5ca'; c.lineWidth = 1; c.beginPath(); c.moveTo(X(j), ys[r - 1] + 12); c.lineTo(X(i), ys[r] - 12); c.stroke(); });
      rows[r].forEach(function (s, i) { box(i, ys[r], '<var>x<sub>' + s + '</sub></var>', '#1f618d', r === 2 ? '#eaf2f8' : '#fff'); });
      if (r === 1) grp(1, 4, ys[1], '#a04000');
      if (r === 2) grp(2, 2, ys[2], '#a04000');
    }
    /* the full butterfly network is always drawn faintly, so the goal is visible at rest */
    var SC = ['#a04000', '#1f618d', '#7d3c98'];
    {
      var stages = cur < 3 ? 0 : (cur === 3 ? 1 : 3);
      for (var s = 0; s < 3; s++) {
        var span = 1 << s, on = s < stages, y0s = yb[s] + (s === 0 ? 12 : 3), y1s = yb[s + 1] - 3;
        for (var i = 0; i < 8; i++) {
          var partner = (i % (2 * span)) < span ? i + span : i - span;
          c.strokeStyle = on ? SC[s] : '#e3e6e8'; c.lineWidth = on ? 1.6 : 1;
          c.beginPath(); c.moveTo(X(i), y0s); c.lineTo(X(i), y1s); c.stroke();
          c.beginPath(); c.moveTo(X(partner), y0s); c.lineTo(X(i), y1s); c.stroke();
        }
        if (s < 2) for (var d = 0; d < 8; d++) { c.fillStyle = on && s + 1 < stages ? '#2c3e50' : '#d5d8dc'; c.beginPath(); c.arc(X(d), yb[s + 1], 2.6, 0, 2 * Math.PI); c.fill(); }
      }
      if (cur < 3) for (var k0 = 0; k0 < 8; k0++) { c.fillStyle = '#c8ccd0'; c.font = '13px sans-serif'; c.textAlign = 'center'; AUI.vtext(c, '<var>X<sub>' + k0 + '</sub></var>', X(k0), yo + 6); }
    }
    fw3Mark(c, 1, 10, (ys[0] + ys[1]) / 2);
    fw3Mark(c, 2, 10, (yb[1] + yb[2]) / 2);
    if (cur >= 3) {
      if (cur === 4) for (var k = 0; k < 8; k++) { c.fillStyle = '#7d3c98'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; AUI.vtext(c, '<var>X<sub>' + k + '</sub></var>', X(k), yo + 6); }
      else AUI.label(g, 'one butterfly per crossing pair', w / 2, yb[1] + 22, '#a04000', 'center', true);
    }
    read.innerHTML = TXT[cur]; if (window.siteMath) siteMath.typeset(read); AUI.syncEq(card, LINES[cur]);
  }
  var st = AUI.stepper(root, 5, function (k) { cur = k; draw(); });
  var play = AUI.player(document.getElementById('tf-play'), 5, 2400, function (k) { st.go(k, false); });
  st.onUser = function () { play.stop(); };
  AUI.onResize(draw);
})();
