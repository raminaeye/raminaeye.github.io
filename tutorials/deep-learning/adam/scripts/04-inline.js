
(function () {
  var K = window.OPK;
  /* one weight early in training, gradients mostly one way: relative lengths only */
  function draw(s) {
    var rows = [
      ['m', 'direction average', 0.42, 'var(--fig-blue)', 0],
      ['v', 'size average', 0.12, 'var(--fig-teal)', 1],
      ['m\u0302', 'direction, corrected', 0.9, 'var(--fig-blue)', 2],
      ['v\u0302', 'size, corrected', 0.95, 'var(--fig-teal)', 3],
      ['step', 'direction over size', 0.93, 'var(--fig-violet)', 4]];
    var h = K.tx(4, 18, 'today\u2019s gradient', 15.5, 'start', 'var(--fig-rose)', 1) + K.rc(150, 6, 170, 16, 'var(--fig-rose)');
    rows.forEach(function (r, j) {
      var y = 30 + j * 44;
      h += '<g style="opacity:' + (j <= s ? 1 : 0.28) + '">';
      h += K.tx(4, y + 16, r[0], 15.5, 'start', 'var(--fig-ink)', 1) + K.tx(56, y + 16, r[1], 15.5, 'start', 'var(--fig-muted)');
      h += K.rc(56, y + 22, r[2] * 260, 16, r[3]);
      if (j === 2 || j === 3) h += K.rc(56, y + 22, rows[j - 2][2] * 260, 16, 'none', 'var(--fig-ink)');
      if (j === s) h += K.rc(52, y + 2, 284, 40, 'none', 'var(--fig-ink)');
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
