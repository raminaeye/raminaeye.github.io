
  /* Walkthrough: one SAC update on a Reacher batch. Play lights each step in turn. */
  (function () {
    /* Mobile: re-stack every title/subtitle pair with real y attributes.
       The 28px line box is 32.4 units tall, so the baselines sit 34 units
       apart (title at node-center - 9, subtitle at node-center + 25).
       Row 1 node center y=65, row 2 center y=235, row 3 center y=405. */
    if (window.matchMedia('(max-width: 480px)').matches) {
      var vpos = [
        ['tBatch', 56], ['sBatch', 90],
        ['tActor', 56], ['sActor', 90],
        ['tCriticsS', 56], ['sCriticsS', 90],
        ['tDraw', 226], ['sDraw', 260],
        ['tTarget', 244],
        ['tLower', 226], ['sLower', 260],
        ['tLive', 396], ['sLive', 430],
        ['tActorL', 396], ['sActorL', 430],
        ['tCopies', 396], ['sCopies', 430],
        /* Edge labels: on phones l4 sits at (300, 320), right of the
           diagonal edge e4, with daylight to l3 on its right and to l6
           below it; l6 drops to 358 to clear l4 and stays above the
           row-3 nodes. */
        ['l4', 320], ['l6', 358],
        /* The static Figure 5 rebuild carries the same diagram under f4-
           prefixed ids, so it gets the same re-stack on phones. */
        ['f4-tBatch', 56], ['f4-sBatch', 90],
        ['f4-tActor', 56], ['f4-sActor', 90],
        ['f4-tCriticsS', 56], ['f4-sCriticsS', 90],
        ['f4-tDraw', 226], ['f4-sDraw', 260],
        ['f4-tTarget', 244],
        ['f4-tLower', 226], ['f4-sLower', 260],
        ['f4-tLive', 396], ['f4-sLive', 430],
        ['f4-tActorL', 396], ['f4-sActorL', 430],
        ['f4-tCopies', 396], ['f4-sCopies', 430],
        ['f4-l4', 320], ['f4-l6', 358]
      ];
      vpos.forEach(function (pair) {
        var vel = document.getElementById(pair[0]);
        if (vel) vel.setAttribute('y', String(pair[1]));
      });
      /* l6 labels the vertical edge e6 at x=105 on desktop, but at 28px its
         13 characters would cross the diagonal e4; on phones it moves to
         x=230, clear of e4 (x=169 at y=358) and of the row-3 nodes. */
      var l6el = document.getElementById('l6');
      if (l6el) l6el.setAttribute('x', '230');
      /* Same move for the static Figure 5 rebuild's label. */
      var f4l6el = document.getElementById('f4-l6');
      if (f4l6el) f4l6el.setAttribute('x', '230');
      /* l4 labels the diagonal edge e4, but at phone type size its desktop
         x puts it on top of l3; on phones it moves left to x=300. The walk
         diagram renders only 284px wide at 390px, so x=335 still left the
         two labels overlapping by about 2px; x=300 clears l3 by about 8px
         and stays clear of the diagonal on its left. */
      var l4el = document.getElementById('l4');
      if (l4el) l4el.setAttribute('x', '300');
      /* Same move for the static Figure 5 rebuild's label. */
      var f4l4el = document.getElementById('f4-l4');
      if (f4l4el) f4l4el.setAttribute('x', '300');
    }
    var playBtn = document.getElementById('sacPlay');
    var prevBtn = document.getElementById('sacPrev');
    var nextBtn = document.getElementById('sacNext');
    var step = document.getElementById('sacStep');
    var stepName = document.getElementById('sacStepName');
    var stats = document.getElementById('sacStats');
    var note = document.getElementById('sacWalkNote');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#sacDots .dt-dot'));
    var STAGES = [
      { name: 'batch drawn', focal: 'nBatch', nodes: ['nBatch'], edges: [], labels: [],
        text: 'A random batch of stored steps is drawn from the replay memory.',
        lines: [], terms: [] },
      { name: 'next torques drawn', focal: 'nActor', nodes: ['nActor'], edges: ['e0'], labels: ['l1'],
        text: 'The live actor draws next torques for each next state from its bell.',
        lines: [0], terms: ['a2', 'pi', 'sp'] },
      { name: 'lower score kept', focal: 'nLower', nodes: ['nCriticsS', 'nLower'], edges: ['e1', 'e2'], labels: ['l2'],
        text: 'Both slow critics score those torques; the lower score is kept.',
        lines: [1], terms: ['qp', 'min', 'Q', 'sp', 'a2'] },
      { name: 'surprise measured', focal: 'nTarget', nodes: ['nTarget'], edges: ['e3'], labels: ['l3'],
        text: 'How unlikely that draw was is measured; on average it is larger when the bell is wide.',
        lines: [2], terms: ['hp', 'pi', 'a2', 'sp'] },
      { name: 'target built', focal: 'nTarget', nodes: ['nTarget'], edges: [], labels: [],
        text: 'The target adds the reward, the discounted lower score and the temperature times that bonus.',
        lines: [3], terms: ['y', 'r', 'gamma', 'qp', 'alpha', 'hp'] },
      { name: 'critics move', focal: 'nLive', nodes: ['nLive'], edges: ['e4'], labels: ['l4'],
        text: 'Both live critics move their scores toward the target by shrinking the squared gap.',
        lines: [4], terms: ['L', 'E', 'Q', 's', 'a', 'y'] },
      { name: 'fresh draw made', focal: 'nDraw', nodes: ['nDraw'], edges: ['e5'], labels: ['l5'],
        text: 'The actor makes a fresh draw for the stored state, its centre plus its width times a random number.',
        lines: [5], terms: ['u', 'm', 'sig', 'xi'] },
      { name: 'draw squashed', focal: 'nDraw', nodes: ['nDraw'], edges: [], labels: [],
        text: 'The draw is squashed into the torque range.',
        lines: [6], terms: ['a', 'u'] },
      { name: 'draw scored', focal: 'nLive', nodes: ['nLive'], edges: ['e6'], labels: ['l6'],
        text: 'The lower live critic scores the squashed draw.',
        lines: [7], terms: ['q', 'min', 'Q', 'a'] },
      { name: 'actor moves', focal: 'nActorL', nodes: ['nActorL'], edges: ['e7'], labels: ['l7'],
        text: 'The actor\'s weights move to raise that score while keeping the bell from narrowing.',
        lines: [8], terms: ['L', 'E', 'alpha', 'logp', 'q'] },
      { name: 'undecidedness measured', focal: 'nDraw', nodes: ['nDraw'], edges: [], labels: [],
        text: 'How undecided the actor is on this fresh draw is measured.',
        lines: [9], terms: ['h', 'logp'] },
      { name: 'temperature nudged', focal: 'nActor', nodes: ['nActor'], edges: [], labels: [],
        text: 'The temperature is nudged up if the actor is more decided than the target entropy asks for and down if it is less; the actor\'s next update then moves its bell\'s width toward the width the target entropy asks for.',
        lines: [10], terms: ['L', 'E', 'alpha', 'h', 'Hbar'] },
      { name: 'slow critics blend', focal: 'nCopies', nodes: ['nCopies'], edges: ['e8'], labels: ['l8'],
        text: 'The slow critics blend a small step toward the live critics. Together the thirteen lines say one thing: build the target, move both critics, rebuild the draw, climb the lower critic, nudge the temperature, and blend the slow critics.',
        lines: [11], terms: ['phip', 'tau', 'phi'] }
    ];
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    function setOn(id, lit, isCur) {
      var n = el(id);
      if (!n) return;
      n.classList.toggle('on', lit);
      n.classList.toggle('cur', !!isCur);
      if (n.classList.contains('edge')) {
        n.setAttribute('marker-end', lit ? 'url(#sacWalkArrowOn)' : 'url(#sacWalkArrow)');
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
      card.querySelectorAll('.eq-why, .eq-why-part').forEach(function (el2) {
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
      /* Exactly one orange focal per step: the current stage's focal node.
         Visited stages keep the plain blue .on treatment. A single pass
         over the union of visited stages decides every element, so a node
         shared across stages is never overwritten by a later stage. */
      var litSet = {};
      for (var k = 0; k <= i; k++) {
        STAGES[k].nodes.concat(STAGES[k].edges, STAGES[k].labels).forEach(function (id) { litSet[id] = true; });
      }
      var focal = STAGES[i].focal;
      STAGES.forEach(function (st) {
        st.nodes.concat(st.edges, st.labels).forEach(function (id) { setOn(id, !!litSet[id], id === focal); });
      });
      /* Two steps light no line; the note shows on every such step, not
         only at step 1. */
      if (note) note.style.visibility = (STAGES[i].lines.length === 0) ? 'visible' : 'hidden';
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.textContent = STAGES[i].text;
      syncEq('sacWalkEq', STAGES[i].lines, STAGES[i].terms);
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
      try { playScrollEnsure(document.getElementById('sacWalk')); } catch (e) {}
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
    document.getElementById('sacReset').addEventListener('click', function () { stop(); show(0); });
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    step.addEventListener('input', function () { stop(); show(parseInt(step.value, 10)); });
    /* The walk card's terms are KaTeX spans, which site-math.js builds after
       this script runs; re-apply the highlight once typesetting is done. */
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('sacWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    /* No-scroll-on-Play: reserve the tallest stage name for the step label
       up front, so the demo controls never change height mid-run and Chrome
       scroll anchoring has nothing to compensate for. The inline reserve is
       cleared before measuring so a re-run (e.g. on resize) can never
       ratchet upward off its own previous value. The stats line keeps no
       tallest-stage reserve: the longest stage text made it stand 165 px
       tall at rest for a one-line step, so it sizes to its own text now. */
    var sacLastW = 0, sacRT = null;
    function reserveSacHeights() {
      var pairs = [
        [stepName, STAGES.map(function (s) { return s.name; })]
      ];
      pairs.forEach(function (pair) {
        var node = pair[0], samples = pair[1], prev = node.textContent, max = 0;
        node.style.minHeight = '';
        samples.forEach(function (t) { node.textContent = t; max = Math.max(max, node.getBoundingClientRect().height); });
        node.textContent = prev;
        node.style.minHeight = Math.ceil(max) + 'px';
      });
      /* The "Step {name}" label itself wraps differently per stage, so the
         span reserve above is not enough: reserve the label's tallest height
         too, or .demo-controls breathes by a line at some stages. */
      var stepLabel = stepName.parentNode, prevName = stepName.textContent, maxLabel = 0;
      stepLabel.style.minHeight = '';
      STAGES.forEach(function (s) {
        stepName.textContent = s.name;
        maxLabel = Math.max(maxLabel, stepLabel.getBoundingClientRect().height);
      });
      stepName.textContent = prevName;
      stepLabel.style.minHeight = Math.ceil(maxLabel) + 'px';
      /* The eq card sizes to the active stage (no tallest-stage reserve),
         so empty stages show a small card instead of a tall blank one.
         The stats line sizes to its own text, and the step label above
         keeps its reserve. */
    }
    window.addEventListener('resize', function () {
      if (sacRT) clearTimeout(sacRT);
      sacRT = setTimeout(function () {
        if (window.innerWidth !== sacLastW) { sacLastW = window.innerWidth; reserveSacHeights(); }
      }, 150);
    });
    /* KaTeX typesets after this script runs, which changes the eq card's
       heights; re-reserve once the math is rendered, and again on load as
       a backstop. */
    document.addEventListener('sitemath:ready', reserveSacHeights);
    window.addEventListener('load', reserveSacHeights);
    show(0);
    sacLastW = window.innerWidth;
    reserveSacHeights();
  })();
  