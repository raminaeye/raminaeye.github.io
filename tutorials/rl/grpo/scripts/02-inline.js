
  /* Walkthrough: one GRPO iteration on a batch of questions. A batch is
     taken, the old policy writes K answers, each answer is rewarded, the
     group average and spread give each answer its advantage arrow, the
     ratio is taken for each token, every token gets its clipped update
     with the KL penalty, and the next batch follows. All eight
     boxes stay visible at full opacity; the step in focus is highlighted.
     Play steps through once and stops. */
  (function () {
    var playBtn = document.getElementById('grpoWalkPlay');
    var pauseBtn = document.getElementById('grpoWalkPause');
    var stepBtn = document.getElementById('grpoWalkStep');
    var stats = document.getElementById('grpoWalkOutcome');
    var note = document.getElementById('grpoWalkNote');
    var what = document.getElementById('grpoWalkEqWhat');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#grpoWalkDots .dt-dot'));
    var STAGES = [
      { text: 'Start with a batch of questions, the muffin question among them, and copy the policy as the old policy, the frozen snapshot that writes this batch\u2019s answers.',
        lines: [], terms: [], groups: ['grpoWkG1'], what: '', note: '' },
      { text: 'For the muffin question, the old policy writes <var>\\(K\\)</var> answers; <var>\\(K\\)</var> answer cards fan out.',
        lines: [], terms: [], groups: ['grpoWkG2'], what: '', note: '' },
      { text: 'Reward each muffin answer, with a reward model or a checker that marks the final answer right or wrong. A checker is a program that checks the final answer. Each card gets a tick, cross or score bar.',
        lines: [], terms: [], groups: ['grpoWkG3'], what: '', note: '' },
      { text: 'The muffin group\u2019s average, and how far apart the group\u2019s scores are, their standard deviation. A horizontal line marks the average, and a faint band shows the standard deviation.',
        lines: [], terms: [], groups: ['grpoWkG4'], what: '', note: '' },
      { text: 'Each muffin answer gets an up arrow above the line or a down arrow below it, sized by its distance from the line divided by the standard deviation. Every token of an answer shares its arrow, which is outcome supervision.',
        lines: [0, 1], terms: ['A', 'r', 'y'], groups: ['grpoWkG5'],
        what: 'The group advantage: training without a critic needs some other bar to score answers against, and the group itself can set it. A math tutor marking several answers to 1 question against each other, rather than against a grading rubric, faces the same job.',
        note: '' },
      { text: 'For each token, the ratio compares the chance the policy gives it now with the chance the old policy gave it when it wrote the answers.',
        lines: [2], terms: ['rho', 'pi', 'y', 'x'], groups: ['grpoWkG6'],
        what: 'The token ratio: each update reuses the answers the old policy wrote, so training needs a number that says how far each token’s chance has already moved since those answers were written. A teacher who re-grades the same homework after a lesson wants to know how much each grade has moved since the first grading.',
        note: '' },
      { text: 'Each token of a muffin answer gets its clipped update, with the KL penalty to the reference model in the objective. Every arrow is drawn at full length, the dashed box holds the clip edges, and an arrow pulls back toward the reference.',
        lines: [3, 4, 5], terms: ['rho', 'A', 'eps', 'beta', 'kl', 'pi', 'ref'], groups: ['grpoWkG7'],
        what: 'The GRPO objective: without a critic, the group comparison has to do the critic’s job inside the update itself, while the update still stays small and stays close to where the model started. A coach who scores players against each other, pushes the good plays, and keeps the team playing its own game does all 3 at once.',
        note: '' },
      { text: 'Then the next batch. DeepSeekMath makes <var class="num">\\(1\\)</var> update per sampled batch. Groups that are all right or all wrong get <var class="num">\\(0\\)</var> arrows: every answer got the same reward, so nothing is pushed.',
        lines: [], terms: [], groups: ['grpoWkG8'], what: '', note: '' }
    ];
    var GROUPS = ['grpoWkG1', 'grpoWkG2', 'grpoWkG3', 'grpoWkG4', 'grpoWkG5', 'grpoWkG6', 'grpoWkG7', 'grpoWkG8'];
    var cur = 0;
    var grpoCardHeights = [];
    function el(id) { return document.getElementById(id); }
    var walkWrap = document.getElementById('grpoWalkEqWrap');
    var walkCard = document.getElementById('grpoWalkEq');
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
    function drawGrpo(i) {
      var hl = STAGES[i].groups;
      GROUPS.forEach(function (id) {
        var n = el(id);
        if (!n) return;
        n.classList.toggle('eq-hl', hl.indexOf(id) !== -1);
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
      drawGrpo(i);
      setNote(i);
      applyGrpoReserve(i);
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
      stepBtn.disabled = (i === STAGES.length - 1);
      stats.innerHTML = STAGES[i].text;
      typesetOutcome();
      syncEq('grpoWalkEq', STAGES[i].lines, STAGES[i].terms);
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
      try { playScrollEnsure(document.getElementById('grpo-walkthrough')); } catch (e) {}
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
    document.getElementById('grpoWalkReset').addEventListener('click', function () { stop(); show(0); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('grpoWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var grpoLastW = 0, grpoRT = null;
    /* Exact-fit reserve: the wrap holds the current step's card height, not
       the tallest card over all steps, so the demo height on eq steps
       reflects the actual card content for that step. */
    function applyGrpoReserve(i) {
      var wrap = document.getElementById('grpoWalkEqWrap');
      if (wrap) wrap.style.minHeight = (grpoCardHeights[i] ? Math.ceil(grpoCardHeights[i]) + 'px' : '0px');
    }
    function reserveGrpoHeights() {
      var card = document.getElementById('grpoWalkEq');
      var wrap = document.getElementById('grpoWalkEqWrap');
      if (card && wrap) {
        card.style.minHeight = '';
        wrap.style.minHeight = '';
        grpoCardHeights = [];
        STAGES.forEach(function (s, si) {
          if (!s.lines.length) { grpoCardHeights[si] = 0; return; }
          syncEq('grpoWalkEq', s.lines, s.terms);
          setNote(si);
          grpoCardHeights[si] = card.getBoundingClientRect().height;
        });
        syncEq('grpoWalkEq', STAGES[cur].lines, STAGES[cur].terms);
        setNote(cur);
        applyGrpoReserve(cur);
      }
    }
    window.addEventListener('resize', function () {
      if (grpoRT) clearTimeout(grpoRT);
      grpoRT = setTimeout(function () {
        if (window.innerWidth !== grpoLastW) { grpoLastW = window.innerWidth; reserveGrpoHeights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveGrpoHeights);
    window.addEventListener('load', reserveGrpoHeights);
    show(0);
    var wtWalk = document.getElementById('grpo-walkthrough');
    if (wtWalk) wtWalk.wtStep = function (ordinal) { stop(); show(Math.max(0, Math.min(STAGES.length - 1, ordinal | 0))); };
  })();

/* Figure 7: reward spread moves the reward dots, widens the spread
   band, and recomputes every normalized advantage bar. */
(function () {
  var slider = document.getElementById('fig7Spread');
  if (!slider) return;
  var offsets = [-0.9,-0.6,-0.3,-0.1,0.2,0.45,0.8,1.1];
  var jitter = [-9,9,-5,5,-9,9,-5,5];
  function draw() {
    var s = +slider.value, r = [], i, mean = 0;
    for (i = 0; i < 8; i++) {
      r.push(Math.min(1, Math.max(0, 0.5 + s * offsets[i])));
      mean += r[i] / 8;
    }
    var varSum = 0;
    for (i = 0; i < 8; i++) varSum += (r[i] - mean) * (r[i] - mean) / 8;
    var sd = Math.sqrt(varSum), strongest = 0;
    for (i = 0; i < 8; i++) {
      var cx = 190 + r[i] * 188;
      var card = document.getElementById('f7-card-' + i);
      var h = 14 + r[i] * 34;
      card.setAttribute('y', (82 + 56 - h).toFixed(1));
      card.setAttribute('height', h.toFixed(1));
      document.getElementById('f7-reward-' + i).setAttribute('cx', cx.toFixed(1));
      document.getElementById('f7-mean-dot-' + i).setAttribute('cx', cx.toFixed(1));
      var adv = (r[i] - mean) / sd;
      if (adv > strongest) strongest = adv;
      var bar = document.getElementById('f7-adv-' + i);
      var w = Math.abs(adv) * 52;
      bar.setAttribute('x', (adv >= 0 ? 284 : 284 - w).toFixed(1));
      bar.setAttribute('width', w.toFixed(1));
      bar.setAttribute('fill', adv >= 0 ? 'var(--fig-teal)' : 'var(--fig-rose)');
    }
    var band = document.getElementById('f7-band');
    band.setAttribute('x', (190 + (mean - sd) * 188).toFixed(1));
    band.setAttribute('width', (2 * sd * 188).toFixed(1));
    var line = document.getElementById('f7-mean-line');
    line.setAttribute('x1', (190 + mean * 188).toFixed(1));
    line.setAttribute('x2', (190 + mean * 188).toFixed(1));
    document.getElementById('f7-mean-val').textContent = 'mean ' + mean.toFixed(2);
    document.getElementById('fig7SpreadVal').textContent = s.toFixed(2);
    document.getElementById('fig7Readout').textContent =
      'Reward spread ' + s.toFixed(2) + ', group mean ' + mean.toFixed(2) +
      ', spread ' + sd.toFixed(2) + ', largest push ' + strongest.toFixed(2) + '.';
  }
  slider.addEventListener('input', draw);
  draw();
})();
