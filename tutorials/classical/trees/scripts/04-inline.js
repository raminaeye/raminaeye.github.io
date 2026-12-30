
   (function () {
     var svg = document.getElementById('growSvg');
     var outcome = document.getElementById('growOutcome');
     var prevBtn = document.getElementById('growPrev');
     var nextBtn = document.getElementById('growNext');
     if (!svg || !outcome || !prevBtn || !nextBtn || !window.TL) return;
     var D = TL.har(5, 140, 0.03);
     var T = TL.tree(D.X, D.y, TL.range(D.X.length), { maxDepth: 2 });
     if (T.leaf || T.left.leaf || T.right.leaf) return;
     var leafs = [T.left.left || T.left, T.left.right || T.left, T.right.left || T.right, T.right.right || T.right];
     var PX0 = 10, PX1 = 390, PY0 = 176, PY1 = 460;
     function px(x) { return PX0 + x * (PX1 - PX0); }
     function py(y) { return PY1 - y * (PY1 - PY0); }
     var C0 = 'var(--fig-amber)', C1 = 'var(--fig-blue)';
     function rect(x0, x1, y0, y1, fill) {
       return '<rect x="' + px(x0).toFixed(1) + '" y="' + py(y1).toFixed(1) + '" width="' + (px(x1) - px(x0)).toFixed(1) +
         '" height="' + (py(y0) - py(y1)).toFixed(1) + '" style="fill:' + fill + '" opacity="0.16"/>';
     }
     function wall(x1, y1, x2, y2) {
       return '<line x1="' + px(x1).toFixed(1) + '" y1="' + py(y1).toFixed(1) + '" x2="' + px(x2).toFixed(1) + '" y2="' + py(y2).toFixed(1) + '" style="stroke:var(--fig-ink)" stroke-width="3"/>';
     }
     var LEAF_X = [50, 150, 250, 350];
     function box(cx, cy, w, h, fill, stroke, sw) {
       return '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="6" style="fill:' + fill + ';stroke:' + stroke + '" stroke-width="' + sw + '"/>';
     }
     function tedge(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="stroke:var(--fig-muted)" stroke-width="3.5"/>'; }
     function elabel(x, y, anchor, str) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" font-size="15" font-weight="400" style="fill:var(--fig-muted)">' + str + '</text>'; }
     function nm(f) { return f === 0 ? 'shake' : 'tilt'; }
     function q(node) { return nm(node.f) + ' low?'; }
     function side(node, left) { return (left ? 'low ' : 'high ') + nm(node.f); }
     function blabel(x, y, str) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="17" style="fill:var(--fig-ink)">' + str + '</text>'; }
     function plab(x, y, anchor, str) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" font-size="17" font-weight="400" style="fill:var(--fig-ink);stroke:var(--fig-panel)" stroke-width="4" paint-order="stroke">' + str + '</text>'; }
     function strip(step) {
       var s = '';
       s += box(200, 30, 120, 32, step >= 2 ? 'var(--fig-blue-fill)' : 'var(--fig-panel)', step >= 2 ? 'var(--fig-blue)' : 'var(--fig-border)', 2);
       s += blabel(200, 36, step === 1 ? 'all windows' : q(T));
       if (step >= 3) {
         s += tedge(200, 46, 110, 76) + tedge(200, 46, 290, 76);
         s += elabel(146, 62, 'end', 'yes') + elabel(254, 62, 'start', 'no');
         s += box(110, 92, 120, 32, 'var(--fig-panel)', 'var(--fig-border)', 1.5) + box(290, 92, 120, 32, 'var(--fig-panel)', 'var(--fig-border)', 1.5);
         if (step === 3) { s += blabel(110, 98, side(T, true)) + blabel(290, 98, side(T, false)); }
         else { s += blabel(110, 98, q(T.left)) + blabel(290, 98, q(T.right)); }
       }
       if (step >= 4) {
         s += tedge(110, 108, 50, 138) + tedge(110, 108, 150, 138) + tedge(290, 108, 250, 138) + tedge(290, 108, 350, 138);
         for (var i = 0; i < 4; i++) {
           var mv = leafs[i].p >= 0.5;
           s += box(LEAF_X[i], 154, 96, 32, step >= 5 ? (mv ? 'var(--fig-blue-fill)' : 'var(--fig-amber-fill)') : 'var(--fig-panel)', 'var(--fig-border)', 1.5);
           s += blabel(LEAF_X[i], 160, step >= 5 ? (mv ? 'moving' : 'still') : '?');
         }
       }
       return s;
     }
     function regions(node, x0, x1, y0, y1, out) {
       if (node.leaf) { out.push([x0, x1, y0, y1, node.p >= 0.5 ? C1 : C0]); return; }
       if (node.f === 0) { regions(node.left, x0, node.thr, y0, y1, out); regions(node.right, node.thr, x1, y0, y1, out); }
       else { regions(node.left, x0, x1, y0, node.thr, out); regions(node.right, x0, x1, node.thr, y1, out); }
     }
     function walls(node, x0, x1, y0, y1, depth, maxd) {
       if (node.leaf || depth >= maxd) return '';
       var s = node.f === 0 ? wall(node.thr, y0, node.thr, y1) : wall(x0, node.thr, x1, node.thr);
       if (node.f === 0) return s + walls(node.left, x0, node.thr, y0, y1, depth + 1, maxd) + walls(node.right, node.thr, x1, y0, y1, depth + 1, maxd);
       return s + walls(node.left, x0, x1, y0, node.thr, depth + 1, maxd) + walls(node.right, x0, x1, node.thr, y1, depth + 1, maxd);
     }
     function pt(x, c) {
       var X = px(x[0]).toFixed(1), Y = py(x[1]).toFixed(1);
       if (c === 1) return '<circle cx="' + X + '" cy="' + Y + '" r="4.2" style="fill:' + C1 + ';stroke:var(--fig-ink)" stroke-width="1.6"/>';
       return '<rect x="' + (X - 3.8).toFixed(1) + '" y="' + (Y - 3.8).toFixed(1) + '" width="7.6" height="7.6" style="fill:' + C0 + ';stroke:var(--fig-ink)" stroke-width="1.6"/>';
     }
     function plane(step) {
       var s = '', i;
       if (step === 5) { var rg = []; regions(T, 0, 1, 0, 1, rg); rg.forEach(function (r) { s += rect(r[0], r[1], r[2], r[3], r[4]); }); }
       for (i = 0; i < D.X.length; i++) s += pt(D.X[i], D.y[i]);
       if (step >= 2) s += walls(T, 0, 1, 0, 1, 0, step >= 4 ? 2 : 1);
       s += '<rect x="' + PX0 + '" y="' + PY0 + '" width="' + (PX1 - PX0) + '" height="' + (PY1 - PY0) + '" fill="none" style="stroke:var(--fig-border)" stroke-width="1"/>';
       s += plab(PX1 - 6, PY1 - 8, 'end', 'shake \u2192');
       s += plab(PX0 + 6, PY0 + 18, 'start', 'tilt \u2191');
       return s;
     }
     var OUT = [
       'One node holds all 140 windows, 75 still and 65 moving. The tree has not asked anything yet.',
       'The tree tried both features at every threshold and kept the cut with the largest gain, shake at 0.44 on the 0 to 1 scale.',
       'The cut sends 72 windows to the low shake side, 67 still and 5 moving, and 68 to the high side, 8 still and 60 moving. Each side is now its own smaller problem.',
       'Each side repeats the search. Low shake cuts on shake at 0.37, and high shake cuts on tilt at 0.22, giving four boxes.',
       'The depth limit of 2 is reached, so growth stops. Leaves call still, still, still and moving, holding 56 still and 2 moving, 11 still and 3 moving, 2 still and 0 moving, and 6 still and 60 moving.'
     ];
     var EQ = [[], [0], [1], [0, 1], [2]];
     function syncEq(lines) {
       var card = document.getElementById('treesEqSplit'); if (!card) return;
       var stepped = lines.length > 0;
       card.classList.toggle('eq-stepped', stepped);
       var ls = card.querySelectorAll('.eq-line'), ws = card.querySelectorAll('.eq-why');
       for (var i = 0; i < ls.length; i++) ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
       for (var j = 0; j < ws.length; j++) ws[j].classList.toggle('eq-active', stepped && lines.indexOf(parseInt(ws[j].getAttribute('data-eqline'), 10)) >= 0);
     }
     var step = 1, dots = Array.prototype.slice.call(document.querySelectorAll('#growStep .gdot'));
     function render(n) {
       step = n;
       /* The plot sits just under the tree drawn so far, so step 1 has no empty band. */
       var top = n <= 2 ? 52 : (n === 3 ? 114 : 176), dy = top - PY0;
       var plateH = Math.round(40 + 1.5 * (470 + dy));
       svg.setAttribute('viewBox', '0 0 640 ' + plateH);
       svg.innerHTML = '<defs><linearGradient id="f4-plate" x1="0" y1="0" x2="0" y2="1">' +
         '<stop offset="0%" style="stop-color:var(--fig-panel)"/><stop offset="100%" style="stop-color:var(--fig-bg)"/></linearGradient></defs>' +
         '<rect x="1" y="1" width="638" height="' + (plateH - 2) + '" rx="14" style="fill:url(#f4-plate);stroke:var(--fig-border);stroke-width:1.2"/>' +
         '<g transform="translate(20 20) scale(1.5)">' + strip(n) +
         '<g transform="translate(0,' + dy + ')">' + plane(n) + '</g></g>';
       outcome.textContent = OUT[n - 1];
       dots.forEach(function (d) { var on = parseInt(d.getAttribute('data-step'), 10) === n; d.classList.toggle('active', on); if (on) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
       prevBtn.disabled = (n === 1); nextBtn.disabled = (n === 5);
       syncEq(EQ[n - 1]);
     }
     dots.forEach(function (d) { d.addEventListener('click', function () { render(parseInt(d.getAttribute('data-step'), 10)); }); });
     prevBtn.addEventListener('click', function () { if (step > 1) render(step - 1); });
     nextBtn.addEventListener('click', function () { if (step < 5) render(step + 1); });
     var growStepEl = document.getElementById('growStep');
     if (growStepEl) growStepEl.wtStep = function (ordinal) {
       render(Math.max(1, Math.min(5, Math.round(ordinal) + 1)));
     };
     render(1);
   })();
   
