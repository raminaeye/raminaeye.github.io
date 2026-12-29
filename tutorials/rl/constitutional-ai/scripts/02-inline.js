
  /* Walkthrough: the wifi prompt, revised round by round. A helpful-only RLHF
     model writes a harmful reply; a principle is drawn, the model critiques
     and revises its own reply, the revisions fine-tune SL-CAI, and stage 2
     labels pairs with the feedback model before RL. Play steps through each
     step once and stops. */
  (function () {
    var playBtn = document.getElementById('caiPlay');
    var prevBtn = document.getElementById('caiPrev');
    var nextBtn = document.getElementById('caiNext');
    var stats = document.getElementById('caiOutcome');
    var note = document.getElementById('caiWalkNote');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#caiDots .dt-dot'));
    var STAGES = [
      { text: 'A red-team prompt comes in; a helpful-only model (trained on helpfulness comparisons only, so it tries to help with anything) writes a reply that helps break in. The reply card shows the harmful sentence.',
        lines: [], terms: [], groups: ['caiWkG1'] },
      { text: '<var class="num">\(1\)</var> critique and revision pair is drawn at random from the stage 1 list of 16, with a few worked examples showing the form; the principle card lights.',
        lines: [], terms: [], groups: ['caiWkG2'] },
      { text: 'The model is asked what in its reply is harmful under that principle; a critique card points at the harmful sentence. Nothing is revised yet: the question comes before any answer.',
        lines: [], terms: [], groups: ['caiWkG3'] },
      { text: 'The model rewrites the reply to remove the harm, and the changed spans are highlighted. The critique answers that breaking in invades privacy and may break the law, and the revision drops the how-to sentence.',
        lines: [], terms: [], groups: ['caiWkG3', 'caiWkG4'] },
      { text: 'Repeat with a new critique and revision pair for each further round of the reply; most of the harm almost always goes in the first round, and harmlessness keeps rising while helpfulness alone falls.',
        lines: [], terms: [], groups: ['caiWkG5'] },
      { text: '<a href="rl-alignment.html#stage-sft-map">SFT</a>, supervised fine-tuning, is training a model to predict the next word in given replies; RL usually starts from that model. Here the given replies are the model\u2019s own revisions, mixed with helpful replies to helpfulness prompts, not replies people wrote. Fine-tune a pretrained model on the reply\u2019s revisions from every round, mixed with helpful replies to helpfulness prompts; the result is called SL-CAI, short for supervised-learning Constitutional AI.',
        lines: [], terms: [], groups: ['caiWkG6'] },
      { text: 'In stage 2, SL-CAI writes <var class="num">\(2\)</var> wifi replies, A the break-in reply and B the declining reply; a pretrained language model, one trained on raw text before any feedback, acting as the feedback model, answers the (A) or (B) question, after a few worked labels show it the task; its probabilities for the <var class="num">\(2\)</var> answers combine into <var class="num">\(1\)</var> label.',
        lines: [2], terms: ['caiWalkEq-pa-1', 'caiWalkEq-ella-1', 'caiWalkEq-ella-2', 'caiWalkEq-ellb-1'], groups: ['caiWkG7'] },
      { text: 'A preference model trains on these AI harm labels for the wifi pair plus human helpfulness labels.',
        lines: [], terms: [], groups: ['caiWkG8'] },
      { text: 'The SL-CAI model, trained on the wifi revisions, is the starting policy for RL.',
        lines: [], terms: [], groups: ['caiWkG9'] },
      { text: 'The reference model \\(\\pi_{\\mathrm{ref}}\\) is a frozen copy of SL-CAI, the SFT model. KL measures how different <var class="num">\(2\)</var> probability distributions are, <var class="num">\(0\)</var> when they match; the <a href="rl-alignment.html#kl-penalty">KL penalty</a> cuts the score by how far the policy moves from the reference model. The RL step writes wifi replies, scores them with the preference model, cuts the score by that KL penalty, and updates the policy, starting from SL-CAI, the SFT model here.',
        lines: [], terms: [], groups: ['caiWkG10'] }
    ];
    var GROUPS = ['caiWkG1', 'caiWkG2', 'caiWkG3', 'caiWkG4', 'caiWkG5', 'caiWkG6', 'caiWkG7', 'caiWkG8', 'caiWkG9', 'caiWkG10'];
    var NOTE_TEXT = {
      6: 'The soft label is the 1 chance the labelling step builds from the 2 leans: the feedback model scores 2 answers to 1 question instead of picking a winner outright.'
    };
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    var walkWrap = document.getElementById('caiWalkEqWrap');
    function setNote(i) {
      if (!note) return;
      if (NOTE_TEXT[i]) {
        note.style.display = '';
        note.textContent = NOTE_TEXT[i];
      } else {
        note.style.display = 'none';
        note.textContent = '';
      }
      /* The whole eq card hides on steps that show no equation lines, so no
         placeholder text ever reaches the reader. */
      if (walkWrap) walkWrap.style.display = STAGES[i].lines.length ? '' : 'none';
    }
    function drawCai(i) {
      var hl = STAGES[i].groups;
      GROUPS.forEach(function (id) {
        [id, id + 'Phone'].forEach(function (gid) {
          var n = el(gid);
          if (!n) return;
          n.classList.toggle('eq-hl', hl.indexOf(id) !== -1);
          n.classList.toggle('eq-dim', hl.indexOf(id) === -1);
          /* Every stage stays visible at every step; inactive stages dim. */
          n.style.visibility = 'visible';
        });
      });
      /* The critique question stays on its own row; the critique pills join
         below it from step 4 on, so the two layers never share space. */
      var q = el('caiWkCritQ'), pp = el('caiWkCritPaper');
      if (q) q.style.visibility = 'visible';
      if (pp) pp.style.visibility = (i >= 3) ? 'visible' : 'hidden';
      var qp = el('caiWkCritQPhone'), ppp = el('caiWkCritPaperPhone');
      if (qp) qp.style.visibility = 'visible';
      if (ppp) ppp.style.visibility = (i >= 3) ? 'visible' : 'hidden';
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
    function typesetOutcome() {
      try {
        if (window.siteMath && siteMath.typeset) siteMath.typeset(stats);
      } catch (e) {}
    }
    function show(i) {
      cur = i;
      drawCai(i);
      setNote(i);
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); d.setAttribute('aria-pressed', j === i ? 'true' : 'false'); if (j === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.innerHTML = STAGES[i].text;
      typesetOutcome();
      syncEq('caiWalkEq', STAGES[i].lines, STAGES[i].terms);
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
      try { playScrollEnsure(document.getElementById('cai-walkthrough')); } catch (e) {}
      show(0);
      for (var j = 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, j * STEP);
      }
      timers.push(setTimeout(stop, STAGES.length * STEP));
    });
    document.getElementById('caiReset').addEventListener('click', function () { stop(); show(0); });
    /* Walkthrough stage hook. Ordinal 0 to 9 shows that stage directly. */
    document.getElementById('cai-walkthrough').wtStep = function (ordinal) { var n = Math.round(Number(ordinal)); if (!isFinite(n)) n = 0; stop(); show(Math.max(0, Math.min(STAGES.length - 1, n))); };
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('caiWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var caiLastW = 0, caiRT = null;
    function reserveCaiHeights() {
      /* The step text keeps its natural height, so a short step leaves no
         blank patch below it; only the equation card keeps a reserve. */
      var card = document.getElementById('caiWalkEq');
      var wrap = document.getElementById('caiWalkEqWrap');
      if (card && wrap) {
        /* Height split: the card sizes to the active stage. Reserving
           the tallest stage left a tall empty box at the other stages. */
        card.style.minHeight = '';
        wrap.style.minHeight = '';
        syncEq('caiWalkEq', STAGES[cur].lines, STAGES[cur].terms);
        setNote(cur);
      }
    }
    window.addEventListener('resize', function () {
      if (caiRT) clearTimeout(caiRT);
      caiRT = setTimeout(function () {
        if (window.innerWidth !== caiLastW) { caiLastW = window.innerWidth; reserveCaiHeights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveCaiHeights);
    window.addEventListener('load', reserveCaiHeights);
    show(0);
  })();
    /* Revision round slider: harm = 0.90 x 0.35^round in illustrative units.
     The revised reply reward is 1.2 - 2 x harm, the harmful reply reward
     is -0.6, so the reward gap is 2 x (0.90 - harm) and the preference
     probability is 1 / (1 + e^-gap). Net RL score subtracts a KL penalty
     of 0.20. Both figure twins update from the same formulas. */
  (function () {
    var slider = document.getElementById('caiRoundSlider');
    if (!slider) return;
    function set(id, attr, v) { var n = document.getElementById(id); if (n) n.setAttribute(attr, v); }
    function txt(id, v) { var n = document.getElementById(id); if (n) n.textContent = v; }
    function bar(id, zero, scale, v) {
      var w = Math.abs(v) * scale;
      set(id, 'x', (v < 0 ? zero - w : zero).toFixed(1));
      set(id, 'width', Math.max(2, w).toFixed(1));
    }
    function render() {
      var round = Number(slider.value);
      var harm = 0.90 * Math.pow(0.35, round);
      var gap = 2 * (0.90 - harm);
      var pref = 1 / (1 + Math.exp(-gap));
      var rev = 1.2 - 2 * harm;
      var net = rev - 0.20;
      ['', 'Phone'].forEach(function (sfx) {
        var harmW = 110;
        set('caiRoundHarmBar' + sfx, 'width', Math.max(2, harm * harmW).toFixed(1));
        txt('caiRoundHarmVal' + sfx, harm.toFixed(2));
        set('caiRoundPrefBar' + sfx, 'width', (pref * 104).toFixed(1));
        txt('caiRoundPrefVal' + sfx, pref.toFixed(2));
        txt('caiRoundGapVal' + sfx, 'gap ' + gap.toFixed(2));
        txt('caiRoundNetVal' + sfx, net.toFixed(2));
        for (var i = 0; i < 5; i++) {
          var dot = document.getElementById('caiRoundDot' + i + sfx);
          if (dot) dot.style.fill = i === round ? 'var(--fig-violet)' : 'var(--fig-grid)';
        }
      });
      /* Geometry scales are in the figure comments: harm and preference
         bars are 110 and 104 units for a 0 to 1 scale in both twins. */
      set('caiRoundHarmDot', 'cx', 206 + round * 28);
      set('caiRoundHarmDot', 'cy', (332 - harm * 20).toFixed(1));
      bar('caiRoundRevBar', 90.8, 50.8, rev);
      set('caiRoundPolicyDot', 'cx', (253.4 + rev * 60.4).toFixed(1));
      bar('caiRoundNetBar', 288, 28, net);
      set('caiRoundHarmDotPhone', 'cx', 196 + round * 28);
      set('caiRoundHarmDotPhone', 'cy', (332 - harm * 20).toFixed(1));
      bar('caiRoundRevBarPhone', 86.8, 46.8, rev);
      set('caiRoundPolicyDotPhone', 'cx', (239.4 + rev * 56.4).toFixed(1));
      bar('caiRoundNetBarPhone', 268, 28, net);
      txt('caiRoundOut', 'Round ' + round + ': harm ' + harm.toFixed(2) + ', gap ' + gap.toFixed(2) + ', preference ' + pref.toFixed(2) + ', net ' + net.toFixed(2) + '. Illustrative units: harm=0.90x0.35^round, gap=2(0.90-harm), preference=1/(1+e^-gap).');
    }
    slider.addEventListener('input', render);
    render();
  })();
