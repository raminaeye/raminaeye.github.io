
(function () {
  var K = window.OPK;
  /* one weight whose gradients have just become smaller: relative bar lengths only */
  var g = 0.45, Eold = 1.0, b = 0.8;
  function draw(s) {
    var h = '', rows = [
      ['g', 'gradient today', g, 1.2, 'var(--fig-rose)'],
      ['g\u00b2', 'squared', g * g, 1.2, 'var(--fig-rose)'],
      ['\u03b2E', 'kept share of the old average', b * Eold, 1.2, 'var(--fig-teal)'],
      ['E', 'new average', b * Eold + (1 - b) * g * g, 1.2, 'var(--fig-teal)'],
      ['step', 'today\u2019s push in recent units', g / Math.sqrt(b * Eold + (1 - b) * g * g), 1.2, 'var(--fig-violet)']];
    rows.forEach(function (r, j) {
      var y = 10 + j * 46;
      h += '<g style="opacity:' + (j <= s ? 1 : 0.28) + '">';
      h += K.tx(4, y + 16, r[0], 15.5, 'start', 'var(--fig-ink)', 1) + K.tx(66, y + 16, r[1], 15.5, 'start', 'var(--fig-muted)');
      var L = Math.min(1, r[2] / r[3]) * 260;
      if (j === 3) {
        var keep = Math.min(1, b * Eold / r[3]) * 260;
        h += K.rc(66, y + 22, keep, 16, 'var(--fig-teal-fill)') + K.rc(66 + keep, y + 22, L - keep, 16, 'var(--fig-rose)');
      } else h += K.rc(66, y + 22, L, 16, r[4]);
      if (j === 2) h += K.rc(66, y + 22, Math.min(1, Eold / r[3]) * 260, 16, 'none', 'var(--fig-muted)');
      if (j === s) h += K.rc(62, y + 2, 274, 40, 'none', 'var(--fig-ink)');
      h += '</g>';
    });
    return h;
  }
  window.OPWALK('rmsWalk', 5, draw, [
    'Today&#8217;s gradient arrives. It is smaller than this weight&#8217;s recent gradients.',
    'Square it, so its size counts whichever way it points.',
    'Keep only the share \\(\\beta_2\\) of the old average; the outline shows the old average before shrinking.',
    'Add the share \\(1-\\beta_2\\) of today&#8217;s square (red). The average has moved toward the new, smaller gradients.',
    'Divide by the root of the average. It fell, so the step is longer than the small gradient alone would give.'
  ], [0, 0, 0, 0, 1]);
})();
