
   (function () {
     var svg = document.getElementById('mfSvg');
     if (!svg) return;
     var U = [0.9, 0.3, 0.7, 0.2], Q = [0.7, 0.2, 0.9, 0.4];
     var dots = Array.prototype.slice.call(document.querySelectorAll('#mfStep .mf-dot'));
     var prev = document.getElementById('mfPrev');
     var next = document.getElementById('mfNext');
     var outcome = document.getElementById('mfOutcome');
     var OUT = [
       "Step 1 of 4 looks up the user's vector 0.9, 0.3, 0.7, 0.2 (K = 4), toy factors standing in for what training would learn; a longer bar is a stronger taste.",
       "Step 2 of 4 looks up Toy Story's vector 0.7, 0.2, 0.9, 0.4, the same four factors for this movie.",
       "Step 3 of 4 takes the dot product: 0.63 + 0.06 + 0.63 + 0.08 = 1.40 stars of affinity. Factors that are strong in both vectors add the most.",
       "Step 4 of 4 adds the two biases: 1.40 + 1.15 for Toy Story, minus 0.05 for the user, gives 2.50 stars. This toy line has no separate average term, so the movie bias carries the average here. The bar ends at the real rating's star, 2.5, and the red cut at its end is the 0.05 the user bias takes off."
     ];
     function starPts(cx, cy, r) {
       var pts = [];
       for (var k = 0; k < 10; k++) {
         var a = -Math.PI / 2 + k * Math.PI / 5;
         var rr = (k % 2 === 0) ? r : r * 0.45;
         pts.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
       }
       return pts.join(' ');
     }
     function bars(vals, y0, color) {
       var h = '';
       for (var i = 0; i < vals.length; i++) {
         h += '<rect x="150" y="' + (y0 + i * 24) + '" width="' + Math.round(vals[i] * 140) +
              '" height="16" rx="3" fill="' + color + '"/>' +
              '<text x="' + (156 + Math.round(vals[i] * 140)) + '" y="' + (y0 + i * 24 + 13) +
              '" font-size="15" fill="#2c3e50">' + vals[i].toFixed(1) + '</text>';
       }
       return h;
     }
     /* the dot product drawn as the four pair products laid end to end on the
        star scale (68 px per star), one segment per factor */
     function prodSegs() {
       var h = '', x = 132;
       for (var k = 0; k < U.length; k++) {
         var w = U[k] * Q[k] * 68;
         h += '<rect x="' + x.toFixed(1) + '" y="284" width="' + Math.max(1, w - 1.5).toFixed(1) +
              '" height="22" fill="' + (k % 2 ? '#8e44ad' : '#2471a3') + '"/>';
         x += w;
       }
       return h;
     }
     function zoneC(s) {
       var h = '<rect x="132" y="284" width="204" height="22" rx="4" fill="#eef1f4"/>' +
               (s < 2 ? '' : '<text x="132" y="322" font-size="16" fill="#5d6d7e">0 stars</text>' +
               '<text x="336" y="322" font-size="16" fill="#5d6d7e" text-anchor="end">3</text>') +
               '<polygon points="' + starPts(302, 250, 9) + '" fill="#f1c40f" stroke="#b7950b" stroke-width="1.5"/>' +
               '<text x="302" y="270" font-size="16" fill="#5d6d7e" text-anchor="middle">actual</text>';
       if (s < 2) {
         /* finished prediction previewed at rest, faded, so the result is
            visible before stepping; steps 3 and 4 build it for real */
         h += '<rect x="132" y="284" width="95" height="22" fill="#2c3e50" fill-opacity="0.35"/>' +
              '<rect x="227" y="284" width="75" height="22" fill="#27ae60" fill-opacity="0.35"/>' +
              '<text x="12" y="300" font-size="16" fill="#2c3e50">predicted 2.50</text>' +
              '<text x="132" y="322" font-size="16" fill="#5d6d7e">finished prediction, preview</text>';
       }
       if (s === 2) {
         h += '<rect x="132" y="284" width="95" height="22" rx="4" fill="#2c3e50" data-eqk="dot" style="color:#2c3e50"/>' +
              '<text x="12" y="300" font-size="16" fill="#2c3e50">affinity 1.40</text>' + prodSegs();
       }
       if (s === 3) {
         h += '<rect x="132" y="284" width="95" height="22" fill="#2c3e50" data-eqk="rhat" style="color:#2c3e50"/>' +
              '<rect x="227" y="284" width="75" height="22" fill="#27ae60" data-eqk="bi" style="color:#27ae60"/>' +
              '<rect x="302" y="284" width="3.4" height="22" fill="#e74c3c" fill-opacity="0.35" stroke="#e74c3c" stroke-width="1.5" data-eqk="bu" style="color:#e74c3c"/>' +
              '<rect x="300.5" y="280" width="3" height="30" fill="#e74c3c" data-eqk="bu" style="color:#e74c3c"/>' +
              '<text x="12" y="300" font-size="16" fill="#2c3e50">predicted 2.50</text>' +
              '<rect x="12" y="234" width="12" height="12" fill="#2c3e50"/>' +
              '<text x="28" y="246" font-size="16" fill="#2c3e50">affinity 1.40</text>' +
              '<rect x="142" y="234" width="12" height="12" fill="#27ae60"/>' +
              '<text x="158" y="246" font-size="16" fill="#2c3e50">+ item bias 1.15</text>' +
              '<rect x="12" y="256" width="12" height="12" fill="#e74c3c"/>' +
              '<text x="28" y="268" font-size="16" fill="#2c3e50">+ user bias -0.05 (red cut)</text>';
       }
       return h;
     }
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
     var MFEQMAP = [
       { lines: [0], terms: ['pu'] },
       { lines: [0], terms: ['qi'] },
       { lines: [0], terms: ['pu', 'qi', 'dot'] },
       { lines: [0], terms: ['bu', 'bi', 'rhat'] }
     ];
     function render(s) {
       var h = '';
       var dimA = '';
       h += '<g data-eqk="pu" style="color:#2471a3"' + dimA + '>' +
            '<text x="12" y="26" font-size="16" font-weight="bold" fill="#2c3e50">the user</text>' +
            '<text x="12" y="46" font-size="16" fill="#5d6d7e">user vector</text>' +
            bars(U, 12, '#2471a3') + '</g>';
       var dimB = '';
       h += '<g data-eqk="qi" style="color:#8e44ad"' + dimB + '>' +
            '<text x="12" y="126" font-size="16" font-weight="bold" fill="#2c3e50">Toy Story</text>' +
            '<text x="12" y="146" font-size="16" fill="#5d6d7e">movie vector</text>' +
            bars(Q, 112, '#8e44ad') + '</g>';
       if (s === 0) h += '<rect x="144" y="6" width="172" height="100" fill="none" stroke="#2c3e50" stroke-width="2" rx="6"/>';
       if (s === 1) h += '<rect x="144" y="106" width="172" height="100" fill="none" stroke="#2c3e50" stroke-width="2" rx="6"/>';
       if (s === 2) {
         h += '<rect x="144" y="6" width="172" height="100" fill="none" stroke="#5d6d7e" stroke-width="1.5" rx="6"/>' +
              '<rect x="144" y="106" width="172" height="100" fill="none" stroke="#5d6d7e" stroke-width="1.5" rx="6"/>' +
              '<text x="12" y="234" font-size="16" fill="#2c3e50">each matching pair multiplied,</text>' +
              '<text x="12" y="254" font-size="16" fill="#2c3e50">then laid end to end into one bar</text>';
       }
       h += zoneC(s);
       svg.innerHTML = '<defs><linearGradient id="f2-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#fbfcfd"/></linearGradient></defs><rect x="1" y="1" width="638" height="585" rx="14" style="fill:url(#f2-plate);stroke:#e2e8f0;stroke-width:1.2"/><g transform="scale(1.7778)">' + h + '</g>';
       var m = MFEQMAP[s];
       syncEq('mfStepEq', m.lines, m.terms);
       var eqels = svg.querySelectorAll('[data-eqk]');
       for (var q = 0; q < eqels.length; q++) {
         eqels[q].classList.toggle('eq-hl',
           m.terms.indexOf(eqels[q].getAttribute('data-eqk')) >= 0);
       }
       dots.forEach(function (d) { var on = +d.getAttribute('data-s') === s; d.classList.toggle('active', on); d.setAttribute('aria-current', on ? 'true' : 'false'); });
       prev.disabled = (s === 0);
       next.disabled = (s === 3);
       outcome.innerHTML = OUT[s];
     }
     var cur = 0;
     dots.forEach(function (d) {
       d.addEventListener('click', function () { cur = +d.getAttribute('data-s'); render(cur); });
     });
     prev.addEventListener('click', function () { if (cur > 0) { cur--; render(cur); } });
     next.addEventListener('click', function () { if (cur < 3) { cur++; render(cur); } });
     /* Narration stages, idempotent and clamped: ordinal 0 to 3 is step 1 to 4. */
     var mfStepEl = document.getElementById('mfStep');
     if (mfStepEl) mfStepEl.wtStep = function (ordinal) {
       cur = Math.max(0, Math.min(3, Math.round(ordinal) || 0));
       render(cur);
     };
     render(0);
   })();
   