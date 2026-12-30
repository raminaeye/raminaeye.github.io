
siteWalk('bnWalk', { n: 5, eq: [[], [0], [1], [2], [3]], read: [
  'A batch of images arrives at the layer.',
  'Each channel\u2019s mean and spread are computed over the whole batch.',
  'Every number is normalized with its channel\u2019s batch statistics, then scaled and shifted.',
  'The running averages move a step toward this batch\u2019s statistics.',
  'At eval, one image is normalized with the stored averages; nothing is updated.'] });
(function () {
  var fig = document.getElementById('normBatch'); if (!fig) return;
  var NS = 'http://www.w3.org/2000/svg', STOPS = [32, 16, 8, 4, 2];
  var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function gauss() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  /* each image's channel mean differs (spread S_IMG); the test image's pixel x sits at its image mean plus a fixed offset */
  var S_IMG = 1, X_TEST = 0.6, NB = 20, draws = [];
  for (var b = 0; b < NB; b++) { var row = []; for (var k = 0; k < 31; k++) row.push(S_IMG * gauss()); draws.push(row); }
  function bnOut(m, b) { var s = X_TEST, ss = X_TEST * X_TEST; for (var k = 0; k < m - 1; k++) { s += draws[b][k]; ss += draws[b][k] * draws[b][k]; }
    var mu = s / m, v = Math.max(ss / m - mu * mu, 0) + 0.5; return (X_TEST - mu) / Math.sqrt(v); }
  function X(v) { return 200 + Math.max(-1.8, Math.min(1.8, v - 0.5)) * 88; }
  var gb = fig.querySelector('.nb2-b'), gg = fig.querySelector('.nb2-g'), gt = fig.querySelector('.nb2-tiles'), bd = [], gd = [];
  for (b = 0; b < NB; b++) {
    var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '7'); c.setAttribute('cy', String(140 + (b * 11) % 30)); c.setAttribute('class', 'nb2-dot nb2-bn'); c.setAttribute('style', 'fill:var(--fig-blue);fill-opacity:.65;stroke:var(--fig-bg);stroke-width:1.5px'); gb.appendChild(c); bd.push(c);
    var d = document.createElementNS(NS, 'circle'); d.setAttribute('r', '7'); d.setAttribute('cy', String(228 + (b * 11) % 30)); d.setAttribute('cx', String(X(0.5))); d.setAttribute('class', 'nb2-dot nb2-gn'); d.setAttribute('style', 'fill:var(--fig-teal);fill-opacity:.65;stroke:var(--fig-bg);stroke-width:1.5px'); gg.appendChild(d); gd.push(d);
  }
  function tiles(m) {
    while (gt.firstChild) gt.removeChild(gt.firstChild);
    var w = Math.min(40, 344 / m - 4), h = 48;
    for (var i = 0; i < m; i++) {
      var r = document.createElementNS(NS, 'rect'); r.setAttribute('x', String(28 + i * (w + 4))); r.setAttribute('y', '36'); r.setAttribute('width', String(w)); r.setAttribute('height', String(h)); r.setAttribute('rx', '4'); r.setAttribute('class', 'nb2-tile'); r.setAttribute('style', 'fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1.2px'); gt.appendChild(r);
      var l = document.createElementNS(NS, 'rect'); l.setAttribute('x', String(28 + i * (w + 4))); l.setAttribute('y', '50'); l.setAttribute('width', String(w)); l.setAttribute('height', '14'); l.setAttribute('class', 'nb2-lit'); l.setAttribute('style', 'fill:var(--fig-amber-fill);stroke:var(--fig-amber);stroke-width:1.6px'); gt.appendChild(l);
    }
    var t = document.createElementNS(NS, 'text'); t.setAttribute('x', '28'); t.setAttribute('y', '22'); t.setAttribute('style', 'font-size:15px;font-weight:400;fill:var(--fig-muted)');
    t.textContent = 'one channel lit in every image'; gt.appendChild(t);
  }
  var READ = { 32: 'Large batch: a steady mean, so BatchNorm\u2019s dots stay tight.',
    16: 'The batch mean still holds, so BatchNorm\u2019s dots stay tight.',
    8: 'Smaller batch: BatchNorm\u2019s dots start to spread.',
    4: 'Noisy batch mean: BatchNorm\u2019s dots wander.',
    2: 'Tiny batch: the same image comes out different every time.' };
  var sl = fig.querySelector('#nbSlider'), lab = fig.querySelector('.nb-m'), read = fig.querySelector('.nb-read');
  function draw() { var m = STOPS[+sl.value]; tiles(m); var lo = 1e9, hi = -1e9;
    for (var b = 0; b < NB; b++) { var o = bnOut(m, b); lo = Math.min(lo, o); hi = Math.max(hi, o); bd[b].setAttribute('cx', X(o).toFixed(1)); }
    lab.textContent = m; sl.setAttribute('aria-valuetext', m + ' images per GPU');
    read.textContent = READ[m] + ' Across the 20 batches the same image lands between ' + lo.toFixed(2) + ' and ' + hi.toFixed(2) + ', a spread of ' + (hi - lo).toFixed(2) + '. GroupNorm\u2019s dots stay put.'; }
  fig.wtStep = function (ordinal) { sl.value = String(Math.max(0, Math.min(STOPS.length - 1, ordinal | 0))); draw(); };
  document.getElementById('normBatchDemo').wtStep = fig.wtStep;
  sl.addEventListener('input', draw); draw();
})();
(function () {
  var root = document.getElementById('bnStressToy'); if (!root) return;
        var CURVES = {
            'inception': [[0.727,201.5,394.1],[0.959,205.8,337.2],[1.279,211.8,296.2],[1.599,217.7,279.2],[1.919,223.7,259.9],[2.238,229.6,261.2],[2.558,235.5,240.4],[2.878,241.5,229.1],[3.198,247.4,229.8],[3.517,253.4,222.0],[3.837,259.3,213.2],[4.157,265.2,209.2],[4.477,271.2,210.4],[4.797,277.1,199.9],[5.116,283.1,189.8],[5.443,289.2,194.6],[5.763,295.1,194.9],[6.083,301.0,191.8],[6.403,307.0,185.4],[6.722,312.9,182.7],[7.042,318.9,181.7],[7.362,324.8,178.3],[7.682,330.7,175.7],[8.001,336.7,174.5],[8.321,342.6,172.9],[8.641,348.6,170.8],[8.961,354.5,170.2],[9.281,360.5,166.9],[9.600,366.4,165.0],[9.920,372.3,163.6],[10.240,378.3,165.3],[10.560,384.2,161.6],[10.887,390.3,159.6],[11.206,396.2,158.3],[11.526,402.2,157.4],[11.846,408.1,156.3],[12.166,414.1,155.1],[12.485,420.0,156.5],[12.805,426.0,152.9],[13.125,431.9,152.6],[13.445,437.8,152.6],[13.765,443.8,151.7],[14.084,449.7,149.7],[14.404,455.7,148.6],[14.724,461.6,148.6],[15.044,467.6,148.1],[15.363,473.5,146.0],[15.683,479.4,145.2],[16.010,485.5,144.8],[16.330,491.5,144.8],[16.650,497.4,143.8],[16.969,503.3,142.6],[17.289,509.3,142.5],[17.609,515.2,142.1],[17.929,521.2,140.8],[18.249,527.1,141.2],[18.568,533.1,141.0],[18.888,539.0,140.5],[19.208,544.9,139.4],[19.528,550.9,139.0],[19.847,556.8,138.5],[20.167,562.8,136.6],[20.487,568.7,137.4],[20.807,574.6,136.7],[21.126,580.6,136.7],[21.453,586.7,137.9],[21.773,592.6,136.4],[22.093,598.6,135.9],[22.413,604.5,137.1],[22.733,610.4,135.9],[23.052,616.4,136.2],[23.372,622.3,135.9],[23.692,628.3,135.3],[24.012,634.2,135.2],[24.331,640.1,134.5],[24.651,646.1,134.6],[24.971,652.0,134.6],[25.291,658.0,134.8],[25.610,663.9,134.5],[25.930,669.9,135.7],[26.250,675.8,134.8],[26.570,681.7,134.5],[26.897,687.8,135.1],[27.217,693.8,135.1],[27.536,699.7,134.1],[27.856,705.6,134.2],[28.176,711.6,134.2],[28.496,717.5,135.1],[28.815,723.5,134.1],[29.135,729.4,133.4],[29.455,735.4,134.1],[29.775,741.3,133.7],[30.094,747.2,134.5],[30.414,753.2,133.4],[30.734,759.1,133.5]],
            'bnbase': [[0.247,192.6,394.1],[0.320,193.9,309.7],[0.640,199.9,236.5],[0.959,205.8,209.9],[1.279,211.8,195.1],[1.599,217.7,188.5],[1.919,223.7,180.2],[2.238,229.6,176.0],[2.558,235.5,171.6],[2.878,241.5,168.8],[3.198,247.4,166.4],[3.517,253.4,164.4],[3.837,259.3,160.5],[4.157,265.2,158.3],[4.477,271.2,157.7],[4.797,277.1,155.8],[5.116,283.1,154.7],[5.443,289.2,153.7],[5.763,295.1,152.2],[6.083,301.0,150.7],[6.403,307.0,149.5],[6.722,312.9,147.3],[7.042,318.9,147.7],[7.362,324.8,146.0],[7.682,330.7,146.4],[8.001,336.7,145.9],[8.321,342.6,144.8],[8.641,348.6,143.7],[8.961,354.5,141.8],[9.281,360.5,143.6],[9.600,366.4,140.8],[9.920,372.3,140.0],[10.240,378.3,139.4],[10.560,384.2,139.3],[10.887,390.3,138.8],[11.206,396.2,138.8],[11.526,402.2,137.0],[11.846,408.1,136.4],[12.166,414.1,136.2],[12.485,420.0,135.7],[12.805,426.0,135.3],[13.125,431.9,135.2],[13.445,437.8,133.3],[13.765,443.8,133.7],[14.084,449.7,134.1],[14.404,455.7,132.9],[14.724,461.6,132.7],[15.044,467.6,131.6],[15.363,473.5,131.8],[15.683,479.4,131.8],[16.010,485.5,130.8],[16.330,491.5,130.8],[16.650,497.4,129.4]],
            'bnx5': [[0.203,191.8,394.1],[0.320,193.9,211.7],[0.640,199.9,171.2],[0.959,205.8,154.4],[1.279,211.8,144.8],[1.599,217.7,139.7],[1.919,223.7,135.9],[2.238,229.6,131.9],[2.558,235.5,128.2],[2.878,241.5,128.0]],
            'bnx30': [[0.211,191.9,394.1],[0.320,193.9,241.3],[0.640,199.9,200.3],[0.959,205.8,181.5],[1.279,211.8,169.7],[1.599,217.7,158.3],[1.919,223.7,150.3],[2.238,229.6,141.4],[2.558,235.5,136.7],[2.878,241.5,130.9],[3.198,247.4,126.1],[3.517,253.4,123.8],[3.837,259.3,121.6],[4.157,265.2,119.1],[4.477,271.2,116.2],[4.797,277.1,114.6],[5.116,283.1,113.6],[5.443,289.2,113.9],[5.763,295.1,113.2],[6.083,301.0,112.8],[6.403,307.0,112.8],[6.722,312.9,112.9]],
            'bnx5sig': [[0.363,194.8,394.1],[0.661,200.3,291.6],[0.981,206.2,244.6],[1.301,212.2,218.0],[1.621,218.1,200.3],[1.940,224.1,189.1],[2.260,230.0,179.8],[2.580,235.9,173.8],[2.900,241.9,169.5],[3.219,247.8,163.6],[3.539,253.8,160.6],[3.859,259.7,158.4],[4.186,265.8,157.2],[4.506,271.7,155.5],[4.826,277.7,155.5],[5.145,283.6,154.0],[5.465,289.6,156.2],[5.785,295.5,154.0],[6.105,301.4,154.7],[6.424,307.4,155.2],[6.744,313.3,154.8],[7.064,319.3,154.3],[7.384,325.2,155.0],[7.703,331.2,154.5]]
        };
  var NAMES = { inception: ['Inception', 'var(--fig-ink)'], bnbase: ['BN-Baseline', 'var(--fig-rose)'], bnx5: ['BN-x5', 'var(--fig-blue)'], bnx30: ['BN-x30', 'var(--fig-blue)'], bnx5sig: ['BN-x5-Sigmoid', 'var(--fig-violet)'] };
  var PX0 = 45, PX1 = 378, PY0 = 183, PY1 = 23, MAXT = 31.0, svgNS = 'http://www.w3.org/2000/svg';
  function accOf(py) { return 0.40 + (394 - py) / 324 * 0.40; }
  var RATES = [
    { show: ['inception', 'bnbase'], xmax: MAXT, dead: '', note: 'At Inception\u2019s rate, BatchNorm hits Inception\u2019s best much sooner.' },
    { show: ['bnx5', 'bnx5sig'], xmax: 8, dead: 'plain Inception diverges', note: 'At five times the rate plain Inception diverges; BN-x5 hits Inception\u2019s best far sooner.' },
    { show: ['bnx30'], xmax: 8, dead: 'plain Inception not reported', note: 'At thirty times the rate only BN-x30 is reported; it ends above Inception\u2019s best.' }];
  var rate = 1, g = document.getElementById('bnsCurves');
  function render() {
    var R = RATES[rate]; g.innerHTML = '';
    function sx(m) { return PX0 + Math.min(m, R.xmax) / R.xmax * (PX1 - PX0); }
    function sy(a) { return PY0 - (a - 0.40) / 0.40 * (PY0 - PY1); }
    R.show.forEach(function (id, k) {
      var d = ''; CURVES[id].forEach(function (pt, i) { if (pt[0] <= R.xmax) d += (d ? ' L ' : 'M ') + sx(pt[0]).toFixed(1) + ' ' + sy(accOf(pt[2])).toFixed(1); });
      var p = document.createElementNS(svgNS, 'path'); p.setAttribute('d', d); p.setAttribute('style', 'fill:none;stroke:' + NAMES[id][1] + ';stroke-width:3'); g.appendChild(p);
      var ky = 123 + 20 * k, sw = document.createElementNS(svgNS, 'line');
      sw.setAttribute('x1', '225'); sw.setAttribute('x2', '243'); sw.setAttribute('y1', String(ky - 4)); sw.setAttribute('y2', String(ky - 4)); sw.setAttribute('style', 'stroke:' + NAMES[id][1] + ';stroke-width:3'); g.appendChild(sw);
      var t = document.createElementNS(svgNS, 'text'); t.setAttribute('x', '248'); t.setAttribute('y', String(ky)); t.setAttribute('style', 'font-size:15px;font-weight:400;fill:' + NAMES[id][1]); t.textContent = NAMES[id][0]; g.appendChild(t);
    });
    document.getElementById('bnsDeadText').textContent = R.dead;
    var ends = R.show.map(function (id) { var pts = CURVES[id].filter(function (pt) { return pt[0] <= R.xmax; }); return NAMES[id][0] + ' ends at ' + Math.round(accOf(pts[pts.length - 1][2]) * 100) + '%'; });
    document.getElementById('bnsNote').textContent = R.note + ' ' + ends.join('; ') + ' validation accuracy.';
    [].forEach.call(root.querySelectorAll('.bns-rate'), function (b) { var on = +b.getAttribute('data-r') === rate; b.classList.toggle('bns-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  [].forEach.call(root.querySelectorAll('.bns-rate'), function (b) { b.addEventListener('click', function () { rate = +b.getAttribute('data-r'); render(); }); });
  root.wtStep = function (ordinal) { rate = Math.max(0, Math.min(RATES.length - 1, ordinal | 0)); render(); };
  render();
})();
