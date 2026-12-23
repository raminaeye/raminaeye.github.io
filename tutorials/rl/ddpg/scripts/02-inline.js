
  /* Tool C: actor-critic loop signal-flow diagram. Play lights each stage in turn. */
  (function () {
    /* Mobile: the phone diagram keeps the desktop diagram's labels. Four
       short forms stay, because the full words cannot fit their nodes at a
       readable size ("state" for "arm's state", "arm pose" for "angles,
       speeds, positions", "world" for "environment", "reacher" for
       "Unity Reacher"); everything else reads exactly as on desktop. */
    if (window.matchMedia('(max-width: 480px)').matches) {
      var swaps = [
        ['tState', 'state'],
        ['sState', 'arm pose'],
        ['tEnv', 'world'],
        ['sEnv', 'reacher'],
        ['tReward', 'reward'],
        ['l1', '4 torques'],
        ['l4', 'gradient flows back']
      ];
      swaps.forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) el.textContent = pair[1];
      });
      /* The critic's sub is the one label too long for its node at any
         readable size, so it wraps onto two lines: "scores" over
         "(state, action)". The first line takes the y the re-stack sets
         below; the second sits 22 units under it. */
      var scEl = document.getElementById('sCritic');
      if (scEl) scEl.innerHTML = '<tspan x="105" dy="0">scores</tspan><tspan x="105" dy="22">(state, action)</tspan>';
      /* Round 4: the "reward, next state, action" edge label sits below the
         bottom edge, in the empty gap between the critic and reward nodes,
         so no text can overlap at any font width. It runs at 20px (see the
         media query) so the full label fits the gap. The arrow is untouched. */
      var l3el = document.getElementById('l3');
      if (l3el) l3el.setAttribute('y', '268');
      /* Round 5, revised in fixwave 1: the media query above bumps node
         titles to 28px and subs to 22px, but Chromium ignores CSS `y` on
         SVG <text>, so the desktop baselines kept rendering and titles
         overlapped their subtitles at 390px. Re-stack every title/subtitle
         pair with real y attributes. Two-line nodes keep the 34-unit
         spacing (title at node-center - 9, subtitle at node-center + 25).
         The actor and critic nodes carry three lines each, so their
         baselines sit closer: actor 48/72/94, critic 218/242 with the
         second sub line 22 units under the first. Every glyph stays
         inside its 70px node box. Top-row node center y=65, bottom-row
         node center y=235. */
      var vpos = [
        ['tState', 56], ['sState', 90],
        ['tActor', 48], ['archLabel', 72], ['sActor', 94],
        ['tEnv', 56], ['sEnv', 90],
        ['tReward', 226], ['sReward', 260],
        ['tCritic', 218], ['sCritic', 242],
        /* The "4 torques" edge label's bigger line box now grazes the actor
           node's lowered "tanh output" sub; drop the label a touch so the
           metric boxes clear. It labels the edge line at y=65 from below,
           so this stays honest. */
        ['l1', 126]
      ];
      vpos.forEach(function (pair) {
        var vel = document.getElementById(pair[0]);
        if (vel) vel.setAttribute('y', String(pair[1]));
      });
    }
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
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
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
  