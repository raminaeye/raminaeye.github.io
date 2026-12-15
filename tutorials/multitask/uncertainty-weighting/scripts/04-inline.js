
  /* ============ Tool: one uncertainty-weighting training step ============ */
  /* Round 14 (P21): one full mechanism diagram on every step. The optimizer,
     the network, the three noise dials, their weight bars and the total loss
     are always drawn; the step's part is highlighted and the rest is dimmed,
     never removed. Values and arrows a step computes appear from that step on. */
  (function () {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.getElementById('uwSvg');
    var out = document.getElementById('uwOutcome');
    var prev = document.getElementById('uwPrev');
    var next = document.getElementById('uwNext');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#uwStep .uw-dot'));
    if (!svg || !out || !prev || !next) return;

    var INK = '#2c3e50', MUT = '#5d6d7e';
    var CSEM = '#c6a1ce', CINS = '#aaf7b3', CDEP = '#8ab2d1';
    var GRAD = '#e67e22', GRADT = '#b9770e', OPT = '#27ae60';

    var titles = ['1 \u00b7 Measure', '2 \u00b7 Penalty', '3 \u00b7 Total', '4 \u00b7 Learn'];
    var outcomes = [
      'Three losses and three noise levels \u03c3; training learns the noise levels.',
      'Larger \u03c3, smaller weight: depth counts least. Each task adds its weighted loss plus the penalty log \u03c3.',
      'One backward pass gives gradients to the network and to every \u03c3.',
      'One optimizer steps the network and the noise levels together; nothing else tunes the weights.'
    ];

    /* Shared walkthrough equation-card sync (verbatim, all pages). */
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
            ts[j].classList.toggle('eqt-active',
              terms.indexOf(ts[j].getAttribute('data-k')) >= 0);
        }
    /* Step map: S1 loss terms; S2 weight + price terms; S3 sum/total;
       S4 diagram highlight on the optimizer, card shows the whole line and its reading. */
    var EQMAP = [
      { lines: [0], terms: ['loss'] },
      { lines: [0], terms: ['w', 'price'] },
      { lines: [0], terms: ['sum', 'L'] },
      { lines: [0], terms: ['loss', 'w', 'price', 'sum', 'L'] }
    ];
    /* Diagram parts lit on each step; every other part is dimmed. */
    var UWKEYS = [
      ['dial', 'loss'],
      ['dial', 'conv', 'w', 'price', 'bill'],
      ['sum', 'grad'],
      ['opt', 'net', 'dial']
    ];
    function uwSyncDiagram(k){
      var active = UWKEYS[k];
      var els = svg.querySelectorAll('[data-part]');
      for(var i = 0; i < els.length; i++){
        var on = active.indexOf(els[i].getAttribute('data-part')) >= 0;
        els[i].classList.toggle('eq-dim', !on);
        els[i].classList.toggle('eq-hl', on);
      }
    }
    /* The stepper computes the same mixed objective as the pricing tool:
       semantics is classification, with denominator sigma_sem^2; instance and
       depth are regression, so the second sum runs over those two tasks with
       denominator 2 sigma_i^2. */
    function uwEqLineHTML(){
      return '<span style="white-space:nowrap"><span class="eqt" data-k="L" style="color:#2c3e50">L</span> &#8776; ' +
        '(<span class="frac"><span class="top"><span class="eqt" data-k="loss" style="color:#2c3e50">L<sub>sem</sub></span></span><span class="bot"><span class="eqt" data-k="w" style="color:#2c3e50">&#963;<sub>sem</sub>&#178;</span></span></span>' +
        ' + <span class="eqt" data-k="price" style="color:#5d6d7e">log &#963;<sub>sem</sub></span>)</span> ' +
        '<span style="white-space:nowrap">+ <span class="eqt" data-k="sum" style="color:#2c3e50">&#931;<sub>i</sub></span> (' +
        '<span class="frac"><span class="top"><span class="eqt" data-k="loss" style="color:#2c3e50">L<sub>i</sub></span></span><span class="bot"><span class="eqt" data-k="w" style="color:#2c3e50">2&#963;<sub>i</sub>&#178;</span></span></span>' +
        ' + <span class="eqt" data-k="price" style="color:#5d6d7e">log &#963;<sub>i</sub></span>)</span>';
    }
    function renderUwEq(){
      var line = document.getElementById('uwEqLine');
      if(line) line.innerHTML = uwEqLineHTML();
      syncEq('uwStepEq', EQMAP[cur].lines, EQMAP[cur].terms);
    }

    function el(t, a) {
      var e = document.createElementNS(NS, t);
      for (var k in a) e.setAttribute(k, a[k]);
      return e;
    }
    function tx(x, y, s, size, anchor, fill, weight) {
      var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'start', 'font-size': size || 13.5, fill: fill || INK });
      if (weight) t.setAttribute('font-weight', weight);
      if (/σ/.test(s)) { var mv = s.split('σ'); t.appendChild(document.createTextNode(mv[0])); var sv = el('tspan', { 'class': 'mvar' }); sv.textContent = 'σ'; t.appendChild(sv); t.appendChild(document.createTextNode(mv.slice(1).join('σ'))); } else t.textContent = s;
      return t;
    }
    function part(key, color) {
      var g = el('g', { 'data-part': key });
      g.style.color = color || INK;
      svg.appendChild(g);
      return g;
    }
    function head(x, y, ux, uy, color) {
      var px = -uy, py = ux;
      return el('polygon', { points: (x - 11 * ux + 7 * px) + ',' + (y - 11 * uy + 7 * py) + ' ' +
        (x - 11 * ux - 7 * px) + ',' + (y - 11 * uy - 7 * py) + ' ' + x + ',' + y, fill: color });
    }
    /* Polyline arrow; the head sits on the last point, along the last segment.
       The line stops at the head's base so a dashed line never pokes past it. */
    function path(g, pts, color, dashed, w) {
      var n = pts.length, a = pts[n - 2], b = pts[n - 1];
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / len, uy = dy / len;
      var p = pts.slice(0, n - 1).concat([[b[0] - 10 * ux, b[1] - 10 * uy]]);
      var pl = el('polyline', { points: p.map(function (q) { return q[0] + ',' + q[1]; }).join(' '),
        fill: 'none', stroke: color, 'stroke-width': w || 2, 'stroke-linejoin': 'round' });
      if (dashed) pl.setAttribute('stroke-dasharray', '9 5');
      g.appendChild(pl);
      g.appendChild(head(b[0], b[1], ux, uy, color));
    }

    /* Layout (viewBox 360 x 370). Top band: the shared optimizer. Row below
       it: the network box and the three noise dials, the things that learn.
       Each task column then runs dial, sigma, loss, weight bar, weight, price,
       bill, and every bill feeds the total loss at the bottom. */
    var DIAL_Y = 96, R = 20;
    /* Walkthrough labels are words only, as in GradVac's walkthrough: the
       dial angle and the bar height show the ordering, and no value renders
       as text. The w and sval numbers below set bar heights and dial angles
       only; they never appear on screen. */
    var TASKS = [
      { name: 'Semantics', sval: 0.7, color: CSEM, cx: 120,
        w: 2.0408, wlab: 'weight', price: 'penalty', bill: 'sum' },
      { name: 'Instance', sval: 1.5, color: CINS, cx: 210,
        w: 0.2222, wlab: 'weight', price: 'penalty', bill: 'sum' },
      { name: 'Depth', sval: 2.4, color: CDEP, cx: 300,
        w: 0.0868, wlab: 'weight', price: 'penalty', bill: 'sum' }
    ];
    var NET = { x: 6, y: 76, w: 64, h: 40 };
    var TOT = { x: 130, y: 316, w: 100, h: 28 };
    var BAR = { top: 176, h: 60, w: 24 };
    function dialAngle(s) { return Math.PI * (1 - (s - 0.3) / 2.7); }

    function draw(k) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(tx(180, 17, titles[k], 15, 'middle', INK, 700));

      /* Mechanism: always drawn. */
      var og = part('opt', OPT);
      og.appendChild(el('rect', { x: 6, y: 27, width: 348, height: 25, rx: 7, fill: '#eafaf1', stroke: OPT, 'stroke-width': 1.5 }));
      og.appendChild(tx(180, 44, 'one optimizer steps both', 13.5, 'middle', '#1e7e45', 700));

      var ng = part('net', '#3498db');
      ng.appendChild(el('rect', { x: NET.x, y: NET.y, width: NET.w, height: NET.h, rx: 8, fill: '#eaf4fd', stroke: '#bcd7f0', 'stroke-width': 1.5 }));
      ng.appendChild(tx(NET.x + NET.w / 2, NET.y + 25, 'network', 13.5, 'middle', INK, 700));

      TASKS.forEach(function (t) {
        var cx = t.cx;
        var dg = part('dial', t.color);
        var th = dialAngle(t.sval);
        var ex = (cx + R * Math.cos(th)).toFixed(1), ey = (DIAL_Y - R * Math.sin(th)).toFixed(1);
        dg.appendChild(el('path', { d: 'M ' + (cx - R) + ',' + DIAL_Y + ' A ' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ',' + DIAL_Y, fill: 'none', stroke: '#d5dbdb', 'stroke-width': 7 }));
        dg.appendChild(el('path', { d: 'M ' + (cx - R) + ',' + DIAL_Y + ' A ' + R + ' ' + R + ' 0 0 1 ' + ex + ',' + ey, fill: 'none', stroke: t.color, 'stroke-width': 7 }));
        dg.appendChild(el('line', { x1: cx, y1: DIAL_Y, x2: ex, y2: ey, stroke: INK, 'stroke-width': 3 }));
        dg.appendChild(el('circle', { cx: cx, cy: DIAL_Y, r: 4.5, fill: t.color, stroke: INK, 'stroke-width': 1 }));
        dg.appendChild(tx(cx, 118, t.name, 14.5, 'middle', INK, 700));
        dg.appendChild(tx(cx, 135, 'σ', 13.5, 'middle', INK));

        var lg = part('loss', INK);
        lg.appendChild(tx(cx, 151, 'loss', 13.5, 'middle', INK));
        /* forward: the network's predictions give each task its loss */
        if (cx === TASKS[0].cx) path(lg, [[38, NET.y + NET.h + 1], [38, 147], [cx - 41, 147]], INK, false, 2.2);

        /* the dial sets the bar: noisier dial, shorter bar */
        var cg = part('conv', INK);
        path(cg, [[cx, 157], [cx, BAR.top - 2]], INK, false, 4.2);

        var wg = part('w', t.color);
        wg.appendChild(el('rect', { x: cx - BAR.w / 2, y: BAR.top, width: BAR.w, height: BAR.h, rx: 4, fill: '#eef2f7', stroke: '#d5dbdb' }));

        var sg = part('sum', INK);
        var tx2 = cx < 160 ? TOT.x + 16 : (cx < 250 ? TOT.x + 70 : TOT.x + TOT.w - 8);
        path(sg, [[cx, 292], [tx2, TOT.y - 1]], INK, false, 4.2);
      });

      var sumg = svg.querySelector('[data-part="sum"]');
      sumg.appendChild(el('rect', { x: TOT.x, y: TOT.y, width: TOT.w, height: TOT.h, rx: 8, fill: INK }));
      sumg.appendChild(tx(TOT.x + TOT.w / 2, TOT.y + 19, 'total loss', 13.5, 'middle', '#ffffff', 700));

      /* Step 2 computes the weights, prices and bills. */
      if (k >= 1) {
        TASKS.forEach(function (t) {
          var cx = t.cx;
          var wg = part('w', t.color);
          var bh = Math.max(3, BAR.h * t.w / 2.0408);
          wg.appendChild(el('rect', { x: cx - BAR.w / 2, y: BAR.top + BAR.h - bh, width: BAR.w, height: bh, rx: 3, fill: t.color, stroke: MUT, 'stroke-width': 1 }));
          wg.appendChild(tx(cx, 254, t.wlab, 13.5, 'middle', INK));
          var pg = part('price', MUT);
          pg.appendChild(tx(cx, 270, t.price, 13.5, 'middle', MUT));
          var bg = part('bill', INK);
          bg.appendChild(tx(cx, 286, t.bill, 13.5, 'middle', INK, 600));
        });
      }

      /* Step 3: the backward pass sends the gradient of the total into the
         network and into every noise dial (dashed orange). One rail runs up
         the right edge and along a bus above the dials, outside every task
         column, so no line runs beside the column text. */
      if (k >= 2) {
        var gg = part('grad', GRAD);
        var BUS = 63;
        path(gg, [[TOT.x + TOT.w, 331], [350, 331], [350, BUS], [58, BUS], [58, NET.y - 1]], GRAD, true, 4.2);
        TASKS.forEach(function (t) {
          path(gg, [[t.cx + R, BUS], [t.cx + R, DIAL_Y - 7]], GRAD, true, 4.2);
        });
        gg.appendChild(tx(180, 362, 'backward: gradient of the total loss', 13.5, 'middle', GRADT));
      }

      /* Step 4: the one optimizer steps the network and every noise level. */
      if (k >= 3) {
        var ug = part('opt', OPT);
        path(ug, [[NET.x + NET.w / 2, 52], [NET.x + NET.w / 2, NET.y - 1]], OPT, false, 4.2);
        TASKS.forEach(function (t) {
          path(ug, [[t.cx, 52], [t.cx, DIAL_Y - R - 5]], OPT, false, 4.2);
        });
      }
    }

    function render(k) {
      draw(k);
      out.innerHTML = outcomes[k].replace(/\u03c3/g, '<var>\u03c3</var>');
      dots.forEach(function (d, i) { d.classList.toggle('active', i === k); });
      prev.disabled = (k === 0);
      next.disabled = (k === 3);
      /* Equation-diagram sync: highlight this step's mapped elements. */
      uwSyncDiagram(k);
      syncEq('uwStepEq', EQMAP[k].lines, EQMAP[k].terms);
    }

    var cur = 0;
    function go(k) {
      cur = Math.max(0, Math.min(3, k));
      render(cur);
    }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    dots.forEach(function (d) {
      d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-s'), 10)); });
    });
    renderUwEq();
    go(0);
  })();
