(function () {
  var root = document.getElementById('resScale'); if (!root) return;
  var slider = document.getElementById('resScaleS');
  var out = document.getElementById('resScaleOut');
  var xVec = [1, 0.35], branch = [-0.3, 0.8];
  var ox = 45, oy = 215, unit = 62;
  function setLine(id, x1, y1, x2, y2) {
    var el = document.getElementById(id);
    el.setAttribute('x1', x1.toFixed(1)); el.setAttribute('y1', y1.toFixed(1));
    el.setAttribute('x2', x2.toFixed(1)); el.setAttribute('y2', y2.toFixed(1));
  }
  function setText(id, x, y) {
    var el = document.getElementById(id);
    el.setAttribute('x', x.toFixed(1)); el.setAttribute('y', y.toFixed(1));
  }
  function render(s, announce) {
    s = Math.max(0, Math.min(2, s));
    slider.value = s;
    slider.setAttribute('aria-valuetext', 'branch scale ' + s.toFixed(2));
    var sum = [xVec[0] + s * branch[0], xVec[1] + s * branch[1]];
    var tipX = ox + xVec[0] * unit, tipY = oy - xVec[1] * unit;
    var sumX = ox + sum[0] * unit, sumY = oy - sum[1] * unit;
    setLine('resScaleBranch', tipX, tipY, sumX, sumY);
    setLine('resScaleSum', ox, oy, sumX, sumY);
    setText('resScaleBranchLab', (tipX + sumX) / 2 + 16, (tipY + sumY) / 2);
    setText('resScaleSumLab', sumX - 4, sumY - 10);
    var norm = Math.hypot(sum[0], sum[1]);
    var angle = (Math.atan2(sum[1], sum[0]) - Math.atan2(xVec[1], xVec[0])) * 180 / Math.PI;
    var cx = 245 + s / 2 * 155, cy = 215 - norm / 2.4 * 140;
    var dot = document.getElementById('resScaleDot');
    dot.setAttribute('cx', cx.toFixed(1)); dot.setAttribute('cy', cy.toFixed(1));
    setLine('resScaleGuideV', cx, cy, cx, 215);
    setLine('resScaleGuideH', 245, cy, cx, cy);
    out.setAttribute('aria-live', announce === false ? 'off' : 'polite');
    out.textContent = 'Branch scale ' + s.toFixed(2) + ': summed norm ' + norm.toFixed(2) +
      ', turned ' + angle.toFixed(0) + ' degrees from x.';
  }
  slider.addEventListener('input', function () { render(parseFloat(slider.value), true); });
  root.wtStep = function (ordinal) {
    var scales = [0, 0.6, 1.2, 2];
    var i = Math.max(0, Math.min(scales.length - 1, ordinal | 0));
    render(scales[i], false);
  };
  render(0.6, true);
})();
