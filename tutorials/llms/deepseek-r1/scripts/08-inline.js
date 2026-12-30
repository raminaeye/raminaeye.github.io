(function () {
  var range = document.getElementById('r1ChecksRange');
  var binsEl = document.getElementById('r1ChecksBins');
  var readout = document.getElementById('r1ChecksReadout');
  if (!range || !binsEl || !readout) return;
  var tiles = [[1,1,1],[1,1,1],[1,1,1],[1,1,0],[1,1,0],[1,0,1],
               [1,0,0],[1,0,0],[0,1,1],[0,1,0],[0,0,1],[0,0,0]];
  var colors = ['var(--fig-muted)', 'var(--fig-amber)', 'var(--fig-blue)', 'var(--fig-teal)'];
  var fills = ['var(--fig-panel)', 'var(--fig-amber-fill)', 'var(--fig-blue-fill)', 'var(--fig-teal-fill)'];
  var labels = {3: ['most points', 'fewer points', 'fewer still', 'no points'],
                2: ['most points', 'fewer points', 'no points'],
                1: ['passes the check', 'misses the check']};
  var names = {1: 'accuracy only counted',
               2: 'accuracy and format counted',
               3: 'accuracy, format, and language counted'};
  var texts = {
    1: 'With accuracy only counted, the group splits only into right and wrong, and format earns nothing.',
    2: 'With accuracy and format counted, a right <var class="term">boxed answer</var> without <var class="term">think tags</var> earns less than a right answer with them.',
    3: 'With the <var class="term">language reward</var> counted too, the same answers spread across more point totals, and a right answer can still earn less.'
  };
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, style) {
    var node = document.createElementNS(NS, tag);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (style) node.setAttribute('style', style);
    return node;
  }
  function draw() {
    var checks = parseInt(range.value, 10);
    var counts = {};
    tiles.forEach(function (t, i) {
      var p = 0;
      for (var k = 0; k < checks; k++) p += t[k];
      counts[p] = (counts[p] || 0) + 1;
      var tile = document.getElementById('r1ChecksTile' + i);
      if (tile && tile.firstChild) tile.firstChild.setAttribute('style',
        'fill:var(--fig-panel);stroke:' + colors[p] + ';stroke-width:2px');
    });
    for (var k = 0; k < 3; k++) {
      var legend = document.getElementById('r1ChecksLegend' + k);
      if (legend) legend.setAttribute('opacity', k < checks ? '1' : '0.35');
    }
    while (binsEl.firstChild) binsEl.removeChild(binsEl.firstChild);
    Object.keys(counts).map(Number).sort(function (a, b) { return b - a; })
      .forEach(function (p, i) {
        var y = 76 + i * 74;
        var w = 24 + counts[p] * 28;
        var g = el('g', {id: 'r1ChecksBin' + p});
        var label = el('text', {x: 300, y: y - 10},
          'font-size:20px;font-weight:400;fill:var(--fig-ink)');
        label.textContent = labels[checks][i];
        g.appendChild(label);
        g.appendChild(el('rect', {x: 300, y: y, width: w, height: 32, rx: 8},
          'fill:' + fills[p] + ';stroke:' + colors[p] + ';stroke-width:1.8px'));
        for (var j = 0; j < counts[p]; j++) {
          g.appendChild(el('rect', {x: 310 + j * 26, y: y + 7, width: 18, height: 18, rx: 4},
            'fill:var(--fig-bg);stroke:' + colors[p] + ';stroke-width:1.6px'));
        }
        binsEl.appendChild(g);
      });
    range.setAttribute('aria-valuetext', names[checks]);
    readout.innerHTML = texts[checks];
  }
  range.addEventListener('input', draw);
  draw();
})();
