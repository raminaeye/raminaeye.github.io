
  (function () {
    var root = document.getElementById('ptqWalk'); if (!root) return;
    var svg = document.getElementById('ptqWalkSvg');
    var out = document.getElementById('ptqWalkRead');
    var prev = document.getElementById('ptqWalkPrev');
    var next = document.getElementById('ptqWalkNext');
    var play = document.getElementById('ptqWalkPlay');
    var lbl = document.getElementById('ptqWalkLbl');
    var dots = Array.prototype.slice.call(root.querySelectorAll('.wt-stepdot'));
    var titles = ["Dynamic first", "Fuse and wrap", "Insert observers", "Calibrate", "Convert"];
    var outcomes = ["One batch arrives at run time. Its own smallest and largest values set the range for that batch, then the range is dropped.", "Conv and ReLU fuse into one op, and the float copy is wrapped with quant and dequant stubs. Fusion removes the rounding between the two ops.", "The QConfig goes on the model and prepare inserts an observer after each tensor. The observer will supply the step size and the zero point.", "Real batches flow through with nothing recorded for training, and the observers record ranges. The histogram observer keeps the range whose round trip loses the least.", "Each module is swapped for its int8 version with the ranges baked in, and values are read back from their codes."];
    var EQMAP = [{lines:[0],terms:["x","s","xq","z"]},{lines:[-1],terms:[]},{lines:[0],terms:["x","s","xq","z"]},{lines:[1],terms:["x","xhat","r"]},{lines:[2],terms:["xhat","s","xq","z"]}];
    var DKEYS = [["x","s","xq","z"],["fused"],["x","s","xq","z"],["x","r","xhat"],["s","xq","z","xhat"]];
    var cur = 0, timer = null, playing = false, liveTimer = null;
    function stopPlay() { playing = false; if (timer) { clearTimeout(timer); timer = null; } play.textContent = 'Play'; }
    function advance() {
      if (cur >= dots.length - 1) { stopPlay(); return; }
      cur++; render(cur);
      if (cur >= dots.length - 1) { timer = setTimeout(stopPlay, 3000); return; }
      timer = setTimeout(advance, 3000);
    }
                function syncEq(cardId, lines, terms){
              var card = document.getElementById(cardId);
              if(!card) return;
              lines = lines || []; terms = terms || [];
              var stepped = lines.length > 0;
              var anyLine = lines.some(function (l) { return l >= 0; });
              card.style.display = anyLine ? '' : 'none';
              card.classList.toggle('eq-stepped', stepped);
              var ls = card.querySelectorAll('.eq-line');
              for(var i = 0; i < ls.length; i++)
                ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
              var ws = card.querySelectorAll('.eq-why, .eq-why-part');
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
                /* Term keys are meaningful (ptqWalkEq-storedCode-1); EQMAP and
                   the legend use short aliases (xq), so map key to alias. */
                var alias = {storedCode:'xq', floatValue:'x', gridStep:'s',
                             zeroPoint:'z', candidateRange:'r', readBackValue:'xhat'};
                var key = kEl ? kEl.getAttribute('data-k') : '';
                var term = key.replace(/^ptqWalkEq-/, '').replace(/-\d+$/, '');
                var lineEl = ts[j].closest ? ts[j].closest('.eq-line') : null;
                var lineNo = lineEl ? parseInt(lineEl.getAttribute('data-eqline'), 10) : -1;
                ts[j].classList.toggle('eqt-active',
                  !!kEl && lines.indexOf(lineNo) >= 0 &&
                  terms.indexOf(alias[term] || term) >= 0);
              }
            }

    function render(k) {
      out.innerHTML = '<span class="wt-mk">' + (k + 1) + '</span> ' + titles[k] + ': ' + outcomes[k];
      if (window.siteMath) siteMath.typeset(out);
      lbl.textContent = 'Step ' + (k + 1) + ' of ' + dots.length;
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === k);
        d.setAttribute('aria-pressed', i === k ? 'true' : 'false');
        if (i === k) d.setAttribute('aria-current', 'step');
        else d.removeAttribute('aria-current');
      });
      svg.setAttribute('aria-label', 'Step ' + (k + 1) + ' of ' + dots.length + ', ' + titles[k] + ': ' + outcomes[k]);
      prev.disabled = (k === 0);
      next.disabled = (k === dots.length - 1);
      if (document.activeElement === next && next.disabled) dots[k].focus();
      if (document.activeElement === prev && prev.disabled) dots[k].focus();
      if (liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(function () {
        liveTimer = null;
        var t = 'Step ' + (k + 1) + ' of ' + dots.length + '. ' + outcomes[k];
        var live = document.getElementById('ptqWalkLive');
        if (live && live.textContent !== t) live.textContent = t;
      }, 700);
      var keyed = svg.querySelectorAll('[data-eqk]');
      for (var q = 0; q < keyed.length; q++) {
        keyed[q].classList.toggle('eq-dim', DKEYS[k].indexOf(keyed[q].getAttribute('data-eqk')) < 0);
      }
      syncEq('ptqWalkEq', EQMAP[k].lines, EQMAP[k].terms);
    }
    function go(k) { cur = Math.max(0, Math.min(dots.length - 1, k)); render(cur); }
    prev.addEventListener('click', function () { stopPlay(); go(cur - 1); });
    next.addEventListener('click', function () { stopPlay(); go(cur + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { stopPlay(); go(parseInt(d.getAttribute('data-s'), 10)); }); });
    play.addEventListener('click', function () {
      if (playing) { stopPlay(); return; } /* Pause holds the step */
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        go(cur >= dots.length - 1 ? 0 : cur + 1); /* one step per press, wrapping */
        return;
      }
      playing = true;
      play.textContent = 'Pause';
      if (cur >= dots.length - 1) {
        go(0); /* wrap, visible at once */
        timer = setTimeout(advance, 3000);
        return;
      }
      advance(); /* first press advances at once */
    });
    render(0);
    /* KaTeX renders the eq-card terms after this script runs, so the term
       spans do not exist on first paint and the load path highlights
       nothing. Re-apply the step once the math is ready. */
    document.addEventListener('sitemath:ready', function () { render(cur); });
    var wtDemo = document.getElementById('ptqWalk');
    if (wtDemo) wtDemo.wtStep = function (ordinal) { stopPlay(); go(ordinal | 0); };
  })();
  