
  /* Walkthrough: one MuZero step, from encoding to training. Play steps
     through each step once and stops. */
  (function () {
    var playBtn = document.getElementById('muPlay');
    var prevBtn = document.getElementById('muPrev');
    var nextBtn = document.getElementById('muNext');
    var stats = document.getElementById('muOutcome');
    var note = document.getElementById('muWalkNote');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#muDots .dt-dot'));
    var STAGES = [
      { text: 'Look at the top left of the diagram, where the screens turn into a summary: the recent screens become the hidden state that planning starts from.',
        lines: [0], terms: ['h', 'theta', 's'], group: 'muWkG1' },
      { text: 'Look at the step box on the right, one row down: the dynamics function imagines one move and predicts its reward and the next hidden state.',
        lines: [1], terms: ['g', 'theta', 'r', 's', 'a'], group: 'muWkG2' },
      { text: 'Look at the read-off box below the hidden state: the prediction function reads move chances and a value off the new hidden state.',
        lines: [2], terms: ['f', 'theta', 'p', 'v', 's'], group: 'muWkG3' },
      { text: 'Look at the search fan below the read-off box: each simulation picks moves by PUCT down to a leaf, reads off the chances and value there, and the backup writes the value back up the path.',
        lines: [], terms: [], group: 'muWkG4' },
      { text: 'Look at the middle of the diagram, where the move is played for real: the real move is the one the search visited most, and the step is stored with its reward and the search policy.',
        lines: [], terms: [], group: 'muWkG5' },
      { text: 'Look at the bottom strip, real targets: the value target for a stored moment is built from real rewards and a later value.',
        lines: [3], terms: ['y', 'r', 'gamma', 'nu'], group: 'muWkG6' },
      { text: 'Look at the bottom strip, model predictions: the model unrolls along the real moves, and the loss compares the predictions at each step with the real targets.',
        lines: [4], terms: ['l', 'r', 'y', 'v', 'pi', 'p', 'cL2', 'theta'], group: 'muWkG7' }
    ];
    var GROUPS = ['muWkG1', 'muWkG2', 'muWkG3', 'muWkG4', 'muWkG5', 'muWkG6', 'muWkG7'];
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    function setNote(i) {
      if (!note) return;
      if (i === 3 || i === 4) {
        note.style.display = '';
        note.textContent = 'No line lights at this step';
      } else {
        note.style.display = 'none';
      }
    }
    function drawMu(i) {
      GROUPS.forEach(function (id, j) {
        var n = el(id);
        if (!n) return;
        n.classList.toggle('eq-hl', j === i);
        n.classList.toggle('eq-dim', j !== i);
      });
    }
    function syncEq(cardId, lines, terms) {
      var card = document.getElementById(cardId);
      if (!card) return;
      card.querySelectorAll('.eq-line').forEach(function (el2) {
        el2.classList.toggle('eq-active', lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1);
      });
      card.querySelectorAll('.eq-why, .eq-why-part').forEach(function (el2) {
        el2.classList.toggle('eq-active', lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1);
      });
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
      card.querySelectorAll('.eq-legend .eq-item').forEach(function (el2) {
        var ls = (el2.getAttribute('data-lines') || '').split(' ').map(function (x) { return parseInt(x, 10); });
        el2.classList.toggle('eq-active', ls.some(function (l) { return lines.indexOf(l) !== -1; }));
      });
      card.querySelectorAll('.eqt').forEach(function (el2) {
        var inner = el2.querySelector('[data-k]');
        var k = inner ? inner.getAttribute('data-k') : el2.getAttribute('data-k');
        el2.classList.toggle('eqt-active', terms.indexOf(k) !== -1);
      });
    }
    function show(i) {
      cur = i;
      drawMu(i);
      setNote(i);
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.textContent = STAGES[i].text;
      syncEq('muWalkEq', STAGES[i].lines, STAGES[i].terms);
    }
    var timers = [], playing = false, STEP = 3000;
    function stop() {
      timers.forEach(function (t) { clearTimeout(t); });
      timers = []; playing = false;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
    }
    playBtn.addEventListener('click', function () {
      if (playing) { stop(); return; }
      playing = true;
      playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
      try { playScrollEnsure(document.getElementById('muWalk')); } catch (e) {}
      show(0);
      for (var j = 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, j * STEP);
      }
      timers.push(setTimeout(stop, STAGES.length * STEP));
    });
    document.getElementById('muReset').addEventListener('click', function () { stop(); show(0); });
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('muWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    /* The walk card's terms are KaTeX spans, which site-math.js builds after
       this script runs; re-apply the highlight once typesetting is done. */
    document.addEventListener('sitemath:ready', function () {
      syncEq('muWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var muLastW = 0, muRT = null;
    function reserveMuHeights() {
      var node = stats, samples = STAGES.map(function (s) { return s.text; });
      var prev = node.textContent, max = 0;
      node.style.minHeight = '';
      samples.forEach(function (t) { node.textContent = t; max = Math.max(max, node.getBoundingClientRect().height); });
      node.textContent = prev;
      node.style.minHeight = Math.ceil(max) + 'px';
      /* The walkthrough card is not pinned: it follows the active step. */
    }
    window.addEventListener('resize', function () {
      if (muRT) clearTimeout(muRT);
      muRT = setTimeout(function () {
        if (window.innerWidth !== muLastW) { muLastW = window.innerWidth; reserveMuHeights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveMuHeights);
    window.addEventListener('load', reserveMuHeights);
    show(0);
    var wtDemo = document.getElementById('muWalk');
    if (wtDemo) wtDemo.wtStep = function (ordinal) { stop(); show(Math.max(0, Math.min(STAGES.length - 1, ordinal | 0))); };
  })();

  