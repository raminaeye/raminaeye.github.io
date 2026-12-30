
   (function () {
     var svg = document.getElementById('t3Svg');
     if (!svg) return;
     var NS = 'http://www.w3.org/2000/svg';
     var btns = document.querySelectorAll('#t3Demo .t3-words button');
     var DEF = { cat: 1, too: 3 };
     var word = 'cat', sel = 1;
     var X0 = 50, DX = 49, W = 40, TOP = 34, BOT = 156;
     function ext(w) { var e = ['_']; w.split('').forEach(function (c) { e.push(c, '_'); }); return e; }
     function el(tag, attrs, txt, parent) {
       var n = document.createElementNS(NS, tag);
       for (var k in attrs) n.setAttribute(k, attrs[k]);
       if (txt != null) n.textContent = txt;
       (parent || svg).appendChild(n); return n;
     }
     function cx(i) { return X0 + i * DX + W / 2; }
     function arrow(xa, ya, xb, yb, ok) {
       var dx = xb - xa, dy = yb - ya, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, hl = 11;
       var bx = xb - ux * hl, by = yb - uy * hl;
       el('line', { x1: xa.toFixed(1), y1: ya.toFixed(1), x2: bx.toFixed(1), y2: by.toFixed(1), 'class': ok ? 't3-ok' : 't3-no' }, null, layer);
       var px = -uy * 5.5, py = ux * 5.5;
       el('polygon', { points: xb.toFixed(1) + ',' + yb.toFixed(1) + ' ' + (bx + px).toFixed(1) + ',' + (by + py).toFixed(1) + ' ' + (bx - px).toFixed(1) + ',' + (by - py).toFixed(1), 'class': ok ? 't3-okf' : 't3-nof' }, null, layer);
     }
     /* the 7 columns are built once (both words have S = 7); a tap only
        updates classes and redraws the move layer, so nodes and focus persist */
     var S = 7, tops = [], topT = [], bots = [], botT = [], layer;
     (function build() {
       el('text', { x: 200, y: 20, 'text-anchor': 'middle', 'class': 'c-sub', style: 'font-size:17px' }, 'tap a column at frame t');
       el('text', { x: 4, y: TOP + 27, 'class': 'c-sub', style: 'font-size:17px;font-weight:600' }, 't');
       el('text', { x: 4, y: BOT + 27, 'class': 'c-sub', style: 'font-size:17px;font-weight:600' }, 't+1');
       for (var i = 0; i < S; i++) {
         (function (ii) {
           var g = el('g', { 'class': 't3-hit', tabindex: '0', role: 'button' });
           tops.push(el('rect', { x: X0 + ii * DX, y: TOP, width: W, height: 40, rx: 6, 'class': 't3-node t3-pick' }, null, g));
           topT.push(el('text', { x: cx(ii), y: TOP + 27, 'text-anchor': 'middle', style: 'font-size:20px;pointer-events:none' }, '', g));
           g.style.cursor = 'pointer';
           g.addEventListener('click', function () { sel = ii; draw(); });
           g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); sel = ii; draw(); } });
         })(i);
         bots.push(el('rect', { x: X0 + i * DX, y: BOT, width: W, height: 40, rx: 6, 'class': 't3-node' }));
         botT.push(el('text', { x: cx(i), y: BOT + 27, 'text-anchor': 'middle', style: 'font-size:20px' }, ''));
       }
       layer = el('g', {});
     })();
     function draw() {
       var e = ext(word), i, hits = svg.querySelectorAll('g.t3-hit');
       while (layer.firstChild) layer.removeChild(layer.firstChild);
       var moves = [];
       [0, 1, 2].forEach(function (d) {
         var j = sel + d;
         if (j >= S) return;
         moves.push({ d: d, j: j, ok: d < 2 || e[j] !== e[sel] });
       });
       for (i = 0; i < S; i++) {
         var blank = e[i] === '_';
         [topT[i], botT[i]].forEach(function (tx) {
           tx.textContent = e[i];
           tx.setAttribute('class', blank ? 'c-sub' : '');
           tx.style.fontWeight = blank ? '' : '700';
         });
         tops[i].setAttribute('class', 't3-node t3-pick' + (i === sel ? ' t3-sel' : ''));
         hits[i].setAttribute('aria-label', 'column ' + (i + 1) + ', ' + (blank ? 'blank' : e[i]));
         hits[i].setAttribute('aria-pressed', i === sel ? 'true' : 'false');
         var tgt = moves.some(function (m) { return m.j === i && m.ok; });
         bots[i].setAttribute('class', 't3-node' + (tgt ? ' t3-tgt' : ''));
       }
       var NAMES = ['stay', 'step', 'skip'];
       moves.forEach(function (m) {
         var xa = cx(sel) + (m.d - 1) * 5, xb = cx(m.j) - (m.d === 0 ? 0 : 6);
         arrow(xa, TOP + 40, xb, BOT - 1, m.ok);
         var lx = cx(m.j);
         if (!m.ok) {
           var mx = (xa + xb) / 2, my = (TOP + 40 + BOT) / 2;
           el('circle', { cx: mx.toFixed(1), cy: my, r: 10, 'class': 't3-xbg' }, null, layer);
           el('line', { x1: mx - 6, y1: my - 6, x2: mx + 6, y2: my + 6, 'class': 't3-x' }, null, layer);
           el('line', { x1: mx + 6, y1: my - 6, x2: mx - 6, y2: my + 6, 'class': 't3-x' }, null, layer);
           var why = e[sel] === '_' ? 'blank to blank' : 'same letter ' + e[sel] + ' to ' + e[m.j];
           var anc = 'middle', rx = lx;
           if (lx > 230) { anc = 'end'; rx = Math.min(396, lx + W / 2); }
           else if (lx < 170) { anc = 'start'; rx = Math.max(4, lx - W / 2 - 40); }
           el('text', { x: rx, y: BOT + 90, 'text-anchor': anc, 'class': 't3-red', style: 'font-size:17px;font-weight:700' }, 'no skip: ' + why, layer);
         } else {
           el('text', { x: lx, y: BOT + 66, 'text-anchor': 'middle', 'class': 't3-grn', style: 'font-size:17px;font-weight:700' }, NAMES[m.d], layer);
         }
       });
       if (moves.length < 3) {
         el('text', { x: 4, y: BOT + 90, 'class': 'c-sub', style: 'font-size:17px' }, moves.length === 1 ? 'last column: a path can only stay' : 'no column two ahead to skip to', layer);
       }
     }
     Array.prototype.forEach.call(btns, function (b) {
       b.addEventListener('click', function () {
         word = b.getAttribute('data-w'); sel = DEF[word];
         Array.prototype.forEach.call(btns, function (o) { o.classList.toggle('active', o === b); o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
         draw();
       });
     });
     draw();
     var wtDemo = document.getElementById('t3Demo');
     if (wtDemo) wtDemo.wtStep = function (ordinal) {
       var extLen = ext(word).length;
       sel = Math.max(0, Math.min(extLen - 1, ordinal | 0));
       draw();
     };
   })();
   