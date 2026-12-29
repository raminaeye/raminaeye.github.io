
  /* Walkthrough: one RL step on a batch of replies. Prompts go in, the policy
     writes replies, the reference reads them, the reward model scores them,
     the critic guesses, and PPO updates the policy token by token.
     Play steps through each step once and stops. */
  (function () {
    var playBtn = document.getElementById('rhPlay');
    var prevBtn = document.getElementById('rhPrev');
    var nextBtn = document.getElementById('rhNext');
    var stats = document.getElementById('rhOutcome');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#rhDots .dt-dot'));
    var STAGES = [
      { text: 'Sample a batch of prompts, the moon-landing prompt among them. The <var class="num">\\(3\\)</var> boxes are <var class="num">\\(3\\)</var> prompts from the training set.',
        lines: [], terms: [], groups: ['rhWkG1'] },
      { text: 'The policy writes a reply to each, the story to the moon-landing prompt among them, token by token. The <var class="num">\\(5\\)</var> green boxes are the story’s first <var class="num">\\(5\\)</var> tokens, ending at astronauts, and the gray boxes below are the other replies’ tokens.',
        lines: [], terms: [], groups: ['rhWkG2'] },
      { text: 'The reference model reads the same tokens, the story\u2019s tokens among them; the gray strips under the story’s tokens are the reference’s chances for each token.',
        lines: [], terms: [], groups: ['rhWkG3'] },
      { text: 'The reward model scores each finished reply, the story among them; each score is marked by a check at the end of its reply.',
        lines: [0], terms: ['rw', 'beta', 'ref'], groups: ['rhWkG4'] },
      { text: 'A KL penalty follows every token of the story, and the reward model score is added after the last one; a small brown bar under each token is its penalty.',
        lines: [1, 2], terms: ['rw', 'beta', 'ref', 'ind'], groups: ['rhWkG5'] },
      { text: 'The return is all the reward still to come, with later rewards counted a little less by discounting, each shrunk by a discount factor below <var class="num">\\(1\\)</var>. InstructGPT is the exception: it counts every later reward fully and does not discount, because with <var class="num">\\(1\\)</var> score at the end of a short reply, counting it less would gain little. The story\u2019s score sits at its last token, so it reaches every return undiminished. The green bars show the return, <var class="num">\\(1\\)</var> bar per reply, running across every token of the reply.',
        lines: [], terms: [], groups: ['rhWkG5'] },
      { text: 'A critic is a second network that guesses each state\u2019s value, the return expected from it. For each partial reply of the story its guess is drawn beside the return as the purple curve, and the gap between them is what PPO learns from.',
        lines: [], terms: [], groups: ['rhWkG6'] },
      { text: 'A move\u2019s advantage is how much better it is expected to do than the usual result from that state, the critic\u2019s guess. PPO turns the critic\u2019s guesses and the real rewards into <var class="num">\\(1\\)</var> advantage per token by <a href="actor-critic.html#gae">generalized advantage estimation (GAE)</a>, which blends near and far reward. This advantage is the score <var>\\(\\Psi_t\\)</var> the policy gradient pushes each token by. The triangles point up where a token beat the guess, and down where a token fell short of the guess.',
        lines: [], terms: [], groups: ['rhWkG7'] },
      { text: 'So a token of the story that turned out better than the critic guessed gets pushed up. PPO splits each batch into smaller minibatches, the dashed outline holding the first, and takes <var class="num">\\(1\\)</var> update step on each, so it makes several update steps per batch.',
        lines: [], terms: [], groups: ['rhWkG11'] },
      { text: 'The old policy is the policy as it was when it wrote these replies. The ratio <var>\\(\\rho_t\\)</var> compares the new policy\u2019s chance of the move taken with the old policy\u2019s chance; at <var class="num">\\(1\\)</var>, nothing has changed. Proximal Policy Optimization (PPO) computes this ratio for every token of the story, <var class="num">\\(1\\)</var> dot per token; before the first minibatch update every ratio is <var class="num">\\(1\\)</var>, and it moves away from <var class="num">\\(1\\)</var> as later minibatches change the policy.',
        lines: [], terms: [], groups: ['rhWkG8'] },
      { text: 'Clipping holds the ratio between <var class="num">\\(2\\)</var> clip edges set by <var>\\(\\epsilon\\)</var>, the small number that fixes how far the ratio may move, so an update stops rewarding a helpful change once it passes an edge. Here each move is a token, so in <var class="num">\\(1\\)</var> update each token\u2019s probability can move only so far. Proximal Policy Optimization (PPO) then pushes tokens up for a positive advantage and down for a negative one, and stops at the clip edges. The arrows mark each token’s push.',
        lines: [], terms: [], groups: ['rhWkG9'] },
      { text: 'A batch of pretraining text, ordinary text from the model’s original pretraining set, adds the usual next-token loss, and a side box feeds its gradient, the signal that tells the policy how to change its weights so it predicts ordinary text better.',
        lines: [3, 4], terms: ['lam', 'avg', 'ptx'], groups: ['rhWkG10'] }
    ];
    var GROUPS = ['rhWkG1', 'rhWkG2', 'rhWkG3', 'rhWkG4', 'rhWkG5', 'rhWkG6', 'rhWkG7', 'rhWkG8', 'rhWkG9', 'rhWkG10', 'rhWkG11'];
    /* First step index at which each group appears: prompts at once, tokens at
       step 2, reference strips at step 3, score badges at step 4, penalty bars
       at step 5, return bars at step 6, critic guesses at step 7, advantage
       triangles at step 8, ratio dots at step 9, clip arrows at step 10,
       pretraining box at step 11, minibatch outline at step 9. */
    var APPEAR = { rhWkG1: 0, rhWkG2: 1, rhWkG3: 2, rhWkG4: 3, rhWkG5: 4, rhWkG6: 6, rhWkG7: 7, rhWkG8: 9, rhWkG9: 10, rhWkG10: 11, rhWkG11: 8 };
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    var walkWrap = document.getElementById('rhWalkEqWrap');
    function setNote(i) {
      /* Fix wave ruling 65: the whole eq card hides on steps that show no
         equation lines, so no placeholder text ever reaches the reader. */
      if (walkWrap) walkWrap.style.display = STAGES[i].lines.length ? '' : 'none';
    }
    function drawRh(i) {
      var hl = STAGES[i].groups;
      GROUPS.forEach(function (id) {
        var n = el(id);
        if (!n) return;
        var active = i >= APPEAR[id];
        n.classList.toggle('eq-hl', hl.indexOf(id) !== -1);
        /* No dimming at any step. The glow marks the active group. */
        n.style.visibility = 'visible';
        n.style.opacity = '1';
        n.querySelectorAll('rect,path,line,polygon,circle,ellipse').forEach(function (sh) {
          sh.style.opacity = '1';
          sh.style.transition = 'opacity 0.28s ease';
        });
        n.querySelectorAll('text').forEach(function (tx) {
          tx.style.opacity = '1';
        });
      });
      /* Return bars live inside G5 with the penalty bars, lighting up at step 6. */
      ['rhWkRet1', 'rhWkRet2', 'rhWkRet3'].forEach(function (id) {
        var r = el(id);
        if (r) {
          r.style.visibility = 'visible';
          r.style.opacity = '1';
          r.querySelectorAll('rect,path,line,polygon,circle,ellipse').forEach(function (sh) {
            sh.style.opacity = '1';
            sh.style.transition = 'opacity 0.28s ease';
          });
          r.querySelectorAll('text').forEach(function (tx) {
            tx.style.opacity = '1';
          });
        }
      });
    }
    function syncEq(cardId, lines, terms) {
      var card = document.getElementById(cardId);
      if (!card) return;
      card.querySelectorAll('.eq-line').forEach(function (el2) {
        var on = lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1;
        el2.classList.toggle('eq-active', on);
        var tag = el2.previousElementSibling;
        if (tag && tag.classList.contains('eq-ltag')) tag.classList.toggle('lt-active', on);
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
      drawRh(i);
      setNote(i);
      applyRhReserve(i);
      applyRhTextReserve(i);
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); d.setAttribute('aria-pressed', j === i ? 'true' : 'false'); if (j === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.innerHTML = STAGES[i].text;
      typesetOutcome();
      syncEq('rhWalkEq', STAGES[i].lines, STAGES[i].terms);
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
      try { playScrollEnsure(document.getElementById('rhWalk')); } catch (e) {}
      show(0);
      for (var j = 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, j * STEP);
      }
      timers.push(setTimeout(stop, STAGES.length * STEP));
    });
    document.getElementById('rhReset').addEventListener('click', function () { stop(); show(0); });
    /* Walkthrough stage hook. Ordinal 0 to 11 shows that stage directly,
       one stage per spoken stage in the twelve stage walk. */
    document.getElementById('rhWalk').wtStep = function (ordinal) { var n = Math.round(Number(ordinal)); if (!isFinite(n)) n = 0; stop(); show(Math.max(0, Math.min(STAGES.length - 1, n))); };
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('rhWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var rhLastW = 0, rhRT = null;
    var rhCardHeights = [];
    var rhTextHeights = [];
    /* Exact-fit reserve: the wrap holds the current step's card height, not
       the tallest card over all steps, so the demo height on eq steps
       reflects the actual card content for that step. */
    function applyRhReserve(i) {
      var wrap = document.getElementById('rhWalkEqWrap');
      if (wrap) wrap.style.minHeight = (rhCardHeights[i] ? Math.ceil(rhCardHeights[i]) + 'px' : '');
    }
    /* Exact-fit step text (fixwave 4, P57): the step-text box holds the
       current step's text height, not the tallest step's, so the walkthrough
       core fits one phone screen on short steps instead of reserving the
       longest step's height on every step. */
    function applyRhTextReserve(i) {
      if (stats) stats.style.minHeight = (rhTextHeights[i] ? Math.ceil(rhTextHeights[i]) + 'px' : '');
    }
    function reserveRhHeights() {
      var node = stats, samples = STAGES.map(function (s) { return s.text; });
      var prev = node.innerHTML;
      node.style.minHeight = '';
      rhTextHeights = [];
      samples.forEach(function (t, si) {
        node.innerHTML = t;
        try { if (window.siteMath && siteMath.typeset) siteMath.typeset(node); } catch (e) {}
        rhTextHeights[si] = node.getBoundingClientRect().height;
      });
      node.innerHTML = prev;
      try { if (window.siteMath && siteMath.typeset) siteMath.typeset(node); } catch (e) {}
      applyRhTextReserve(cur);
      var card = document.getElementById('rhWalkEq');
      var wrap = document.getElementById('rhWalkEqWrap');
      if (card && wrap) {
        card.style.minHeight = '';
        wrap.style.minHeight = '';
        rhCardHeights = [];
        STAGES.forEach(function (s, si) {
          syncEq('rhWalkEq', s.lines, s.terms);
          setNote(si);
          rhCardHeights[si] = card.getBoundingClientRect().height;
        });
        syncEq('rhWalkEq', STAGES[cur].lines, STAGES[cur].terms);
        setNote(cur);
        applyRhReserve(cur);
      }
    }
    window.addEventListener('resize', function () {
      if (rhRT) clearTimeout(rhRT);
      rhRT = setTimeout(function () {
        if (window.innerWidth !== rhLastW) { rhLastW = window.innerWidth; reserveRhHeights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveRhHeights);
    window.addEventListener('load', reserveRhHeights);
    show(0);
  })();
  