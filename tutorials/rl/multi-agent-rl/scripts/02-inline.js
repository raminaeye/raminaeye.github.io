
    (function () {
      var playBtn = document.getElementById('hbPlay');
      var prevBtn = document.getElementById('hbPrev');
      var nextBtn = document.getElementById('hbNext');
      var stats = document.getElementById('hbNarration');
      var note = document.getElementById('hbWalkNote');
      var dots = Array.prototype.slice.call(document.querySelectorAll('#hbDots .dt-dot'));
      var STAGES = [
        { text: 'Each racket reads its own observation of the ball and the court.',
          lines: [], terms: [], groups: ['hbS1'] },
        { text: 'The one shared actor gives each racket its scoot and jump.',
          lines: [0], terms: ['a', 'mu', 'o'], groups: ['hbS2'] },
        { text: 'Both rackets\u2019 steps go into the same replay buffer.',
          lines: [], terms: [], groups: ['hbS3'] },
        { text: 'Every so often a burst of updates starts, each on a random batch from the buffer.',
          lines: [], terms: [], groups: ['hbS4'] },
        { text: 'The slow copies build the critic\u2019s target from the reward and the next step.',
          lines: [1], terms: ['y', 'r', 'gamma', 'qt', 'mu', 'o'], groups: ['hbS5'] },
        { text: 'The loss pulls the critic\u2019s score toward that target.',
          lines: [2], terms: ['y', 'q', 'o', 'a'], groups: ['hbS7'] },
        { text: 'The actor shifts its scoot and jump toward what the critic scores higher.',
          lines: [3], terms: ['j', 'q', 'o', 'mu'], groups: ['hbS8'] },
        { text: 'The slow copies move a little toward the live networks.',
          lines: [4, 5], terms: ['theta', 'tau', 'phi'], groups: ['hbS9'] },
        { text: 'Because both rackets share the actor, each update also changes the opponent.',
          lines: [], terms: [], groups: ['hbS6'] }
      ];
      var GROUPS = ['hbS1', 'hbS2', 'hbS3', 'hbS4', 'hbS5', 'hbS6', 'hbS7', 'hbS8', 'hbS9'];
      var NONE_STEPS = [0, 2, 3, 8];
      var cur = 0;
      function el(id) { return document.getElementById(id); }
      function setNote(i) {
        if (!note) return;
        if (NONE_STEPS.indexOf(i) !== -1) {
          note.style.display = '';
          note.textContent = 'No line lights at this step';
        } else {
          note.style.display = 'none';
        }
      }
      function drawHb(i) {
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
          var dl = el2.getAttribute('data-lines');
          if (dl) {
            var ls = dl.split(' ').map(function (x) { return parseInt(x, 10); });
            el2.classList.toggle('eq-active', ls.some(function (l) { return lines.indexOf(l) !== -1; }));
          } else {
            el2.classList.toggle('eq-active', lines.indexOf(parseInt(el2.getAttribute('data-eqline'), 10)) !== -1);
          }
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
      function show(i) {
        cur = i;
        drawHb(i);
        setNote(i);
        dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
        prevBtn.disabled = (i === 0);
        nextBtn.disabled = (i === STAGES.length - 1);
        stats.textContent = STAGES[i].text;
        syncEq('hbWalkEq', STAGES[i].lines, STAGES[i].terms);
        sizeHbWrap();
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
        try { playScrollEnsure(document.getElementById('heartbeatDemo')); } catch (e) {}
        show(0);
        for (var j = 1; j < STAGES.length; j++) {
          (function (kk, tt) {
            timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
          })(j, j * STEP);
        }
        timers.push(setTimeout(stop, STAGES.length * STEP));
      });
      document.getElementById('hbReset').addEventListener('click', function () { stop(); show(0); });
      prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
      nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
      dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
      document.addEventListener('DOMContentLoaded', function () {
        syncEq('hbWalkEq', STAGES[cur].lines, STAGES[cur].terms);
      });
      /* The walk card's terms are KaTeX spans, which site-math.js builds after
         this script runs; re-apply the highlight once typesetting is done. */
      document.addEventListener('sitemath:ready', function () {
        syncEq('hbWalkEq', STAGES[cur].lines, STAGES[cur].terms);
      });
      var hbLastW = 0, hbRT = null;
      function sizeHbWrap() {
        var card = document.getElementById('hbWalkEq');
        var wrap = document.getElementById('hbWalkEqWrap');
        if (card && wrap) {
          /* Height split: no reserved wrap height, so no tall empty box
             stands under a short stage or a closed dropdown. */
          wrap.style.minHeight = '';
        }
      }
      function reserveHbHeights() {
        var node = stats, samples = STAGES.map(function (s) { return s.text; });
        var prev = node.textContent, max = 0;
        node.style.minHeight = '';
        samples.forEach(function (t) { node.textContent = t; max = Math.max(max, node.getBoundingClientRect().height); });
        node.textContent = prev;
        node.style.minHeight = Math.ceil(max) + 'px';
        syncEq('hbWalkEq', STAGES[cur].lines, STAGES[cur].terms);
        setNote(cur);
        sizeHbWrap();
      }
      window.addEventListener('resize', function () {
        if (hbRT) clearTimeout(hbRT);
        hbRT = setTimeout(function () {
          if (window.innerWidth !== hbLastW) { hbLastW = window.innerWidth; reserveHbHeights(); }
        }, 150);
      });
      document.addEventListener('sitemath:ready', reserveHbHeights);
      window.addEventListener('load', reserveHbHeights);

      var updateSlider = document.getElementById('hbUpdate');
      var updateVal = document.getElementById('hbUpdateVal');
      var updateReadout = document.getElementById('hbUpdateReadout');
      function drawUpdate() {
        if (!updateSlider) return;
        var u = parseFloat(updateSlider.value);
        var s = 1 - Math.exp(-0.32 * u);
        var rally = 3 + 18 * s;
        var gap = 0.9 * Math.exp(-0.28 * u) + 0.05;
        var slow = s * (1 - 0.35 * Math.exp(-0.15 * u));
        var win = s > 0 ? 100 * s / (s + s) : 50;
        var X0 = 150, W = 232, px = X0 + W * s, sx = X0 + W * slow, py = 316 - 14 * s;
        function all(cls, fn) { document.querySelectorAll(cls).forEach(fn); }
        all('.hbq-bar-a,.hbq-bar-b', function (n) { n.setAttribute('width', (W * s).toFixed(1)); });
        all('.hbq-target', function (n) { n.setAttribute('width', (W * slow).toFixed(1)); });
        all('.hbq-gap', function (n) { n.setAttribute('width', (W * gap).toFixed(1)); });
        all('.hbq-racket-a,.hbq-racket-b', function (n) { n.setAttribute('y', (18 + 10 * s).toFixed(1)); });
        all('.hbq-dot', function (n) { n.setAttribute('opacity', parseInt(n.getAttribute('data-i'), 10) < Math.round(rally) ? '1' : '0.15'); });
        all('.hbq-actor-pt,.hbq-live-pt', function (n) { n.setAttribute('cx', px.toFixed(1)); });
        all('.hbq-actor-pt', function (n) { n.setAttribute('cy', py.toFixed(1)); });
        all('.hbq-actor-arrow', function (n) { n.setAttribute('y1', py.toFixed(1)); n.setAttribute('y2', py.toFixed(1)); n.setAttribute('x2', (px - 6).toFixed(1)); });
        all('.hbq-slow-pt', function (n) { n.setAttribute('cx', sx.toFixed(1)); });
        all('.hbq-slow-arrow', function (n) { n.setAttribute('x1', (sx + 6).toFixed(1)); n.setAttribute('x2', (px - 6).toFixed(1)); });
        all('.hbq-rally-val', function (n) { n.textContent = rally.toFixed(1); });
        all('.hbq-policy-val', function (n) { n.textContent = s.toFixed(2); });
        all('.hbq-slow-val', function (n) { n.textContent = slow.toFixed(2); });
        all('.hbq-gap-val', function (n) { n.textContent = gap.toFixed(2); });
        all('.hbq-win-val', function (n) { n.textContent = win.toFixed(0) + '%'; });
        if (updateVal) updateVal.textContent = u.toFixed(1) + ' units';
        if (updateReadout) updateReadout.textContent = 'Illustrative units: both policies shift to ' + s.toFixed(2) + ', rally ' + rally.toFixed(1) + ' hits, A win share ' + win.toFixed(0) + '%, critic gap ' + gap.toFixed(2) + '.';
      }
      if (updateSlider) { updateSlider.addEventListener('input', drawUpdate); drawUpdate(); }
      show(0);
      var wtDemo = document.getElementById('heartbeatDemo');
      if (wtDemo) wtDemo.wtStep = function (ordinal) { stop(); show(Math.max(0, Math.min(STAGES.length - 1, ordinal | 0))); };
    })();
    