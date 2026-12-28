
    /* Q-Learning warehouse floor: shared by the setup drawing, the walkthrough and the tool.
       Grid of 4 rows x 12 columns, as Gymnasium CliffWalking-v1: start bottom left, dock bottom right, ledge between. */
    (function () {
      var NS = 'http://www.w3.org/2000/svg', W = 12, H = 4;
      var DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
      function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
      function txt(p, x, y, s, st, anchor, cls) {
        var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'middle', style: st || 'font-size:13px' }, p);
        if (cls) t.setAttribute('class', cls);
        t.textContent = s; return t;
      }
      function isLedge(r, c) { return r === 3 && c >= 1 && c <= 10; }
      function isDock(r, c) { return r === 3 && c === 11; }
      function bolt(g, x, y, s) {
        el('polygon', { 'class': 'qf-bolt', points: [[x + .1 * s, y - .5 * s], [x - .3 * s, y + .08 * s], [x - .02 * s, y + .08 * s], [x - .12 * s, y + .5 * s], [x + .3 * s, y - .1 * s], [x + .02 * s, y - .1 * s]].map(function (p) { return p[0] + ',' + p[1]; }).join(' ') }, g);
      }
      /* o: x0, y0, cell, fog(r, c) true for squares to grey out */
      function floor(svg, o) {
        var g = el('g', {}, svg), cells = {}, r, c;
        for (r = 0; r < H; r++) for (c = 0; c < W; c++) {
          var x = o.x0 + c * o.cell, y = o.y0 + r * o.cell, fog = o.fog && o.fog(r, c);
          var cls = fog ? 'qf-fog' : isLedge(r, c) ? 'qf-ledge' : isDock(r, c) ? 'qf-dock' : 'qf-floor';
          cells[r + ',' + c] = el('rect', { 'class': cls, x: x, y: y, width: o.cell, height: o.cell }, g);
          if (fog) txt(g, x + o.cell / 2, y + o.cell / 2 + 5, '?', 'font-size:' + Math.round(o.cell * .5) + 'px;font-weight:700;fill:var(--fig-muted)');
          else if (isDock(r, c)) bolt(g, x + o.cell / 2, y + o.cell / 2, o.cell * .62);
        }
        return { g: g, cells: cells, cx: function (c) { return o.x0 + c * o.cell + o.cell / 2; }, cy: function (r) { return o.y0 + r * o.cell + o.cell / 2; } };
      }
      function robot(g, x, y, rad) { return el('circle', { 'class': 'qf-robot', cx: x, cy: y, r: rad }, g); }
      function arrow(g, x, y, k, len, w) {
        var dx = DC[k], dy = DR[k], hl = 5, hw = 4;
        var x1 = x - dx * len / 2, y1 = y - dy * len / 2, x2 = x + dx * len / 2, y2 = y + dy * len / 2;
        var bx = x2 - dx * hl, by = y2 - dy * hl, px = -dy * hw, py = dx * hw;
        el('line', { 'class': 'qf-arrow', x1: x1, y1: y1, x2: bx, y2: by, style: 'stroke-width:' + w + 'px' }, g);
        el('polygon', { 'class': 'qf-arrowh', points: x2 + ',' + y2 + ' ' + (bx + px) + ',' + (by + py) + ' ' + (bx - px) + ',' + (by - py) }, g);
      }
      function step(s, a) {
        var r = Math.floor(s / W), c = s % W;
        var nr = Math.min(H - 1, Math.max(0, r + DR[a])), nc = Math.min(W - 1, Math.max(0, c + DC[a]));
        if (isLedge(nr, nc)) return { s: 36, r: -100, done: false, fell: nc };
        var ns = nr * W + nc;
        return { s: ns, r: -1, done: ns === 47, fell: -1 };
      }
      window.qF = { W: W, H: H, DR: DR, DC: DC, el: el, txt: txt, floor: floor, robot: robot, arrow: arrow, isLedge: isLedge, isDock: isDock, step: step };

      /* Figure 1: the floor, with a question mark on each move the robot does not know yet */
      var s2 = document.getElementById('qFloorSvg');
      if (s2) {
        var f2 = floor(s2, { x0: 10, y0: 8, cell: 30 });
        /* Figure-part groups for the walkthrough marker: each group wraps
           the elements one named part of the figure holds, so partAnchors
           can land on them. The parts do not overlap each other, so moving
           the dock, bolt and ledge rects into the groups changes no paint
           order. The groups are created after the floor, so the robot still
           paints above the cells. */
        var gStart = el('g', { id: 'qFloorStart' }, s2);
        var gLedge = el('g', { id: 'qFloorLedge' }, s2);
        var gDock = el('g', { id: 'qFloorDock' }, s2);
        var gQs = el('g', { id: 'qFloorQs' }, s2);
        gDock.appendChild(f2.cells['3,11']);
        var boltEl = f2.g.querySelector('.qf-bolt');
        if (boltEl) gDock.appendChild(boltEl);
        for (var lc = 1; lc <= 10; lc++) gLedge.appendChild(f2.cells['3,' + lc]);
        robot(gStart, f2.cx(0), f2.cy(3), 6);
        txt(gStart, f2.cx(0), 148, 'start', 'font-size:13.5px;font-weight:600', 'middle', 'mtd-t1');
        txt(gLedge, 190, 148, 'ledge', 'font-size:13.5px;font-weight:600', 'middle', 'mtd-red');
        txt(gDock, f2.cx(11), 148, 'dock', 'font-size:13.5px;font-weight:600', 'middle', 'mtd-grn');
        var qx = f2.cx(0), qy = f2.cy(3);
        /* One question mark near each corner of the start cell, fully inside
           it, one for each move not yet tried. */
        txt(gQs, qx - 11, qy - 2, '?', 'font-size:12px;font-weight:700;fill:var(--fig-muted)');
        txt(gQs, qx + 11, qy - 2, '?', 'font-size:12px;font-weight:700;fill:var(--fig-muted)');
        txt(gQs, qx - 11, qy + 12, '?', 'font-size:12px;font-weight:700;fill:var(--fig-muted)');
        txt(gQs, qx + 11, qy + 12, '?', 'font-size:12px;font-weight:700;fill:var(--fig-muted)');
      }
    })();
    