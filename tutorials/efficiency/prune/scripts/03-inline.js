
   (function() {
     var NS = 'http://www.w3.org/2000/svg';
     var svg = document.getElementById('cycleSvg');

     // Fixed seeded weights: 36 values, weakest 18 determined by sort.
     var seed = 20261011;
     function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
     var vals = [], i;
     for (i = 0; i < 36; i++) vals.push(rand());
     var order = vals.map(function(v, idx) { return idx; });
     order.sort(function(a, b) { return vals[a] - vals[b]; });
     var prunedSet = {};
     for (i = 0; i < 18; i++) prunedSet[order[i]] = true;
     // "Healed" survivor values after fine-tuning: seeded deltas.
     var seed2 = 777;
     function rand2() { seed2 = (seed2 * 16807) % 2147483647; return seed2 / 2147483647; }
     var healed = vals.map(function(v, idx) {
       if (prunedSet[idx]) return v;
       var nv = v + (rand2() - 0.42) * 0.8;
       if (nv < 0.03) nv = 0.03;
       if (nv > 1) nv = 1;
       return nv;
     });

     // Same teal gradient as the flavors tool.
     function weightFill(v) {
       return 'rgb(52, ' + Math.floor(120 + v * 60) + ', ' + Math.floor(120 + v * 135) + ')';
     }

     var GX = 20, GY = 52, CELL = 46;           // 6x6 weight grid
     var BX = 486, BW = 54, YT = 56, YB = 328;  // accuracy bar
     function barY(v) { return YB - (v / 100) * (YB - YT); }

     function svgText(x, y, str, anchor) {
       var t = document.createElementNS(NS, 'text');
       t.setAttribute('x', x); t.setAttribute('y', y);
       t.setAttribute('text-anchor', anchor || 'middle');
       t.setAttribute('font-size', '20');
       t.setAttribute('fill', 'var(--fig-muted)');
       t.setAttribute('font-family', 'sans-serif');
       t.textContent = str;
       svg.appendChild(t);
     }
     /* Phone: the media query lifts this SVG's text to 27 units (12 px at 390),
        so the two title lines get more room above the bar via a taller viewBox. */
     var cyclePhone = window.matchMedia && window.matchMedia('(max-width: 600px)').matches;
     if (cyclePhone) svg.setAttribute('viewBox', '0 -36 640 412');
     else svg.setAttribute('viewBox', '0 0 640 370');
     svgText(GX, cyclePhone ? 20 : 42, 'final layer', 'start');
     svgText(513, cyclePhone ? -10 : 20, 'measured accuracy');
     svgText(513, cyclePhone ? 20 : 42, 'on STL-10');

     // Bar track, then tick gridlines and tick labels on top.
     var track = document.createElementNS(NS, 'rect');
     track.setAttribute('x', BX); track.setAttribute('y', YT);
     track.setAttribute('width', BW); track.setAttribute('height', YB - YT);
     track.setAttribute('fill', 'var(--fig-grid)'); track.setAttribute('stroke', 'var(--fig-border)');
     svg.appendChild(track);
     [0, 25, 50, 75, 100].forEach(function(v) {
       var y = barY(v);
       var ln = document.createElementNS(NS, 'line');
       ln.setAttribute('x1', BX); ln.setAttribute('x2', BX + BW);
       ln.setAttribute('y1', y); ln.setAttribute('y2', y);
       ln.setAttribute('stroke', 'var(--fig-grid)'); ln.setAttribute('stroke-width', '1');
       svg.appendChild(ln);
       svgText(BX - 8, y + 7, v + '%', 'end');
     });

     // Grid cells: fill rect, dashed outline overlay, X group.
     var fills = [], outlines = [], xs = [], arrows = [];
     for (i = 0; i < 36; i++) {
       var r = Math.floor(i / 6), c = i % 6;
       var x = GX + c * CELL, y = GY + r * CELL;
       var rect = document.createElementNS(NS, 'rect');
       rect.setAttribute('x', x + 1); rect.setAttribute('y', y + 1);
       rect.setAttribute('width', CELL - 2); rect.setAttribute('height', CELL - 2);
       rect.setAttribute('rx', '4');
       svg.appendChild(rect); fills.push(rect);
       var ol = document.createElementNS(NS, 'rect');
       ol.setAttribute('x', x + 3); ol.setAttribute('y', y + 3);
       ol.setAttribute('width', CELL - 6); ol.setAttribute('height', CELL - 6);
       ol.setAttribute('rx', '3');
       ol.setAttribute('fill', 'none');
       ol.setAttribute('stroke', 'var(--fig-amber)'); ol.setAttribute('stroke-width', '3');
       ol.setAttribute('stroke-dasharray', '7 5');
       ol.style.display = 'none';
       outlines.push(ol);
       var xg = document.createElementNS(NS, 'g');
       var xr = document.createElementNS(NS, 'rect');
       xr.setAttribute('x', x + 1); xr.setAttribute('y', y + 1);
       xr.setAttribute('width', CELL - 2); xr.setAttribute('height', CELL - 2);
       xr.setAttribute('rx', '4');
       xr.setAttribute('fill', 'var(--fig-grid)'); xr.setAttribute('stroke', 'var(--fig-border)');
       xg.appendChild(xr);
       var xp = document.createElementNS(NS, 'path');
       xp.setAttribute('d', 'M ' + (x + 13) + ' ' + (y + 13) + ' L ' + (x + CELL - 13) + ' ' + (y + CELL - 13) +
         ' M ' + (x + CELL - 13) + ' ' + (y + 13) + ' L ' + (x + 13) + ' ' + (y + CELL - 13));
       xp.setAttribute('stroke', 'var(--fig-muted)'); xp.setAttribute('stroke-width', '3');
       xp.setAttribute('stroke-linecap', 'round');
       xg.appendChild(xp);
       xg.style.display = 'none';
       svg.appendChild(xg); xs.push(xg);
       svg.appendChild(ol); /* outline on top of the X, so the cut weights stay marked */
       /* survivor shift glyph: up if fine-tuning grew the weight, down if it shrank */
       var ar = document.createElementNS(NS, 'text');
       ar.setAttribute('x', x + CELL / 2); ar.setAttribute('y', y + CELL / 2 + 7);
       ar.setAttribute('text-anchor', 'middle'); ar.setAttribute('font-size', '20');
       ar.setAttribute('font-family', 'sans-serif'); ar.setAttribute('font-weight', '700');
       ar.setAttribute('style', 'fill:var(--fig-ink)');
       ar.textContent = '';
       ar.style.display = 'none';
       svg.appendChild(ar); arrows.push(ar);
     }

     // The accuracy bar.
     var bar = document.createElementNS(NS, 'rect');
     bar.setAttribute('x', BX + 2); bar.setAttribute('width', BW - 4);
     bar.setAttribute('rx', '3');
     svg.appendChild(bar);

     var NEUTRAL = 'var(--fig-blue)', RED = 'var(--fig-rose)', GREEN = 'var(--fig-teal)';
     var barTag = document.createElementNS(NS, 'text');
     barTag.setAttribute('x', BX + BW / 2); barTag.setAttribute('y', YB + 38);
     barTag.setAttribute('text-anchor', 'middle'); barTag.setAttribute('font-size', '20');
     barTag.setAttribute('font-weight', '700'); barTag.setAttribute('font-family', 'sans-serif');
     svg.appendChild(barTag);
     var TAGS = { };
     TAGS[NEUTRAL] = 'before cut'; TAGS[RED] = 'after cut'; TAGS[GREEN] = 'retrained'; TAGS['var(--fig-muted)'] = '';
     var stepcaps = [
       'Every example weight gets a magnitude score. The weakest half is outlined for the cut.',
       'The outlined weights are set to zero. The rest is untouched, and accuracy is yet.',
       'Measured after the cut, accuracy has dropped. The survivors lost help they relied on.',
       'The final layer retrains for 15 epochs. An up triangle marks a survivor that grew, a down triangle one that shrank.',
       'The loop closes. Cut weights stay at zero, and the survivors carry the model on their own.'
     ];
     var readouts = [
       'Step 1 of 5. Measured test accuracy before the cut: 92.58 percent.',
       'Step 2 of 5. Half the weights are cut. Accuracy is yet.',
       'Step 3 of 5. Measured test accuracy after the cut: 66.25 percent.',
       'Step 4 of 5. Retraining the final layer. Accuracy is measured at the end.',
       'Step 5 of 5. Measured test accuracy after fine-tuning: 92.74 percent.'
     ];

     var stepcap = document.getElementById('cycleStepcap');
     var readout = document.getElementById('cycleReadout');
     var prevBtn = document.getElementById('cyclePrev');
     var nextBtn = document.getElementById('cycleNext');
     var dots = Array.prototype.slice.call(document.querySelectorAll('.cycle-dot'));

     var current = 1, raf = null, animating = false, shownValue = 92.58;

     function setBar(v, color) {
       shownValue = v;
       bar.setAttribute('y', barY(v));
       bar.setAttribute('height', Math.max(0, YB - barY(v)));
       bar.setAttribute('fill', color);
       barTag.textContent = TAGS[color] || '';
       barTag.setAttribute('style', 'fill:' + color);
     }

     function renderGrid(step, healP) {
       for (var k = 0; k < 36; k++) {
         var isPruned = !!prunedSet[k];
         var showArrow = !isPruned && (step === 5 || (step === 4 && healP != null && healP > 0.3)) && Math.abs(healed[k] - vals[k]) > 0.04;
         arrows[k].style.display = showArrow ? '' : 'none';
         if (showArrow) arrows[k].textContent = healed[k] > vals[k] ? '\u25B2' : '\u25BC';
         if (step === 1) {
           xs[k].style.display = 'none';
           fills[k].style.display = '';
           fills[k].setAttribute('fill', weightFill(vals[k]));
           outlines[k].style.display = isPruned ? '' : 'none';
         } else {
           outlines[k].style.display = isPruned ? '' : 'none';
           if (isPruned) {
             fills[k].style.display = 'none';
             xs[k].style.display = '';
           } else {
             xs[k].style.display = 'none';
             fills[k].style.display = '';
             var v = vals[k];
             if (step === 4 && healP != null) v = vals[k] + (healed[k] - vals[k]) * healP;
             else if (step === 5) v = healed[k];
             fills[k].setAttribute('fill', weightFill(v));
           }
         }
       }
     }

     var live = document.getElementById('cycleLive');
     var playBtn = document.getElementById('cyclePlay');
     function setStep(n) {
       if (raf) { cancelAnimationFrame(raf); raf = null; animating = false; }
       current = n;
       dots.forEach(function(d, idx) {
         d.classList.toggle('active', idx === n - 1);
         if (idx === n - 1) d.setAttribute('aria-current', 'step');
         else d.removeAttribute('aria-current');
       });
       var active = document.activeElement;
       prevBtn.disabled = (n === 1);
       nextBtn.disabled = (n === 5);
       if ((active === prevBtn && prevBtn.disabled) ||
           (active === nextBtn && nextBtn.disabled)) dots[n - 1].focus();
       stepcap.textContent = stepcaps[n - 1];
       readout.textContent = readouts[n - 1];
       live.textContent = readouts[n - 1];
       renderGrid(n, n >= 4 ? 1 : null);
       if (n === 1) setBar(92.58, NEUTRAL);
       else if (n === 3) setBar(66.25, RED);
       else if (n === 5) setBar(92.74, GREEN);
       else setBar(0, 'var(--fig-muted)');
     }
     var playing = false, timer = null;
     function stopPlay() {
       if (timer) { clearTimeout(timer); timer = null; }
       playing = false; playBtn.textContent = 'Play'; playBtn.setAttribute('aria-pressed', 'false');
     }
     function schedule() {
       timer = setTimeout(function() {
         timer = null;
         if (!playing) return;
         if (current >= 5) { stopPlay(); return; }
         setStep(current + 1);
         if (playing) schedule();
       }, 3000);
     }
     playBtn.addEventListener('click', function() {
       if (playing) { stopPlay(); return; }
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
         setStep(current >= 5 ? 1 : current + 1); return;
       }
       if (current >= 5) setStep(1);
       playing = true; playBtn.textContent = 'Pause'; playBtn.setAttribute('aria-pressed', 'true');
       schedule();
     });
     dots.forEach(function(d, idx) {
       d.addEventListener('click', function() { stopPlay(); setStep(idx + 1); });
     });
     prevBtn.addEventListener('click', function() { stopPlay(); if (current > 1) setStep(current - 1); });
     nextBtn.addEventListener('click', function() { stopPlay(); if (current < 5) setStep(current + 1); });
     setStep(1);
   })();
   