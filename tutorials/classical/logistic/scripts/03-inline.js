
    /* ============ Tool: one post, four steps (logistic walkthrough) ============ */
    (function () {
      var NS = 'http://www.w3.org/2000/svg';
      var svg = document.getElementById('lrSvg');
      var out = document.getElementById('lrOutcome');
      var prev = document.getElementById('lrPrev');
      var next = document.getElementById('lrNext');
      var dots = Array.prototype.slice.call(document.querySelectorAll('#lrStep .lr-dot'));
      if (!svg || !out || !prev || !next || !window.lrShared) return;
      var L = window.lrShared;
      var INK = 'var(--fig-ink)', MUT = 'var(--fig-muted)', CLS = 1, VER = L.CLASSCOL[CLS];

      /* The worked post: post 1, counts (0, 1), hockey. */
      var w1 = L.WB[CLS][0], w2 = L.WB[CLS][1], b = L.WB[CLS][2];
      var pick = 0;
      var x1v = L.PX[pick], x2v = L.PY[pick];
      var z = w1 * x1v + w2 * x2v + b, p = L.sigmoid(z);
      var pS = p.toFixed(2);

      /* Step 4: one gradient step on this post alone, the update rule from
         the cross-entropy gradient: w_j <- w_j - alpha*(p - y)*x_j, y = 1,
         and the bias takes the same step with x = 1. */
      var ALPHA = 1.0, err = p - 1;
      var tw1 = w1 - ALPHA * err * x1v, tw2 = w2 - ALPHA * err * x2v, tb = b - ALPHA * err;
      var zTilt = tw1 * x1v + tw2 * x2v + tb, pT = L.sigmoid(zTilt);
      var pTS = pT.toFixed(2);

      var outcomes = [
        'Counts window 0 and game 1, weights minus 2.514 and 2.842, bias minus 0.613. Score z = 2.842 minus 0.613 = 2.229.',
        'The sigmoid maps score 2.229 to chance p = 0.903, well above one half.',
        'Chance 0.903 clears the call line at 0.5, so the call is yes, hockey.',
        'One step at eta = 1.0: error minus 0.097, game weight 2.842 to 2.939, bias minus 0.613 to minus 0.516, chance 0.903 to 0.919. The boundary moves away from the post.'
      ];

      function el(t, a) {
        var e = document.createElementNS(NS, t);
        for (var k2 in a) { if ((k2==='fill'||k2==='stroke'||k2==='stop-color'||k2==='color') && String(a[k2]).indexOf('var(')===0) e.style.setProperty(k2, a[k2]); else e.setAttribute(k2, a[k2]); }
        return e;
      }
      function tx(x, y, s, size, anchor, fill, weight) {
        var t = el('text', { x: x, y: y, 'text-anchor': anchor || 'start', 'font-size': size || 13, fill:fill || INK });
        if (weight) t.setAttribute('font-weight', weight);
        t.textContent = s;
        return t;
      }

      var bd = L.bounds;

      /* Persistent scene (viewBox 0 0 440 340), always fully drawn:
         the post: scatter + trained fence (top left);
         the squash: sigmoid curve + marker + 0.5 call line (top right inset);
         the score: the three term arrows chained head to tail (bottom).
         Per step only opacity/highlight changes: score -> squash -> call -> tilt. */
      var EQMAP = [
        { lines: [0], terms: ['z', 'w1x1', 'w2x2', 'b'] },
        { lines: [1], terms: ['p', 'z'] },
        { lines: [2], terms: ['p', 'half'] },
        { lines: [3], terms: ['wj', 'eta'] }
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

      /* Two layouts share one renderer: the wide one (viewBox 440 x 340:
         post top left, squash top right, score along the bottom) and a
         stacked phone column (viewBox 340 x 512: post, squash, score), so
         every panel stays on screen at reading size with no sideways scroll. */
      var LAY = {
        wide: { W: 440, H: 340, fs: 12, small: 11, bar: 10, barFs: 10,
          sT: [14, 20], P: [14, 244, 28, 200], leg: [[20, 214], [20, 230]], lensR: 28,
          qT: [266, 20], C: [270, 426, 32, 150],
          gT: [14, 258], G: [60, 420], lanes: [272, 294, 316] },
        phone: { W: 300, H: 464, fs: 13.5, small: 13.5, bar: 15, barFs: 13.5,
          sT: [6, 16], P: [6, 294, 26, 190], leg: [[8, 204], [8, 220]], lensR: 30,
          qT: [6, 244], C: [24, 294, 258, 340],
          gT: [6, 366], G: [76, 292], lanes: [388, 410, 432] }
      };
      var A = LAY.wide;
      function isPhone() {
        var w = (svg.parentNode && svg.parentNode.clientWidth) || 560;
        return w < 480;
      }
      var HALO = 'paint-order:stroke;stroke:var(--fig-bg);stroke-width:3.5px;stroke-linejoin:round';

      function drawScatter(g, k) {
        g.appendChild(tx(A.sT[0], A.sT[1], 'the posts', A.fs, 'start', MUT, 700));
        g.appendChild(tx(A.sT[0] + 66, A.sT[1], '(circled: our post)', A.fs, 'start', VER, 700));
        var PX0 = A.P[0], PX1 = A.P[1], PY0 = A.P[2], PY1 = A.P[3];
        function SX(x) { return PX0 + (x - bd.x0) / (bd.x1 - bd.x0) * (PX1 - PX0); }
        function SY(y) { return PY1 - (y - bd.y0) / (bd.y1 - bd.y0) * (PY1 - PY0); }
        var i3, isPick, d;
        for (i3 = 0; i3 < L.PX.length; i3++) {
          isPick = (i3 === pick);
          d = el('circle', {
            cx: SX(L.PX[i3]).toFixed(1), cy: SY(L.PY[i3]).toFixed(1),
            r: isPick ? 6 : 4.5, fill:L.CLASSCOL[L.PC[i3]], 'class': L.CLASSMARK[L.PC[i3]],
            stroke:isPick ? INK : 'none', 'stroke-width': isPick ? 1.5 : 0
          });
          if (!isPick) d.setAttribute('opacity', '0.7');
          g.appendChild(d);
        }
        g.appendChild(el('circle', { cx: SX(x1v).toFixed(1), cy: SY(x2v).toFixed(1), r: 11, fill: 'none', stroke:INK, 'stroke-width': 2 }));
        var seg = L.boundarySeg(CLS, 0.5);
        if (seg) {
          g.appendChild(el('line', {
            x1: SX(seg[0][0]).toFixed(1), y1: SY(seg[0][1]).toFixed(1),
            x2: SX(seg[1][0]).toFixed(1), y2: SY(seg[1][1]).toFixed(1),
            stroke:INK, 'stroke-width': 2.5
          }));
        }
        var tseg = (k === 3) ? L.fenceSeg(tw1, tw2, tb, 0.5) : null;
        if (tseg) {
          g.appendChild(el('line', {
            x1: SX(tseg[0][0]).toFixed(1), y1: SY(tseg[0][1]).toFixed(1),
            x2: SX(tseg[1][0]).toFixed(1), y2: SY(tseg[1][1]).toFixed(1),
            stroke: 'var(--fig-violet)', 'stroke-width': 2, 'stroke-dasharray': '6 5'
          }));
        }
        var pxS = SX(x1v), pyS = SY(x2v);
        var t1 = tx(PX1 - 2, PY1 - 4, 'x1, window count', A.small, 'end', 'var(--fig-blue)');
        var t2 = tx(PX0 + 2, PY0 + 11, 'x2, game count', A.small, 'start', 'var(--fig-blue)');
        t1.setAttribute('style', HALO); t2.setAttribute('style', HALO);
        if (k !== 3) { g.appendChild(t1); g.appendChild(t2); }
        if (k === 3) {
          /* Zoom lens: the post sits close to both fences, so magnify the
             patch around it and say which side of each fence it is on. */
          var R = A.lensR, lcx = PX0 + R + 6, lcy = PY0 + R + 6;
          var nrm = Math.sqrt(w1 * w1 + w2 * w2), nrmT = Math.sqrt(tw1 * tw1 + tw2 * tw2);
          var ppu = (PX1 - PX0) / (bd.x1 - bd.x0);
          var dPx = Math.max(Math.abs(z) / nrm, Math.abs(zTilt) / nrmT) * ppu;
          var MAG = Math.max(3, Math.min(14, 0.5 * R / Math.max(dPx, 0.1)));
          var rr = R / MAG;
          g.appendChild(el('circle', { cx: pxS.toFixed(1), cy: pyS.toFixed(1), r: Math.max(rr, 6).toFixed(1), fill: 'none', stroke:INK, 'stroke-width': 1 }));
          var ang = Math.atan2(pyS - lcy, pxS - lcx);
          g.appendChild(el('line', { x1: (lcx + R * Math.cos(ang)).toFixed(1), y1: (lcy + R * Math.sin(ang)).toFixed(1),
            x2: (pxS - Math.max(rr, 6) * Math.cos(ang)).toFixed(1), y2: (pyS - Math.max(rr, 6) * Math.sin(ang)).toFixed(1),
            stroke:INK, 'stroke-width': 1, 'stroke-dasharray': '2 3' }));
          var cid = 'f2-lens' + (A === LAY.phone ? 'P' : 'W');
          var defs = el('defs', {}), cp = el('clipPath', { id: cid });
          cp.appendChild(el('circle', { cx: lcx, cy: lcy, r: R }));
          defs.appendChild(cp); g.appendChild(defs);
          g.appendChild(el('circle', { cx: lcx, cy: lcy, r: R, fill: 'var(--fig-panel)', stroke:INK, 'stroke-width': 1.5 }));
          var lens = el('g', { 'clip-path': 'url(#' + cid + ')' });
          function LX(x) { return lcx + (SX(x) - pxS) * MAG; }
          function LY(y) { return lcy + (SY(y) - pyS) * MAG; }
          var span = 1.2 * rr / ppu;
          function fenceIn(a1, a2, bb, stroke, sw, dash) {
            var xa = x1v - span, xb = x1v + span;
            var e2 = el('line', { x1: LX(xa).toFixed(1), y1: LY(-(a1 * xa + bb) / a2).toFixed(1),
              x2: LX(xb).toFixed(1), y2: LY(-(a1 * xb + bb) / a2).toFixed(1), stroke:stroke, 'stroke-width': sw });
            if (dash) e2.setAttribute('stroke-dasharray', dash);
            lens.appendChild(e2);
          }
          fenceIn(w1, w2, b, INK, 2.5, null);
          fenceIn(tw1, tw2, tb, 'var(--fig-violet)', 2, '6 5');
          lens.appendChild(el('circle', { cx: lcx, cy: lcy, r: 5.5, fill:VER, stroke: INK, 'stroke-width': 1.5 }));
          g.appendChild(lens);

          g.appendChild(el('line', { x1: A.leg[0][0], x2: A.leg[0][0] + 30, y1: A.leg[0][1], y2: A.leg[0][1], stroke:INK, 'stroke-width': 2.5 }));
          var lg1 = tx(A.leg[0][0] + 38, A.leg[0][1] + 4, 'boundary before the step', A.fs, 'start', MUT);
          g.appendChild(lg1);
          g.appendChild(el('line', { x1: A.leg[1][0], x2: A.leg[1][0] + 30, y1: A.leg[1][1], y2: A.leg[1][1], stroke: 'var(--fig-violet)', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
          var lg2 = tx(A.leg[1][0] + 38, A.leg[1][1] + 4, 'after one step', A.fs, 'start', MUT);
          g.appendChild(lg2);
        }
        g.setAttribute('data-eqk', 'w1 tilt');
      }

      function drawSigmoid(g, k) {
        g.appendChild(tx(A.qT[0], A.qT[1], 'the sigmoid', A.fs, 'start', MUT, 700));
        var ZX = 6, CX0 = A.C[0], CX1 = A.C[1], CY0 = A.C[2], CY1 = A.C[3];
        function ZXx(zv) { return CX0 + (zv + ZX) / (2 * ZX) * (CX1 - CX0); }
        function ZY(pv) { return CY1 - pv * (CY1 - CY0); }
        var callHi = (k === 2);
        g.appendChild(el('line', { x1: CX0, x2: CX1, y1: ZY(0.5), y2: ZY(0.5), stroke: 'var(--fig-rose)', 'stroke-width': callHi ? 2.5 : 1.5, 'stroke-dasharray': '5 4' })); /* threshold 0.5: threshold red in every step */
        g.appendChild(tx(CX0 + 4, ZY(0.5) - 7, 'call line', A.fs, 'start', 'var(--fig-rose)', callHi ? 700 : null));
        var d = '', i, zz;
        for (i = 0; i <= 120; i++) {
          zz = -ZX + 2 * ZX * i / 120;
          d += (i ? 'L' : 'M') + ZXx(zz).toFixed(1) + ' ' + ZY(L.sigmoid(zz)).toFixed(1) + ' ';
        }
        g.appendChild(el('path', { d: d, fill: 'none', stroke:INK, 'stroke-width': 2.5 }));
        var mx = ZXx(z), my = ZY(p);
        g.appendChild(el('circle', { cx: mx.toFixed(1), cy: my.toFixed(1), r: 5.5, fill:VER, stroke: INK, 'stroke-width': 1.5 }));
        if (k === 1) {
          g.appendChild(el('circle', { cx: mx.toFixed(1), cy: my.toFixed(1), r: 10.5, fill: 'none', stroke:INK, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
          /* m1: the label keeps inside the panel; near the right edge it right-aligns at CX1 and drops below the dashed ring */
          var plS = 'the post', plFit = mx + 14 + 0.6 * A.fs * plS.length <= CX1;
          var pl = tx(plFit ? mx + 14 : CX1, plFit ? my + 20 : my + 30, plS, A.fs, plFit ? 'start' : 'end', 'var(--fig-amber)', 700) /* prob row */;
          pl.setAttribute('style', HALO);
          g.appendChild(pl);
        }
        if (k === 2) {
          g.appendChild(tx(CX1 - 2, CY0 + 15, 'yes, hockey', 13, 'end', VER, 700));
        }
        g.appendChild(el('line', { x1: CX0, x2: CX1, y1: CY1, y2: CY1, stroke: 'var(--fig-muted)', 'stroke-width': 1 }));
        g.appendChild(el('line', { x1: CX0, x2: CX0, y1: CY0, y2: CY1, stroke: 'var(--fig-muted)', 'stroke-width': 1 }));
        g.appendChild(tx((CX0 + CX1) / 2, CY1 + 17, 'z', A.fs, 'middle', 'var(--fig-teal)')); /* logit row */
        g.appendChild(tx(CX0 - 6, CY0 + 4, 'p', A.fs, 'end', 'var(--fig-amber)')); /* prob row */
        g.setAttribute('data-eqk', 'p z half');
      }

      function drawScore(g) {
        g.appendChild(tx(A.gT[0], A.gT[1], 'the score', A.fs, 'start', MUT, 700));
        var TC1 = 'var(--fig-teal)', TC2 = 'var(--fig-teal)', TC3 = 'var(--fig-blue)'; /* bar outlines: w teal (w row) for w1.x1 and w2.x2, b ink (rule R5); labels read w teal, x blue as the eq-line */
        var s1 = w1 * x1v, s2 = w2 * x2v, s3 = b;
        var cum = [0, s1, s1 + s2, s1 + s2 + s3];
        var terms = [[['w1', 'var(--fig-teal)'], ['·', INK], ['x1', 'var(--fig-blue)']], [['w2', 'var(--fig-teal)'], ['·', INK], ['x2', 'var(--fig-blue)']], [['b', INK]]];
        var tcols = [TC1, TC2, TC3];
        var glo = Math.min(cum[0], cum[1], cum[2], cum[3]);
        var ghi = Math.max(cum[0], cum[1], cum[2], cum[3]);
        var gpad = (ghi - glo) * 0.15 + 0.08;
        glo -= gpad; ghi += gpad;
        var GX0 = A.G[0], GX1 = A.G[1];
        var lanes = A.lanes, BH = A.bar;
        function GX(v) { return GX0 + (v - glo) / (ghi - glo) * (GX1 - GX0); }
        var lj;
        for (lj = 0; lj < 3; lj++) {
          g.appendChild(el('line', { x1: GX0, x2: GX1, y1: lanes[lj], y2: lanes[lj], stroke: 'var(--fig-grid)', 'stroke-width': 1 }));
        }
        g.appendChild(el('line', { x1: GX(0).toFixed(1), x2: GX(0).toFixed(1), y1: lanes[0] - 10, y2: lanes[2] + 10, stroke:MUT, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }));
        g.appendChild(tx(GX(0).toFixed(1), lanes[0] - BH / 2 - 5, '0', A.small, 'middle', MUT));
        var j, a, c, dir;
        for (j = 0; j < 3; j++) {
          a = cum[j]; c = cum[j + 1];
          if (j > 0) {
            g.appendChild(el('line', {
              x1: GX(a).toFixed(1), x2: GX(a).toFixed(1),
              y1: lanes[j - 1], y2: lanes[j],
              stroke: 'var(--fig-muted)', 'stroke-width': 1.2, 'stroke-dasharray': '3 3'
            }));
          }
          if (Math.abs(c - a) < 1e-9) {
            var zs = terms[j].map(function (pt) { return pt[0]; }).join('');
            g.appendChild(el('rect', { x: (GX(a) + 3).toFixed(1), y: (lanes[j] - A.barFs * 0.62).toFixed(1), width: (zs.length * A.barFs * 0.62 + 6).toFixed(1), height: (A.barFs * 1.24).toFixed(1), fill: 'var(--fig-panel)' })); /* backing so the lane rule does not cross the label */
            var zl = tx((GX(a) + 6).toFixed(1), lanes[j] + A.barFs * 0.36, '', A.barFs, 'start', INK, 700);
            terms[j].forEach(function (pt) { var ts0 = el('tspan', { fill:pt[1] }); ts0.textContent = pt[0]; zl.appendChild(ts0); });
            var tz = el('tspan', { fill:INK }); tz.textContent = ''; zl.appendChild(tz);
            g.appendChild(zl);
            continue;
          }
          dir = c > a ? 1 : -1;
          var xa = GX(a), xc = GX(c), xb = xc - dir * Math.min(9, Math.abs(xc - xa)), yb = lanes[j], hb = BH / 2, hh = BH * 0.55;
          g.appendChild(el('polygon', {
            points: [[xa, yb - hb], [xb, yb - hb], [xb, yb - hh], [xc, yb], [xb, yb + hh], [xb, yb + hb], [xa, yb + hb]]
              .map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '),
            fill: 'var(--fig-panel)', stroke:tcols[j], 'stroke-width': 2, 'stroke-linejoin': 'round'
          }));
          var mX = (xa + xc) / 2;
          var lab = tx(mX.toFixed(1), lanes[j] + A.barFs * 0.36, '', A.barFs, 'middle', INK, 700);
          terms[j].forEach(function (pt) { var ts = el('tspan', { fill:pt[1] }); ts.textContent = pt[0]; lab.appendChild(ts); });
          g.appendChild(lab);
        }
        var zxx = Math.max(GX0 + 6, Math.min(GX1 - 6, GX(cum[3])));
        g.appendChild(el('circle', { cx: zxx.toFixed(1), cy: lanes[2], r: 5, fill:VER, stroke: INK, 'stroke-width': 1.5 }));
        g.appendChild(tx(zxx.toFixed(1), lanes[2] + BH / 2 + 15, 'z', A.small, 'middle', 'var(--fig-teal)', 700) /* logit row */);
        g.setAttribute('data-eqk', 'z w1x1 w2x2 b');
      }

      var curLay = null;
      function render(k) {
        A = isPhone() ? LAY.phone : LAY.wide;
        curLay = A;
        var H2 = Math.round(40 + A.H * 600 / A.W);
        svg.setAttribute('viewBox', '0 0 640 ' + H2);
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var defs = el('defs', {}), grad = el('linearGradient', { id: 'f2-plate', x1: 0, y1: 0, x2: 0, y2: 1 }, );
        var st1 = el('stop', { offset: '0%', 'stop-color': 'var(--fig-panel)' }); grad.appendChild(st1);
        var st2 = el('stop', { offset: '100%', 'stop-color': 'var(--fig-blue-fill)' }); grad.appendChild(st2);
        defs.appendChild(grad); svg.appendChild(defs);
        svg.appendChild(el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#f2-plate);stroke:var(--fig-blue-fill);stroke-width:1.2' }));
        var root = el('g', { transform: 'translate(20 20) scale(' + (600 / A.W) + ')' });
        var gPost = el('g', {}), gSquash = el('g', {}), gScore = el('g', {});
        drawScatter(gPost, k);
        drawSigmoid(gSquash, k);
        drawScore(gScore);
        gScore.classList.toggle('eq-dim', k !== 0);
        gSquash.classList.toggle('eq-dim', k !== 1 && k !== 2);
        gPost.classList.toggle('eq-dim', k !== 3);
        root.appendChild(gPost);
        root.appendChild(gSquash);
        root.appendChild(gScore);
        svg.appendChild(root);
        /* an outcome is plain text or a list of text and [tag, text] parts; built with DOM nodes, never HTML */
        out.textContent = '';
        [].concat(outcomes[k]).forEach(function (part) {
          if (typeof part === 'string') { out.appendChild(document.createTextNode(part)); return; }
          var pe = document.createElement(part[0]); pe.textContent = part[1]; out.appendChild(pe);
        });
        dots.forEach(function (d, i) { d.classList.toggle('active', i === k); if (i === k) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
        prev.disabled = (k === 0);
        next.disabled = (k === 3);
        syncEq('lrStepEq', EQMAP[k].lines, EQMAP[k].terms);
      }
      window.addEventListener('resize', function () {
        if ((isPhone() ? LAY.phone : LAY.wide) !== curLay) render(cur);
      });
      /* step 1 syncs before KaTeX builds the .eqt spans; re-sync once math is typeset */
      document.addEventListener('sitemath:ready', function () { syncEq('lrStepEq', EQMAP[cur].lines, EQMAP[cur].terms); });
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
      var lrStepEl = document.getElementById('lrStep');
      if (lrStepEl) lrStepEl.wtStep = function (ordinal) { go(Math.round(ordinal)); };
      render(0);
    })();
    