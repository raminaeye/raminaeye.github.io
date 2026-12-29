
    (function() {
        function $(id) { return document.getElementById(id); }
        var order = ['gruS1', 'gruS2', 'gruS3', 'gruS4'];
        var prev = $('gruPrev'), next = $('gruNext'), playBtn = $('gruPlay'), resetBtn = $('gruReset');
        if (!prev || !next || !playBtn || !resetBtn) return;
        var dots = Array.prototype.slice.call(document.querySelectorAll('#gruToy .wk-dot'));
        if (dots.length !== order.length) return;
        var cur = order[0];
        var timer = null, flowTimer = null;
        var dwellMs = 3000;
        var lastHold = false;
        var flowMs = 1200;
        function panelEl(id) { return $(id); }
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
              /* Height split: only the active stage's equation dropdowns stand in
                 the card, heads included. A dropdown the reader or the marker
                 opens stays visible through its eq-open class in page.css. */
              card.querySelectorAll('.eq-drop').forEach(function (el2) {
                var on = false;
                el2.querySelectorAll('[data-eqline]').forEach(function (el3) {
                  if (lines.indexOf(parseInt(el3.getAttribute('data-eqline'), 10)) !== -1) on = true;
                });
                el2.classList.toggle('eq-step-on', on);
              });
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
        var GRU_DGMAP = {
          gruS1: ['zt','htprev','ht'],
          gruS2: ['zt','htilde','ht'],
          gruS3: ['zt','htprev','htilde','ht'],
          gruS4: ['rt','mt','htprev','xt','htilde']
        };
        function syncStep(id) {
            var p = panelEl(id);
            if (!p) return;
            var lines = p.getAttribute('data-eqlines').split(',').map(function(s){ return parseInt(s, 10); });
            var terms = p.getAttribute('data-eqterms').split(',');
            syncEq('gruToyEq', lines, terms);
            var dg = GRU_DGMAP[id] || [];
            var parts = p.querySelectorAll('[data-eqk]');
            for (var i = 0; i < parts.length; i++)
                parts[i].classList.toggle('eq-dim', dg.indexOf(parts[i].getAttribute('data-eqk')) < 0);
        }
        function show(id) {
            var p = panelEl(id);
            if (!p) return;
            cur = id;
            order.forEach(function(oid) {
                var el = panelEl(oid);
                if (el) el.hidden = (oid !== id);
            });
            var at = order.indexOf(id);
            dots.forEach(function(d, k) {
                d.classList.toggle('active', k <= at);
                d.classList.toggle('current', d.getAttribute('data-step') === id);
            });
            syncStep(id);
            prev.disabled = (at === 0);
            prev.style.opacity = (at === 0) ? '0.45' : '';
            next.disabled = (at === order.length - 1);
            next.style.opacity = (at === order.length - 1) ? '0.45' : '';
            p.classList.remove('flow-on');
            void p.offsetWidth;
            p.classList.add('flow-on');
            if (flowTimer) clearTimeout(flowTimer);
            flowTimer = setTimeout(function() { p.classList.remove('flow-on'); }, flowMs);
        }
        function stop() {
            if (timer) { clearInterval(timer); timer = null; }
            lastHold = false;
            playBtn.textContent = 'Play';
        }
        /* Play runs through to the last step and stops there; Play
           pressed on the last step restarts from step 1 and plays through */
        function isLast() { return panelEl(cur).getAttribute('data-wrap') === 'stop'; }
        function tick() {
            /* Hold the last step one full dwell before stopping, so it
               holds its dwell like every other step. */
            if (isLast()) { if (lastHold) { stop(); return; } lastHold = true; return; }
            show(panelEl(cur).getAttribute('data-next'));
            if (isLast()) lastHold = true;
        }
        prev.addEventListener('click', function() {
            stop();
            show(panelEl(cur).getAttribute('data-prev'));
        });
        next.addEventListener('click', function() {
            stop();
            show(panelEl(cur).getAttribute('data-next'));
        });
        playBtn.addEventListener('click', function() {
            if (timer) { stop(); return; }
            /* reduced motion: show the last step at once */
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { show(order[order.length - 1]); return; }
            var restart = isLast();
            playBtn.textContent = 'Pause';
            timer = setInterval(tick, dwellMs);
            /* Hold the starting step for the full dwell: the interval's
               first tick advances, so Play itself visits every step. */
            if (restart) show(order[0]);
        });
        resetBtn.addEventListener('click', function() {
            stop();
            show(order[0]);
        });
        dots.forEach(function(d) {
            d.addEventListener('click', function() {
                stop();
                show(d.getAttribute('data-step'));
            });
        });
        show(order[0]);
        /* The shared chrome splits the source dropdowns on
           DOMContentLoaded, after this script first runs; resync then
           so the active step's dropdowns carry eq-step-on. */
        document.addEventListener('DOMContentLoaded', function () { syncStep(cur); });
    })();
    