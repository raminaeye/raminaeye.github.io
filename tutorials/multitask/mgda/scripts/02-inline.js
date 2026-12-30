
  /* ============ MGDA loop walkthrough: one panel, five steps ============ */
  (function () {
    var svg = document.getElementById('msSvg');
    var dots = document.querySelectorAll('#mgdaStep .ms-dot');
    var prevBtn = document.getElementById('msPrev');
    var nextBtn = document.getElementById('msNext');
    var outcome = document.getElementById('msOutcome');
    var lenBar = document.getElementById('msLen');
    var lenFill = document.getElementById('msLenFill');
    var CX = 170, CY = 150, SCALE = 62;
    /* Phone view (round 13): the gradients span about three units sideways and
       the upper part of the desktop frame stays empty, so on narrow screens
       the frame is cropped to the drawn content and the scale goes up, which
       makes the short gold blend and the step arrow readable. Every training
       step keeps the same relative zoom, so the step tags stay true. */
    var PHONE_MQ = window.matchMedia ? window.matchMedia('(max-width: 480px)') : null;
    var VB = { x0: 60, y0: 20, x1: 340, y1: 200, ym: 200 }, BW = 2.5, SW = 2, PHONE = false;
    function setLayout() {
      if (PHONE_MQ && PHONE_MQ.matches) {
        CX = 148; CY = 150; SCALE = 80; VB = { x0: 32, y0: 46, x1: 344, y1: 426, ym: 206 }; BW = 3.4; SW = 2.6; PHONE = true;
      } else {
        CX = 170; CY = 150; SCALE = 62; VB = { x0: 60, y0: 20, x1: 340, y1: 200, ym: 200 }; BW = 2.5; SW = 2; PHONE = false;
      }
      svg.setAttribute('viewBox', VB.x0 + ' ' + VB.y0 + ' ' + (VB.x1 - VB.x0) + ' ' + (VB.y1 - VB.y0));
    }
    var PURPLE = '#8e44ad', GREEN = '#196f3d', GOLD = '#7d6608', GRAY = '#5d6d7e', SLATE = '#2c3e50';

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
          /* Height split: only the active step's equation dropdowns stand
             in the card, heads included. A dropdown the reader or the
             marker opens stays visible through its eq-open class. */
          var drops = card.querySelectorAll('.eq-drop');
          for(var d = 0; d < drops.length; d++){
            var on = !stepped;
            var tagged = drops[d].querySelectorAll('[data-eqline]');
            for(var t = 0; t < tagged.length; t++)
              if(lines.indexOf(parseInt(tagged[t].getAttribute('data-eqline'), 10)) >= 0) on = true;
            drops[d].classList.toggle('eq-step-on', on);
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
    /* Step map: S1 gradients on the min-norm line; S2-S4 min-norm line; S5 step-near-zero line. */
    var EQMAP = [
      { lines: [0],   terms: ['gi'] },
      { lines: [0],   terms: ['w', 'blend'] },
      { lines: [0],   terms: ['w', 'blend'] },
      { lines: [0],   terms: ['w', 'blend'] },
      { lines: [1],   terms: ['ds'] }
    ];
    /* Diagram groups highlighted per step. S5 keeps the blend visible too:
       the stop ring marks the blend shrinking to zero. */
    var DKEYS = [['grads'], ['blend'], ['blend'], ['blend'], ['blend', 'stop']];

    function minNorm(g1, g2) {
      var num = g2[0] * (g2[0] - g1[0]) + g2[1] * (g2[1] - g1[1]);
      var dx = g1[0] - g2[0], dy = g1[1] - g2[1];
      var w = num / (dx * dx + dy * dy);
      w = Math.min(1, Math.max(0, w));
      return [w * g1[0] + (1 - w) * g2[0], w * g1[1] + (1 - w) * g2[1]];
    }
    /* ZOOM magnifies the later training steps, whose gradients are too short to see at
       step-1 scale. The step tag says how much each panel is zoomed. */
    var ZOOM = 1;
    function px(x) { return (CX + x * SCALE * ZOOM).toFixed(1); }
    function py(y) { return (CY - y * SCALE * ZOOM).toFixed(1); }
    function arrow(x1, y1, x2, y2, color, width, marker) {
      return '<line x1="' + px(x1) + '" y1="' + py(y1) + '" x2="' + px(x2) + '" y2="' + py(y2) +
        '" stroke="' + color + '" stroke-width="' + width + '" marker-end="url(#' + marker + ')"/>';
    }

    var TSTEPS = [
      { g1: [2, 0],       g2: [-1, 0.5],    tag: 'training step 1', zoom: 1 },
      { g1: [1.2, 0.1],   g2: [-0.9, 0.45], tag: 'training step 2', zoom: 1 },
      { g1: [0.5, 0.05],  g2: [-0.35, 0.4], tag: 'training step 3, zoomed in', zoom: 2 },
      { g1: [0.14, 0.02], g2: [-0.13, 0.05], tag: 'training step 4, zoomed in', zoom: 8 }
    ];

    var STEPS = [
      { k: 0, blend: false,
        outcome: 'At step 1 each task has a gradient.' },
      { k: 0, blend: true, step: true,
        outcome: 'A step against <var>d*</var> cuts both losses.' },
      { k: 1, blend: true, step: true,
        outcome: 'New gradients at step 2, new weights.' },
      { k: 2, blend: true, step: true,
        outcome: 'At step 3 the gradients and <var>d*</var> shrink.' },
      { k: 3, blend: true, stop: true,
        outcome: 'By step 4 <var>d*</var> is about a tenth as long.' }
    ];

    /* Phone close-up (round 15). The panel above must fit three units
       sideways, so on a phone the shortest blend and the step come out
       short. This box redraws the middle of the same panel at a larger
       scale, with the same dimming, so what MGDA picks reads clearly. */
    var INSET = { x: 44, y: 216, w: 288, h: 204, cx: 176, cy: 318, k: 2 };
    function closeUp(st, r, b) {
      var sCX = CX, sCY = CY, sZ = ZOOM, o = '';
      var box = ' x="' + INSET.x + '" y="' + INSET.y + '" width="' + INSET.w + '" height="' + INSET.h + '" rx="8"';
      o += '<clipPath id="msClip"><rect' + box + '/></clipPath>';
      o += '<rect' + box + ' fill="#fbfcfd" stroke="#cfd8dc" stroke-width="1"/>';
      CX = INSET.cx; CY = INSET.cy; ZOOM = sZ * INSET.k;
      o += '<g clip-path="url(#msClip)">';
      o += '<line x1="' + INSET.x + '" y1="' + CY + '" x2="' + (INSET.x + INSET.w) + '" y2="' + CY + '" stroke="#dfe6ea" stroke-width="1"/>';
      /* The vertical guide stops above the caption band, so it never runs
         through the caption in the bottom corner (round 22). */
      o += '<line x1="' + CX + '" y1="' + INSET.y + '" x2="' + CX + '" y2="' + (INSET.y + INSET.h - 26) + '" stroke="#dfe6ea" stroke-width="1"/>';
      o += '<g data-eqk="grads">';
      o += arrow(0, 0, r.g1[0], r.g1[1], PURPLE, 2.5, 'msArrP');
      o += arrow(0, 0, r.g2[0], r.g2[1], GREEN, 2.5, 'msArrG');
      o += '<circle cx="' + CX + '" cy="' + CY + '" r="3" fill="' + GRAY + '"/>';
      o += '</g>';
      if (st.step) {
        var sx = parseFloat(px(-b[0])), sy = parseFloat(py(-b[1]));
        o += '<g data-eqk="blend"><line x1="' + CX + '" y1="' + CY + '" x2="' + sx.toFixed(1) + '" y2="' + sy.toFixed(1) +
          '" stroke="' + SLATE + '" stroke-width="' + SW + '" stroke-dasharray="4 3" marker-end="url(#msArrS)"/>' +
          '<text x="' + (sx - 9).toFixed(1) + '" y="' + (sy + 4).toFixed(1) + '" font-size="12" fill="' + SLATE +
          '" font-weight="700" text-anchor="end" stroke="#fff" stroke-width="3" paint-order="stroke">step</text></g>';
      }
      if (st.blend) {
        var dmx = px(b[0]), dmy = py(b[1]);
        o += '<g data-eqk="blend">';
        o += '<line x1="' + px(r.g1[0]) + '" y1="' + py(r.g1[1]) + '" x2="' + px(r.g2[0]) + '" y2="' + py(r.g2[1]) +
          '" stroke="' + GOLD + '" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.6"/>';
        o += '<path d="M' + dmx + ',' + (parseFloat(dmy) - 5) + ' L' + (parseFloat(dmx) + 5) + ',' + dmy +
          ' L' + dmx + ',' + (parseFloat(dmy) + 5) + ' L' + (parseFloat(dmx) - 5) + ',' + dmy +
          ' Z" fill="#fff" stroke="' + GOLD + '" stroke-width="2"/>';
        if (st.stop) {
          o += '<line x1="' + CX + '" y1="' + CY + '" x2="' + dmx + '" y2="' + dmy + '" stroke="' + GOLD + '" stroke-width="' + BW + '"/>';
        } else {
          o += arrow(0, 0, b[0], b[1], GOLD, BW, 'msArrB');
        }
        /* Keep the label off the dashed line of blends: it sits above the
           diamond when that line falls to the right (but never above the
           close-up's top edge), below when it rises. */
        var lslope = (parseFloat(py(r.g2[1])) - parseFloat(py(r.g1[1]))) / (parseFloat(px(r.g2[0])) - parseFloat(px(r.g1[0])));
        var ly = lslope >= 0 ? Math.max(parseFloat(dmy) - 6, INSET.y + 14) : parseFloat(dmy) + 16;
        o += '<text x="' + (parseFloat(dmx) + (st.stop ? 22 : 11)).toFixed(1) + '" y="' + ly.toFixed(1) +
          '" font-size="12" fill="' + GOLD + '" font-weight="700" text-anchor="start" stroke="#fff" stroke-width="3" paint-order="stroke">' + (st.stop ? 'nearly zero' : '<tspan class="mvar">d</tspan>*') + '</text>';
        o += '</g>';
        if (st.stop) {
          o += '<g data-eqk="stop"><circle cx="' + dmx + '" cy="' + dmy + '" r="16" fill="none" stroke="' + GOLD + '" stroke-width="2.5" opacity="0.9"/></g>';
        }
      }
      o += '</g>';
      o += '<text x="' + (INSET.x + INSET.w - 10) + '" y="' + (INSET.y + INSET.h - 10) + '" font-size="12" fill="' + GRAY +
        '" font-weight="700" text-anchor="end">inset, close-up</text>';
      CX = sCX; CY = sCY; ZOOM = sZ;
      return o;
    }

    /* Names the dashed line of allowed blends on the figure itself. The label
       rides the line, rotated with it; placeAllBlends() then tries spots
       along both halves of the line, on both sides, and keeps the first one
       clear of every other label, arrow and ring. */
    function allBlendsLabel(r, b) {
      return '<text class="ms-allb" data-ax="' + px(r.g1[0]) + '" data-ay="' + py(r.g1[1]) + '" data-bx="' + px(r.g2[0]) +
        '" data-by="' + py(r.g2[1]) + '" data-dx="' + px(b[0]) + '" data-dy="' + py(b[1]) + '" font-size="12" fill="' + GOLD +
        '" font-weight="600" text-anchor="middle" dominant-baseline="middle" stroke="#fff" stroke-width="3" paint-order="stroke">convex hull</text>';
    }
    function placeAllBlends(root) {
      var t = root.querySelector('.ms-allb');
      if (!t) return;
      var A = [+t.getAttribute('data-ax'), +t.getAttribute('data-ay')], B = [+t.getAttribute('data-bx'), +t.getAttribute('data-by')];
      var D = [+t.getAttribute('data-dx'), +t.getAttribute('data-dy')];
      var ang = Math.atan2(A[1] - B[1], A[0] - B[0]);
      if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
      var nx = -Math.sin(ang), ny = Math.cos(ang);
      t.setAttribute('x', 0); t.setAttribute('y', 0); t.removeAttribute('transform');
      var bb = t.getBBox(), hw = bb.width / 2 + 3, hh = bb.height / 2 + 1;
      var pts = [];
      root.querySelectorAll('line').forEach(function (ln) {
        var x1 = +ln.getAttribute('x1'), y1 = +ln.getAttribute('y1'), x2 = +ln.getAttribute('x2'), y2 = +ln.getAttribute('y2');
        if (ln.getAttribute('stroke') === '#dfe6ea') return;
        var n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2));
        for (var k = 0; k <= n; k++) pts.push([x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n]);
      });
      root.querySelectorAll('circle').forEach(function (c) {
        var cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy'), rr = +c.getAttribute('r');
        for (var k = 0; k < 24; k++) pts.push([cx + rr * Math.cos(k * Math.PI / 12), cy + rr * Math.sin(k * Math.PI / 12)]);
      });
      for (var dk = 0; dk < 16; dk++) pts.push([D[0] + 7 * Math.cos(dk * Math.PI / 8), D[1] + 7 * Math.sin(dk * Math.PI / 8)]);
      pts.push(D);
      /* Other labels are sampled as filled grids and weigh far more than a
         line, so the tag crosses an arrow before it covers a label (recheck-2 M2). */
      var tpts = [];
      root.querySelectorAll('text').forEach(function (o) {
        if (o === t) return;
        var q = o.getBBox();
        for (var i = 0; i <= 8; i++) for (var j = 0; j <= 4; j++) tpts.push([q.x - 2 + (q.width + 4) * i / 8, q.y - 1 + (q.height + 2) * j / 4]);
      });
      var vb = root.viewBox.baseVal;
      var sides = [A, B].sort(function (u, v) { return Math.hypot(v[0] - D[0], v[1] - D[1]) - Math.hypot(u[0] - D[0], u[1] - D[1]); });
      var best = null, bestHits = 1e9;
      sides.forEach(function (E) {
        [0.5, 0.6, 0.4, 0.7, 0.3, 0.8, 0.9, 0.2].forEach(function (f) {
          [10, -10, 13, -13, 16, -16, 20, -20].forEach(function (off) {
            var cx = D[0] + f * (E[0] - D[0]) + nx * off, cy = D[1] + f * (E[1] - D[1]) + ny * off;
            var hits = 0, ca = Math.cos(-ang), sa = Math.sin(-ang);
            pts.forEach(function (p) {
              var dx = p[0] - cx, dy = p[1] - cy, lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
              if (Math.abs(lx) < hw && Math.abs(ly) < hh) hits++;
            });
            tpts.forEach(function (p) {
              var dx = p[0] - cx, dy = p[1] - cy, lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
              if (Math.abs(lx) < hw && Math.abs(ly) < hh) hits += 40;
            });
            if (cx - hw < vb.x || cx + hw > vb.x + vb.width || cy - hh < vb.y || cy + hh > vb.y + vb.height) hits += 50;
            if (hits < bestHits) { bestHits = hits; best = [cx, cy]; }
          });
        });
      });
      t.setAttribute('x', best[0].toFixed(1)); t.setAttribute('y', best[1].toFixed(1));
      t.setAttribute('transform', 'rotate(' + (ang * 180 / Math.PI).toFixed(1) + ' ' + best[0].toFixed(1) + ' ' + best[1].toFixed(1) + ')');
    }

    function render(s) {
      var st = STEPS[s], r = TSTEPS[st.k];
      setLayout();
      ZOOM = r.zoom;
      var b = minNorm(r.g1, r.g2);
      var h = '', ghostLabel = '';
      h += '<defs>'
        + '<marker id="msArrP" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + PURPLE + '"/></marker>'
        + '<marker id="msArrG" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + GREEN + '"/></marker>'
        + '<marker id="msArrA" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + GOLD + '"/></marker>'
        + '<marker id="msArrB" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + GOLD + '"/></marker>'
        + '<marker id="msArrS" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + SLATE + '"/></marker>'
        + '</defs>';
      h += '<line x1="' + VB.x0 + '" y1="' + CY + '" x2="' + VB.x1 + '" y2="' + CY + '" stroke="#dfe6ea" stroke-width="1"/>';
      h += '<line x1="' + CX + '" y1="' + VB.y0 + '" x2="' + CX + '" y2="' + VB.ym + '" stroke="#dfe6ea" stroke-width="1"/>';
      if (r.tag) {
        h += '<text x="' + (VB.x1 - 20) + '" y="' + (VB.y0 + 20) + '" font-size="12" fill="' + GRAY + '" font-weight="700" text-anchor="end">' + r.tag + '</text>';
      }
      h += '<g data-eqk="grads">';
      h += arrow(0, 0, r.g1[0], r.g1[1], PURPLE, 2.5, 'msArrP');
      h += arrow(0, 0, r.g2[0], r.g2[1], GREEN, 2.5, 'msArrG');
      h += '<circle cx="' + CX + '" cy="' + CY + '" r="3" fill="' + GRAY + '"/>';
      h += '</g>';
      /* Labels ride the arrow tips; tiny arrows get pushed further out so the
         two labels never collide at the origin (step 5). */
      function gLabel(g, name, color, anchor) {
        var tipX = parseFloat(px(g[0])), tipY = parseFloat(py(g[1]));
        var alen = Math.sqrt(g[0] * g[0] + g[1] * g[1]) * SCALE * ZOOM || 1e-9;
        var push = Math.max(14, 34 - alen);
        var lx = tipX + (g[0] * SCALE * ZOOM / alen) * push;
        var ly = tipY - (g[1] * SCALE * ZOOM / alen) * push - 4;
        /* Keep the label and its subscript clear of the x-axis line (round 10). */
        if (ly > CY - 12 && ly < CY + 18) ly = CY - 12;
        return '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" font-size="12" fill="' + color +
          '" font-weight="700" text-anchor="' + anchor + '">' + name + '</text>';
      }
      h += gLabel(r.g1, '<tspan class="mvar">g</tspan><tspan baseline-shift="sub" font-size="12">1</tspan>', PURPLE, 'start');
      h += gLabel(r.g2, '<tspan class="mvar">g</tspan><tspan baseline-shift="sub" font-size="12">2</tspan>', GREEN, 'end');
      /* The labels stay outside the dimmed group, so they read at full
         strength in every view; only the arrows dim. */
      if (st.step) {
        /* The step goes against the shortest blend: draw -b, dashed and dark,
           labelled just past its tip. */
        var sx = parseFloat(px(-b[0])), sy = parseFloat(py(-b[1]));
        ghostLabel = '<g data-eqk="blend"><line x1="' + CX + '" y1="' + CY + '" x2="' + sx.toFixed(1) + '" y2="' + sy.toFixed(1) +
          '" stroke="' + SLATE + '" stroke-width="' + SW + '" stroke-dasharray="4 3" marker-end="url(#msArrS)"/>' +
          /* The label sits on the side of the tip away from the vertical
             axis line, so it never crosses it (round 10). */
          '<text x="' + (sx < CX ? sx - 9 : sx + 9).toFixed(1) + '" y="' + (sy + 4).toFixed(1) + '" font-size="12" fill="' + SLATE +
          '" font-weight="700" text-anchor="' + (sx < CX ? 'end' : 'start') + '" stroke="#fff" stroke-width="3" paint-order="stroke">step</text></g>';
      }
      if (st.blend) {
        h += '<g data-eqk="blend">';
        h += '<line x1="' + px(r.g1[0]) + '" y1="' + py(r.g1[1]) + '" x2="' + px(r.g2[0]) + '" y2="' + py(r.g2[1]) +
          '" stroke="' + GOLD + '" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.6"/>';
        var dmx = px(b[0]), dmy = py(b[1]);
        h += '<path d="M' + dmx + ',' + (parseFloat(dmy) - 5) + ' L' + (parseFloat(dmx) + 5) + ',' + dmy +
          ' L' + dmx + ',' + (parseFloat(dmy) + 5) + ' L' + (parseFloat(dmx) - 5) + ',' + dmy +
          ' Z" fill="#fff" stroke="' + GOLD + '" stroke-width="2"/>';
        /* The shortest blend is short, so it gets a small head; at the stop
           round it is drawn as a bare stub so the ring and diamond stay clear. */
        if (st.stop) {
          h += '<line x1="' + CX + '" y1="' + CY + '" x2="' + dmx + '" y2="' + dmy + '" stroke="' + GOLD + '" stroke-width="' + BW + '"/>';
        } else {
          h += arrow(0, 0, b[0], b[1], GOLD, BW, 'msArrB');
        }
        h += allBlendsLabel(r, b);
        /* Name the orange arrow on the main panel too; on a phone the
           close-up below carries this label. */
        if (!PHONE && !st.stop) {
          var mslope = (parseFloat(py(r.g2[1])) - parseFloat(py(r.g1[1]))) / (parseFloat(px(r.g2[0])) - parseFloat(px(r.g1[0])));
          var mly = mslope >= 0 ? parseFloat(dmy) - 6 : parseFloat(dmy) + 16;
          h += '<text x="' + (parseFloat(dmx) + 11).toFixed(1) + '" y="' + mly.toFixed(1) +
            '" font-size="12" fill="' + GOLD + '" font-weight="700" text-anchor="start" stroke="#fff" stroke-width="3" paint-order="stroke"><tspan class="mvar">d</tspan>*</text>';
        }
        h += '</g>';
        if (st.stop) {
          h += '<g data-eqk="stop">';
          h += '<circle cx="' + dmx + '" cy="' + dmy + '" r="16" fill="none" stroke="' + GOLD + '" stroke-width="2.5" opacity="0.9"/>';
          /* Below the x-axis and right of the vertical axis line, clear of
             both lines and of the ring (round 10). */
          h += '<text x="' + (CX + 8) + '" y="' + Math.max(parseFloat(dmy) + 32, CY + 20).toFixed(1) + '" font-size="12" fill="' + GOLD + '" font-weight="700" text-anchor="start" stroke="#fff" stroke-width="3" paint-order="stroke">nearly zero</text>';
          h += '</g>';
        }
      }
      if (PHONE) {
        /* On a phone the close-up below carries the step label. At step 1 it
           shows only the two gradients, so its frame is never an empty band. */
        ghostLabel = ghostLabel.replace(/<text[^>]*>step<\/text>/, '');
        h += closeUp(st, r, b);
      }
      h += ghostLabel;
      svg.innerHTML = h;
      placeAllBlends(svg);
      outcome.innerHTML = st.outcome;
      for (var i = 0; i < dots.length; i++) {
        if (i === s) { dots[i].classList.add('active'); }
        else { dots[i].classList.remove('active'); }
      }
      prevBtn.disabled = (s === 0);
      nextBtn.disabled = (s === STEPS.length - 1);
      /* Equation-diagram sync: dim non-active groups for this step. */
      var dkeys = DKEYS[s];
      var keyed = svg.querySelectorAll('[data-eqk]');
      for (var qi = 0; qi < keyed.length; qi++) {
        keyed[qi].classList.toggle('eq-dim',
          dkeys.indexOf(keyed[qi].getAttribute('data-eqk')) < 0);
      }
      syncEq('mgdaStepEq', EQMAP[s].lines, EQMAP[s].terms);
      /* One scale for every view: the bar is d*'s length as a share of
         training step 1's, so the shrinking shows whatever the zoom. */
      var b0 = minNorm(TSTEPS[0].g1, TSTEPS[0].g2);
      var frac = Math.hypot(b[0], b[1]) / Math.hypot(b0[0], b0[1]);
      lenFill.style.width = (Math.min(1, frac) * 100).toFixed(1) + '%';
      lenBar.classList.toggle('eq-dim', !st.blend);
    }

    var cur = 0;
    for (var i = 0; i < dots.length; i++) {
      (function (k) {
        dots[k].addEventListener('click', function () { cur = k; render(cur); });
      })(i);
    }
    prevBtn.addEventListener('click', function () { if (cur > 0) { cur--; render(cur); } });
    nextBtn.addEventListener('click', function () { if (cur < STEPS.length - 1) { cur++; render(cur); } });
    if (PHONE_MQ) {
      var onMq = function () { render(cur); };
      if (PHONE_MQ.addEventListener) PHONE_MQ.addEventListener('change', onMq);
      else if (PHONE_MQ.addListener) PHONE_MQ.addListener(onMq);
    }
    render(0);
    document.addEventListener("DOMContentLoaded", function () { render(cur); });
    var wtDemo = document.getElementById('mgdaStep');
    if (wtDemo) wtDemo.wtStep = function (ordinal) {
      cur = Math.max(0, Math.min(STEPS.length - 1, ordinal | 0));
      render(cur);
    };
  })();
