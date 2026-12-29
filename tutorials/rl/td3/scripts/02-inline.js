
  /* Walkthrough: one TD3 update on a Reacher batch. Play lights each step in turn. */
  (function () {
    /* Phone-native 360-wide panels: no runtime re-stack. */
    var playBtn = document.getElementById('td3Play');
    var prevBtn = document.getElementById('td3Prev');
    var nextBtn = document.getElementById('td3Next');
    var step = document.getElementById('td3Step');
    var stepName = document.getElementById('td3StepName');
    var stats = document.getElementById('td3Stats');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#td3Dots .dt-dot'));
    var STAGES = [
      { name: 'batch drawn', focal: 'nBatch', nodes: ['nBatch'], edges: [], labels: [],
        text: 'A random batch of stored arm steps is drawn from the replay memory.',
        lines: [], terms: [] },
      { name: 'nudge drawn', focal: 'nActorS', nodes: ['nActorS'], edges: [], labels: ['l1'],
        text: 'A small random nudge is drawn for each next torque and clipped so it stays small.',
        lines: [0], terms: ['xi', 'sig', 'c', 'n'] },
      { name: 'next torques picked', focal: 'nActorS', nodes: ['nActorS'], edges: [], labels: ['l1'],
        text: 'The slow actor picks the next torques, the nudge is added.',
        lines: [1], terms: ['tMu', 'sp', 'n', 'a2'] },
      { name: 'torques clipped', focal: 'nActorS', nodes: ['nActorS'], edges: [], labels: [],
        text: 'Each torque is kept inside -1 to 1.',
        lines: [2], terms: ['a2'] },
      { name: 'target built', focal: 'nTarget', nodes: ['nCriticsS', 'nLower', 'nTarget'], edges: ['e1', 'e2', 'e3'], labels: ['l1', 'l2', 'l3'],
        text: 'Both slow critics score those nudged torques; the lower score goes into the target with the step\'s reward.',
        lines: [3], terms: ['y', 'r', 'done', 'gamma', 'min', 'Q', 'sp', 'a2'] },
      { name: 'critics move', focal: 'nLive', nodes: ['nLive'], edges: ['e4'], labels: ['l4'],
        text: 'Both live critics move their scores toward that one shared target.',
        lines: [4], terms: ['L', 'E', 'y', 'Q'] },
      { name: 'slope reported', focal: 'e5', nodes: ['nLive', 'nActorL'], edges: ['e5'], labels: ['l5'],
        text: 'On every d-th update only, critic 1 gives the direction each of the actor\'s torques should change to raise its score.',
        lines: [5], terms: ['g1', 'gradA', 'Q'] },
      { name: 'actor moves', focal: 'nActorL', nodes: ['nActorL'], edges: [], labels: [],
        text: 'The actor\'s weights move so its torques shift that way.',
        lines: [6], terms: ['gradJ', 'J', 'g1', 'gradMu', 'mu', 'E'] },
      { name: 'slow critics blend', focal: 'nCopies', nodes: ['nLive', 'nCopies'], edges: ['e7'], labels: ['l7'],
        text: 'Both slow critics blend a small step toward the live critics.',
        lines: [7], terms: ['phiP', 'tau', 'phi'] },
      { name: 'slow actor blends', focal: 'nCopies', nodes: ['nActorL', 'nCopies'], edges: ['e6'], labels: ['l6'],
        text: 'The slow actor blends a small step toward the live actor.',
        lines: [8], terms: ['thetaP', 'tau', 'theta'] }
    ];
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    function setOn(id, lit, isCur) {
      var n = el(id);
      if (!n) return;
      n.classList.toggle('on', lit);
      n.classList.toggle('cur', !!isCur);
      if (n.classList.contains('edge')) {
        n.setAttribute('marker-end', lit ? 'url(#td3WalkArrowOn)' : 'url(#td3WalkArrow)');
      }
    }
    /* Stepped eq-card: light the lines of this stage, their readings, and
       the named terms inside the lines. */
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
      card.querySelectorAll('.eqt').forEach(function (el2) {
        var inner = el2.querySelector('[data-k]');
        var k = inner ? inner.getAttribute('data-k') : el2.getAttribute('data-k');
        el2.classList.toggle('eqt-active', terms.indexOf(k) !== -1);
      });
    }
    function show(i) {
      cur = i;
      step.value = i;
      stepName.textContent = STAGES[i].name;
      /* Exactly one orange focal per step: the current stage's focal node
         (or edge e5 at stage 6). Visited stages keep the plain blue .on
         treatment. A single pass over the union of visited stages decides
         every element, so a node shared across stages is never overwritten
         by a later, unvisited stage. */
      var litSet = {};
      for (var k = 0; k <= i; k++) {
        STAGES[k].nodes.concat(STAGES[k].edges, STAGES[k].labels).forEach(function (id) { litSet[id] = true; });
      }
      var focal = STAGES[i].focal;
      STAGES.forEach(function (st) {
        st.nodes.concat(st.edges, st.labels).forEach(function (id) { setOn(id, !!litSet[id], id === focal); });
      });
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); d.setAttribute('aria-pressed', j === i ? 'true' : 'false'); if (j === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.textContent = STAGES[i].text;
      var walkCard = document.getElementById('td3WalkEq');
      if (walkCard) walkCard.classList.toggle('at-start', i === 0);
      syncEq('td3WalkEq', STAGES[i].lines, STAGES[i].terms);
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
      try { playScrollEnsure(document.getElementById('td3Walk')); } catch (e) {}
      show(0);
      for (var j = 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, j * STEP);
      }
      timers.push(setTimeout(stop, STAGES.length * STEP));
    });
    /* Reset: stop the run and restore the walkthrough's start (stage 0, the
       batch box lit, step slider back to "batch drawn"). */
    document.getElementById('td3Reset').addEventListener('click', function () { stop(); show(0); });
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    step.addEventListener('input', function () { stop(); show(parseInt(step.value, 10)); });
    /* Walkthrough stages, one per tool segment: stages 1 to 5, stage 5
       continued, stage 6, stage 6 continued, then stages 7 to 10. */
    document.getElementById('td3Walk').wtStep = function (ordinal) {
      var table = [0, 1, 2, 3, 4, 4, 5, 5, 6, 7, 8, 9];
      var n = Math.round(Number(ordinal));
      if (!isFinite(n)) n = 0;
      n = Math.max(0, Math.min(table.length - 1, n));
      stop(); show(table[n]);
    };
    /* The walk card's terms are KaTeX spans, which site-math.js builds after
       this script runs; re-apply the highlight once typesetting is done. */
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('td3WalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    /* No-scroll-on-Play: reserve the tallest stage's height for the text
       regions up front, so the demo never changes height mid-run and Chrome
       scroll anchoring has nothing to compensate for. The inline reserve is
       cleared before measuring so a re-run (e.g. on resize) can never
       ratchet upward off its own previous value. */
    var td3LastW = 0, td3RT = null;
    function reserveTd3Heights() {
      var pairs = [
        [stats, STAGES.map(function (s) { return s.text; })],
        [stepName, STAGES.map(function (s) { return s.name; })]
      ];
      pairs.forEach(function (pair) {
        var node = pair[0], samples = pair[1], prev = node.textContent, max = 0;
        node.style.minHeight = '';
        samples.forEach(function (t) { node.textContent = t; max = Math.max(max, node.getBoundingClientRect().height); });
        node.textContent = prev;
        node.style.minHeight = Math.ceil(max) + 'px';
      });
      /* The "Step {name}" label itself wraps differently per stage ("Step "
         sharing a line with a short name vs. sitting on its own line), so the
         span reserve above is not enough: reserve the label's tallest height
         too, or .demo-controls breathes by a line at stage 4. */
      var stepLabel = stepName.parentNode, prevName = stepName.textContent, maxLabel = 0;
      stepLabel.style.minHeight = '';
      STAGES.forEach(function (s) {
        stepName.textContent = s.name;
        maxLabel = Math.max(maxLabel, stepLabel.getBoundingClientRect().height);
      });
      stepName.textContent = prevName;
      stepLabel.style.minHeight = Math.ceil(maxLabel) + 'px';
      /* The eq card shows only the active step's line or lines, so its height
         follows the step; only the step reading changes per step. */
    }
    window.addEventListener('resize', function () {
      if (td3RT) clearTimeout(td3RT);
      td3RT = setTimeout(function () {
        if (window.innerWidth !== td3LastW) { td3LastW = window.innerWidth; reserveTd3Heights(); }
      }, 150);
    });
    /* KaTeX typesets after this script runs, which changes the eq card's
       heights; re-reserve once the math is rendered, and again on load as
       a backstop. */
    document.addEventListener('sitemath:ready', reserveTd3Heights);
    window.addEventListener('load', reserveTd3Heights);
    show(0);
    td3LastW = window.innerWidth;
    reserveTd3Heights();
  })();
  