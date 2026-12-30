
(function () {
  var K = window.OPK, X0 = 45, X1 = 375, Y0 = 40, Y1 = 175;
  function r(u) { return u < 0.1 ? u / 0.1 : 0.1 + 0.45 * (1 + Math.cos(Math.PI * (u - 0.1) / 0.9)); }
  var PH = [[0, 0.1], [0.08, 0.2], [0.2, 0.88], [0.88, 1]];
  function draw(s) {
    var h = '<rect x="1" y="1" width="398" height="223" rx="14" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/>'
      + '<rect x="35" y="32.5" width="350" height="152.5" rx="10" style="fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1.2px"/>';
    h += K.tx(20, 22.5, 'learning rate', 15, 'start', 'var(--fig-muted)') + K.tx(X1, 22.5, 'training steps', 15, 'end', 'var(--fig-muted)');
    h += K.ln(X0, Y1, X1, Y1, 'var(--fig-muted)', 1.5) + K.ln(X0, Y0, X0, Y1, 'var(--fig-muted)', 1.5);
    var a = PH[s];
    h += '<rect x="' + K.n(X0 + a[0] * (X1 - X0)) + '" y="' + Y0 + '" width="' + K.n((a[1] - a[0]) * (X1 - X0)) + '" height="' + (Y1 - Y0) + '" style="fill:var(--fig-violet-fill)"/>';
    var p = [], q = [];
    for (var i = 0; i <= 200; i++) { var u = i / 200; p.push([X0 + u * (X1 - X0), Y1 - r(u) * (Y1 - Y0)]); if (u >= a[0] && u <= a[1]) q.push(p[p.length - 1]); }
    h += K.pl(p, 'var(--fig-muted)', 2.5) + K.pl(q, 'var(--fig-violet)', 4);
    var names = ['warmup', 'peak', 'cosine fall', 'floor'], cx = X0 + (PH[s][0] + PH[s][1]) / 2 * (X1 - X0);
    h += K.tx(Math.max(X0 + 25, Math.min(X1 - 35, cx)), Y1 + 25, names[s], 15, 'middle', 'var(--fig-violet)');
    return h;
  }
  window.OPWALK('lrWalk', 4, draw, [
    'Warmup: tiny steps while the weights are random and the optimizer&#8217;s averages fill up.',
    'Peak: the largest rate, where training makes most of its progress.',
    'Cosine fall: the rate eases down, so the steps get smaller as the weights near a good region.',
    'Floor: the smallest steps, which shrink the bouncing around the minimum and give the final weights.'
  ], [0, 1, 2, 3]);
})();
