
   (function () {
     var canvas = document.getElementById('gdCanvas');
     if (!canvas || !canvas.getContext) return;
     var ctx = canvas.getContext('2d');
     function tok(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
     var W = canvas.width, H = canvas.height;
     var SC = 1, FS = 12, padL = 48, padR = 18, padT = 18, padB = 42;
     function measure() {
       /* buffer = displayed size x devicePixelRatio: no stretch, no blur */
       var dpr = window.devicePixelRatio || 1;
       var cw = canvas.clientWidth, ch = canvas.clientHeight;
       if (cw && ch) {
         var bw = Math.round(cw * dpr), bh = Math.round(ch * dpr);
         if (canvas.width !== bw) canvas.width = bw;
         if (canvas.height !== bh) canvas.height = bh;
         W = canvas.width; H = canvas.height;
       }
       var cssW = canvas.clientWidth || W;
       SC = W / cssW;
       FS = Math.max(12, Math.round(12 * SC));
       padL = Math.round(48 * SC); padR = Math.round(18 * SC);
       padT = Math.round(18 * SC); padB = Math.round(42 * SC);
     }
     var XMIN = -0.6, XMAX = 4.4, YMAX = 5;
     /* fix wave 5 (R9 G4): lifted 0.5, so the flat tangent at the minimum sits above the weight axis */
     function f(x) { var d = x - 3; return d * d / 3 + 0.5; }
     function fp(x) { return 2 * (x - 3) / 3; }
     function xPix(x) { return padL + (x - XMIN) / (XMAX - XMIN) * (W - padL - padR); }
     function yPix(y) { return H - padB - Math.min(y, YMAX) / YMAX * (H - padT - padB); }

     var PTS = [0.3, 1.5, 2.4, 3];
     var STEPS = [
       { kind: 'stand', i: 0, t: 'Start at the current weight. The height of the curve is the loss.' },
       { kind: 'slope', i: 0, t: 'Compute the slope at the current weight. The tangent shows which way is downhill.' },
       { kind: 'step', i: 0, t: 'Take one step downhill, against the slope.' },
       { kind: 'stand', i: 1, t: 'New spot, lower loss. Read the slope again.' },
       { kind: 'slope', i: 1, t: 'Still downhill this way. The tangent points the way down.' },
       { kind: 'step', i: 1, t: 'Step again.' },
       { kind: 'stand', i: 2, t: 'Almost there. The steps are shrinking as the slope flattens.' },
       { kind: 'slope', i: 2, t: 'The tangent is nearly flat. Barely any downhill left.' },
       { kind: 'step', i: 2, t: 'One last small step.' },
       { kind: 'stand', i: 3, t: 'At the bottom.' },
       { kind: 'slope', i: 3, t: 'The tangent is flat. No downhill left.' },
       { kind: 'done', i: 3, t: 'Flat slope, zero step. Gradient descent stops here.' }
     ];
     function ballTarget(st) {
       if (st.kind === 'step') return PTS[st.i + 1];
       return PTS[st.i];
     }
     var step = 0;
     var ballX = PTS[0];
     var animId = null;

     function glideTo(x) {
       if (animId) cancelAnimationFrame(animId);
       var from = ballX, to = x, t0 = null;
       function frame(t) {
         if (!t0) t0 = t;
         var k = Math.min(1, (t - t0) / 800);
         var e = 1 - Math.pow(1 - k, 3);
         ballX = from + (to - from) * e;
         draw();
         if (k < 1) animId = requestAnimationFrame(frame);
         else animId = null;
       }
       animId = requestAnimationFrame(frame);
     }

     function draw() {
       measure();
       ctx.clearRect(0, 0, W, H);
       var st = STEPS[step];
       /* axes */
       ctx.strokeStyle = tok('--fig-border'); ctx.lineWidth = Math.max(1, Math.round(SC));
       ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB); ctx.stroke();
       /* the loss curve */
       ctx.strokeStyle = tok('--fig-ink'); ctx.lineWidth = Math.max(2, Math.round(2.5 * SC));
       ctx.beginPath();
       for (var i = 0; i <= 200; i++) {
         var xx = XMIN + (XMAX - XMIN) * i / 200;
         var px = xPix(xx), py = yPix(f(xx));
         if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
       }
       ctx.stroke();
       /* axis labels */
       ctx.font = FS + 'px sans-serif'; ctx.fillStyle = tok('--fig-muted');
       ctx.textAlign = 'center';
       ctx.fillText('weight', (padL + W - padR) / 2, H - Math.round(10 * SC));
       ctx.save();
       ctx.translate(Math.round(14 * SC), (padT + H - padB) / 2);
       ctx.rotate(-Math.PI / 2);
       ctx.fillText('loss', 0, 0);
       ctx.restore();
       /* visited dots */
       ctx.fillStyle = tok('--fig-muted');
       for (var v = 0; v < st.i; v++) {
         ctx.beginPath(); ctx.arc(xPix(PTS[v]), yPix(f(PTS[v])), Math.max(3, Math.round(4.5 * SC)), 0, 2 * Math.PI); ctx.fill();
       }
       if (st.i > 0) {
         ctx.font = FS + 'px sans-serif'; ctx.fillStyle = tok('--fig-muted'); ctx.textAlign = 'left';
         ctx.fillText('earlier spots (gray)', xPix(PTS[0]) + Math.round(10 * SC), yPix(f(PTS[0])) - Math.round(4 * SC));
       }
       /* tangent on slope / step / done */
       if (st.kind === 'slope' || st.kind === 'step' || st.kind === 'done') {
         var s = fp(PTS[st.i]);
         var dx = 0.9;
         /* the low end of the tangent stays above the weight axis */
         if (s < 0 && f(PTS[st.i]) + s * dx < 0.15) dx = (f(PTS[st.i]) - 0.15) / -s;
         var x1 = PTS[st.i] - dx, y1 = f(PTS[st.i]) - s * dx;
         var x2 = PTS[st.i] + dx, y2 = f(PTS[st.i]) + s * dx;
         ctx.strokeStyle = tok('--fig-violet'); ctx.lineWidth = Math.max(2, Math.round(2.5 * SC));
         ctx.setLineDash([Math.round(7 * SC), Math.round(5 * SC)]);
         ctx.beginPath(); ctx.moveTo(xPix(x1), yPix(y1)); ctx.lineTo(xPix(x2), yPix(y2)); ctx.stroke();
         ctx.setLineDash([]);
         /* fix wave 5 (R9 G4): no word on the tangent; the card's legend names it */
       }
       /* the walker */
       ctx.fillStyle = tok('--fig-rose');
       ctx.beginPath(); ctx.arc(xPix(ballX), yPix(f(ballX)), Math.max(5, Math.round(8 * SC)), 0, 2 * Math.PI); ctx.fill();
       ctx.strokeStyle = tok('--fig-panel'); ctx.lineWidth = Math.max(1.5, Math.round(2 * SC)); ctx.stroke();
       /* downhill arrow on step: drawn after the walker so the contact
          stays visible. Its endpoint is the new walker dot itself,
          PTS[st.i + 1] on the curve, so the arrowhead tip lands on the
          centre of the dot it points at in every step state, instead of
          stopping along the tangent line short of or past the dot. */
       if (st.kind === 'step') {
         var ax1 = PTS[st.i], ay1 = f(ax1);
         var ax2 = PTS[st.i + 1], ay2 = f(ax2);
         var p1x = xPix(ax1), p1y = yPix(ay1), p2x = xPix(ax2), p2y = yPix(ay2);
         var ang = Math.atan2(p2y - p1y, p2x - p1x);
         /* the tip stops at the walker's rim (the walker sits on the new
            spot and would hide a head drawn at its centre); filled head */
         var rimR = Math.max(5, Math.round(8 * SC)) + Math.round(2 * SC);
         var tipx = p2x - rimR * Math.cos(ang), tipy = p2y - rimR * Math.sin(ang);
         var hl = Math.round(13 * SC);
         /* tiny late steps: keep a readable arrow that still ends on the walker */
         if (Math.hypot(tipx - p1x, tipy - p1y) < hl * 1.6) {
           p1x = tipx - hl * 1.6 * Math.cos(ang); p1y = tipy - hl * 1.6 * Math.sin(ang);
         }
         ctx.strokeStyle = tok('--fig-rose'); ctx.lineWidth = Math.max(3, Math.round(3.5 * SC));
         ctx.beginPath(); ctx.moveTo(p1x, p1y);
         ctx.lineTo(tipx - hl * 0.7 * Math.cos(ang), tipy - hl * 0.7 * Math.sin(ang)); ctx.stroke();
         ctx.fillStyle = tok('--fig-rose');
         ctx.beginPath();
         ctx.moveTo(tipx, tipy);
         ctx.lineTo(tipx - hl * Math.cos(ang - 0.45), tipy - hl * Math.sin(ang - 0.45));
         ctx.lineTo(tipx - hl * Math.cos(ang + 0.45), tipy - hl * Math.sin(ang + 0.45));
         ctx.closePath(); ctx.fill();
       }
     }

     var stepEl = document.getElementById('gdStep');
     var prevBtn = document.getElementById('gdPrev');
     var nextBtn = document.getElementById('gdNext');
     var resetBtn = document.getElementById('gdReset');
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
           for(var j = 0; j < ts.length; j++){
             var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
             ts[j].classList.toggle('eqt-active',
               !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
           }
         }
     /* Repeated-beat rule: stand highlights theta (the walker), slope and
        done highlight grad (the tangent), step highlights the whole
        alpha*grad step (the arrow). */
     function eqFor(st) {
       if (st.kind === 'stand') return { lines: [0], terms: ['theta'] };
       if (st.kind === 'step') return { lines: [0], terms: ['step'] };
       return { lines: [0], terms: ['grad'] };
     }
     function render() {
       var st = STEPS[step];
       stepEl.textContent = 'Step ' + (step + 1) + ' of ' + STEPS.length + '. ' + st.t;
       prevBtn.disabled = (step === 0);
       nextBtn.disabled = (step === STEPS.length - 1);
       var m = eqFor(st);
       syncEq('gdDemoEq', m.lines, m.terms);
       draw();
       var tgt = ballTarget(st);
       if (Math.abs(ballX - tgt) > 1e-9) glideTo(tgt); else { if (animId) cancelAnimationFrame(animId); animId = null; }
     }
     prevBtn.addEventListener('click', function () { if (step > 0) { step--; render(); } });
     nextBtn.addEventListener('click', function () { if (step < STEPS.length - 1) { step++; render(); } });
     resetBtn.addEventListener('click', function () { step = 0; ballX = PTS[0]; render(); });
     window.addEventListener('resize', draw);
     window.addEventListener('site-theme-change', draw);
     render();
   })();
   