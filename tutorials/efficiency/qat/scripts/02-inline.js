
  (function () {
    var root = document.getElementById('qatWalk'); if (!root) return;
    var svg = document.getElementById('qatWalkSvg');
    var out = document.getElementById('qatWalkRead');
    var prev = document.getElementById('qatWalkPrev');
    var next = document.getElementById('qatWalkNext');
    var play = document.getElementById('qatWalkPlay');
    var lbl = document.getElementById('qatWalkLbl');
    var dots = Array.prototype.slice.call(root.querySelectorAll('.wt-stepdot'));
    var titles = ["Fake-quantize the weights", "Forward pass", "Loss", "Backward pass, straight through", "Optimizer step and range update"];
    var outcomes = ["The float weight is rounded onto the nearest grid level and read back. The stored weight stays float.", "The layer computes with the rounded weight, not the float one, so training feels the rounding it will ship with.", "Cross-entropy scores the logits, the raw scores from the rounded weights, against the true answer.", "The gradient at the rounded weight is copied onto the float weight unchanged, straight through the rounding step.", "The optimizer moves the float weight a little, and the observer updates its running range by the moving-average rule."];
    var EQMAP = [{lines:[0],terms:["qatWalkEq-roundWeight-w-1","qatWalkEq-roundWeight-s-1","qatWalkEq-roundWeight-q-1","qatWalkEq-roundWeight-k-1","qatWalkEq-roundWeight-k-2"]},{lines:[1],terms:["qatWalkEq-readBackValue-what-1","qatWalkEq-readBackValue-s-2","qatWalkEq-readBackValue-q-2"]},{lines:[],terms:["qatWalkEq-gradientCopy-L-1","qatWalkEq-gradientCopy-L-2"]},{lines:[2],terms:["qatWalkEq-gradientCopy-L-1","qatWalkEq-gradientCopy-w-2","qatWalkEq-gradientCopy-L-2","qatWalkEq-gradientCopy-what-2"]},{lines:[3],terms:["qatWalkEq-rangeUpdate-mt-1","qatWalkEq-rangeUpdate-mtprev-1","qatWalkEq-rangeUpdate-c-1","qatWalkEq-rangeUpdate-c-2","qatWalkEq-rangeUpdate-bt-1"]}];
    var DKEYS = [["w","s","q","k"],["what","s","q"],["L"],["L","w","what"],["mt","mtprev","c","bt"]];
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
      card.style.display = '';
      card.classList.add('eq-stepped');
      var ls = card.querySelectorAll('.eq-line');
      for(var i = 0; i < ls.length; i++)
        ls[i].classList.toggle('eq-active', lines.indexOf(i) >= 0);
      var ws = card.querySelectorAll('.eq-why-part');
      for(var i = 0; i < ws.length; i++){
        var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
        ws[i].classList.toggle('eq-active', lines.indexOf(ln) >= 0);
      }
      var items = card.querySelectorAll('.eq-item');
      for(var i = 0; i < items.length; i++){
        var dt = items[i].getAttribute('data-terms');
        var show = true;
        if(dt){
          var itemTerms = dt.split(',');
          show = terms.some(function(t){ return itemTerms.indexOf(t) >= 0; });
        }
        items[i].classList.toggle('eq-active', show);
      }
      var ts = card.querySelectorAll('.eqt');
      for(var j = 0; j < ts.length; j++)
      {
        var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
        ts[j].classList.toggle('eqt-active',
          !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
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
      svg.setAttribute('aria-label', 'Step ' + (k + 1) + ' of ' + dots.length + ', ' + titles[k] + ': ' + outcomes[k] + ' Dimmed parts belong to other steps.');
      prev.disabled = (k === 0);
      next.disabled = (k === dots.length - 1);
      if (document.activeElement === next && next.disabled) dots[k].focus();
      if (document.activeElement === prev && prev.disabled) dots[k].focus();
      if (liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(function () {
        liveTimer = null;
        var t = 'Step ' + (k + 1) + ' of ' + dots.length + '. ' + outcomes[k];
        var live = document.getElementById('qatWalkLive');
        if (live && live.textContent !== t) live.textContent = t;
      }, 700);
      var keyed = svg.querySelectorAll('[data-eqk]');
      for (var q = 0; q < keyed.length; q++) {
        keyed[q].classList.toggle('eq-dim', DKEYS[k].indexOf(keyed[q].getAttribute('data-eqk')) < 0);
      }
      syncEq('qatWalkEq', EQMAP[k].lines, EQMAP[k].terms);
    }
    function go(k) { cur = Math.max(0, Math.min(dots.length - 1, k)); render(cur); }
    prev.addEventListener('click', function () { stopPlay(); go(cur - 1); });
    next.addEventListener('click', function () { stopPlay(); go(cur + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { stopPlay(); go(parseInt(d.getAttribute('data-s'), 10)); }); });
    play.addEventListener('click', function () {
      if (playing) { stopPlay(); return; }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        go(cur >= dots.length - 1 ? 0 : cur + 1);
        return;
      }
      playing = true;
      play.textContent = 'Pause';
      if (cur >= dots.length - 1) {
        go(0);
        timer = setTimeout(advance, 3000);
        return;
      }
      advance();
    });
    render(0);
    document.addEventListener('sitemath:ready', function () { render(cur); });
    if (root) root.wtStep = function (ordinal) { stopPlay(); go(ordinal | 0); };
  })();
  