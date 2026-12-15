
(function () {
  var K = window.OPK;
  /* one weight early in training, gradients mostly one way: relative lengths only */
  function draw(s) {
    var rows = [
      ['m', 'direction average', 0.42, '#1f618d', 0],
      ['v', 'size average', 0.12, '#0e6b59', 1],
      ['m\u0302', 'direction, corrected', 0.9, '#1f618d', 2],
      ['v\u0302', 'size, corrected', 0.95, '#0e6b59', 3],
      ['step', 'direction over size', 0.93, '#7d3c98', 4]];
    var h = K.tx(4, 18, 'today\u2019s gradient', 15.5, 'start', '#c0392b', 1) + K.rc(150, 6, 170, 16, '#c0392b');
    rows.forEach(function (r, j) {
      var y = 30 + j * 44;
      h += '<g style="opacity:' + (j <= s ? 1 : 0.28) + '">';
      h += K.tx(4, y + 16, r[0], 15.5, 'start', '#2c3e50', 1) + K.tx(56, y + 16, r[1], 15.5, 'start', '#555');
      h += K.rc(56, y + 22, r[2] * 260, 16, r[3]);
      if (j === 2 || j === 3) h += K.rc(56, y + 22, rows[j - 2][2] * 260, 16, 'none', '#2c3e50');
      if (j === s) h += K.rc(52, y + 2, 284, 40, 'none', '#2c3e50');
      h += '</g>';
    });
    return h;
  }
  window.OPWALK('adamSteps', 5, draw, [
    'Mix today&#8217;s gradient into the direction average \\(m\\). Early on it is small: most of its weight sits on its zero start.',
    'Mix the squared gradient into the size average \\(v\\). Its memory is longer, so it is even further behind.',
    'Divide \\(m\\) by the weight it has collected. The outline shows the uncorrected average.',
    'Divide \\(v\\) the same way; its correction is much larger.',
    'Divide direction by the root of size and step. The step is about \\(\\alpha\\) long, even this early.'
  ], [0, 1, 2, 3, 4]);
})();
