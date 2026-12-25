
(function () {
  var K = window.OPK;
  var COL = ['var(--fig-blue)', 'var(--fig-amber)'];
  /* relative heights only: the common weight has a long history, the rare one a short one */
  var g = [1.0, 1.0], Gold = [9.0, 0.6];
  function bars(step) {
    var h = '', names = ['common feature', 'rare feature'];
    var rows = [['g', 'gradient today', 0], ['g\u00b2', 'squared', 1], ['G', 'running total', 2], ['\u221aG', 'root of total', 3], ['step', 'step taken', 4]];
    h += K.tx(110, 18, names[0], 15.5, 'middle', COL[0], 1) + K.tx(260, 18, names[1], 15.5, 'middle', COL[1], 1);
    rows.forEach(function (r, j) {
      var y = 34 + j * 40, act = (j <= step) ? 1 : 0.3, hi = (j === step);
      h += '<g style="opacity:' + (j <= step ? 1 : 0.45) + '">';
      h += K.tx(4, y + 22, r[0], 15.5, 'start', 'var(--fig-ink)', 1);
      for (var w = 0; w < 2; w++) {
        var val;
        if (j === 0) val = g[w];
        else if (j === 1) val = g[w] * g[w];
        else if (j === 2) val = Gold[w] + g[w] * g[w];
        else if (j === 3) val = Math.sqrt(Gold[w] + g[w] * g[w]);
        else val = g[w] / Math.sqrt(Gold[w] + g[w] * g[w]) * 2.2;
        var maxv = j === 2 ? 10.2 : (j === 3 ? 3.3 : 2.2);
        var len = Math.max(4, Math.min(1, val / maxv) * 110), x0 = w === 0 ? 55 : 205;
        if (j === 2 && step >= 2) {
          var oldLen = Math.min(1, Gold[w] / maxv) * 110;
          h += K.rc(x0, y + 6, oldLen, 22, 'var(--fig-grid)') + K.rc(x0 + oldLen, y + 6, len - oldLen, 22, COL[w]);
        } else h += K.rc(x0, y + 6, len, 22, COL[w]);
        if (hi) h += K.rc(x0 - 3, y + 3, 116, 28, 'none', 'var(--fig-ink)');
      }
      h += '</g>';
    });
    h += K.tx(4, 238, 'grey: total from earlier steps', 15.5, 'start', 'var(--fig-muted)');
    return h;
  }
  window.OPWALK('agWalk', 5, bars, [
    'The same gradient arrives for both weights. The common one has been pushed many times, the rare one rarely.',
    'Squaring makes every push count as a positive size, whichever way it pointed.',
    'Each square joins its weight&#8217;s running total \\(G\\). The common total is already tall; the rare one is still short.',
    'The step divides by \\(\\sqrt{G}\\): tall for the common weight, short for the rare one.',
    'Same gradient, different steps: the rare weight steps far, the common weight steps a little. This is the whole of AdaGrad.'
  ], [0, 0, 0, 1, 1]);
})();
