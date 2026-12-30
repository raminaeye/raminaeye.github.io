
  /* Walkthrough: one training step on a preference pair. A post and two
     summaries go through the policy and the frozen reference, their implicit
     rewards give a margin, and the gradient pushes the chosen summary up and
     the rejected one down, scaled by the weight. All seven boxes stay
     visible; the step in focus is highlighted and the rest dim. Play steps
     through once and stops. */
  (function () {
    var playBtn = document.getElementById('dpoWalkPlay');
    var pauseBtn = document.getElementById('dpoWalkPause');
    var stepBtn = document.getElementById('dpoWalkStep');
    var stats = document.getElementById('dpoWalkOutcome');
    var note = document.getElementById('dpoWalkNote');
    var what = document.getElementById('dpoWalkEqWhat');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#dpoWalkDots .dt-dot'));
    var STAGES = [
      { text: 'One preference pair from a fixed dataset: the roommate post, with Summary 1 chosen and Summary 2 rejected.',
        lines: [], terms: [], groups: ['dpoWkG1'], what: '', note: '' },
      { text: 'The policy computes the log-probability of each summary of the roommate post, the sum of its tokens\u2019 log-probabilities. A reply\u2019s log-probability is the sum of its tokens\u2019 log-probabilities. Two bars show them, Summary 1\u2019s and Summary 2\u2019s.',
        lines: [], terms: [], groups: ['dpoWkG2'], what: '', note: '' },
      { text: 'The frozen reference holds the same two log-probabilities for Summary 1 and Summary 2. Two grey bars show them.',
        lines: [], terms: [], groups: ['dpoWkG3'], what: '', note: '' },
      { text: 'The implicit reward of Summary 1 and of Summary 2 is β times the policy log-probability minus the reference log-probability. Two arrows show them.',
        lines: [0], terms: ['rhat', 'beta', 'pi', 'ref', 'x', 'y'], groups: ['dpoWkG4'],
        what: 'Equation 3. The reward read off the policy.',
        note: 'From the Equation 3 card in \'From the KL objective to a loss that compares pairs\'.' },
      { text: 'The margin is Summary 1\u2019s implicit reward minus Summary 2\u2019s, drawn as a margin bar that points toward the summary ahead. If it points the wrong way, the weight is large.',
        lines: [1], terms: ['sig', 'rhat', 'x', 'yw', 'yl'], groups: ['dpoWkG5'],
        what: 'Equation 4. The DPO loss.',
        note: 'From the Equation 4 card in \'From the KL objective to a loss that compares pairs\'.' },
      { text: 'The gradient raises Summary 1\u2019s log-probability and lowers Summary 2\u2019s, scaled by the weight. The arrows are thick while Summary 2 is ahead, and thin once Summary 1 is well ahead.',
        lines: [2], terms: ['sig', 'rhat', 'x', 'yw', 'yl'], groups: ['dpoWkG6'],
        what: 'Equation 5. The gradient weight.',
        note: 'From the Equation 5 card in \'From the KL objective to a loss that compares pairs\'.' },
      { text: 'Next pair from the fixed set. No sampling, no reward model, no critic.',
        lines: [], terms: [], groups: ['dpoWkG7'], what: '', note: '' }
    ];
    var GROUPS = ['dpoWkG1', 'dpoWkG2', 'dpoWkG3', 'dpoWkG4', 'dpoWkG5', 'dpoWkG6', 'dpoWkG7'];
    var cur = 0;
    var dpoMaxCard = 0;
    function el(id) { return document.getElementById(id); }
    var walkWrap = document.getElementById('dpoWalkEqWrap');
    var walkCard = document.getElementById('dpoWalkEq');
    function setNote(i) {
      if (!note) return;
      if (STAGES[i].note) {
        note.style.display = '';
        note.textContent = STAGES[i].note;
      } else {
        note.style.display = 'none';
        note.textContent = '';
      }
      if (what) what.textContent = STAGES[i].what;
      /* The eq card hides on steps that show no equation lines, so no
         placeholder text ever reaches the reader. The wrapper reserves
         height only on steps that show the card, so the demo ends after
         the outcome on the other steps. */
      if (walkCard) walkCard.style.display = STAGES[i].lines.length ? '' : 'none';
    }
    function drawDpo(i) {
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
        var on = lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1;
        el2.classList.toggle('eq-active', on);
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
    function typesetOutcome() {
      try {
        if (window.siteMath && siteMath.typeset) siteMath.typeset(stats);
      } catch (e) {}
    }
    function show(i) {
      cur = i;
      drawDpo(i);
      setNote(i);
      if (walkWrap) walkWrap.style.minHeight = STAGES[i].lines.length && dpoMaxCard ? Math.ceil(dpoMaxCard) + 'px' : '0px';
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
      stepBtn.disabled = (i === STAGES.length - 1);
      stats.innerHTML = STAGES[i].text;
      typesetOutcome();
      syncEq('dpoWalkEq', STAGES[i].lines, STAGES[i].terms);
    }
    var timers = [], playing = false, paused = false, STEP = 3000;
    function clearTimers() {
      timers.forEach(function (t) { clearTimeout(t); });
      timers = [];
    }
    function stop() {
      clearTimers();
      playing = false; paused = false;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
      pauseBtn.disabled = true;
    }
    function scheduleFrom(from) {
      for (var j = from + 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, (j - from) * STEP);
      }
      timers.push(setTimeout(stop, (STAGES.length - from) * STEP));
    }
    function startRun() {
      playing = true; paused = false;
      playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
      pauseBtn.disabled = false;
      try { playScrollEnsure(document.getElementById('dpo-walkthrough')); } catch (e) {}
      show(0);
      scheduleFrom(0);
    }
    playBtn.addEventListener('click', function () {
      if (playing) { stop(); return; }
      if (paused) {
        playing = true; paused = false;
        playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
        pauseBtn.disabled = false;
        scheduleFrom(cur);
        return;
      }
      startRun();
    });
    pauseBtn.addEventListener('click', function () {
      if (!playing) return;
      clearTimers();
      playing = false; paused = true;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
      pauseBtn.disabled = true;
    });
    stepBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    document.getElementById('dpoWalkReset').addEventListener('click', function () { stop(); show(0); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('dpoWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var dpoLastW = 0, dpoRT = null;
    function reserveDpoHeights() {
      var node = stats, samples = STAGES.map(function (s) { return s.text; });
      var prev = node.innerHTML, max = 0;
      node.style.minHeight = '';
      samples.forEach(function (t) {
        node.innerHTML = t;
        try { if (window.siteMath && siteMath.typeset) siteMath.typeset(node); } catch (e) {}
        max = Math.max(max, node.getBoundingClientRect().height);
      });
      node.innerHTML = prev;
      try { if (window.siteMath && siteMath.typeset) siteMath.typeset(node); } catch (e) {}
      node.style.minHeight = Math.ceil(max) + 'px';
      var card = document.getElementById('dpoWalkEq');
      var wrap = document.getElementById('dpoWalkEqWrap');
      if (card && wrap) {
        card.style.minHeight = '';
        wrap.style.minHeight = '';
        var maxCard = 0;
        STAGES.forEach(function (s, si) {
          if (!s.lines.length) return;
          syncEq('dpoWalkEq', s.lines, s.terms);
          setNote(si);
          maxCard = Math.max(maxCard, card.getBoundingClientRect().height);
        });
        syncEq('dpoWalkEq', STAGES[cur].lines, STAGES[cur].terms);
        setNote(cur);
        dpoMaxCard = maxCard;
        wrap.style.minHeight = STAGES[cur].lines.length ? Math.ceil(maxCard) + 'px' : '0px';
      }
    }
    window.addEventListener('resize', function () {
      if (dpoRT) clearTimeout(dpoRT);
      dpoRT = setTimeout(function () {
        if (window.innerWidth !== dpoLastW) { dpoLastW = window.innerWidth; reserveDpoHeights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveDpoHeights);
    window.addEventListener('load', reserveDpoHeights);
    show(0);
    var wtWalk = document.getElementById('dpo-walkthrough');
    if (wtWalk) wtWalk.wtStep = function (ordinal) { stop(); show(Math.max(0, Math.min(STAGES.length - 1, ordinal | 0))); };
  })();

/* Figure 4: the log-probability gap slider moves the policy bars, the
   implicit reward bars, the margin bar, and the push weight marker.
   Beta stays fixed at 0.50, so margin = 0.50 * gap and the push
   weight is the sigmoid of minus the margin. */
(function () {
  var slider = document.getElementById('dpoF4Gap');
  if (!slider) return;
  var BETA = 0.5;
  function lx(v) { return 168 + (v + 3) / 3 * 176; }
  function rx(v) { return 266 + v * 104; }
  function cx(v) { return 176 + (v + 2) / 4 * 192; }
  function cy(p) { return 462 - p * 40; }
  function bar(id, x0, x1) {
    var el = document.getElementById(id);
    el.setAttribute('x', Math.min(x0, x1).toFixed(1));
    el.setAttribute('width', Math.max(Math.abs(x1 - x0), 1).toFixed(1));
  }
  function signed(v) { return (v >= 0 ? '+' : '') + v.toFixed(2); }
  function draw() {
    var g = +slider.value;
    var polW = -1.2 + g / 2, polL = -1.4 - g / 2;
    var rewW = BETA * g / 2, rewL = -BETA * g / 2;
    var margin = BETA * g;
    var push = 1 / (1 + Math.exp(margin));
    bar('dpoF4-pol-w', 168, lx(polW));
    bar('dpoF4-pol-l', 168, lx(polL));
    document.getElementById('dpoF4-pol-w-val').textContent = polW.toFixed(1);
    document.getElementById('dpoF4-pol-l-val').textContent = polL.toFixed(1);
    bar('dpoF4-rew-w', rx(0), rx(rewW));
    bar('dpoF4-rew-l', rx(0), rx(rewL));
    document.getElementById('dpoF4-rew-w-val').textContent = signed(rewW);
    document.getElementById('dpoF4-rew-l-val').textContent = signed(rewL);
    bar('dpoF4-margin', rx(0), rx(margin));
    document.getElementById('dpoF4-margin-val').textContent = signed(margin);
    var dot = document.getElementById('dpoF4-push-dot');
    dot.setAttribute('cx', cx(g).toFixed(1));
    dot.setAttribute('cy', cy(push).toFixed(1));
    var line = document.getElementById('dpoF4-push-line');
    line.setAttribute('x1', cx(g).toFixed(1));
    line.setAttribute('x2', cx(g).toFixed(1));
    line.setAttribute('y1', cy(push).toFixed(1));
    document.getElementById('dpoF4-push-val').textContent = push.toFixed(2);
    document.getElementById('dpoF4GapVal').textContent = g.toFixed(2);
    document.getElementById('dpoF4Readout').textContent =
      'Log-probability gap ' + g.toFixed(2) + ', beta fixed 0.50, margin ' +
      margin.toFixed(2) + ', push weight ' + push.toFixed(2) +
      '. Illustrative units.';
  }
  slider.addEventListener('input', draw);
  draw();
})();
