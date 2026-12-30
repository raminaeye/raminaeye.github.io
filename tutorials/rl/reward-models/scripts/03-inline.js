
  /* Walkthrough: one ranking becomes pairs, the pairs train the scorer, and the
     scorer rates a new reply. Play steps through each step once and stops. */
  (function () {
    var playBtn = document.getElementById('rmPlay');
    var prevBtn = document.getElementById('rmPrev');
    var nextBtn = document.getElementById('rmNext');
    var stats = document.getElementById('rmOutcome');
    var note = document.getElementById('rmWalkNote');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#rmDots .dt-dot'));
    var STAGES = [
      { text: 'The moon-landing prompt and <var>K</var> replies written by the SFT model: the story, the joke, the one-line answer and the list of dates; the <var>K</var> reply boxes light up.',
        lines: [], terms: [], groups: ['rmWkG1'] },
      { text: 'A person ranks them best to worst, the story first and the list of dates last; the boxes reorder, and the story, best, carries a green check.',
        lines: [], terms: [], groups: ['rmWkG1'] },
      { text: 'Every pair from the moon-landing ranking becomes 1 training pair; lines join each pair, the winner side marked.',
        lines: [], terms: [], groups: ['rmWkG2'] },
      { text: 'All pairs of the moon-landing prompt train together as 1 batch element; the loss for that box is the average over its pairs, so each prompt counts once.',
        lines: [], terms: [], groups: ['rmWkG3'] },
      { text: 'The reward model scores both replies of each moon-landing pair; 2 bars per pair, taller and shorter, no values.',
        lines: [0], terms: ['sig', 'rw', 'rl', 'x', 'yw', 'yl'], groups: ['rmWkG4'] },
      { text: 'The loss pushes the winner\u2019s bar up and the loser\u2019s down, hardest where the dates outscore the joke. Arrows mark the mis-ordered pairs, and every bar settles at its fixed score.',
        lines: [1], terms: ['logsig', 'rw', 'rl', 'x', 'yw', 'yl'], groups: ['rmWkG4', 'rmWkG5'] },
      { text: 'After training, the reward model scores a new moon-landing reply nobody labeled; 1 new box gets a bar.',
        lines: [], terms: [], groups: ['rmWkG6'] }
    ];
    var GROUPS = ['rmWkG1', 'rmWkG2', 'rmWkG3', 'rmWkG4', 'rmWkG5', 'rmWkG6'];
    /* Card slots, left to right. Unranked: dates, one-line, joke, story.
       Ranked best to worst: story, joke, one-line, dates. */
    var SLOT_X = [10, 175, 340, 505];
    var SLOT_CX = [85, 250, 415, 580];
    var CARDS = ['story', 'joke', 'oneline', 'dates'];
    var CARD_ID = { story: 'rmWkCardStory', joke: 'rmWkCardJoke', oneline: 'rmWkCardOneline', dates: 'rmWkCardDates' };
    var UNRANKED = { dates: 0, oneline: 1, joke: 2, story: 3 };
    var RANKED = { story: 0, joke: 1, oneline: 2, dates: 3 };
    var PAIRS = [['story', 'joke'], ['story', 'oneline'], ['story', 'dates'], ['joke', 'oneline'], ['joke', 'dates'], ['oneline', 'dates']];
    /* Bar heights are score times 130. Step 5 scores: story .9, joke .6,
       one-line .45, dates .75. Corrected scores from step 6 on: story .95,
       joke .8, one-line .65, dates .4. Mis-ordered pairs are (joke, dates)
       and (one-line, dates): the loser scored higher before training. */
    var STEP5 = { story: 0.9, joke: 0.6, oneline: 0.45, dates: 0.75 };
    var FIXED = { story: 0.95, joke: 0.8, oneline: 0.65, dates: 0.4 };
    var cur = 0;
    var walkSvg = document.getElementById('rmWalkSvg');
    var walkIntro = document.getElementById('rmWalkIntro');
    var VB = ['0 0 660 150', '0 0 660 150', '0 70 660 160', '0 70 660 140', '0 230 660 200', '0 230 660 200', '0 420 660 70'];
    function el(id) { return document.getElementById(id); }
    function slotOf(name, i) { return (i === 0 ? UNRANKED : RANKED)[name]; }
    function layoutCards(i) {
      CARDS.forEach(function (name) {
        var n = el(CARD_ID[name]);
        if (n) n.setAttribute('transform', 'translate(' + SLOT_X[slotOf(name, i)] + ',84)');
      });
    }
    function drawArcs(i) {
      PAIRS.forEach(function (pair, k) {
        var w = el('rmWkArc' + k), dot = el('rmWkDot' + k);
        if (!w) return;
        var vis = (i >= 2) ? 'visible' : 'hidden';
        w.style.visibility = vis;
        if (dot) dot.style.visibility = vis;
        var wx = SLOT_CX[slotOf(pair[0], i)], lx = SLOT_CX[slotOf(pair[1], i)];
        var span = Math.abs(RANKED[pair[0]] - RANKED[pair[1]]);
        var depth = span === 3 ? 80 : (span === 2 ? 55 : 30);
        w.setAttribute('d', 'M' + wx + ',136 Q' + ((wx + lx) / 2) + ',' + (136 + depth) + ' ' + lx + ',136');
        if (dot) dot.setAttribute('cx', wx);
      });
    }
    function drawBars(i) {
      var scores = i >= 5 ? FIXED : STEP5;
      PAIRS.forEach(function (pair, k) {
        var hw = Math.round(scores[pair[0]] * 130), hl = Math.round(scores[pair[1]] * 130);
        var bw = el('rmWkBar' + k + 'w'), bl = el('rmWkBar' + k + 'l');
        if (bw) { bw.setAttribute('y', 370 - hw); bw.setAttribute('height', hw); }
        if (bl) { bl.setAttribute('y', 370 - hl); bl.setAttribute('height', hl); }
      });
    }
    function setNote(i) {
      if (!note) return;
      if (STAGES[i].lines.length === 0) {
        note.style.display = '';
        note.textContent = 'No line lights at this step';
      } else {
        note.style.display = 'none';
      }
    }
    function drawRm(i) {
      var hl = STAGES[i].groups;
      GROUPS.forEach(function (id) {
        var n = el(id);
        if (!n) return;
        n.classList.toggle('eq-hl', hl.indexOf(id) !== -1);
        n.classList.toggle('eq-dim', hl.indexOf(id) === -1);
      });
      /* Step 7 looks through a 70-unit window starting at y=420, and the bottoms of the pair labels at y=418 peek over its top edge. Hide the labels at step 7; they belong to steps 5 and 6. */
      walkSvg.querySelectorAll('#rmWkG4 text.elabel').forEach(function (t) { t.style.visibility = (i === 6) ? 'hidden' : 'visible'; });
      /* Steps 1 and 2 look through a 150-unit window starting at y=0, and the top edge of the step-4 box at y=140 peeks over its bottom edge. Hide the box at steps 1 and 2; it belongs to step 4. */
      var g3 = el('rmWkG3');
      if (g3) g3.style.visibility = (i < 2) ? 'hidden' : 'visible';
      /* The arrows are the step 6 event, so the group stays hidden until then;
         the best mark appears once the cards are ranked, from step 2 on. */
      var arrows = el('rmWkG5');
      if (arrows) arrows.style.visibility = (i >= 5) ? 'visible' : 'hidden';
      var mark = el('rmWkBestMark');
      if (mark) mark.style.visibility = (i >= 1) ? 'visible' : 'hidden';
    }
    function syncEq(cardId, lines, terms) {
      var card = document.getElementById(cardId);
      if (!card) return;
      card.querySelectorAll('.eq-line').forEach(function (el2) {
        el2.classList.toggle('eq-active', lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1);
      });
      card.querySelectorAll('.eq-why').forEach(function (el2) {
        el2.classList.toggle('eq-active', lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1);
      });
      card.querySelectorAll('.eqt').forEach(function (el2) {
        var inner = el2.querySelector('[data-k]');
        var k = inner ? inner.getAttribute('data-k') : el2.getAttribute('data-k');
        el2.classList.toggle('eqt-active', terms.indexOf(k) !== -1);
      });
    }
    function show(i) {
      cur = i;
      layoutCards(i);
      drawArcs(i);
      drawBars(i);
      drawRm(i);
      setNote(i);
      if (walkSvg) walkSvg.setAttribute('viewBox', VB[i]);
      if (walkIntro) walkIntro.style.display = (i === 0) ? '' : 'none';
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.innerHTML = STAGES[i].text;
      syncEq('rmWalkEq', STAGES[i].lines, STAGES[i].terms);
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
      try { playScrollEnsure(document.getElementById('rm-walkthrough')); } catch (e) {}
      show(0);
      for (var j = 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, j * STEP);
      }
      timers.push(setTimeout(stop, STAGES.length * STEP));
    });
    document.getElementById('rmReset').addEventListener('click', function () { stop(); show(0); });
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('rmWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var rmLastW = 0, rmRT = null;
    function reserveRmHeights() {
      var node = stats, samples = STAGES.map(function (s) { return s.text; });
      var prev = node.innerHTML, max = 0;
      node.style.minHeight = '';
      samples.forEach(function (t) { node.innerHTML = t; max = Math.max(max, node.getBoundingClientRect().height); });
      node.innerHTML = prev;
      node.style.minHeight = Math.ceil(max) + 'px';
    }
    window.addEventListener('resize', function () {
      if (rmRT) clearTimeout(rmRT);
      rmRT = setTimeout(function () {
        if (window.innerWidth !== rmLastW) { rmLastW = window.innerWidth; reserveRmHeights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveRmHeights);
    window.addEventListener('load', reserveRmHeights);
    show(0);
    var wtDemo = document.getElementById('rm-walkthrough');
    if (wtDemo) wtDemo.wtStep = function (ordinal) { stop(); show(Math.max(0, Math.min(STAGES.length - 1, ordinal | 0))); };
  })();
  