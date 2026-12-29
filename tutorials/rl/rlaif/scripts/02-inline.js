
  /* Walkthrough: from a post and two summaries to an RL update. A Reddit post
     and two summaries go to the AI labeler, its probabilities become one soft
     label over both orders, a reward model trains on those labels, and RL
     trains the SFT model with a value model alongside. All eleven boxes stay
     visible; the step in focus is highlighted and the rest stay at full opacity. Play steps
     through once and stops. */
  (function () {
    var playBtn = document.getElementById('rlaifWalkPlay');
    var pauseBtn = document.getElementById('rlaifWalkPause');
    var prevBtn = document.getElementById('rlaifWalkPrev');
    var nextBtn = document.getElementById('rlaifWalkNext');
    var stats = document.getElementById('rlaifWalkOutcome');
    var note = document.getElementById('rlaifWalkNote');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#rlaifWalkDots .dt-dot'));
    var STAGES = [
      { text: 'The cat laptop post and two candidate summaries written by the SFT model, the model RL will start from.',
        lines: [], terms: [], groups: ['rlaifWkG1'] },
      { text: '<a href="constitutional-ai.html#cot-labels">Chain of thought</a> is the reasoning text a model writes before its final answer. Give the AI labeler instructions, the cat laptop post and its two summaries, and for the main summary labels ask it to explain its reasoning first.',
        lines: [], terms: [], groups: ['rlaifWkG2'] },
      { text: 'Read the AI labeler\u2019s probabilities of "1" and "2" with Summary 1 first for the cat laptop summaries.',
        lines: [0], terms: ['p1', 'pai', 'x', 'y1', 'y2'], groups: ['rlaifWkG3'] },
      { text: 'Swap the order of the two summaries and ask again.',
        lines: [], terms: [], groups: ['rlaifWkG4'] },
      { text: 'Average the two soft labels for the cat laptop pair; the position bias cancels.',
        lines: [0, 1], terms: ['p1', 'pai', 'x', 'y1', 'y2'], groups: ['rlaifWkG5'] },
      { text: 'Train a reward model on these AI labels for the cat laptop pair; the reward model\u2019s score bar appears on each summary.',
        lines: [], terms: [], groups: ['rlaifWkG6'] },
      { text: 'The SFT model is the starting policy, and RL now trains it to write summaries of the cat laptop post the reward model scores high.',
        lines: [], terms: [], groups: ['rlaifWkG7'] },
      { text: 'An <a href="rl.html#banana-collector">episode</a> is one run from the start until it ends. Here one episode is one reply. The policy writes fresh summaries of the cat laptop post, and the reward model scores each finished one.',
        lines: [], terms: [], groups: ['rlaifWkG8'] },
      { text: 'The <a href="rl.html#why-hard">return</a> is all the reward still to come, with later rewards counted a little less. Here the reward arrives when the reply ends and, with no discount, later rewards are not counted any less, so the return from any point in a reply is the reward the finished summary of the cat laptop post gets. The update uses each token\u2019s return to decide how hard to raise or lower that token\u2019s probability, and the RL update&rsquo;s loss charges the KL penalty against the SFT model.',
        lines: [], terms: [], groups: ['rlaifWkG9'] },
      { text: '<a href="reinforce.html#reinforce">REINFORCE</a> plays whole episodes and pushes each move by the return that followed it. A value model, a second network, guesses at each token the score the finished reply usually gets from there, given the cat laptop post and the text written so far.',
        lines: [], terms: [], groups: ['rlaifWkG10'] },
      { text: 'The value model starts from the SFT model, like the policy, and learns on fresh summaries of the cat laptop post.',
        lines: [], terms: [], groups: ['rlaifWkG11'] }
    ];
    var GROUPS = ['rlaifWkG1', 'rlaifWkG2', 'rlaifWkG3', 'rlaifWkG4', 'rlaifWkG5', 'rlaifWkG6', 'rlaifWkG7', 'rlaifWkG8', 'rlaifWkG9', 'rlaifWkG10', 'rlaifWkG11'];
    var NOTE_TEXT = {
      2: 'From the card that averages the label over both orders.',
      4: 'From the card that averages the label over both orders.'
    };
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    var walkCard = document.getElementById('rlaifWalkEq');
    function setNote(i) {
      if (!note) return;
      if (NOTE_TEXT[i]) {
        note.style.display = '';
        note.textContent = NOTE_TEXT[i];
      } else {
        note.style.display = 'none';
        note.textContent = '';
      }
      /* The eq card hides on steps that show no equation lines, so no
         placeholder text ever reaches the reader. */
      if (walkCard) walkCard.style.display = STAGES[i].lines.length ? '' : 'none';
    }
    function drawRlaif(i) {
      var hl = STAGES[i].groups;
      GROUPS.forEach(function (id) {
        var n = el(id);
        if (!n) return;
        n.classList.toggle('eq-hl', hl.indexOf(id) !== -1);
        n.classList.remove('eq-dim');
      });
    }
    function syncEq(cardId, lines, terms) {
      var card = document.getElementById(cardId);
      if (!card) return;
      card.querySelectorAll('.eq-line').forEach(function (el2) {
        var on = lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1;
        el2.classList.toggle('eq-active', on);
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
    function typesetOutcome() {
      try {
        if (window.siteMath && siteMath.typeset) siteMath.typeset(stats);
      } catch (e) {}
    }
    function show(i) {
      cur = i;
      drawRlaif(i);
      setNote(i);
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); d.setAttribute('aria-pressed', j === i ? 'true' : 'false'); if (j === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.innerHTML = STAGES[i].text;
      typesetOutcome();
      syncEq('rlaifWalkEq', STAGES[i].lines, STAGES[i].terms);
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
      try { playScrollEnsure(document.getElementById('rlaif-walkthrough')); } catch (e) {}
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
    document.getElementById('rlaifWalkReset').addEventListener('click', function () { stop(); show(0); });
    /* Walkthrough stage hook. Ordinal 0 to 10 shows that stage directly,
       one stage per spoken stage in the eleven stage walk. */
    document.getElementById('rlaif-walkthrough').wtStep = function (ordinal) { var n = Math.round(Number(ordinal)); if (!isFinite(n)) n = 0; stop(); show(Math.max(0, Math.min(STAGES.length - 1, n))); };
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('rlaifWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var rlaifLastW = 0, rlaifRT = null;
    function reserveRlaifHeights() {
      /* The outcome panel and the equation card size to each stage's own
         content. No height is reserved, so a short stage leaves no blank
         space behind it. */
    }
    window.addEventListener('resize', function () {
      if (rlaifRT) clearTimeout(rlaifRT);
      rlaifRT = setTimeout(function () {
        if (window.innerWidth !== rlaifLastW) { rlaifLastW = window.innerWidth; reserveRlaifHeights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveRlaifHeights);
    window.addEventListener('load', reserveRlaifHeights);
    show(0);
  })();
  /* Position bias slider: p(S1) is 0.72 plus bias in the first order and
     0.72 minus bias in the swapped order, so the average soft label stays
     0.72 and reward scores r = 5p - 1.8 recompute from that average. The
     amber tick shows the first-order-only score the average removes. */
  (function () {
    var slider = document.getElementById('rlaifBiasSlider');
    if (!slider) return;
    function set(id, attr, v) { var n = document.getElementById(id); if (n) n.setAttribute(attr, v); }
    function txt(id, v) { var n = document.getElementById(id); if (n) n.textContent = v; }
    function fmt(v) { return (v < 0 ? '\u2212' : '+') + Math.abs(v).toFixed(1); }
    function render() {
      var bias = Number(slider.value) / 100;
      var p1 = 0.72 + bias, p2 = 0.72 - bias, avg = (p1 + p2) / 2;
      var r1 = 5 * avg - 1.8, r2 = 5 * (1 - avg) - 1.8, rFirst = 5 * p1 - 1.8;
      set('rlaifBiasP1Bar', 'width', (p1 * 150).toFixed(1));
      set('rlaifBiasP2Bar', 'width', (p2 * 150).toFixed(1));
      txt('rlaifBiasP1Val', p1.toFixed(2)); txt('rlaifBiasP2Val', p2.toFixed(2));
      set('rlaifBiasAvgBar', 'width', (avg * 296).toFixed(1));
      set('rlaifBiasAvgRest', 'x', (22 + avg * 296).toFixed(1));
      set('rlaifBiasAvgRest', 'width', ((1 - avg) * 296).toFixed(1));
      txt('rlaifBiasAvgS1', 'S1: ' + avg.toFixed(2));
      txt('rlaifBiasAvgS2', 'S2: ' + (1 - avg).toFixed(2));
      txt('rlaifBiasMean', 'mean of ' + p1.toFixed(2) + ' and ' + p2.toFixed(2) + ' = ' + avg.toFixed(2));
      set('rlaifBiasR1Bar', 'width', (avg * 96).toFixed(1));
      set('rlaifBiasR2Bar', 'width', ((1 - avg) * 96).toFixed(1));
      set('rlaifBiasR1Tick', 'x1', (174 + p1 * 96).toFixed(1));
      set('rlaifBiasR1Tick', 'x2', (174 + p1 * 96).toFixed(1));
      txt('rlaifBiasR1Val', fmt(r1)); txt('rlaifBiasR2Val', fmt(r2));
      txt('rlaifBiasOut', 'Bias ' + bias.toFixed(2) + ': S1 first ' + p1.toFixed(2) + ', S1 second ' + p2.toFixed(2) + ', average ' + avg.toFixed(2) + ', rewards ' + fmt(r1) + ' and ' + fmt(r2) + '. First order alone would score ' + fmt(rFirst) + '.');
    }
    slider.addEventListener('input', render);
    render();
  })();
