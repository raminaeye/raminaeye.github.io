
   (function () {
     'use strict';
     // CORE-START (the toy run; checked against darts_tool_sim.json by check_js_vs_sim.js)
     var C = { Rt: [[0.680866,-0.003186,0.066966,0.133755,0.065535],[-0.003186,0.663354,0.035384,0.009715,0.112044],[0.066966,0.035384,0.73594,0.077165,-0.041707],[0.133755,0.009715,0.077165,0.735289,0.073516],[0.065535,0.112044,-0.041707,0.073516,0.654601]], rt: [0.131171,0.33515,0.746683,0.438025,0.048028], Rv: [[1.16607,0.113139,0.009817,0.131167,0.047638],[0.113139,1.16127,0.123491,0.006441,0.124726],[0.009817,0.123491,1.175474,0.118269,0.030326],[0.131167,0.006441,0.118269,1.120653,0.057798],[0.047638,0.124726,0.030326,0.057798,1.088032]], rv: [0.043021,0.666311,1.203233,0.608828,0.020208],
       init3: [1.0,-1.0,1.0], init5: [1.0,-1.0,1.0,-1.0,1.0], etaW: 0.01, steps: 20, epochs: 50, stops: [0.003,0.01,0.03,0.1,0.3,1] };
     function dot(a, b) { var t = 0; for (var i = 0; i < a.length; i++) t += a[i] * b[i]; return t; }
     function nrm(v) { var n = Math.sqrt(dot(v, v)); return v.map(function (x) { return x / n; }); }
     function softmax(a) {
       var m = Math.max(a[0], a[1], a[2]);
       var e = a.map(function (x) { return Math.exp(x - m); });
       var t = e[0] + e[1] + e[2];
       return e.map(function (x) { return x / t; });
     }
     function blend(p, O) { var k = [0, 0, 0, 0, 0]; for (var j = 0; j < 5; j++) k[j] = p[0] * O[0][j] + p[1] * O[1][j] + p[2] * O[2][j]; return k; }
     function grad(R, r, k) { return R.map(function (row, i) { return 2 * (dot(row, k) - r[i]); }); }
     function r4(x) { return Math.round(x * 1e4) / 1e4; }
     function runDarts(etaA) {
       var D = [0, 0, 1, 0, 0], M3 = [0, 1, 1, 1, 0];
       var u3 = nrm([0].concat(C.init3, [0])), u5 = nrm(C.init5), a = [0, 0, 0], out = [];
       for (var ep = 0; ep <= C.epochs; ep++) {
         if (ep > 0) {
           for (var s = 0; s < C.steps; s++) {
             /* alpha step on validation, w fixed */
             var p = softmax(a), O = [u3, u5, D], k = blend(p, O), g = grad(C.Rv, C.rv, k), gk = dot(g, k);
             a = a.map(function (ai, i) { return ai - etaA * p[i] * (dot(O[i], g) - gk); });
             /* w step on training, alpha fixed; each kernel kept at unit length */
             p = softmax(a); k = blend(p, [u3, u5, D]); g = grad(C.Rt, C.rt, k);
             var g3 = g.map(function (x, i) { return p[0] * x * M3[i]; }), c3 = dot(u3, g3);
             g3 = g3.map(function (x, i) { return x - u3[i] * c3; });
             u3 = nrm(u3.map(function (x, i) { return x - C.etaW * g3[i]; }));
             var g5 = g.map(function (x) { return p[1] * x; }), c5 = dot(u5, g5);
             g5 = g5.map(function (x, i) { return x - u5[i] * c5; });
             u5 = nrm(u5.map(function (x, i) { return x - C.etaW * g5[i]; }));
           }
         }
         out.push({ p: softmax(a).map(r4), u3: u3.slice(1, 4).map(r4), u5: u5.map(r4) });
       }
       return out;
     }
     /* marker 2: first epoch after which the readout names 3x3 (ahead of every op by the 0.005 tie threshold) to the end;
        marker 1: skip's biggest lead before it */
     function markers(h) {
       var cross = null, e, j;
       for (e = 1; e < h.length && cross === null; e++) {
         var ok = true;
         for (j = e; j < h.length; j++) { var L = leader(h[j].p); if (L.tie || L.ops[0] !== 0) { ok = false; break; } }
         if (ok) cross = e;
       }
       var end = cross === null ? h.length : cross, peak = 1, best = -Infinity;
       for (e = 1; e < end; e++) {
         var lead = h[e].p[2] - Math.max(h[e].p[0], h[e].p[1]);
         if (lead > best) { best = lead; peak = e; }
       }
       return { m1: peak, m2: cross };
     }
     /* who the readout names: the top op, or 'tie' when the top two are within 0.005 */
     function leader(p) {
       var o = [0, 1, 2].sort(function (x, y) { return p[y] - p[x] || x - y; });
       return p[o[0]] - p[o[1]] < 0.005 ? { tie: true, ops: [Math.min(o[0], o[1]), Math.max(o[0], o[1])] } : { tie: false, ops: [o[0]] };
     }
     // CORE-END

     var OPS = ['3x3 conv', '5x5 conv', 'skip'];
     var MARK = ['var(--fig-blue)', 'var(--fig-amber)', 'var(--fig-violet)'];   /* bars and curves */
     var NAME = ['var(--fig-blue)', 'var(--fig-amber)', 'var(--fig-violet)'];   /* op name text */
     var INK = 'var(--fig-ink)';
     var MUTED = 'var(--fig-muted)';
     var PANEL = 'var(--fig-panel)';
     var NS = 'http://www.w3.org/2000/svg';
     var svg = document.getElementById('dartsSvg');
     var read = document.getElementById('dartsRead');
     var eta = document.getElementById('dartsEta'), epo = document.getElementById('dartsEpoch');
      function mk(name, attrs, txt) {
       var e = document.createElementNS(NS, name);
       for (var k in attrs) e.setAttribute(k, attrs[k]);
       if (txt !== undefined) e.textContent = txt;
       svg.appendChild(e);
       return e;
     }
     var T = 'font-size:16px;';
     /* header */
     mk('text', { x: 4, y: 18, style: T + 'fill:' + MUTED }, 'op');
     var hk = mk('text', { x: 116, y: 18, 'text-anchor': 'middle', style: T + 'fill:' + MUTED }, 'kernel ');
     var hw = document.createElementNS(NS, 'tspan'); hw.setAttribute('class', 'mvar'); hw.setAttribute('style', 'fill:' + INK); hw.textContent = 'w'; hk.appendChild(hw);
     mk('text', { x: 160, y: 18, style: T + 'fill:' + MUTED }, 'share');
     /* edge view: one row per op */
     var CX = [[102, 116, 130], [88, 102, 116, 130, 144]];
     var rows = [];
     for (var i = 0; i < 3; i++) {
       var y = 28 + 46 * i, mid = y + 20, row = { mid: mid, bars: [], ghosts: [] };
       row.tint = mk('rect', { x: 0, y: y - 2, width: 340, height: 44, rx: 4, style: 'fill:' + MARK[i] + ';opacity:0' });
       mk('text', { x: 4, y: y + 26, style: T + 'font-weight:700;fill:' + NAME[i] }, OPS[i]);
       row.box = mk('rect', { 'class': 'mtd-box', x: 80, y: y, width: 72, height: 40, rx: 4, style: 'fill:' + PANEL + ';stroke:var(--fig-border)' });
       if (i < 2) {
         mk('line', { x1: 81, y1: mid, x2: 151, y2: mid, style: 'stroke:var(--fig-border);stroke-width:1px' });
         for (var t = 0; t < CX[i].length; t++) {
           row.ghosts.push(mk('rect', { x: CX[i][t] - 6, width: 12, style: 'fill:' + INK + ';opacity:.25' }));
           row.bars.push(mk('rect', { x: CX[i][t] - 4, width: 8, style: 'fill:' + MARK[i] }));
         }
       } else {
         mk('line', { x1: 96, y1: mid, x2: 125, y2: mid, style: 'stroke:' + INK + ';stroke-width:2.5px' });
         mk('polygon', { points: '136,' + mid + ' 125,' + (mid - 6) + ' 125,' + (mid + 6), style: 'fill:' + INK });
       }
       mk('rect', { 'class': 'mtd-barbg', x: 160, y: y + 13, width: 118, height: 14, rx: 2, style: 'fill:var(--fig-grid)' });
       row.share = mk('rect', { x: 160, y: y + 13, height: 14, rx: 2, style: 'fill:' + MARK[i] });
       row.val = mk('text', { x: 286, y: y + 26, style: T + 'fill:' + INK });
       rows.push(row);
     }
     mk('text', { x: 4, y: 176, style: T + 'fill:' + MUTED }, 'faint bars: kernel at epoch 0, same scale');
     /* chart */
     function px(e) { return 48 + 276 * e / C.epochs; }
     function py(v) { return 316 - 120 * v; }
     mk('line', { 'class': 'mtd-axis', x1: 48, y1: 196, x2: 48, y2: 316, style: 'stroke:' + MUTED });
     mk('line', { 'class': 'mtd-axis', x1: 48, y1: 316, x2: 324, y2: 316, style: 'stroke:' + MUTED });
     [0, 0.5, 1].forEach(function (v) {
       mk('line', { 'class': 'mtd-axis', x1: 44, y1: py(v), x2: 48, y2: py(v), style: 'stroke:' + MUTED });
       mk('text', { x: 42, y: py(v) + 5, 'text-anchor': 'end', style: T + 'fill:' + MUTED }, String(v));
     });
     mk('text', { x: 324, y: 192, 'text-anchor': 'end', style: T + 'fill:' + MUTED }, 'share');
     [0, 25, 50].forEach(function (e) {
       mk('line', { 'class': 'mtd-axis', x1: px(e), y1: 316, x2: px(e), y2: 320, style: 'stroke:' + MUTED });
       mk('text', { x: px(e), y: 334, 'text-anchor': 'middle', style: T + 'fill:' + MUTED }, String(e));
     });
     mk('text', { x: 186, y: 356, 'text-anchor': 'middle', style: T + 'fill:' + MUTED }, 'search epoch');
     var LINE_ORDER = [1, 2, 0], WID = ['2.5px', '2.5px', '4px'], solid = [], faint = [];
     LINE_ORDER.forEach(function (o) {
       faint[o] = mk('polyline', { style: 'fill:none;stroke:' + MARK[o] + ';stroke-width:' + WID[o] + ';opacity:.35;stroke-linejoin:round' });
     });
     LINE_ORDER.forEach(function (o) {
       solid[o] = mk('polyline', { style: 'fill:none;stroke:' + MARK[o] + ';stroke-width:' + WID[o] + ';stroke-linejoin:round;stroke-linecap:round' });
     });
     var cursor = mk('line', { y1: 196, y2: 316, style: 'stroke:' + INK + ';stroke-width:1.5px;stroke-dasharray:4 3' });
     var mks = [1, 2].map(function (n) {
       var g = document.createElementNS(NS, 'g'); svg.appendChild(g);
       var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 10); c.setAttribute('style', 'fill:' + PANEL + ';stroke:' + INK + ';stroke-width:2px');
       var t = document.createElementNS(NS, 'text'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('style', T + 'font-weight:700;fill:' + INK); t.textContent = String(n);
       g.appendChild(c); g.appendChild(t);
       return { g: g, c: c, t: t };
     });

     var cache = {};
     function getRun(si) {
       if (!cache[si]) { var h = runDarts(C.stops[si]); cache[si] = { h: h, m: markers(h) }; }
       return cache[si];
     }
     function setBars(list, taps, mid) {
       for (var t = 0; t < list.length; t++) {
         var hgt = Math.abs(taps[t]) * 18;
         list[t].setAttribute('y', taps[t] >= 0 ? mid - hgt : mid);
         list[t].setAttribute('height', hgt);
       }
     }
     function pts(h, o, e0, e1) {
       var a = [];
       for (var e = e0; e <= e1; e++) a.push(px(e).toFixed(1) + ',' + py(h[e].p[o]).toFixed(1));
       return a.join(' ');
     }
     function nm(o) { return '<strong style="color:' + NAME[o] + '">' + OPS[o] + '</strong>'; }
     function readText(h, e) {
       if (e === 0) return 'All shares are equal, so no op leads yet.';
       var L = leader(h[e].p);
       if (L.tie) return nm(L.ops[0]) + ' and ' + nm(L.ops[1]) + ' are too close to call.';
       return 'The edge keeps ' + nm(L.ops[0]) + '.';
     }
     function draw() {
       var si = +eta.value, e = +epo.value, R = getRun(si), h = R.h, st = h[e], E = C.epochs;
        var L = e === 0 ? { ops: [] } : leader(st.p);
       for (var i = 0; i < 3; i++) {
         var row = rows[i];
         row.share.setAttribute('width', (st.p[i] * 118).toFixed(2));
         row.val.textContent = Math.round(st.p[i] * 100) + '%';
         row.box.setAttribute('style', L.ops.indexOf(i) >= 0 ? 'stroke:' + NAME[i] + ';stroke-width:2px' : '');
         row.tint.setAttribute('style', 'fill:' + MARK[i] + ';opacity:' + (L.ops.indexOf(i) >= 0 ? '.12' : '0'));
       }
       setBars(rows[0].bars, st.u3, rows[0].mid); setBars(rows[0].ghosts, h[0].u3, rows[0].mid);
       setBars(rows[1].bars, st.u5, rows[1].mid); setBars(rows[1].ghosts, h[0].u5, rows[1].mid);
       for (var o = 0; o < 3; o++) {
         solid[o].setAttribute('points', pts(h, o, 0, e));
         faint[o].setAttribute('points', pts(h, o, e, E));
       }
       cursor.setAttribute('x1', px(e)); cursor.setAttribute('x2', px(e));
       [[R.m.m1, 2], [R.m.m2, 0]].forEach(function (mo, k) {
         var me = mo[0], x = Math.min(Math.max(px(me), 62), 320), y = py(h[me].p[mo[1]]) - 16;
         mks[k].c.setAttribute('cx', x.toFixed(1)); mks[k].c.setAttribute('cy', y.toFixed(1));
         mks[k].t.setAttribute('x', x.toFixed(1)); mks[k].t.setAttribute('y', (y + 5.5).toFixed(1));
         mks[k].g.setAttribute('style', 'opacity:1'); mks[k].c.setAttribute('style', 'fill:' + PANEL + ';stroke:' + INK + ';stroke-width:2px;opacity:' + (e >= me ? 1 : 0.4) + (e >= me ? '' : ';stroke-dasharray:4 3'));
       });
       document.getElementById('dartsEtaVal').textContent = String(C.stops[si]);
       document.getElementById('dartsEpochVal').textContent = String(e);
       eta.setAttribute('aria-valuetext', 'step size ' + C.stops[si]);
       epo.setAttribute('aria-valuetext', 'search epoch ' + e + ' of 50');
       read.innerHTML = readText(h, e).replace(/ ([^ ]+)$/, '\u00a0$1');
       var verdict = e === 0 ? 'no op leads yet' : (L.tie ? OPS[L.ops[0]] + ' and ' + OPS[L.ops[1]] + ' are too close to call' : 'the edge keeps ' + OPS[L.ops[0]]);
       svg.setAttribute('aria-label', 'Toy DARTS edge: ' + verdict);
     }
     eta.addEventListener('input', draw);
     epo.addEventListener('input', draw);
     draw();
     var wtDemo = document.getElementById('dartsStep');
     if (wtDemo && epo) wtDemo.wtStep = function (ordinal) {
       var lo = +epo.min || 0, hi = +epo.max || lo, stepN = +epo.step || 1;
       epo.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
       draw();
     };
   })();
   