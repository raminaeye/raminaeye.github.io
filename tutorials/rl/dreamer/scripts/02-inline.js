
  /* Walkthrough: one Dreamer cycle, from real frames to imagined rollouts and back. Play steps
     through each step once and stops. */
  (function () {
    var playBtn = document.getElementById('drPlay');
    var prevBtn = document.getElementById('drPrev');
    var nextBtn = document.getElementById('drNext');
    var stats = document.getElementById('drOutcome');
    var note = document.getElementById('drWalkNote');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#drDots .dt-dot'));
    var STAGES = [
      { text: 'The world model trains on stored real sequences, learning to rebuild each frame and predict each reward.',
        lines: [0], terms: ['J', 's', 'o', 'r', 'beta', 'q'], groups: ['drWkG1', 'drWkG2'] },
      { text: 'The hidden states of those real moments become the starting points of imagination.',
        lines: [1], terms: ['q', 's', 'a'], groups: ['drWkG3'] },
      { text: 'At each imagined step the actor picks torques, the transition line guesses the next hidden state and the reward line predicts its reward.',
        lines: [2], terms: ['a', 'pi', 's'], groups: ['drWkG4'] },
      { text: 'Working back from the critic\u2019s value at the end, every imagined state gets its lambda-return.',
        lines: [3], terms: ['vlam', 'r', 'gamma', 'lam', 'v', 's'], groups: ['drWkG6'] },
      { text: 'The actor changes its torques to raise those returns.',
        lines: [4], terms: ['theta', 'vlam', 's'], groups: ['drWkG5'] },
      { text: 'The critic moves its guesses toward those returns.',
        lines: [5], terms: ['phi', 'v', 'vlam', 's'], groups: ['drWkG6'] },
      { text: 'The walker plays one real episode with exploration noise, and it is stored for the next round.',
        lines: [], terms: [], groups: ['drWkG1'] }
    ];
    var GROUPS = ['drWkG1', 'drWkG2', 'drWkG3', 'drWkG4', 'drWkG5', 'drWkG6'];
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    function setNote(i) {
      if (!note) return;
      if (i === 6) {
        note.style.display = '';
        note.textContent = 'No equation line is highlighted at this step: the walker plays for real, so no equation is in view.';
      } else {
        note.style.display = 'none';
      }
    }
    function drawDr(i) {
      var hl = STAGES[i].groups;
      GROUPS.forEach(function (id) {
        var n = el(id);
        if (!n) return;
        n.classList.toggle('eq-hl', hl.indexOf(id) !== -1);
        n.classList.toggle('eq-dim', hl.indexOf(id) === -1);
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
      /* Height split: only the active stage equation dropdowns stand in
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
      drawDr(i);
      setNote(i);
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.textContent = STAGES[i].text;
      syncEq('drWalkEq', STAGES[i].lines, STAGES[i].terms);
      var wrap = document.getElementById('drWalkEqWrap');
      var card = document.getElementById('drWalkEq');
      if (wrap && card) {
        /* Height split: no reserved wrap height, so no tall empty box
           stands under a short stage or a closed dropdown. */
        wrap.style.minHeight = '';
      }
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
      try { playScrollEnsure(document.getElementById('drWalk')); } catch (e) {}
      show(0);
      for (var j = 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, j * STEP);
      }
      timers.push(setTimeout(stop, STAGES.length * STEP));
    });
    document.getElementById('drReset').addEventListener('click', function () { stop(); show(0); });
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('drWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var drLastW = 0, drRT = null, drWalkMax = 0;
    function reserveDrHeights() {
      var node = stats, samples = STAGES.map(function (s) { return s.text; });
      var prev = node.textContent, max = 0;
      node.style.minHeight = '';
      samples.forEach(function (t) { node.textContent = t; max = Math.max(max, node.getBoundingClientRect().height); });
      node.textContent = prev;
      node.style.minHeight = Math.ceil(max) + 'px';
      var card = document.getElementById('drWalkEq');
      var wrap = document.getElementById('drWalkEqWrap');
      if (card && wrap) {
        /* Height split: the card sizes to the active stage. Reserving
           the tallest stage left a tall empty box at the other stages
           and at the note-only last step. */
        card.style.minHeight = '';
        wrap.style.minHeight = '';
        syncEq('drWalkEq', STAGES[cur].lines, STAGES[cur].terms);
        setNote(cur);
      }
    }
    window.addEventListener('resize', function () {
      if (drRT) clearTimeout(drRT);
      drRT = setTimeout(function () {
        if (window.innerWidth !== drLastW) { drLastW = window.innerWidth; reserveDrHeights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveDrHeights);
    window.addEventListener('load', reserveDrHeights);
    show(0);
    var wtDemo = document.getElementById('drWalk');
    if (wtDemo) wtDemo.wtStep = function (ordinal) { stop(); show(Math.max(0, Math.min(STAGES.length - 1, ordinal | 0))); };
  })();

  