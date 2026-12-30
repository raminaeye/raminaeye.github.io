
    (function () {
      var NF = 24, PROBE = 12;
      var SEGS = [
        [0, 5, 'sil', '#95a5a6'], [6, 9, 'k', '#2471a3'], [10, 14, 'ae', '#27ae60'],
        [15, 19, 't', '#a04000'], [20, 23, 'sil', '#95a5a6']
      ];
      function segOf(t) {
        for (var k = 0; k < SEGS.length; k++) {
          if (t >= SEGS[k][0] && t <= SEGS[k][1]) return SEGS[k];
        }
        return SEGS[0];
      }
      var STEPS = [
        { title: 'The frame arrives', text: 'One frame, one vector. The "ae" frame from the k-ae-t example, enters the block; the lines below are its path through the block.', barH: 34, barO: 0.35, arcs: false, bracket: false },
        { title: 'Half feed-forward boosts it', text: 'The frame gets richer on its own. Nothing mixes across time yet.', barH: 56, barO: 0.6, arcs: false, bracket: false },
        { title: 'Attention borrows from far away', text: 'The frame now carries context from across the utterance.', barH: 56, barO: 0.6, arcs: true, bracket: false },
        { title: 'Convolution sharpens the edge', text: 'Local edges get crisper. Only the close neighbors on each side are involved.', barH: 56, barO: 0.6, arcs: false, bracket: true },
        { title: 'Second half feed-forward boosts again', text: 'The second half-step contribution joins the first; each feed-forward keeps its own weights.', barH: 76, barO: 0.85, arcs: false, bracket: false },
        { title: 'Layer norm steadies it', text: 'Same shape out as in. The frame is ready for the next block.', barH: 48, barO: 0.5, arcs: false, bracket: false }
      ];
      var step = 0, playing = false, timers = [];
      var stripEl = document.getElementById('stepStrip');
      var arcsEl = document.getElementById('stepArcs');
      var bracketEl = document.getElementById('stepBracket');
      var barEl = document.getElementById('stepBar');
      var textEl = document.getElementById('stepText');
      var prevBtn = document.getElementById('stepPrev');
      var nextBtn = document.getElementById('stepNext');
      var playBtn = document.getElementById('stepPlay');
      var resetBtn = document.getElementById('stepReset');
      var dotsEl = document.getElementById('stepDots');
      var cells = [], dots = [];
      (function build() {
        var html = '', dh = '';
        for (var t = 0; t < NF; t++) {
          html += '<div class="frame-cell step-frame' + (t === PROBE ? ' probe' : '') + '" style="background:' + segOf(t)[3] + ';" title="frame ' + t + ' (' + segOf(t)[2] + ')"></div>';
        }
        stripEl.innerHTML = html;
        cells = stripEl.children;
        for (var i = 0; i < STEPS.length; i++) {
          dh += '<button type="button" class="step-dot" data-n="' + i + '" aria-label="Step ' + (i + 1) + ', ' + STEPS[i].title + '">' + (i + 1) + '</button>';
        }
        dotsEl.innerHTML = dh;
        var dd = dotsEl.children;
        for (var j = 0; j < dd.length; j++) {
          dots.push(dd[j]);
          (function (jj) {
            dd[jj].addEventListener('click', function () { stopPlay(); step = jj; render(); });
          })(j);
        }
      })();
      /* Step map: the frame arriving and the first half feed-forward use line 1; attention line 2; convolution line 3; the second half feed-forward line 4; layer norm line 5. */
      var EQMAP = [
        { lines: [-1], terms: [] },
        { lines: [0], terms: ['x'] },
        { lines: [1], terms: ['mhsa'] },
        { lines: [2], terms: ['conv'] },
        { lines: [3], terms: ['x'] },
        { lines: [4], terms: ['x'] }
      ];
function syncEq(cardId, lines, terms){
        var card = document.getElementById(cardId);
        if(!card) return;
        lines = lines || []; terms = terms || [];
        var stepped = lines.length > 0;
        card.classList.toggle('eq-stepped', stepped);
        var ls = card.querySelectorAll('.eq-line');
        for(var i = 0; i < ls.length; i++)
          ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
        var ws = card.querySelectorAll('.eq-why, .eq-why-part');
        for(var i = 0; i < ws.length; i++){
          var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
          ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
        }
        /* Height split: only the active stage's equation dropdowns stand
           in the card, heads included. A dropdown the reader or the
           marker opens stays visible through its eq-open class. */
        var drops = card.querySelectorAll('.eq-drop');
        for(var d = 0; d < drops.length; d++){
          var on = false;
          var tagged = drops[d].querySelectorAll('[data-eqline]');
          for(var t = 0; t < tagged.length; t++)
            if(lines.indexOf(parseInt(tagged[t].getAttribute('data-eqline'), 10)) >= 0) on = true;
          drops[d].classList.toggle('eq-step-on', on);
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
          var kk = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
          ts[j].classList.toggle('eqt-active',
            !!kk && terms.indexOf(kk.getAttribute('data-k')) >= 0);
        }
      }
      function render() {
        var s = STEPS[step];
        syncEq('stepEq', EQMAP[step].lines, EQMAP[step].terms);
        for (var i = 0; i < dots.length; i++) {
          dots[i].classList.toggle('active', i === step);
          if (i === step) dots[i].setAttribute('aria-current', 'step'); else dots[i].removeAttribute('aria-current');
        }
        prevBtn.disabled = (step === 0);
        nextBtn.disabled = (step === STEPS.length - 1);
        arcsEl.classList.toggle('on', s.arcs);
        bracketEl.classList.toggle('on', s.bracket);
        barEl.style.height = s.barH + '%';
        barEl.style.opacity = s.barO;
        textEl.textContent = 'Step ' + (step + 1) + ' of ' + STEPS.length + ', ' + s.title + '. ' + s.text;
      }
      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      function stopPlay() {
        playing = false;
        timers.forEach(function (t) { clearTimeout(t); });
        timers = [];
        playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play, the block modules demo');
      }
      prevBtn.addEventListener('click', function () { stopPlay(); if (step > 0) { step--; render(); } });
      nextBtn.addEventListener('click', function () { stopPlay(); if (step < STEPS.length - 1) { step++; render(); } });
      /* Play walks the six steps, one 2200ms beat each: every step's outcome
         line is text-bearing, so each beat holds a full 2000ms of reading. */
      playBtn.addEventListener('click', function () {
        if (playing) { stopPlay(); return; }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { step = STEPS.length - 1; render(); return; }
        playing = true; playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop, the block modules demo');
        step = 0; render();
        for (var i = 1; i < STEPS.length; i++) {
          (function (n) {
            later(function () {
              if (!playing) return;
              step = n; render();
            }, n * 2200);
          })(i);
        }
        later(function () { if (playing) stopPlay(); }, STEPS.length * 2200 + 400);
      });
      /* ---- Reset: stop the walk, back to step 1 ---- */
      resetBtn.addEventListener('click', function () { stopPlay(); step = 0; render(); });
      /* Walkthrough step: the ordinal is the walk step itself, clamped to
         the six steps, so seeking lands on the exact stage. */
      document.getElementById('stepDemo').wtStep = function (ordinal) {
        stopPlay();
        step = Math.max(0, Math.min(STEPS.length - 1, ordinal | 0));
        render();
      };
      render();
    })();

    (function () {
      var root = document.getElementById('cf1Static');
      if (!root) return;
      /* Static paper figure with no controls: wtStep highlights one part
         overlay at a time, bottom to top in narration order, and changes
         nothing else on the page. */
      var parts = [
        'cf1Static-half-feed-forward-first',
        'cf1Static-attention',
        'cf1Static-convolution',
        'cf1Static-half-feed-forward-second',
        'cf1Static-layernorm',
        'cf1Static-residual-lines'
      ];
      root.wtStep = function (ordinal) {
        var n = Math.max(0, Math.min(parts.length - 1, ordinal | 0));
        parts.forEach(function (id, i) {
          var el = document.getElementById(id);
          if (el) el.classList.toggle('wt-on', i === n);
        });
      };
    })();
    