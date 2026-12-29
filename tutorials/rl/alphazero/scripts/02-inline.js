
  /* Walkthrough: one AlphaZero search on the chess tree. Play steps through
     each step once and stops. */
  (function () {
    var playBtn = document.getElementById('azPlay');
    var prevBtn = document.getElementById('azPrev');
    var nextBtn = document.getElementById('azNext');
    var step = document.getElementById('azStep');
    var stepName = document.getElementById('azStepName');
    var stats = document.getElementById('azOutcome');
    var note = document.getElementById('azWalkNote');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#azDots .dt-dot'));
    var STAGES = [
      { name: 'start at the root', text: 'One simulation starts at the current position.',
        lines: [], terms: [] },
      { name: 'select', text: 'The simulation follows the best score plus bonus down to a position not yet in the tree.',
        lines: [0, 1], terms: ['U', 'P', 'N', 'astar', 'Q'] },
      { name: 'expand', text: 'The network judges the new position, and its move chances become the new priors.',
        lines: [2], terms: ['p', 'v', 'f', 's'] },
      { name: 'flip', text: 'The new position\u2019s value is turned to the view of the player who chose the move into it.',
        lines: [3], terms: ['v'] },
      { name: 'back up', text: 'The value climbs back to the root, flipping at each level, and every edge on the path counts one more visit.',
        lines: [4, 5], terms: ['v', 'N', 'Q'] },
      { name: 'repeat', text: 'Many simulations later, visits concentrate on a few moves.',
        lines: [], terms: [] },
      { name: 'move', text: 'The real move is chosen from the root\u2019s visit shares.',
        lines: [6], terms: ['pi', 'N'] },
      { name: 'learn', text: 'When the game ends, every stored position is labelled with the result, and the network learns from them.',
        lines: [7], terms: ['z', 'v', 'pi', 'p', 'theta', 'cL2'] }
    ];
    var cur = 0;
    function el(id) { return document.getElementById(id); }
    /* The chosen path is root -> middle node -> new leaf. */
    var PATH_EDGES = ['azWkE1', 'azWkE12'];
    var PATH_NODES = ['azWkN1', 'azWkL2'];
    var ALL_EDGES = ['azWkE0', 'azWkE1', 'azWkE2', 'azWkE10', 'azWkE11', 'azWkE12', 'azWkE13', 'azWkE14', 'azWkE15'];
    var ALL_NODES = ['azWkRoot', 'azWkN0', 'azWkN1', 'azWkN2', 'azWkL0', 'azWkL1', 'azWkL2', 'azWkL3', 'azWkL4', 'azWkL5'];
    function noteText(i) {
      return i === 0
        ? 'No line shows in this step: one simulation just starts at the current position.'
        : 'No line shows in this step: the search just runs more simulations.';
    }
    function setNote(i) {
      if (!note) return;
      if (i === 0 || i === 5) {
        note.style.display = '';
        note.textContent = noteText(i);
      } else {
        note.style.display = 'none';
      }
    }
    function setHL(id, on) {
      var n = el(id);
      if (n) n.classList.toggle('eq-hl', !!on);
    }
    function setDim(id, on) {
      var n = el(id);
      if (n) n.classList.toggle('eq-dim', !!on);
    }
    function setEdgeWidth(id, w) {
      var n = el(id);
      if (n) n.style.strokeWidth = w + 'px';
    }
    function drawTree(i) {
      ALL_EDGES.forEach(function (id) { setHL(id, false); setDim(id, false); setEdgeWidth(id, 2); });
      ALL_NODES.forEach(function (id) { setHL(id, false); setDim(id, false); });
      setHL('azWkNet', false);
      var net = el('azWkNet'), netEdge = el('azWkNetEdge'), sign = el('azWkSign');
      if (net) net.setAttribute('opacity', '0.35');
      if (netEdge) netEdge.style.opacity = '0.35';
      if (sign) sign.style.display = 'none';
      if (i === 0) {
        setHL('azWkRoot', true);
      } else if (i === 1) {
        PATH_EDGES.forEach(function (id) { setHL(id, true); });
        PATH_NODES.forEach(function (id) { setHL(id, true); });
        ALL_EDGES.forEach(function (id) { if (PATH_EDGES.indexOf(id) === -1) setDim(id, true); });
        ALL_NODES.forEach(function (id) { if (id !== 'azWkRoot' && PATH_NODES.indexOf(id) === -1) setDim(id, true); });
      } else if (i === 2) {
        setHL('azWkL2', true);
        if (net) { net.setAttribute('opacity', '1'); setHL('azWkNet', true); }
        if (netEdge) netEdge.style.opacity = '1';
      } else if (i === 3) {
        setHL('azWkE12', true);
        if (sign) sign.style.display = '';
      } else if (i === 4) {
        PATH_EDGES.forEach(function (id) { setHL(id, true); setEdgeWidth(id, 5); });
        PATH_NODES.forEach(function (id) { setHL(id, true); });
        if (sign) sign.style.display = '';
      } else if (i === 5) {
        setEdgeWidth('azWkE0', 2); setEdgeWidth('azWkE1', 7); setEdgeWidth('azWkE2', 3);
        setEdgeWidth('azWkE10', 2); setEdgeWidth('azWkE11', 2); setEdgeWidth('azWkE12', 6);
        setEdgeWidth('azWkE13', 2); setEdgeWidth('azWkE14', 2); setEdgeWidth('azWkE15', 3);
        setHL('azWkE1', true); setHL('azWkE12', true);
      } else if (i === 6) {
        setEdgeWidth('azWkE0', 2); setEdgeWidth('azWkE1', 7); setEdgeWidth('azWkE2', 3);
        setHL('azWkE1', true); setHL('azWkN1', true);
      } else if (i === 7) {
        if (net) { net.setAttribute('opacity', '1'); setHL('azWkNet', true); }
        setHL('azWkRoot', true);
      }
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
      step.value = i;
      stepName.textContent = STAGES[i].name;
      drawTree(i);
      setNote(i);
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
      prevBtn.disabled = (i === 0);
      nextBtn.disabled = (i === STAGES.length - 1);
      stats.textContent = STAGES[i].text;
      syncEq('azWalkEq', STAGES[i].lines, STAGES[i].terms);
      sizeAzWalkWrap();
    }
    function sizeAzWalkWrap() {
      var card = document.getElementById('azWalkEq');
      var wrap = document.getElementById('azWalkEqWrap');
      if (card && wrap) {
        wrap.style.minHeight = Math.ceil(card.getBoundingClientRect().height) + 'px';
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
      try { playScrollEnsure(document.getElementById('azWalk')); } catch (e) {}
      show(0);
      for (var j = 1; j < STAGES.length; j++) {
        (function (kk, tt) {
          timers.push(setTimeout(function () { if (playing) show(kk); }, tt));
        })(j, j * STEP);
      }
      timers.push(setTimeout(stop, STAGES.length * STEP));
    });
    document.getElementById('azReset').addEventListener('click', function () { stop(); show(0); });
    /* Walkthrough stage hook. Ordinal 0 to 7 shows that stage directly. */
    document.getElementById('azWalk').wtStep = function (ordinal) { var n = Math.round(Number(ordinal)); if (!isFinite(n)) n = 0; stop(); show(Math.max(0, Math.min(STAGES.length - 1, n))); };
    prevBtn.addEventListener('click', function () { stop(); if (cur > 0) show(cur - 1); });
    nextBtn.addEventListener('click', function () { stop(); if (cur < STAGES.length - 1) show(cur + 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { stop(); show(j); }); });
    step.addEventListener('input', function () { stop(); show(parseInt(step.value, 10)); });
    document.addEventListener('DOMContentLoaded', function () {
      syncEq('azWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    /* The walk card's terms are KaTeX spans, which site-math.js builds after
       this script runs; re-apply the highlight once typesetting is done. */
    document.addEventListener('sitemath:ready', function () {
      syncEq('azWalkEq', STAGES[cur].lines, STAGES[cur].terms);
    });
    var azLastW = 0, azRT = null;
    function reserveAzHeights() {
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
      var stepLabel = stepName.parentNode, prevName = stepName.textContent, maxLabel = 0;
      stepLabel.style.minHeight = '';
      STAGES.forEach(function (s) {
        stepName.textContent = s.name;
        maxLabel = Math.max(maxLabel, stepLabel.getBoundingClientRect().height);
      });
      stepName.textContent = prevName;
      stepLabel.style.minHeight = Math.ceil(maxLabel) + 'px';
      /* Per-stage wrap sizing: the wrap's min-height tracks the card's
         height at the current stage, measured after that stage's lines
         are lit, so a short stage sits above no blank space. The wrap
         never holds a taller stage's height under a short card. */
      var card = document.getElementById('azWalkEq');
      if (card) card.style.minHeight = '';
      sizeAzWalkWrap();
    }
    window.addEventListener('resize', function () {
      if (azRT) clearTimeout(azRT);
      azRT = setTimeout(function () {
        if (window.innerWidth !== azLastW) { azLastW = window.innerWidth; reserveAzHeights(); }
      }, 150);
    });
    document.addEventListener('sitemath:ready', reserveAzHeights);
    window.addEventListener('load', reserveAzHeights);
    show(0);
  })();

  