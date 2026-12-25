
(function () {
  var K = window.OPK;
  /* weight A: large gradients (large size average); weight B: small gradients. Relative lengths only. */
  function draw(s) {
    var h = K.tx(80, 18, 'weight A: large gradients', 15.5, 'start', 'var(--fig-blue)', 1) + K.tx(80, 120, 'weight B: small gradients', 15.5, 'start', 'var(--fig-amber)', 1);
    function block(y, col, sv, label) {
      var o = '';
      var l2 = 0.5 / sv, aw = 0.5;
      o += K.tx(4, y + 18, 'L2', 15.5, 'start', 'var(--fig-ink)', 1);
      var bar = s === 0 ? 0.5 : Math.min(1.3, l2);
      o += '<g style="opacity:' + (s <= 1 ? 1 : 0.35) + '">' + K.rc(80, y + 4, bar * 180, 18, col) + '</g>';
      o += K.tx(4, y + 52, 'AdamW', 15.5, 'start', 'var(--fig-ink)', 1);
      o += '<g style="opacity:' + (s === 2 ? 1 : 0.28) + '">' + K.rc(80, y + 38, aw * 180, 18, col) + '</g>';
      return o;
    }
    h += block(26, 'var(--fig-blue)', 4);
    h += block(128, 'var(--fig-amber)', 0.6);
    h += K.tx(4, 226, 'bar: how far the decay pulls this step', 15.5, 'start', 'var(--fig-muted)');
    var hl = s <= 1 ? [[76, 28], [76, 130]] : [[76, 62], [76, 164]];
    hl.forEach(function (p) { h += K.rc(p[0], p[1], 260, 24, 'none', 'var(--fig-ink)'); });
    return h;
  }
  window.OPWALK('awWalk', 3, draw, [
    'Adam with L2: the pull toward zero joins each gradient. Before the divide, equal weights get equal pulls.',
    'The divide by \\(\\sqrt{\\hat v}\\) shrinks weight A&#8217;s pull, because its gradients are large, and stretches weight B&#8217;s.',
    'AdamW: the decay skips the divide, so both weights are pulled by the same fraction.'
  ], [0, 1, 2]);
})();
