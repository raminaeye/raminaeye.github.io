
  /* Walkthrough: one Dyna-Q step on the warehouse floor. Play steps through
     each step once and stops. */
  (function () {
    /* Mobile: re-stack every title/subtitle pair with real y attributes.
       The 28px line box is 32.4 units tall, so the baselines sit 34 units
       apart (title at node-center - 9, subtitle at node-center + 25). */
    if (window.matchMedia('(max-width: 480px)').matches) {
      var vpos = [
        ['wkCardT0', 59], ['wkCardS0', 93],
        ['wkCardT1', 145], ['wkCardS1', 179],
        ['wkCardT2', 231], ['wkCardS2', 265],
        ['wkCardT3', 317], ['wkCardS3', 353],
        ['wkUpdT', 431], ['wkUpdS', 465]
      ];
      vpos.forEach(function (pair) {
        var vel = document.getElementById(pair[0]);
        if (vel) vel.setAttribute('y', String(pair[1]));
      });
    }
    var playBtn = document.getElementById('dynaPlay');
    var prevBtn = document.getElementById('dynaPrev');
    var nextBtn = document.getElementById('dynaNext');
    var step = document.getElementById('dynaStep');
    var stepName = document.getElementById('dynaStepName');
    var stats = document.getElementById('dynaOutcome');
    var note = document.getElementById('dynaWalkNote');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#dynaDots .dt-dot'));
    var NS = 'http://www.w3.org/2000/svg';
    var dyn = document.getElementById('wkDyn');
    var STAGES = [
      { name: 'one real step', text: 'The robot takes one real step.',
        lines: [], terms: [] },
      { name: 'learn from the real step', text: 'The target for the move just made is the reward alone, because the move reached the dock.',
        lines: [0], terms: ['y', 'r'] },
      { name: 'update applied', text: 'The score of the move just made moves part of the way toward its target. The cell beside the dock shades in, its best-move arrow points up toward the dock, and the learn box lights.',
        lines: [2, 3], terms: ['delta', 'y', 'Q', 's', 'a', 'arrow', 'eta'] },
      { name: 'remember', text: 'The model table now remembers where this move led and what it paid.',
        lines: [4], terms: ['Model', 's', 'a', 'arrow', 'r'] },
      { name: 'recall', text: 'The robot recalls a step from a cell and move it has already tried. The recalled cell two cells back is circled, its row in the model table is picked out, and the remembered-step edge lights.',
        lines: [5], terms: ['rhat', 'snext', 'Model', 'stilde', 'atilde'] },
      { name: 'replay', text: 'The recalled cell shades in too, its best-move arrow points up, and the learn box lights again as the recalled score is nudged toward its imagined target. This replay repeats several times before the next real step.',
        lines: [6, 7], terms: ['yhat', 'rhat', 'gamma', 'max', 'Q', 'snext', 'a', 'stilde', 'atilde', 'eta', 'arrow'] },
      { name: 'next real step', text: 'The loop starts again with a real step, and more of the floor is shaded.',
        lines: [], terms: [] }
    ];
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    function cellXY(s) {
      var r = Math.floor(s / 9), c = s % 9;
      return { x: 20 + 30 * c, y: 20 + 30 * r, cx: 20 + 30 * c + 15, cy: 20 + 30 * r + 15 };
    }
    function mk(tag, attrs) {
      var e = document.createElementNS(NS, tag);
      for (var a in attrs) e.setAttribute(a, attrs[a]);
      dyn.appendChild(e); return e;
    }
    /* The maze state per stage: which cells are shaded, where the robot and
       the ghost stand, and which element is the one orange focal. */
    function drawMaze(i) {
      while (dyn.firstChild) dyn.removeChild(dyn.firstChild);
      var shaded = {};
      if (i >= 2) shaded[17] = 3;
      if (i >= 5) shaded[26] = 2;
      var s;
      for (s in shaded) {
        var c = cellXY(+s);
        var rect = mk('rect', { 'class': 'wk-sh wk-v' + shaded[s], x: c.x, y: c.y, width: 30, height: 30 });
        if ((i === 2 && +s === 17) || (i === 5 && +s === 26)) rect.setAttribute('class', 'wk-sh wk-v' + shaded[s] + ' wk-cur');
        else if (i > 2 && +s === 17) rect.setAttribute('class', 'wk-sh wk-v' + shaded[s] + ' wk-on');
        else if (i > 5 && +s === 26) rect.setAttribute('class', 'wk-sh wk-v' + shaded[s] + ' wk-on');
        /* Best-move arrow: up, toward the dock. */
        var dx = 0, dy = -1, px = 1, py = 0;
        var tip = 9, head = 7, half = 4.5, tail = 7, b = tip - head;
        var tx = c.cx + dx * tip, ty = c.cy + dy * tip, bx = c.cx + dx * b, by = c.cy + dy * b;
        mk('line', { 'class': 'wk-arr', x1: c.cx - dx * tail, y1: c.cy - dy * tail, x2: c.cx + dx * (b + 0.5), y2: c.cy + dy * (b + 0.5) });
        mk('polygon', { 'class': 'wk-head', points: tx + ',' + ty + ' ' + (bx + px * half) + ',' + (by + py * half) + ' ' + (bx - px * half) + ',' + (by - py * half) });
      }
      /* The real step's green arrow, shown only while the robot acts. */
      if (i === 0) {
        mk('line', { 'class': 'wk-movearr', x1: 275, y1: 58, x2: 275, y2: 50, 'marker-end': 'url(#wkArrG)' });
      }
      /* The ghost robot on the recalled cell, stages 4 and 5. */
      if (i >= 4 && i <= 5) {
        var g = cellXY(26);
        mk('circle', { 'class': 'wk-ghost', cx: g.cx, cy: g.cy, r: 10 });
      }
      /* The robot: beside the dock while it acts, on the dock while it
         learns, back at the start bay for the next real step. */
      var rs = (i === 0) ? 17 : (i === 6) ? 18 : 8;
      var rc = cellXY(rs);
      var robot = mk('circle', { 'class': 'wk-robot', cx: rc.cx, cy: rc.cy, r: 8 });
      if (i === 0 || i === 6) robot.setAttribute('class', 'wk-robot wk-cur');
    }
    /* The "learn from it" subtitle states step 3's outcome, so it stays
       hidden on steps 1 and 2 and appears from step 3 on. */
    function setUpdSub(i) {
      var s = el('wkUpdS');
      if (s) s.style.display = (i >= 2) ? '' : 'none';
    }
    /* The eq card's "no equation" note lives inside the card, under its
       title, with a step-specific reason, so steps 1 and 7 explain their own
       emptiness at the top instead of below a blank card. */
    function noteText(i) {
      return i === 0
        ? 'No line lights in this step: the robot just picks a move and takes it.'
        : 'No line lights in this step: the next real step has not been taken yet.';
    }
    function setNote(i) {
      if (!note) return;
      if (i === 0 || i === 6) {
        note.style.display = '';
        note.textContent = noteText(i);
      } else {
        note.style.display = 'none';
        note.textContent = '';
      }
    }
    function setNode(id, lit, isCur) {
      var n = el(id);
      if (!n) return;
      n.classList.toggle('on', lit);
      n.classList.toggle('cur', !!isCur);
    }
    function setEdge(id, lit, offMark, onMark) {
      var n = el(id);
      if (!n) return;
      n.classList.toggle('on', lit);
      n.setAttribute('marker-end', lit ? 'url(#' + onMark + ')' : 'url(#' + offMark + ')');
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
        /* Term keys are namespaced (dynaWalkEq-y-1); stages name the bare term. */
        var bare = (k || '').replace(cardId + '-', '').replace(/-\d+$/, '');
        el2.classList.toggle('eqt-active', terms.indexOf(k) !== -1 || terms.indexOf(bare) !== -1);
      });
    }
    function show(i) {
      cur = i;
      step.value = i;
      stepName.textContent = STAGES[i].name;
      drawMaze(i);
      /* The dock cell is the focal at stage 1 and stays visited after. */
      var dock = el('wkDock');
      if (dock) {
        dock.classList.toggle('wk-cur', i === 1);
        dock.classList.toggle('wk-on', i > 1);
      }
      /* The model table: the new card appears at stage 3 and is the focal
         there; the picked card is the focal at stage 4. */
      var card0 = el('wkCard0'), card1 = el('wkCard1');
      var show0 = i >= 3;
      [0, 1, 2, 3].forEach(function (j) {
        var c = el('wkCard' + j), t = el('wkCardT' + j), s = el('wkCardS' + j);
        var vis = (j === 0) ? show0 : true;
        [c, t, s].forEach(function (n) { if (n) n.style.display = vis ? '' : 'none'; });
      });
      if (card0) {
        card0.classList.toggle('cur', i === 3);
        card0.classList.toggle('on', i > 3);
      }
      if (card1) {
        card1.classList.toggle('cur', i === 4);
        card1.classList.toggle('on', i > 4);
      }
      /* The update box lights on every update step: learning, applying,
         replaying. */
      setNode('wkUpd', i === 1 || i === 2 || i === 5, false);
      /* The real step feeds the update at stages 1 and 2; the remembered
         step feeds it at stages 4 and 5. Visited edges stay lit. */
      setEdge('wkEdgeReal', i >= 1, 'wkArrG', 'wkArrD');
      setEdge('wkEdgeImag', i >= 4, 'wkArrP', 'wkArrD');
      el('wkLabReal').classList.toggle('on', i >= 1);
      el('wkLabImag').classList.toggle('on', i >= 4);
      setUpdSub(i);
      setNote(i);
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.textContent = STAGES[i].text;
      syncEq('dynaWalkEq', STAGES[i].lines, STAGES[i].terms);
      sizeWalkWrap();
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
      try { playScrollEnsure(document.getElementById('dynaWalk')); } catch (e) {}
      show(0);
      for (var j = 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, j * STEP);
      }
      timers.push(setTimeout(stop, STAGES.length * STEP));
    });
    /* Reset: stop the run and restore the walkthrough's start (stage 0, the
       robot beside the dock, step slider back to "one real step"). */
    document.getElementById('dynaReset').addEventListener('click', function () { stop(); show(0); });
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    step.addEventListener('input', function () { stop(); show(parseInt(step.value, 10)); });
    /* The walk card's terms are KaTeX spans, which site-math.js builds after
       this script runs; re-apply the highlight once typesetting is done. */
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('dynaWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    document.addEventListener('sitemath:ready', function () {
      syncEq('dynaWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    /* No-scroll-on-Play: the text regions (outcome line, step name and its
       label) reserve their tallest heights up front, so the controls never
       shift while stepping or playing. The equation wrap is sized per stage
       instead (sizeWalkWrap): it tracks the current stage's card height, so
       short stages sit above no blank space. */
    /* Per-stage wrap sizing (fixwave R2): the wrap's min-height tracks the
       card's height at the current stage, measured after that stage's lines
       and readings are lit. Called from show() on every stage change and
       from reserveDynaHeights after typesetting and on resize, so the wrap
       never holds a taller stage's height under a short card. */
    function sizeWalkWrap() {
      var card = document.getElementById('dynaWalkEq');
      var wrap = document.getElementById('dynaWalkEqWrap');
      if (card && wrap) {
        /* Height split: no reserved wrap height, so no tall empty box
           stands under a short stage or a closed dropdown. */
        wrap.style.minHeight = '';
      }
    }
    var dynaLastW = 0, dynaRT = null;
    function reserveDynaHeights() {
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
      /* Fixwave R2: the wrap sizes to the current stage's card, not the
         tallest stage's. sizeWalkWrap measures the card as this stage shows
         it and sets the wrap's min-height to that height, so a short stage
         sits above no blank space. The min-height transition on the wrap
         eases the change when a stage shrinks the card; the card itself
         defines the wrap's height when a stage grows it. The stats and
         step-name reserves above keep the controls from shifting while
         stepping or playing. */
      var card = document.getElementById('dynaWalkEq');
      if (card) card.style.minHeight = '';
      sizeWalkWrap();
    }
    window.addEventListener('resize', function () {
      if (dynaRT) clearTimeout(dynaRT);
      dynaRT = setTimeout(function () {
        if (window.innerWidth !== dynaLastW) { dynaLastW = window.innerWidth; reserveDynaHeights(); }
      }, 150);
    });
    /* KaTeX typesets after this script runs, which changes the eq card's
       heights; re-reserve once the math is rendered, and again on load as
       a backstop. */
    document.addEventListener('sitemath:ready', reserveDynaHeights);
    window.addEventListener('load', reserveDynaHeights);
    show(0);
    var wtDemo = document.getElementById('dynaWalk');
    if (wtDemo) wtDemo.wtStep = function (ordinal) { stop(); show(Math.max(0, Math.min(STAGES.length - 1, ordinal | 0))); };
  })();
  