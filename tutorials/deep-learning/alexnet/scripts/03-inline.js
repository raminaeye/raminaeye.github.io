
(function () {
  var root = document.getElementById('reluSatTool'); if (!root) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, String(a[k])); p.appendChild(e); return e; }
  /* An illustrative layer of 16 units: standard-normal quantiles, so the inputs are spread evenly; arrows in a shuffled order. */
  var Q = [-1.863, -1.318, -1.010, -0.776, -0.579, -0.402, -0.237, -0.078, 0.078, 0.237, 0.402, 0.579, 0.776, 1.010, 1.318, 1.863];
  var ORDER = [3, 12, 7, 0, 15, 9, 5, 10, 1, 14, 6, 11, 2, 13, 8, 4];
  var X0 = 200, XS = 30, Y0 = 90, YS = 62, AMAX = 84, act = 'tanh';
  var svg = root.querySelector('svg'), curve = svg.querySelector('.rs-curve'), name = svg.querySelector('.rs-name');
  var gD = svg.querySelector('.rs-dots'), gA = svg.querySelector('.rs-arrows');
  var sl = root.querySelector('#rsSpread'), rd = root.querySelector('.rs-read'), out = root.querySelector('#rsSpreadOut');
  function f(x) { return act === 'tanh' ? Math.tanh(x) : Math.max(0, x) / 4; }
  function slope(x) { if (act === 'tanh') { var t = Math.tanh(x); return 1 - t * t; } return x > 0 ? 1 : 0; }
  function px(x) { return X0 + XS * Math.max(-6, Math.min(6, x)); }
  function py(v) { return Y0 - YS * Math.max(-1.2, Math.min(1.42, v)); }
  /* ReLU never flattens: its line runs out of the plot's top edge, with an arrowhead, and units past the edge sit at the line's end. */
  var tip = svg.querySelector('.rs-tip'), XR = 5.6;
  function dotX(x) { return act === 'relu' ? Math.min(x, XR - 0.2) : x; }
  var dots = Q.map(function () { return el('circle', { r: 6 }, gD); });
  var arrows = Q.map(function (q, i) {
    var x = 32 + ORDER.indexOf(i) * 22.4;
    el('line', { x1: x, x2: x, y1: 300, y2: 300, 'class': 'rs-ax' }, gA);
    return el('line', { x1: x, x2: x, y1: 300, y2: 300, 'class': 'rs-a' }, gA);
  });
  function draw() {
    var d = '', xEnd = act === 'relu' ? XR : 6;
    for (var i = 0; i <= 120; i++) { var x = -6 + i * 0.1; if (x > xEnd + 1e-9) x = xEnd; d += (i ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py(f(x)).toFixed(1); if (x >= xEnd) break; }
    curve.setAttribute('d', d); name.textContent = act === 'tanh' ? 'tanh' : 'ReLU'; tip.style.display = act === 'relu' ? '' : 'none';
    var spread = 0.3 + 3.2 * (+sl.value) / 100, flat = 0, off = 0;
    var spreadText = 'spread ' + spread.toFixed(1); if (out) out.textContent = spreadText; sl.setAttribute('aria-valuetext', spreadText + ', ' + (+sl.value < 34 ? 'narrow' : +sl.value < 67 ? 'medium' : 'wide'));
    Q.forEach(function (q, i) {
      var x = q * spread, s = slope(x), on = s > 0.2;
      if (!on) { if (act === 'tanh') flat++; else off++; }
      dots[i].setAttribute('cx', px(dotX(x)).toFixed(1)); dots[i].setAttribute('cy', py(f(dotX(x))).toFixed(1));
      dots[i].setAttribute('class', on ? 'rs-on' : 'rs-off');
      arrows[i].setAttribute('y1', (300 - Math.max(2, AMAX * s)).toFixed(1));
      arrows[i].setAttribute('class', 'rs-a ' + (on ? 'rs-arr-on' : 'rs-arr-off'));
    });
    if (act === 'relu') rd.textContent = 'ReLU: ' + (Q.length - off) + ' of ' + Q.length + ' units are active and get the full step; ' + off + ' get none.';
    else if (flat > Q.length / 2) rd.textContent = 'tanh, wide inputs: ' + flat + ' of ' + Q.length + ' units sit on the flat tails and barely learn.';
    else if (flat > 0) rd.textContent = 'tanh: ' + flat + ' of ' + Q.length + ' outer units have reached the flat tails; their updates are shrinking.';
    else rd.textContent = 'tanh, narrow inputs: all ' + Q.length + ' units sit on the steep middle and learn.';
  }
  [].forEach.call(root.querySelectorAll('.rs-seg button'), function (b) {
    b.addEventListener('click', function () {
      act = b.getAttribute('data-act');
      [].forEach.call(root.querySelectorAll('.rs-seg button'), function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      draw();
    });
  });
  sl.addEventListener('input', draw);
  root.wtStep = function (ordinal) { var vals = [10, 50, 90]; sl.value = String(vals[Math.max(0, Math.min(2, ordinal || 0))]); draw(); };
  draw();
})();
siteWalk('alexWalk', { n: 5, eq: [[], [0], [0], [0], []], read: [
  'A random 224&#215;224 crop of a 256&#215;256 photo goes to both GPUs.',
  'conv1 slides large filters with a big stride, then ReLU and an overlapping pool shrink the map.',
  'conv2 to conv5 build features with ReLU and pools; the lanes exchange activations into conv3.',
  'fc6 and fc7 see the whole image; dropout zeroes half their units in training, and the lanes cross at each.',
  'fc8 scores 1,000 classes, and softmax turns the scores into probabilities that add to one.'] });
