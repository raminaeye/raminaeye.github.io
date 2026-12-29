
   (function () {
     var demo = document.getElementById('dpDemo');
     if (!demo) return;
     var PROBS = [
       [0.0928, 0.7002, 0.0898, 0.1172],
       [0.0865, 0.7162, 0.0973, 0.1000],
       [0.6984, 0.1346, 0.0839, 0.0831],
       [0.1191, 0.0680, 0.7460, 0.0669],
       [0.0551, 0.0790, 0.0919, 0.7740],
       [0.0963, 0.0641, 0.0894, 0.7501]
     ];
     var VOCAB = ['_', 'c', 'a', 't'];
     var EXT = ['_', 'c', '_', 'a', '_', 't', '_'];
     var T = 6, S = 7;

     function vidx(ch) { return VOCAB.indexOf(ch); }
     var AL = [];
     (function forward() {
       var t, s;
       for (t = 0; t < T; t++) { AL.push([]); for (s = 0; s < S; s++) AL[t].push(0); }
       AL[0][0] = PROBS[0][vidx(EXT[0])];
       AL[0][1] = PROBS[0][vidx(EXT[1])];
       for (t = 1; t < T; t++) for (s = 0; s < S; s++) {
         var stay = AL[t - 1][s];
         var prev = s - 1 >= 0 ? AL[t - 1][s - 1] : 0;
         var skip = (s - 2 >= 0 && EXT[s] !== EXT[s - 2]) ? AL[t - 1][s - 2] : 0;
         AL[t][s] = PROBS[t][vidx(EXT[s])] * (stay + prev + skip);
       }
     })();

     var grid = document.getElementById('dpGrid');
     var read = document.getElementById('dpRead');
     var totalEl = document.getElementById('dpTotal');
     var playBtn = document.getElementById('dpPlay');
     /* Round 6: Play->Pause widens 57->70px and reflows the control row.
        Reserve the widest label's border-box width up front (Round 5 pattern). */
     (function () {
       var prev = playBtn.textContent, max = 0;
       ['Play', 'Pause'].forEach(function (t) {
         playBtn.textContent = t;
         max = Math.max(max, playBtn.getBoundingClientRect().width);
       });
       playBtn.textContent = prev;
       playBtn.style.minWidth = Math.ceil(max) + 'px';
     })();
     var cells = [];
     var rowsFilled = 0, timer = null;
     /* dpQuiet: the rest state (load and Reset) shows the filled table and
        its total with no finale motion; Play and Step replay from frame 1 */
     var dpQuiet = false;
     function dpRest() { rowsFilled = T; dpQuiet = true; render(); dpQuiet = false; }

     function fmt(x) { return x.toFixed(4); }
     var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

     /* white-to-alpha-blue linear heat over [0, global max] (the cells are alpha values); unreachable zeros stay gray */
     var GMAX = 0;
     (function () {
       for (var t = 0; t < T; t++) for (var s = 0; s < S; s++) if (AL[t][s] > GMAX) GMAX = AL[t][s];
     })();
     function alphaHeat(t) {
       return [Math.round(255 - t * (255 - 127)), Math.round(255 - t * (255 - 179)), Math.round(255 - t * (255 - 213))];
     }
     function mixNewest(rgb) {
       return [Math.round(rgb[0] * 0.72 + 36 * 0.28), Math.round(rgb[1] * 0.72 + 113 * 0.28), Math.round(rgb[2] * 0.72 + 163 * 0.28)];
     }
     function rgbStr(rgb) { return 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')'; }

     /* stay/step/skip arrows: an SVG overlay positioned over the table */
     var svgNS = 'http://www.w3.org/2000/svg';
     var arrowsSvg = null;
     var lastArrows = null;
     function drawArrows() {
       var wrap = grid.parentElement;
       if (!arrowsSvg) {
         arrowsSvg = document.createElementNS(svgNS, 'svg');
         arrowsSvg.setAttribute('id', 'dpArrows');
         var defs = document.createElementNS(svgNS, 'defs');
         var marker = document.createElementNS(svgNS, 'marker');
         marker.setAttribute('id', 'dpArrowHead');
         marker.setAttribute('markerUnits', 'userSpaceOnUse');
         marker.setAttribute('markerWidth', '9'); marker.setAttribute('markerHeight', '7');
         marker.setAttribute('refX', '9'); marker.setAttribute('refY', '3.5');
         marker.setAttribute('orient', 'auto');
         var mpath = document.createElementNS(svgNS, 'path');
         mpath.setAttribute('d', 'M0,0 L9,3.5 L0,7 z');
         mpath.setAttribute('style', 'fill:var(--fig-blue)');
         marker.appendChild(mpath);
         defs.appendChild(marker);
         arrowsSvg.appendChild(defs);
         wrap.appendChild(arrowsSvg);
       }
       var olds = arrowsSvg.querySelectorAll('line, path.dp-arrow');
       for (var k = 0; k < olds.length; k++) olds[k].parentNode.removeChild(olds[k]);
       if (!lastArrows) { arrowsSvg.style.display = 'none'; return; }
       var r = lastArrows.r, sp = lastArrows.sp;
       var wrapRect = wrap.getBoundingClientRect(), tabRect = grid.getBoundingClientRect();
       var ox = tabRect.left - wrapRect.left + wrap.scrollLeft;
       var oy = tabRect.top - wrapRect.top + wrap.scrollTop;
       arrowsSvg.style.display = 'block';
       arrowsSvg.style.left = ox + 'px'; arrowsSvg.style.top = oy + 'px';
       arrowsSvg.setAttribute('width', Math.round(tabRect.width));
       arrowsSvg.setAttribute('height', Math.round(tabRect.height));
       var spot = cellAt(r, sp);
       if (!spot) return;
       var sr = spot.getBoundingClientRect();
       var tgtL = sr.left - tabRect.left, tgtT = sr.top - tabRect.top, tw = sr.width;
       /* Every arrow starts on a source cell's bottom border and its head
          ends on the target cell's top border, so it only crosses the gap
          between the two rows. Ends: stay at 62% across the target, step at
          36%, skip at 10%; skip always runs below step, so they never cross. */
       var ends = [0.62, 0.36, 0.1], starts = [0.62, 0.75, 0.75];
       var srcs = [[r - 1, sp, true], [r - 1, sp - 1, sp - 1 >= 0], [r - 1, sp - 2, sp - 2 >= 0 && EXT[sp] !== EXT[sp - 2]]];
       srcs.forEach(function (pr, idx2) {
         if (!pr[2]) return;
         var c = cellAt(pr[0], pr[1]);
         if (!c) return;
         var cr = c.getBoundingClientRect();
         var x1 = cr.left - tabRect.left + cr.width * starts[idx2], y1 = cr.bottom - tabRect.top;
         var x2 = tgtL + tw * ends[idx2], y2 = tgtT;
         var line = document.createElementNS(svgNS, 'line');
         line.setAttribute('x1', x1.toFixed(1)); line.setAttribute('y1', y1.toFixed(1));
         line.setAttribute('x2', x2.toFixed(1)); line.setAttribute('y2', y2.toFixed(1));
         line.setAttribute('style', 'stroke:var(--fig-blue);stroke-width:2.5px');
         line.setAttribute('marker-end', 'url(#dpArrowHead)');
         arrowsSvg.appendChild(line);
       });
     }

     /* finale: the two summed cells pulse, a "+" flies into the total */
     function finaleMerge() {
       var token = rowsFilled;
       var c1 = cellAt(T - 1, S - 1), c2 = cellAt(T - 1, S - 2);
       if (dpQuiet) {
         totalEl.innerHTML = 'total probability <span style="color:var(--fig-violet)"><var>\\(P(\\text{cat} \\mid x)\\)</var></span> is the sum of the two cells in the last frame.';
        if (window.siteMath) siteMath.typeset(totalEl);
         totalEl.style.opacity = '1';
         return;
       }
       [c1, c2].forEach(function (c) { if (c) c.classList.add('dp-merge'); });
       setTimeout(function () {
         [c1, c2].forEach(function (c) { if (c) c.classList.remove('dp-merge'); });
       }, 1700);
       totalEl.style.opacity = '0';
       var tot = AL[T - 1][S - 1] + AL[T - 1][S - 2];
       var eqHtml = 'total probability <span style="color:var(--fig-violet)"><var>\\(P(\\text{cat} \\mid x)\\)</var></span> is the sum of the two cells in the last frame.';
       if (RM) { totalEl.innerHTML = eqHtml; if (window.siteMath) siteMath.typeset(totalEl); totalEl.style.opacity = '1'; return; }
       try {
         var demoRect = demo.getBoundingClientRect();
         var r1 = c1.getBoundingClientRect(), r2 = c2.getBoundingClientRect();
         var tRect = totalEl.getBoundingClientRect();
         var plus = document.createElement('div');
         plus.textContent = '+';
         plus.className = 'dp-fly-plus';
         var sx = (r1.left + r2.left) / 2 + r1.width / 2 - demoRect.left;
         var sy = (r1.top + r2.top) / 2 + r1.height / 2 - demoRect.top;
         plus.style.left = sx + 'px'; plus.style.top = sy + 'px';
         if (window.getComputedStyle(demo).position === 'static') demo.style.position = 'relative';
         demo.appendChild(plus);
         var tx = tRect.left - demoRect.left + 10, ty = tRect.top - demoRect.top - 26;
         /* Land above the equation, never on its text. */
         requestAnimationFrame(function () {
           plus.style.left = tx + 'px'; plus.style.top = ty + 'px';
         });
       } catch (e) { /* the animation is garnish; the equation below is the content */ }
       /* the plus leaves in the same tick the total appears, so the text
          changes once, not twice 100 ms apart */
       setTimeout(function () {
         var pl = demo.querySelectorAll('.dp-fly-plus');
         for (var q = 0; q < pl.length; q++) pl[q].parentNode.removeChild(pl[q]);
         if (rowsFilled !== token) return;
         /* no fade: the total appears in one step */
         totalEl.style.transition = 'none';
         totalEl.innerHTML = eqHtml;
         if (window.siteMath) siteMath.typeset(totalEl);
         totalEl.style.opacity = '1';
       }, 3000);
     }

     (function buildGrid() {
       var html = '<tr><th></th><th scope="colgroup" class="axcap" colspan="' + S + '">extended target \u2192</th></tr><tr><th scope="col" class="cornerlab">frame</th>';
       for (var s = 0; s < S; s++) html += '<th scope="col">' + EXT[s] + '</th>';
       html += '</tr>';
       for (var t = 0; t < T; t++) {
         html += '<tr><td class="rowlab">t' + (t + 1) + '</td>';
         for (var s2 = 0; s2 < S; s2++) html += '<td class="cell" data-t="' + t + '" data-s="' + s2 + '"></td>';
         html += '</tr>';
       }
       grid.innerHTML = html;
       var list = grid.querySelectorAll('td.cell');
       for (var i = 0; i < list.length; i++) {
         var td = list[i];
         cells.push(td);
       }
     })();

     function cellAt(t, s) {
       for (var i = 0; i < cells.length; i++) {
         var td = cells[i];
         if (parseInt(td.getAttribute('data-t'), 10) === t && parseInt(td.getAttribute('data-s'), 10) === s) return td;
       }
       return null;
     }

     function stop(hideMs) {
       if (timer) { clearTimeout(timer); timer = null; }
       playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play forward table');
     }

     function spotlightOf(r) {
       var best = 0, bs = 0;
       for (var s = 0; s < S; s++) if (AL[r][s] > best) { best = AL[r][s]; bs = s; }
       return bs;
     }

     function render() {
       /* The finale's flying "+" is garnish that removes itself on a 2.5s
          timer. A Reset (or a Play restart) before that timer fires must
          still restore the exact rest state, so clear any lingering plus
          here instead of leaving it in the demo after the reset render. */
       if (rowsFilled < T) {
         var stalePlus = demo.querySelectorAll('.dp-fly-plus');
         for (var fi = 0; fi < stalePlus.length; fi++) stalePlus[fi].parentNode.removeChild(stalePlus[fi]);
       }
       var t, s, td;
       for (var i = 0; i < cells.length; i++) {
         td = cells[i];
         t = parseInt(td.getAttribute('data-t'), 10);
         s = parseInt(td.getAttribute('data-s'), 10);
         td.className = 'cell';
         td.style.background = ''; td.style.color = '';
         if (t < rowsFilled) {
           var v = AL[t][s];
           if (v === 0) {
             td.classList.add('dp-zero');
           } else {
             var ht = v / GMAX;
             var rgb = alphaHeat(ht);
             var newest = (t === rowsFilled - 1);
             if (newest) rgb = mixNewest(rgb);
             td.style.background = rgbStr(rgb);
             td.style.color = 'var(--fig-ink)';
           }
         } else {
           td.textContent = '';
         }
       }
       totalEl.innerHTML = '';
       totalEl.style.opacity = '';
       if (rowsFilled === 0) {
         lastArrows = null; drawArrows();
         read.textContent = 'The table is empty; frame t1 fills first.';
         return;
       }
       var r = rowsFilled - 1;
       var sp = spotlightOf(r);
       var std = cellAt(r, sp);
       if (std) {
         std.classList.add('dp-spot');
         std.style.background = 'var(--fig-blue)';
         std.style.color = '#fff';
       }
       if (r === 0) {
         lastArrows = null;
         read.textContent = 'Frame t1 of 6 seeds the table: only the first blank or c is reachable.';
       } else {
         var skipOk = sp - 2 >= 0 && EXT[sp] !== EXT[sp - 2];
         var preds = [[r - 1, sp, true], [r - 1, sp - 1, sp - 1 >= 0], [r - 1, sp - 2, skipOk]];
         preds.forEach(function (pr) {
           if (pr[2]) { var c = cellAt(pr[0], pr[1]); if (c) c.classList.add('dp-src'); }
         });
         lastArrows = { r: r, sp: sp };
         read.textContent = 'Frame t' + (r + 1) + ' of 6: the blue cell = this frame\'s probability \u00d7 (stay + step + skip), from the cells ringed in blue.';
       }
       drawArrows();
       if (rowsFilled === T) {
         finaleMerge();
         /* stop() is NOT called here: step() calls stop() after render() returns. */
       }
     }

     function step() {
       if (rowsFilled >= T) { stop(2000); return; }
       rowsFilled++;
       render();
       /* no stop() here: the finale total appears one dwell after the last
          row, so the schedule fires once more and the guard above stops then,
          with the button on Pause until the total lands */
     }

     playBtn.addEventListener('click', function () {
       if (timer) { stop(2000); return; }
       if (demo) playScrollEnsure(demo);
       /* Round 8: a paused run resumes without firing an immediate row:
          re-arm the 3000ms schedule so the next row lands a full tick after
          the resume click. Fresh starts keep their immediate first row. */
       var resuming = rowsFilled > 0 && rowsFilled < T;
       if (rowsFilled >= T) { rowsFilled = 0; }
       if (RM) { stop(0); rowsFilled = T; render(); return; }
       playBtn.textContent = 'Pause'; playBtn.setAttribute('aria-label', 'Pause forward table');
       if (!resuming) {
         step();
         if (rowsFilled >= T) { return; } /* unreachable on a fresh start (step fills one row); kept so a finished tour never schedules a stray timer */
       }
       function dpSchedule() {
         timer = setTimeout(function () {
           step();
           if (timer) dpSchedule();
         }, 3000);
       }
       dpSchedule();
     });
     document.getElementById('dpStep').addEventListener('click', function () { stop(600); if (rowsFilled >= T) rowsFilled = 0; step(); });
     document.getElementById('dpReset').addEventListener('click', function () { stop(600); dpRest(); });
     window.addEventListener('resize', function () {
       drawArrows();
     });
     dpRest();
   })();
   