
  /* Walkthrough: from R1-Zero to R1, stage by stage. A math question goes
     to the base model, GRPO writes a group, rules score each answer, the
     answers grow longer and re-check themselves, the rough edges call for
     four more stages, cold-start SFT, reasoning RL, rejection-sampling
     SFT, all-prompt RL, then distillation to small models. One stage scene
     is shown at a time, so every step visibly changes the mechanism
     state, with a progress rail filling stage by stage.
     Step 3 shows line 3 of the rule reward card, step 7 shows line 2 of
     the language reward card, both by reference. Play steps through once
     and stops. */
  (function () {
    var playBtn = document.getElementById('r1WalkPlay');
    var pauseBtn = document.getElementById('r1WalkPause');
    var stepBtn = document.getElementById('r1WalkStep');
    var stats = document.getElementById('r1WalkOutcome');
    var note = document.getElementById('r1WalkNote');
    var what = document.getElementById('r1WalkEqWhat');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#r1WalkDots .dt-dot'));
    var STAGES = [
      { title: 'R1-Zero',
        text: 'A math question, the one the long answer answers, goes to the base model, with no fine-tuning first, wrapped in the template.',
        lines: [], terms: [], groups: ['r1WkG1'], what: '', note: '' },
      { title: 'GRPO writes a group',
        text: 'GRPO writes a group of answers to the long answer\u2019s question.',
        lines: [], terms: [], groups: ['r1WkG2'], what: '', note: '' },
      { title: 'Rules score each answer',
        text: 'The accuracy check passes when the long answer\u2019s boxed answer matches the known one. The format check passes when its reasoning sits inside think tags. The two checks add with the same weight.',
        lines: [0], terms: ['r', 'acc', 'fmt', 'x', 'y'], groups: ['r1WkG3'],
        what: 'The walkthrough reaches the scoring stage, where each answer earns its reward.',
        note: 'From the rule reward card in \u2018Rewards a program can compute\u2019.' },
      { title: 'Answers grow longer',
        text: 'GRPO computes the group advantages and updates the model. Over training, answers grow longer, like the long answer. The model learns to stop mid-answer and re-check its own reasoning, which the paper calls an aha moment, the model catching and correcting itself mid-answer.',
        lines: [], terms: [], groups: ['r1WkG4'], what: '', note: '' },
      { title: 'Rough edges',
        text: 'R1-Zero\u2019s reasoning mixes languages and is hard to read, so the recipe adds the stages below to fix it.',
        lines: [], terms: [], groups: ['r1WkG5'], what: '', note: '' },
      { title: 'Cold-start SFT',
        text: 'Fine-tune the base model on thousands of long, readable chains of thought like the long answer, with a short summary of the reasoning after the boxed answer, the readable short form of the reasoning for the reader and for the helpfulness scorer that reads it later.',
        lines: [], terms: [], groups: ['r1WkG6'], what: '', note: '' },
      { title: 'Reasoning RL',
        text: 'GRPO runs again on chains like the long answer, with the rule rewards plus a language-consistency reward. Its reference model is also replaced by the current policy every few hundred steps.',
        lines: [1], terms: ['r', 'acc', 'fmt', 'lang'], groups: ['r1WkG7'],
        what: 'The walkthrough reaches reasoning RL, where the recipe adds one more check to the reward.',
        note: 'From the language reward card in \u2018Rewards a program can compute\u2019.' },
      { title: 'Rejection-sampling SFT',
        text: 'The reasoning-RL model writes many answers like the long answer, and the right, readable ones are kept. With general samples added, from prompts that are not math or code, such as writing, factual questions and translation, the base model is fine-tuned on all of them. Here the replies are the model\u2019s own kept answers, not people\u2019s.',
        lines: [], terms: [], groups: ['r1WkG8'], what: '', note: '' },
      { title: 'All-prompt RL',
        text: 'Rule rewards score the reasoning prompts, while for general prompts a helpfulness reward model scores that summary after the boxed answer and a safety reward model scores the whole answer. The format and language-consistency rewards still apply. General prompts and the learned rewards join only near the end of this stage.',
        lines: [], terms: [], groups: ['r1WkG9'], what: '', note: '' },
      { title: 'Distillation',
        text: 'Small open models, smaller models whose weights anyone can download, are fine-tuned on R1\u2019s written answers, answers like the long answer, with the ordinary SFT loss and no RL. This is ordinary fine-tuning on a teacher\u2019s answers; the <a href="kd.html">Knowledge Distillation page</a> matches the teacher\u2019s full probabilities (there over classes), while R1\u2019s small models are fine-tuned only on R1\u2019s written answers.',
        lines: [], terms: [], groups: ['r1WkG10'], what: '', note: '' }
    ];
    var GROUPS = ['r1WkG1', 'r1WkG2', 'r1WkG3', 'r1WkG4', 'r1WkG5', 'r1WkG6', 'r1WkG7', 'r1WkG8', 'r1WkG9', 'r1WkG10'];
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    var walkWrap = document.getElementById('r1WalkEqWrap');
    var walkCard = document.getElementById('r1WalkEq');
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
      /* The eq card stays visible at rest: the page-local
         #r1WalkEq{display:block !important} override beats the inline
         display none setNote() still writes on steps with no equation
         lines, so no placeholder text ever reaches the reader. Fix wave
         2026-11-11: the wrapper keeps no reserved height on those steps,
         so there is no dead space below the outcome; the walkthrough
         lights the reward lines at the scoring stages, steps 3 and 7. */
      if (walkCard) walkCard.style.display = STAGES[i].lines.length ? '' : 'none';
      if (walkWrap) walkWrap.style.minHeight = STAGES[i].lines.length ? '' : '0px';
    }
    function drawR1(i) {
      var hl = STAGES[i].groups;
      GROUPS.forEach(function (id) {
        [id, id + 'Phone'].forEach(function (gid) {
          var n = el(gid);
          if (!n) return;
          var on = hl.indexOf(id) !== -1;
          n.style.display = on ? '' : 'none';
          n.classList.toggle('eq-hl', on);
          n.classList.remove('eq-dim');
        });
      });
    }
    var QLEN = [420,610,380,720,540,660,470,800,590,430,760,510,680,390,730,560];
    var QACC = [1,1,0,1,0,1,0,1,0,1,1,0,1,0,0,1];
    var QFMT = [1,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0];
    var QSHARE = [.95,.90,.55,.85,.40,.92,.35,.88,.60,.80,.93,.50,.75,.45,.70,.96];
    var QLEARN = [.8,.7,.3,.6,.2,.9,.1,.75,.35,.65,.85,.25,.55,.15,.4,.7];
    var groupSlider = document.getElementById('r1WalkGroup');
    var groupVal = document.getElementById('r1WalkGroupVal');
    var readout = document.getElementById('r1WalkReadout');
    function qLength(i, s) {
      if (s === 3) return QLEN[i] * 1.45;
      if (s === 5) return .65 * QLEN[i] + 227.5;
      if (s === 9) return QLEN[i] * .82;
      return QLEN[i];
    }
    function qReward(i, s) {
      if (s < 2) return null;
      if (s === 5) return QACC[i] + 1;
      if (s === 6) return QACC[i] + QFMT[i] + QSHARE[i] - 1;
      if (s === 8) return QACC[i] + QFMT[i] + QLEARN[i];
      return QACC[i] + QFMT[i];
    }
    function qKept(i) { return QACC[i] && QFMT[i] && QSHARE[i] >= .8; }
    function drawQuant() {
      var G = groupSlider ? parseInt(groupSlider.value, 10) : 8;
      if (groupVal) groupVal.textContent = G + ' answers';
      document.querySelectorAll('#r1-walkthrough .r1q-rows').forEach(function (g) {
        var s = parseInt(g.getAttribute('data-stage'), 10);
        var d = g.getAttribute('data-variant') === 'd';
        var x0 = d ? 76 : 48, x1 = d ? 356 : 218, tickx = d ? 374 : 232;
        var acx = d ? 486 : 312, ahalf = d ? 92 : 58, top = 116, bottom = d ? 272 : 300;
        var fRow = d ? 16 : 13;
        var rs = [], i, mean = 0, std = 0;
        for (i = 0; i < G; i++) rs.push(qReward(i, s));
        if (s >= 2) {
          mean = rs.reduce(function (a, b) { return a + b; }, 0) / G;
          std = Math.sqrt(rs.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / G);
        }
        var slot = (bottom - top) / G, bh = Math.min(16, slot * .58), h = '';
        for (i = 0; i < G; i++) {
          var cy = top + slot * (i + .5), y = cy - bh / 2, L = qLength(i, s);
          var w = (x1 - x0) * Math.min(L, 1200) / 1200;
          var col = s === 0 ? 'var(--fig-muted)' : s === 1 ? 'var(--fig-blue)' : QACC[i] ? 'var(--fig-teal)' : 'var(--fig-amber)';
          var op = (s === 7 && !qKept(i)) ? ';opacity:.22' : '';
          if (G <= 8 || i % 4 === 0 || i === G - 1) h += '<text x="' + (x0 - 10) + '" y="' + cy.toFixed(1) + '" text-anchor="end" dominant-baseline="central" style="font-size:' + fRow + 'px;font-weight:400;fill:var(--fig-muted)">' + (i + 1) + '</text>';
          if (s === 9) h += '<rect x="' + x0 + '" y="' + y.toFixed(1) + '" width="' + ((x1 - x0) * QLEN[i] / 1200).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" style="fill:none;stroke:var(--fig-muted);stroke-width:1.2px"/>';
          h += '<rect class="r1q-len" data-i="' + i + '" x="' + x0 + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" style="fill:' + col + ';stroke:none' + op + '"/>';
          if (s === 4 || s === 6) {
            var sx = x0 + w * QSHARE[i];
            h += '<rect x="' + sx.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(0, x0 + w - sx).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" style="fill:var(--fig-amber);stroke:none;opacity:.9"/>';
          }
          if (s >= 2) {
            if (QACC[i]) h += '<path d="M ' + (tickx - 6) + ' ' + cy.toFixed(1) + ' L ' + (tickx - 2) + ' ' + (cy + 4).toFixed(1) + ' L ' + (tickx + 6) + ' ' + (cy - 5).toFixed(1) + '" style="fill:none;stroke:var(--fig-teal);stroke-width:2.4px;stroke-linecap:round;stroke-linejoin:round"/>';
            else h += '<path d="M ' + (tickx - 5) + ' ' + (cy - 5).toFixed(1) + ' L ' + (tickx + 5) + ' ' + (cy + 5).toFixed(1) + ' M ' + (tickx + 5) + ' ' + (cy - 5).toFixed(1) + ' L ' + (tickx - 5) + ' ' + (cy + 5).toFixed(1) + '" style="fill:none;stroke:var(--fig-rose);stroke-width:2.4px;stroke-linecap:round"/>';
            var adv = std ? (rs[i] - mean) / std : 0;
            var aw = ahalf * Math.min(Math.abs(adv), 2.5) / 2.5, ax = adv >= 0 ? acx : acx - aw;
            h += '<rect class="r1q-adv" data-i="' + i + '" data-adv="' + adv.toFixed(3) + '" x="' + ax.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(aw, 1.5).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" style="fill:' + (adv >= 0 ? 'var(--fig-teal)' : 'var(--fig-rose)') + ';stroke:none' + op + '"/>';
          }
        }
        g.innerHTML = h;
        var lens = [], ml = 0;
        for (i = 0; i < G; i++) { lens.push(qLength(i, s)); ml += lens[i]; }
        ml = ml / G;
        var mx = x0 + (x1 - x0) * Math.min(ml, 1200) / 1200;
        var parent = g.parentNode;
        var meanLine = parent.querySelector('.r1q-mean'), meanLab = parent.querySelector('.r1q-meanlab');
        if (meanLine) { meanLine.setAttribute('x1', mx.toFixed(1)); meanLine.setAttribute('x2', mx.toFixed(1)); }
        if (meanLab) meanLab.setAttribute('x', (mx + 6).toFixed(1));
      });
      if (readout) {
        var s2 = cur, lens2 = [], ml2 = 0, correct = 0, keptN = 0, i2;
        for (i2 = 0; i2 < G; i2++) { lens2.push(qLength(i2, s2)); ml2 += lens2[i2]; correct += QACC[i2]; if (qKept(i2)) keptN++; }
        ml2 = ml2 / G;
        if (s2 < 2) {
          readout.textContent = 'Illustrative group of ' + G + ' answers: mean length ' + Math.round(ml2) + ' tokens, lengths ' + Math.round(Math.min.apply(null, lens2)) + ' to ' + Math.round(Math.max.apply(null, lens2)) + ' tokens.';
        } else {
          var rs2 = [], mean2 = 0, std2 = 0;
          for (i2 = 0; i2 < G; i2++) rs2.push(qReward(i2, s2));
          mean2 = rs2.reduce(function (a, b) { return a + b; }, 0) / G;
          std2 = Math.sqrt(rs2.reduce(function (a, b) { return a + (b - mean2) * (b - mean2); }, 0) / G);
          readout.textContent = 'Illustrative group of ' + G + ' answers: mean length ' + Math.round(ml2) + ' tokens, ' + correct + ' of ' + G + ' correct' + (s2 === 7 ? ', ' + keptN + ' kept' : '') + ', mean reward ' + mean2.toFixed(2) + ', spread ' + std2.toFixed(2) + '. Advantage is (reward minus mean reward) divided by spread.';
        }
      }
    }
    if (groupSlider) groupSlider.addEventListener('input', drawQuant);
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
      drawR1(i);
      drawQuant();
      setNote(i);
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); d.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      stepBtn.disabled = (i === STAGES.length - 1);
      var titleEl = document.getElementById('r1WalkStepTitle');
      if (titleEl) titleEl.textContent = STAGES[i].title;
      stats.innerHTML = STAGES[i].text;
      typesetOutcome();
      syncEq('r1WalkEq', STAGES[i].lines, STAGES[i].terms);
    }
    var timers = [], playing = false, paused = false, STEP = 2500;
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
      try { playScrollEnsure(document.getElementById('r1-walkthrough')); } catch (e) {}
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
    document.getElementById('r1WalkReset').addEventListener('click', function () { stop(); show(0); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('r1WalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var r1LastW = 0, r1RT = null;
    function reserveR1Heights() {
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
      /* Fix wave 2026-11-11: no height is reserved for the eq card any
         more. The old reserve left 426 px of blank space on the eight
         steps with no equation. setNote(cur) below restores the wrap to
         the current step's state (the card stays visible at rest; the
         walkthrough lights the reward lines at the scoring stages). */
      syncEq('r1WalkEq', STAGES[cur].lines, STAGES[cur].terms);
      setNote(cur);
    }
    window.addEventListener('resize', function () {
      if (r1RT) clearTimeout(r1RT);
      r1RT = setTimeout(function () {
        if (window.innerWidth !== r1LastW) { r1LastW = window.innerWidth; reserveR1Heights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveR1Heights);
    window.addEventListener('load', reserveR1Heights);
    var demo=document.getElementById('r1-walkthrough'); if(demo) demo.wtStep=function(o){stop();show(Math.max(0,Math.min(STAGES.length-1,o|0)));};
    show(0);
  })();
  