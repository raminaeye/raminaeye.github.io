
    /* DQN page figures: replay memory strip (Figure 3). Drawing only, no data. */
    (function () {
      var NS = 'http://www.w3.org/2000/svg';
      function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
      var g = document.getElementById('dqnMemCells');
      if (g) {
        var N = 16, x0 = 16, w = 18, gap = 2.6, picks = { 1: 1, 5: 1, 6: 1, 10: 1, 13: 1 };
        for (var i = 0; i < N; i++) {
          var x = x0 + i * (w + gap), cls = 'dn-cell' + (i === 0 ? ' dn-fade' : '') + (i === N - 1 ? ' dn-new' : '');
          el('rect', { 'class': cls, x: x, y: 36, width: w, height: 36, rx: 2 }, g);
          if (picks[i]) el('rect', { 'class': 'dn-pick', x: x - 2, y: 34, width: w + 4, height: 40, rx: 3 }, g);
        }
        var right = x0 + N * (w + gap) - gap;
        el('polygon', { 'class': 'dn-arh', points: right + ',54 ' + (right + 12) + ',48 ' + (right + 12) + ',60' }, g);
      }
    })();
    