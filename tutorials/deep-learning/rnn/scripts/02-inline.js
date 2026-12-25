
    (function() {
        function $(id) { return document.getElementById(id); }
        var prev = $('unrollPrev'), next = $('unrollNext');
        if (!prev || !next) return;
        var dots = Array.prototype.slice.call(document.querySelectorAll('#unrollToy .unroll-dot'));
        var step = 1, N = 3;
        function vis(id, on) { var el = $(id); if (el) el.setAttribute('opacity', on ? '1' : '0'); }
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
        var UNROLL_EQ = {
          1: {lines:[0,1], terms:['xt','ht','at'], el:['uw-word-1','uw-in-1','uw-cell-1']},
          2: {lines:[0,1], terms:['xt','htprev','ht','at'], el:['uw-word-2','uw-in-2','uw-cell-2','uw-arrow-1','uw-hlab-1']},
          3: {lines:[0,1], terms:['xt','htprev','ht','at'], el:['uw-word-3','uw-in-3','uw-cell-3','uw-arrow-2','uw-hlab-2']}
        };
        function syncUnrollEq() {
            var m = UNROLL_EQ[step];
            syncEq('unrollToyEq', m.lines, m.terms);
            var parts = document.querySelectorAll('#unrollToy [data-eqk]');
            for (var q = 0; q < parts.length; q++) {
                var pel = parts[q];
                if (pel.getAttribute('opacity') === '0') { pel.classList.remove('eq-dim'); continue; }
                pel.classList.toggle('eq-dim', m.el.indexOf(pel.id) < 0);
            }
        }
        function render() {
            for (var n = 1; n <= N; n++) {
                vis('uw-word-' + n, step >= n);
                vis('uw-in-' + n, step >= n);
                vis('uw-mem-' + n, step >= n);
                var c = $('uw-cell-' + n);
                if (c) {
                    c.style.fill = n === step ? 'var(--fig-blue-fill)' : 'var(--fig-panel)';
                    c.setAttribute('stroke-width', n === step ? '3.5' : '2');
                }
            }
            /* hand-off n feeds cell n+1: it is the active h(t-1), drawn in the
               card's h purple with a shaft and a normal head, exactly on
               step n+1; otherwise it is grey */
            for (var hn = 1; hn <= 2; hn++) {
                var ha = $('uw-arrow-' + hn), hl = $('uw-hlab-' + hn);
                var hOn = (step === hn + 1), hShow = (hn === 1 || step >= hn);
                if (ha) {
                    ha.setAttribute('opacity', hShow ? '1' : '0');
                    ha.style.stroke = hOn ? 'var(--fig-violet)' : 'var(--fig-muted)';
                    ha.setAttribute('stroke-width', hOn ? '3' : '2');
                    ha.setAttribute('marker-end', hOn ? 'url(#uwHeadOn)' : 'url(#uwHeadOff)');
                }
                if (hl) {
                    hl.setAttribute('opacity', hShow ? '1' : '0');
                    hl.style.fill = hOn ? 'var(--fig-violet)' : 'var(--fig-muted)';
                }
            }
            prev.disabled = (step <= 1);
            next.disabled = (step >= N);
            dots.forEach(function(d) {
                var s = parseInt(d.getAttribute('data-s'), 10);
                var on = (s === step);
                d.classList.toggle('active', on);
                if (on) d.setAttribute('aria-current', 'step');
                else d.removeAttribute('aria-current');
            });
            syncUnrollEq();
        }
        function go(n) { step = Math.max(1, Math.min(N, n)); render(); }
        prev.addEventListener('click', function() { go(step - 1); });
        next.addEventListener('click', function() { go(step + 1); });
        dots.forEach(function(d) {
            d.addEventListener('click', function() { go(parseInt(d.getAttribute('data-s'), 10)); });
        });
        render();
    })();
    