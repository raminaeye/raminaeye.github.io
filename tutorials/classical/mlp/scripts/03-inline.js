
   (function () {
     var NS = 'http://www.w3.org/2000/svg';
     var svg = document.getElementById('f5-root');
     var out = document.getElementById('fwOutcome');
     var prevBtn = document.getElementById('fwPrev');
     var nextBtn = document.getElementById('fwNext');
     var dots = Array.prototype.slice.call(document.querySelectorAll('#fwStep .fw-dot'));
     if (!svg || !out || !prevBtn || !nextBtn || dots.length !== 5) return;
     function el(tag, attrs, parent) {
       var n = document.createElementNS(NS, tag);
       for (var k in attrs) { if ((k==='fill'||k==='stroke'||k==='stop-color'||k==='color') && String(attrs[k]).indexOf('var(')===0) n.style.setProperty(k, attrs[k]); else n.setAttribute(k, attrs[k]); }
       (parent || svg).appendChild(n);
       return n;
     }
     var title = el('text', {x: 180, y: 17, 'text-anchor': 'middle', 'font-size': 16, 'font-style': 'italic', fill: 'var(--fig-muted)'});
     title.textContent = 'one point';
     var NODES = [
       {id: 'x1', cx: 62, cy: 100, name: 'x1'},
       {id: 'x2', cx: 62, cy: 190, name: 'x2'},
       {id: 'h1', cx: 192, cy: 78, name: 'h1'},
       {id: 'h2', cx: 192, cy: 202, name: 'h2'},
       {id: 'o',  cx: 306, cy: 140, name: 'out'}
     ];
     var EDGES = [['x1','h1'],['x1','h2'],['x2','h1'],['x2','h2'],['h1','o'],['h2','o']];
     function nodeById(id) {
       for (var i = 0; i < NODES.length; i++) if (NODES[i].id === id) return NODES[i];
       return null;
     }
     var edgeEls = EDGES.map(function (e) {
       var a = nodeById(e[0]), b = nodeById(e[1]);
       return {a: e[0], b: e[1], el: el('line', {x1: a.cx, y1: a.cy, x2: b.cx, y2: b.cy, stroke: 'var(--fig-grid)', 'stroke-width': 2})};
     });
     NODES.forEach(function (n) {
       n.circle = el('circle', {cx: n.cx, cy: n.cy, r: 27, fill: 'var(--fig-panel)', stroke: 'var(--fig-muted)', 'stroke-width': 2});
       var nm = el('text', {x: n.cx, y: n.cy - 37, 'text-anchor': 'middle', 'font-size': 16, fill:n.id[0] === 'x' ? 'var(--fig-blue)' : (n.id[0] === 'h' ? 'var(--fig-violet)' : 'var(--fig-muted)')}); /* node names: x row blue, h row hidden purple, out grey */
       nm.textContent = n.name;
       n.val = el('text', {x: n.cx, y: n.cy + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight':'400', fill: 'var(--fig-blue)'});
     });
     var classBadge = el('text', {x: 306, y: 214, 'text-anchor': 'middle', 'font-size': 16, 'font-weight':'400', fill: 'var(--fig-blue)'}); /* class word, ink: the class blue #2a7fbf sits beside x blue */
     /* what the output number is: a raw sum before the squash, a probability after */
     var outNote = el('text', {x: 306, y: 190, 'text-anchor': 'middle', 'font-size': 16, fill: 'var(--fig-muted)'});
     /* key for the highlighted edges */
     var edgeSw = el('line', {x1: 14, y1: 240, x2: 38, y2: 240, stroke: 'var(--fig-teal)', 'stroke-width': 3.5}); /* W, table row W */
     var edgeKey = el('text', {x: 44, y: 245, 'font-size': 16, fill: 'var(--fig-muted)'});
     edgeKey.textContent = 'green marks the weights in use';
     var OUTCOMES = [
       'One point from the top-left blue blob enters with inputs -1 and 1.',
       'Hidden sums with stated weights and biases. First unit weights -1 and 1, bias -1, sum 1. Second unit weights 1 and -1, bias -1, sum -3.',
       'ReLU keeps the first sum at 1 and sets the second sum to 0, so the hidden values are 1 and 0.',
       'The output unit weighs the hidden values by 2 and 2, adds bias -1, and gets score 1.',
       'The sigmoid turns score 1 into a chance of blue near 0.73, above one half, so the network calls it blue, its true class.'
     ];
     var VALS = [
       {x1: '-1', x2: '1'},
       {h1: '1', h2: '-3'},
       {h1: '1', h2: '0'},
       {o: 's = 1'},
       {o: '0.73'}
     ];
     var LIT = [['x1','x2'], ['h1','h2'], ['h1','h2'], ['o'], ['o']];
     var LIT_EDGES = [
       [],
       [['x1','h1'],['x1','h2'],['x2','h1'],['x2','h2']],
       [],
       [['h1','o'],['h2','o']],
       [['h1','o'],['h2','o']]
     ];
     var DEAD = [[], [], ['h2'], ['h2'], ['h2']];
     var cur = 0;
     var EQMAP = [
       { lines: [0], terms: ['x'] },
       { lines: [0], terms: ['x', 'w1', 'b1', 'h'] },
       { lines: [0], terms: ['relu', 'h'] },
       { lines: [1], terms: ['h', 'w2', 'b2'] },
       { lines: [1], terms: ['sig', 'yhat'] }
     ];
          function syncEq(cardId, lines, terms){
           var card = document.getElementById(cardId);
           if(!card) return;
           lines = lines || []; terms = terms || [];
           var stepped = lines.length > 0;
           card.classList.toggle('eq-stepped', stepped);
           var ls = card.querySelectorAll('.eq-line');
           for(var i = 0; i < ls.length; i++)
             ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
           var ws = card.querySelectorAll('.eq-why');
           for(var i = 0; i < ws.length; i++){
             var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
             ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
           }
           var items = card.querySelectorAll('.eq-item');
           for(var i = 0; i < items.length; i++){
             var show = !stepped;
             if(stepped){
               var dt = items[i].getAttribute('data-terms');
               var dl = items[i].getAttribute('data-lines');
               if(dt){
                 var itemTerms = dt.split(',');
                 show = terms.some(function(t){ return itemTerms.indexOf(t) >= 0; });
               } else if(dl){
                 var itemLines = dl.split(',').map(function(x){ return parseInt(x, 10); });
                 show = lines.some(function(l){ return itemLines.indexOf(l) >= 0; });
               } else { show = true; }
             }
             items[i].classList.toggle('eq-active', show);
           }
           var ts = card.querySelectorAll('.eqt');
           for(var j = 0; j < ts.length; j++)
             {
               /* KaTeX puts htmlData on an inner span, so read the key there */
               var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
               ts[j].classList.toggle('eqt-active',
                 !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
             }
         }
     function render(k) {
       cur = k;
       NODES.forEach(function (n) {
         var lit = LIT[k].indexOf(n.id) >= 0;
         var dead = DEAD[k].indexOf(n.id) >= 0;
         n.circle.style.setProperty('fill', dead ? 'var(--fig-blue-fill)' : (lit ? 'var(--fig-blue-fill)' : 'var(--fig-panel)'));
         n.circle.style.setProperty('stroke', dead ? 'var(--fig-muted)' : (lit ? 'var(--fig-blue)' : 'var(--fig-muted)'));
         /* a node keeps its latest value after its step, in grey */
         var v = null;
         for (var q = k; q >= 0 && v == null; q--) if (VALS[q][n.id] != null) v = VALS[q][n.id];
         n.val.textContent = (v != null) ? v : '';
         n.val.style.setProperty('fill', (dead || !lit) ? 'var(--fig-ink)' : 'var(--fig-blue)');
       });
       edgeEls.forEach(function (e) {
         var on = LIT_EDGES[k].some(function (p) { return p[0] === e.a && p[1] === e.b; });
         e.el.style.setProperty('stroke', on ? 'var(--fig-teal)' : 'var(--fig-grid)'); /* W edges, table row W */
         e.el.setAttribute('stroke-width', on ? 3.5 : 2);
       });
       classBadge.textContent = (k === 4) ? 'blue' : '';
       outNote.textContent = (k === 3) ? 'raw sum' : (k === 4 ? '= \u03c3(s)' : '');
       var anyLit = LIT_EDGES[k].length > 0;
       edgeSw.setAttribute('visibility', anyLit ? 'visible' : 'hidden');
       edgeKey.setAttribute('visibility', anyLit ? 'visible' : 'hidden');
       out.innerHTML = OUTCOMES[k];
       if (window.siteMath) siteMath.typeset(out);
       dots.forEach(function (d, i) { d.classList.toggle('active', i === k); if (i === k) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
       prevBtn.disabled = (k === 0);
       nextBtn.disabled = (k === 4);
       syncEq('mlpLayersEq', EQMAP[k].lines, EQMAP[k].terms);
     }
     function go(k) { render(Math.min(4, Math.max(0, k))); }
     prevBtn.addEventListener('click', function () { go(cur - 1); });
     nextBtn.addEventListener('click', function () { go(cur + 1); });
     /* step 1 syncs before KaTeX builds the .eqt spans; re-sync once math is typeset */
     document.addEventListener('sitemath:ready', function () { syncEq('mlpLayersEq', EQMAP[cur].lines, EQMAP[cur].terms); });
     dots.forEach(function (d) {
       d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-s'), 10)); });
     });
     var fwStepEl = document.getElementById('fwStep');
     if (fwStepEl) fwStepEl.wtStep = function (ordinal) { go(Math.round(ordinal)); };
     render(0);
   })();
   
