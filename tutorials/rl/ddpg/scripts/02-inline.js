
  /* Tool C: actor-critic loop signal-flow diagram. Play lights each stage in turn. */
  (function () {
    /* Phone-native 320 unit loop diagram. Labels are authored at final
       size and position, so no runtime restack or text swap is needed. */
    var playBtn = document.getElementById('loopPlay');
    var prevBtn = document.getElementById('loopPrev');
    var nextBtn = document.getElementById('loopNext');
    var step = document.getElementById('loopStep');
    var stepName = document.getElementById('loopStepName');
    var stats = document.getElementById('loopStats');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#loopDots .dt-dot'));
    var nudgeTag = document.getElementById('nudgeTag');
    var STAGES = [
      { name: 'actor acts', focal: 'nActor', nodes: ['nState', 'nActor'], edges: ['e0'], labels: ['l0'],
        text: 'The actor turns the arm\'s state straight into its torques, and a small random nudge is added so the arm tries something new.',
        lines: [0], terms: ['mu', 's'] },
      { name: 'arms step and store', focal: 'nEnv', nodes: ['nEnv'], edges: ['e1'], labels: ['l1'],
        text: 'All the arms take a step, and each step (state, torques, reward, next state) goes into the replay memory.',
        lines: [], terms: [] },
      { name: 'batch drawn', focal: 'nCritic', nodes: ['nEnv', 'nCritic'], edges: [], labels: [],
        text: 'A random batch of old steps is drawn from the memory, so the batch mixes old and new moves.',
        lines: [], terms: [] },
      { name: 'target built', focal: 'nCritic', nodes: ['nCritic', 'nReward'], edges: ['e2'], labels: ['l2'],
        text: 'Each step\'s target is built from its reward plus the discounted score the slow critic gives to the slow actor\'s next torques.',
        lines: [1], terms: ['y', 'r', 'tQ', 'tMu'] },
      { name: 'critic moves', focal: 'nCritic', nodes: ['nCritic'], edges: ['e3'], labels: ['l3'],
        text: 'The critic\'s scores for the stored torques move toward those targets.',
        lines: [2], terms: ['y', 'Q'] },
      { name: 'slope reported', focal: 'e4', nodes: [], edges: ['e4'], labels: ['l4'],
        text: 'The critic reports which way each of the actor\'s torques should change to raise the score.',
        lines: [3], terms: ['g'] },
      { name: 'actor moves', focal: 'nActor', nodes: ['nActor'], edges: ['e4'], labels: ['l4'],
        text: 'The actor\'s weights move so its torques shift that way.',
        lines: [4], terms: ['gradJ', 'g', 'gradMu'] }
    ];
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    function setOn(id, lit, isCur) {
      var n = el(id);
      if (!n) return;
      n.classList.toggle('on', lit);
      n.classList.toggle('cur', !!isCur);
      if (n.classList.contains('edge')) {
        n.setAttribute('marker-end', lit ? 'url(#loopArrowOn)' : 'url(#loopArrow)');
      }
    }
    /* Stepped eq-card: light the lines of this stage, their readings, the
       legend items that name them, and the named terms inside the lines. */
    function syncEq(cardId, lines, terms) {
      var card = document.getElementById(cardId);
      if (!card) return;
      card.querySelectorAll('.eq-line').forEach(function (el2) {
        el2.classList.toggle('eq-active', lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1);
      });
      card.querySelectorAll('.eq-why').forEach(function (el2) {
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
      step.value = i;
      stepName.textContent = STAGES[i].name;
      /* Exactly one orange focal per stage: the current stage's focal
         element. A node shared across stages (nActor, nCritic, nEnv, e4)
         is lit if any stage at or before this one names it, and focal
         only if it is this stage's focal. Each element's final state is
         computed first and applied once, so a later stage's mention can
         never clear the current stage's focal or its lit state. */
      var litIds = {}, focal = STAGES[i].focal, k;
      for (k = 0; k <= i; k++) {
        STAGES[k].nodes.forEach(function (id) { litIds[id] = true; });
        STAGES[k].edges.forEach(function (id) { litIds[id] = true; });
        STAGES[k].labels.forEach(function (id) { litIds[id] = true; });
      }
      for (k = 0; k < STAGES.length; k++) {
        STAGES[k].nodes.forEach(function (id) { setOn(id, !!litIds[id], id === focal); });
        STAGES[k].edges.forEach(function (id) { setOn(id, !!litIds[id], id === focal); });
        STAGES[k].labels.forEach(function (id) { setOn(id, !!litIds[id], id === focal); });
      }
      if (nudgeTag) nudgeTag.style.display = (i === 0) ? '' : 'none';
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); d.setAttribute('aria-pressed', j === i ? 'true' : 'false'); if (j === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.textContent = STAGES[i].text;
      syncEq('ddpgWalkEq', STAGES[i].lines, STAGES[i].terms);
    }
    var timers = [], playing = false, STEP = 3100;
    function stop() {
      timers.forEach(function (t) { clearTimeout(t); });
      timers = []; playing = false;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
    }
    playBtn.addEventListener('click', function () {
      if (playing) { stop(); return; }
      playing = true;
      playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
      try { playScrollEnsure(document.getElementById('loopDemo')); } catch (e) {}
      show(0);
      for (var j = 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, j * STEP);
      }
      timers.push(setTimeout(stop, STAGES.length * STEP));
    });
    /* Reset: stop the run and restore the loop's start (stage 0, the state box
       lit, step slider back to "actor acts"). */
    document.getElementById('loopReset').addEventListener('click', function () { stop(); show(0); });
    /* Walkthrough stage hook. Ordinal 0 to 6 shows that stage directly. */
    document.getElementById('loopDemo').wtStep = function (ordinal) { var n = Math.round(Number(ordinal)); if (!isFinite(n)) n = 0; stop(); show(Math.max(0, Math.min(STAGES.length - 1, n))); };
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    step.addEventListener('input', function () { stop(); show(parseInt(step.value, 10)); });
    /* The walk card's terms are KaTeX spans, which site-math.js builds after
       this script runs; re-apply the highlight once typesetting is done. */
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('ddpgWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    /* That re-apply still runs before site-math.js renders: this script
       runs during parsing, while site-math.js only renders once its
       dynamically loaded KaTeX scripts arrive. Re-apply again when
       typesetting is actually done, so the load state matches Reset. */
    document.addEventListener('sitemath:ready', function () {
      syncEq('ddpgWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    /* No-scroll-on-Play: reserve the tallest stage's height for the text
       regions up front, so the demo never changes height mid-run and Chrome
       scroll anchoring has nothing to compensate for. The inline reserve is
       cleared before measuring so a re-run (e.g. on resize) can never
       ratchet upward off its own previous value. */
    var loopLastW = 0, loopRT = null;
    function reserveLoopHeights() {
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
    }
    window.addEventListener('resize', function () {
      if (loopRT) clearTimeout(loopRT);
      loopRT = setTimeout(function () {
        if (window.innerWidth !== loopLastW) { loopLastW = window.innerWidth; reserveLoopHeights(); }
      }, 150);
    });
    show(0);
    loopLastW = window.innerWidth;
    reserveLoopHeights();
  })();
  