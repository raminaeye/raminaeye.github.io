
   (function () {
     var NS = 'http://www.w3.org/2000/svg';
     var svg = document.getElementById('f9-root');
     if (!svg) return;
     var panels = [
       {name: 'ReLU', fn: function (x) { return Math.max(0, x); }, lo: -1, hi: 2.5, color: 'var(--fig-blue)'},
       {name: 'Leaky ReLU', fn: function (x) { return x >= 0 ? x : 0.1 * x; }, lo: -1, hi: 2.5, color: 'var(--fig-violet)'},
       {name: 'sigmoid', fn: function (x) { return 1 / (1 + Math.exp(-x)); }, lo: 0, hi: 1, color: 'var(--fig-teal)'},
       {name: 'tanh', fn: function (x) { return Math.tanh(x); }, lo: -1, hi: 1, color: 'var(--fig-amber)'}
     ];
     var PW = 140, PH = 140, GX = 15, GY = 25, GAP = 20, ROW = 210;
     function el(tag, attrs, parent) {
       var n = document.createElementNS(NS, tag);
       for (var k in attrs) { if ((k==='fill'||k==='stroke'||k==='stop-color'||k==='color') && String(attrs[k]).indexOf('var(')===0) n.style.setProperty(k, attrs[k]); else n.setAttribute(k, attrs[k]); }
       parent.appendChild(n);
       return n;
     }
     var frames = [];
    panels.forEach(function (p, i) {
       var col = i % 2, row = Math.floor(i / 2);
       var g = el('g', {transform: 'translate(' + (GX + col * (PW + GAP)) + ',' + (GY + row * ROW) + ')'}, svg);
       var X = function (x) { return (x + 3) / 6 * PW; };
       var Y = function (y) { return PH - (y - p.lo) / (p.hi - p.lo) * PH; };
       if (p.lo < 0 && p.hi > 0) el('line', {x1: 0, y1: Y(0), x2: PW, y2: Y(0), stroke: 'var(--fig-grid)', 'stroke-width': 1.5}, g);
       el('line', {x1: X(0), y1: 0, x2: X(0), y2: PH, stroke: 'var(--fig-grid)', 'stroke-width': 1.5}, g);
       var d = '';
       for (var j = 0; j <= 120; j++) {
         var x = -3 + 6 * j / 120, y = p.fn(x);
         d += (j === 0 ? 'M' : 'L') + X(x).toFixed(1) + ',' + Y(y).toFixed(1);
       }
       el('path', {d: d, fill: 'none', stroke:p.color, 'stroke-width': 3}, g);
       var lab = el('text', {x: PW / 2, y: PH + 26, 'text-anchor': 'middle', 'font-size': 15, 'font-weight':'400', fill: 'var(--fig-blue)'}, g);
       lab.textContent = p.name;
       el('circle', {'class': 'pm-c', cx: 12, cy: 12, r: 11}, g);
       var mt = el('text', {'class': 'pm-t', x: 12, y: 17.5}, g);
       mt.textContent = String(i + 1);
       frames.push(el('rect', {x: -6, y: -6, width: PW + 12, height: PH + 42, rx: 10,
         fill: 'none', stroke: 'var(--fig-rose)', 'stroke-width': 3, visibility: 'hidden'}, g));
     });
     var actFigEl = document.getElementById('actFig');
     if (actFigEl) actFigEl.wtStep = function (ordinal) {
       var k = Math.max(0, Math.min(frames.length - 1, Math.round(ordinal)));
       frames.forEach(function (f, i) { f.setAttribute('visibility', i === k ? 'visible' : 'hidden'); });
     };
   })();
   
