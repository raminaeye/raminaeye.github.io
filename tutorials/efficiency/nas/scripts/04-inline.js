
   (function() {
     'use strict';
     var STEPS = [
       {
         title: '1. The controller proposes',
         box: 'propose',
         html: 'The controller samples one op per layer: conv \\(5\\times5\\), skip, conv \\(3\\times3\\).',
         plain: 'The controller samples one op per layer: conv 5 by 5, skip, conv 3 by 3.'
       },
       {
         title: '2. The child trains',
         box: 'train',
         html: 'A child network with that architecture trains for a fixed budget on CIFAR-10, a set of 60,000 tiny labeled images.',
         plain: 'A child network with that architecture trains for a fixed budget on CIFAR-10, a set of 60,000 tiny labeled images.'
       },
       {
         title: '3. Validation accuracy is the reward',
         box: 'score',
         html: 'It scores 0.74 accuracy on held-out data, and that accuracy is the reward <var>\\(R\\)</var>, the only signal the controller gets. The running average reward is 0.60.',
         plain: 'It scores 0.74 accuracy on held-out data, and that accuracy is the reward R, the only signal the controller gets. The running average reward is 0.60.'
       },
       {
         title: '4. The controller updates',
         box: 'update',
         html: 'The reward 0.74 beats the running average 0.60, so each picked bar grows and the other bars in its layer shrink to make room. The growth shown is a simplified stand-in for the gradient step.',
         plain: 'The reward 0.74 beats the running average 0.60, so each picked bar grows and the other bars in its layer shrink to make room. The growth shown is a simplified stand-in for the gradient step.'
       },
       {
         title: '5. Round 2',
         box: 'propose',
         html: 'The controller proposes again, now favoring the ops that won.',
         plain: 'The controller proposes again, now favoring the ops that won.'
       }
     ];
     var titleEl = document.getElementById('nasStepTitle');
     var bodyEl = document.getElementById('nasStepBody');
     var prevBtn = document.getElementById('nasStepPrev');
     var nextBtn = document.getElementById('nasStepNext');
     var boxes = document.querySelectorAll('#nasStepTool .nas-loop-box');
     var dots = document.querySelectorAll('#nasStepDots .nas-dot');
     var cur = 0;


     function render(i) {
       cur = i;
       var b;
       for (b = 0; b < boxes.length; b++) {
         boxes[b].classList.toggle('current', boxes[b].getAttribute('data-box') === STEPS[i].box);
         boxes[b].classList.toggle('eq-hl', i === 3 && boxes[b].getAttribute('data-box') === 'update');
       }
       titleEl.textContent = STEPS[i].title;
       bodyEl.innerHTML = STEPS[i].html;
       if (window.siteMath) siteMath.typeset(bodyEl);
       var d;
       for (d = 0; d < dots.length; d++) {
         dots[d].setAttribute('aria-pressed', d === i ? 'true' : 'false');
         if (d === i) dots[d].setAttribute('aria-current', 'step');
         else dots[d].removeAttribute('aria-current');
       }
       var active = document.activeElement;
       prevBtn.disabled = (i === 0);
       nextBtn.disabled = (i === STEPS.length - 1);
       /* Focus handoff at both ends: a button that disables itself while
          focused would drop focus to the page body, so focus moves to
          the current step dot instead. */
       if ((active === prevBtn && prevBtn.disabled) ||
           (active === nextBtn && nextBtn.disabled)) {
         dots[i].focus();
       }
       var live = document.getElementById('nasStepLive');
       if (live) live.textContent = STEPS[i].title + '. ' + STEPS[i].plain;
       document.getElementById('nasPbars').setAttribute('aria-label',
         'Step ' + (i + 1) + ' of 5. ' + STEPS[i].title +
         '. Blue bars are the picked ops and grey bars are the other ops, each labelled with its probability.');
       drawBars(i);
     }
     /* Example controller: 3 layers x 3 choices. The sampled choice in
        each layer grows by the boost; the other two shrink in proportion so each layer still sums to 1. */
     var OPS = ['3x3', '5x5', 'skip'];
     var P0 = [[0.35, 0.40, 0.25], [0.33, 0.32, 0.35], [0.42, 0.30, 0.28]];
     var PICK = [1, 2, 0];
     /* Reward 0.74 against a running average of 0.60. The simplified boost
       grows picked bars in proportion to that 0.14 surprise. */
    var BOOST = 1 + 3 * (0.74 - 0.60);
     var P1 = P0.map(function(row, l) {
       var pk = Math.min(0.99, row[PICK[l]] * BOOST);
       var rest = 1 - row[PICK[l]];
       return row.map(function(p, j) { return j === PICK[l] ? pk : p * (1 - pk) / rest; });
     });
     var NS = 'http://www.w3.org/2000/svg';
     var pb = document.getElementById('nasPbars');
     function mk(name, attrs, txt) {
       var e = document.createElementNS(NS, name);
       for (var k in attrs) e.setAttribute(k, attrs[k]);
       if (txt !== undefined) e.textContent = txt;
       return e;
     }
     var bars = [], vals = [], ghosts = [];
     var BASE = 140, SCALE = 160, BW = 26, PITCH = 36, GX = [14, 124, 234];
     (function buildBars() {
       for (var l = 0; l < 3; l++) {
         pb.appendChild(mk('text', {x: GX[l] + 49, y: 15, 'text-anchor': 'middle', style: 'font-size:16px;font-weight:400;fill:var(--fig-ink,#2c3e50)'}, 'layer ' + (l + 1)));
         bars.push([]); vals.push([]); ghosts.push([]);
         for (var j = 0; j < 3; j++) {
           var x = GX[l] + j * PITCH;
           var g = mk('line', {x1: x - 3, x2: x + BW + 3, y1: BASE, y2: BASE, style: 'stroke:var(--fig-ink,#1b2631);stroke-width:2;stroke-dasharray:4 2'});
           var r = mk('rect', {'class': 'pb-bar', x: x, width: BW, rx: 2, style: 'y:' + BASE + 'px;height:0px;fill:var(--fig-grid,#bdc3c7)'});
           var v = mk('text', {x: x + BW / 2, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:400;fill:var(--fig-blue,#1f618d)'});
           pb.appendChild(r); pb.appendChild(g); pb.appendChild(v);
           pb.appendChild(mk('text', {x: x + BW / 2, y: BASE + 18, 'text-anchor': 'middle', style: 'font-size:15px;fill:var(--fig-muted,#555)'}, OPS[j]));
           bars[l].push(r); vals[l].push(v); ghosts[l].push(g);
         }
       }
       pb.appendChild(mk('line', {x1: 8, y1: BASE, x2: 334, y2: BASE, style: 'stroke:var(--fig-border,#95a5a6);stroke-width:1'}));
     })();
     var child = mk('g', {}), reward = mk('g', {}), boost = mk('g', {});
     (function buildRow() {
       child.appendChild(mk('text', {x: 8, y: 189, style: 'font-size:16px;fill:var(--fig-muted,#555)'}, 'child'));
       for (var l = 0; l < 3; l++) {
         var x = 52 + l * 48;
         child.appendChild(mk('rect', {x: x, y: 170, width: 44, height: 26, rx: 4, style: 'fill:var(--fig-blue-fill,#eaf2f8);stroke:var(--fig-blue,#2471a3);stroke-width:1.5'}));
         child.appendChild(mk('text', {x: x + 22, y: 189, 'text-anchor': 'middle', style: 'font-size:16px;font-weight:400;fill:var(--fig-ink,#1f618d)'}, OPS[PICK[l]]));
       }
       reward.appendChild(mk('text', {x: 204, y: 189, style: 'font-size:16px;fill:var(--fig-muted,#555)'}, 'reward'));
       reward.appendChild(mk('rect', {x: 262, y: 172, width: 72, height: 22, rx: 3, style: 'fill:var(--fig-grid,#f2f3f4);stroke:var(--fig-border,#bdc3c7)'}));
       reward.appendChild(mk('rect', {x: 262, y: 172, width: 53, height: 22, rx: 3, style: 'fill:var(--fig-teal,#1e8449)'}));
       reward.appendChild(mk('text', {x: 288.5, y: 189, 'text-anchor': 'middle', style: 'font-size:16px;font-weight:400;fill:var(--fig-panel,#ffffff)'}, '0.74'));
       boost.appendChild(mk('text', {x: 170, y: 224, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:400;fill:var(--fig-amber,#b45309)'}, 'picked bars grow, reward 0.74 over average 0.60'));
       pb.appendChild(child); pb.appendChild(reward); pb.appendChild(boost);
     })();
     function drawBars(i) {
       var P = i >= 3 ? P1 : P0;
       /* Step 5 is round 2: the new favorite in layer 1 is marked. */
       for (var l = 0; l < 3; l++) {
         for (var j = 0; j < 3; j++) {
           var h = P[l][j] * SCALE;
           var picked = (j === PICK[l]);
           var r = bars[l][j];
           r.style.y = (BASE - h) + 'px';
           r.style.height = h + 'px';
           r.style.fill = picked ? 'var(--fig-blue,#2471a3)' : 'var(--fig-grid,#d5dbdb)';
           var g = ghosts[l][j];
           var showG = (i === 3 && j === PICK[l]);
           var h0 = P0[l][j] * SCALE;
           g.setAttribute('y1', BASE - h0);
           g.setAttribute('y2', BASE - h0);
           g.style.display = showG ? '' : 'none';
           var v = vals[l][j];
           v.textContent = P[l][j].toFixed(2);
           v.setAttribute('y', BASE - h - 5);
         }
       }
       child.style.display = (i >= 1 && i <= 3) ? '' : 'none';
       reward.style.display = (i >= 2 && i <= 3) ? '' : 'none';
       boost.style.display = (i === 3) ? '' : 'none';
     }

     prevBtn.addEventListener('click', function() { if (cur > 0) render(cur - 1); });
     nextBtn.addEventListener('click', function() { if (cur < STEPS.length - 1) render(cur + 1); });
     var d2;
     for (d2 = 0; d2 < dots.length; d2++) {
       (function(dot) {
         dot.addEventListener('click', function() {
           render(parseInt(dot.getAttribute('data-step'), 10));
         });
       })(dots[d2]);
     }
     /* Hold the readout at its tallest step so stepping never moves the page. */
     function reserveBody() {
       var prev = bodyEl.innerHTML, prevT = titleEl.textContent, max = 0, maxT = 0;
       bodyEl.style.minHeight = ''; titleEl.style.minHeight = '';
       for (var k = 0; k < STEPS.length; k++) {
         bodyEl.innerHTML = STEPS[k].html;
         if (window.siteMath) siteMath.typeset(bodyEl);
         titleEl.textContent = STEPS[k].title;
         max = Math.max(max, bodyEl.getBoundingClientRect().height);
         maxT = Math.max(maxT, titleEl.getBoundingClientRect().height);
       }
       bodyEl.innerHTML = prev; titleEl.textContent = prevT;
       if (window.siteMath) siteMath.typeset(bodyEl);
       bodyEl.style.minHeight = Math.ceil(max) + 'px';
       titleEl.style.minHeight = Math.ceil(maxT) + 'px';
     }
          render(0);
     var wtDemo = document.getElementById('nasStepTool');
     if (wtDemo) wtDemo.wtStep = function (ordinal) {
       render(Math.max(0, Math.min(STEPS.length - 1, ordinal | 0)));
     };
   })();
   