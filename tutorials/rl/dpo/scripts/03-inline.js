
  /* Tool: chosen and rejected against the reference. Two bar pairs, the
     chosen pair and the rejected pair. In each pair a grey bar is the frozen
     reference's log-probability of that reply and a teal bar is the policy's;
     the grey bars never move. Above each pair an arrow shows that reply's
     implicit reward, pointing up when the policy bar is above the reference
     bar and down when below, its length the gap times beta. Between the two
     pairs a margin bar shows the chosen implicit reward minus the rejected
     one. Thick or thin push arrows sit on the two policy bars, up on the
     chosen and down on the rejected, their thickness the weight times beta.
     The model is the first-order picture: the chosen
     and rejected replies each have a gradient direction, and a similarity
     setting fixes how much they point the same way. Per update the chosen
     bar moves by the weight times beta times (|gw|^2 - gw.g l) and the
     rejected bar by the weight times beta times (gw.g l - |gl|^2), so the gap
     between the two policy bars always grows. Toggle off, similarity 0.2
     with equal gradient sizes; toggle on, similarity 0.9 with the rejected
     gradient 1.5 times the chosen one. Play runs twelve updates and stops,
     and pressing Play again starts a fresh run; Step moves one update at a
     time; a knob change resets the run. Nothing plays on load; the tool
     rests paused after update 3. */
  (function () {
    var SVGNS = 'http://www.w3.org/2000/svg';
    var svg = document.getElementById('dpoToolSvg');
    var readout = document.getElementById('dpoReadout');
    var playBtn = document.getElementById('dpoToolPlay');
    var pauseBtn = document.getElementById('dpoToolPause');
    var stepBtn = document.getElementById('dpoToolStep');
    var resetBtn = document.getElementById('dpoToolReset');
    var toggleBtn = document.getElementById('dpoToggle');
    var betaBtns = Array.prototype.slice.call(document.querySelectorAll('#dpoTool [data-beta]'));
    var BASE = 340, REF_H = 130;
    var CX = { chosen: 160, rejected: 480 };
    var BAR = { chosen: { ref: 30, pol: 165 }, rejected: { ref: 350, pol: 485 } };
    var TEAL = 'var(--fig-teal)', GREY = 'var(--fig-grid)', DARK = 'var(--fig-ink)';
    function mk(tag, attrs) {
      var n = document.createElementNS(SVGNS, tag);
      Object.keys(attrs).forEach(function (k) { if (k === 'fill' || k === 'stroke') { n.style.setProperty(k, attrs[k]); } else { n.setAttribute(k, attrs[k]); } });
      svg.appendChild(n);
      return n;
    }
    (function defs() {
      var d = mk('defs', {});
      [['arrGrey', 'var(--fig-muted)'], ['arrTeal', TEAL], ['arrDark', DARK]].forEach(function (pair) {
        var m = document.createElementNS(SVGNS, 'marker');
        m.setAttribute('id', 'dpo' + pair[0]);
        m.setAttribute('viewBox', '0 0 10 10');
        m.setAttribute('refX', '8'); m.setAttribute('refY', '5');
        m.setAttribute('markerWidth', '7'); m.setAttribute('markerHeight', '7');
        m.setAttribute('orient', 'auto-start-reverse');
        m.setAttribute('markerUnits', 'userSpaceOnUse');
        var p = document.createElementNS(SVGNS, 'path');
        p.setAttribute('d', 'M0,0 L10,5 L0,10 z');
        p.setAttribute('style', 'fill:' + pair[1] + ';stroke:none');
        m.appendChild(p);
        d.appendChild(m);
      });
    })();
    function text(x, y, anchor, cls, size, fill, content) {
      var t = mk('text', { x: x, y: y, 'text-anchor': anchor, 'class': cls });
      t.setAttribute('style', 'font-size:' + size + 'px;fill:' + fill);
      t.textContent = content;
      return t;
    }
    /* Pair labels and the implicit-reward labels above the arrows. */
    text(160, 28, 'middle', 'ntitle', 24, 'var(--fig-ink)', 'Summary 1 (chosen)');
    text(480, 28, 'middle', 'ntitle', 24, 'var(--fig-ink)', 'Summary 2 (rejected)');
    text(160, 64, 'middle', 'elabel', 26, 'var(--fig-muted)', 'implicit reward');
    text(480, 64, 'middle', 'elabel', 26, 'var(--fig-muted)', 'implicit reward');
    /* Baseline and bars. */
    mk('line', { x1: 20, y1: BASE, x2: 620, y2: BASE, stroke: 'var(--fig-muted)', 'stroke-width': 2 });
    var bars = {};
    ['chosen', 'rejected'].forEach(function (side) {
      bars[side] = {
        ref: mk('rect', { x: BAR[side].ref, y: BASE - REF_H, width: 125, height: REF_H, rx: 4, fill: GREY, stroke: 'var(--fig-muted)', 'stroke-width': 1 }),
        pol: mk('rect', { x: BAR[side].pol, y: BASE - REF_H, width: 125, height: REF_H, rx: 4, fill: TEAL, stroke: 'var(--fig-teal)', 'stroke-width': 1 })
      };
    });
    var labels = {
      chosenRef: text(BAR.chosen.ref + 62, BASE - 57, 'middle', 'nsub', 26, 'var(--fig-ink)', 'reference'),
      chosenPol: text(BAR.chosen.pol + 62, BASE - 57, 'middle', 'nsub model-lab', 26, 'var(--fig-bg)', 'model'),
      rejRef: text(BAR.rejected.ref + 62, BASE - 57, 'middle', 'nsub', 26, 'var(--fig-ink)', 'reference'),
      rejPol: text(BAR.rejected.pol + 62, BASE - 57, 'middle', 'nsub model-lab', 26, 'var(--fig-bg)', 'model')
    };
    /* Implicit-reward arrows above each pair. */
    var arrows = {
      chosen: mk('line', { x1: CX.chosen, y1: 150, x2: CX.chosen, y2: 150, stroke: 'var(--fig-muted)', 'stroke-width': 2, 'marker-end': 'url(#dpoarrGrey)' }),
      rejected: mk('line', { x1: CX.rejected, y1: 150, x2: CX.rejected, y2: 150, stroke: 'var(--fig-muted)', 'stroke-width': 2, 'marker-end': 'url(#dpoarrGrey)' })
    };
    /* Push arrows on the policy bars. */
    var push = {
      chosen: mk('line', { x1: BAR.chosen.pol + 62, y1: 163, x2: BAR.chosen.pol + 62, y2: 137, stroke: DARK, 'stroke-width': 3, 'marker-end': 'url(#dpoarrDark)' }),
      rejected: mk('line', { x1: BAR.rejected.pol + 62, y1: 207, x2: BAR.rejected.pol + 62, y2: 235, stroke: DARK, 'stroke-width': 3, 'marker-end': 'url(#dpoarrDark)' })
    };
    var pushLabels = {
      chosen: text(BAR.chosen.pol + 86, 151, 'start', 'elabel', 26, 'var(--fig-muted)', 'push'),
      rejected: text(BAR.rejected.pol + 86, 199, 'start', 'elabel', 26, 'var(--fig-muted)', 'push')
    };
    /* Margin bar between the pairs. */
    mk('line', { x1: 190, y1: 432, x2: 450, y2: 432, stroke: 'var(--fig-grid)', 'stroke-width': 20, 'stroke-linecap': 'round' });
    mk('line', { x1: 320, y1: 422, x2: 320, y2: 442, stroke: 'var(--fig-muted)', 'stroke-width': 2 });
    var marginFill = mk('line', { x1: 320, y1: 432, x2: 320, y2: 432, stroke: 'var(--fig-blue)', 'stroke-width': 20, 'stroke-linecap': 'round', 'marker-end': 'url(#dpoarrTeal)' });
    text(88, 436, 'middle', 'nsub', 21, 'var(--fig-muted)', 'Summary 2 ahead');
    text(552, 436, 'middle', 'nsub', 21, 'var(--fig-muted)', 'Summary 1 ahead');
    /* The sim, ported from the plan's S-DPO3 (rev12_sims.js): fixed gradient
       directions with a set similarity, no change of direction during the
       run. c and r are the chosen and rejected implicit rewards. */
    var BETAS = [0.5, 1, 2];
    var betaIdx = 1, like = false, u = 0, c = 0, r = 0;
    function params() {
      return like ? { sim: 0.9, nr: 1.5 } : { sim: 0.2, nr: 1.0 };
    }
    function weight(beta) {
      return 1 / (1 + Math.exp(beta * (c - r)));
    }
    function stepOnce() {
      var beta = BETAS[betaIdx], p = params(), w = weight(beta);
      var gww = 1, gwl = p.sim * p.nr, gll = p.nr * p.nr;
      c += beta * w * (gww - gwl);
      r += beta * w * (gwl - gll);
      u += 1;
    }
    function runTo(n) {
      while (u < n) stepOnce();
    }
    var OUT_RESET = 'The model is the reference, so the pair is level and the push is medium.';
    var OUT_FADING = 'The chosen reply is now ahead, and the push is fading.';
    var OUT_LEARNED = 'The pair is learned, so it gets almost no push.';
    var OUT_STILL = 'At this beta the pair is still being learned when the run ends.';
    var OUT_FALL = 'The gap keeps growing, yet the chosen reply has become less likely than under the reference.';
    /* The verdict follows the bars the reader sees, not the sigmoid weight
       alone: the weight falls below 0.1 after one update at high beta while
       the bars have barely moved, so the weight alone calls an unmoved pair
       learned. Learned means the chosen bar sits at least 100 px above the
       rejected bar; a run that ends short of that is still being learned. */
    function outcome() {
      var beta = BETAS[betaIdx];
      if (u === 0) return OUT_RESET;
      if (like && c < 0) return OUT_FALL;
      var gap = polHeight(c, beta) - polHeight(r, beta);
      if (gap >= 100) return OUT_LEARNED;
      if (u === 12) return OUT_STILL;
      return OUT_FADING;
    }
    function polHeight(v, beta) {
      var h = REF_H + (v / beta) * 40;
      if (h < 48) h = 48;
      if (h > 260) h = 260;
      return h;
    }
    function render() {
      var beta = BETAS[betaIdx], w = weight(beta);
      var hc = polHeight(c, beta), hr = polHeight(r, beta);
      bars.chosen.pol.setAttribute('y', BASE - hc);
      bars.chosen.pol.setAttribute('height', hc);
      bars.rejected.pol.setAttribute('y', BASE - hr);
      bars.rejected.pol.setAttribute('height', hr);
      labels.chosenPol.setAttribute('y', BASE - hc / 2 + 8);
      labels.rejPol.setAttribute('y', BASE - hr / 2 + 8);
      /* Implicit-reward arrows: length the gap times beta, up when the
         policy bar is above its reference, down when below. */
      [['chosen', c], ['rejected', r]].forEach(function (pair) {
        var side = pair[0], v = pair[1], a = arrows[side];
        var len = Math.abs(v) * 20;
        if (len < 4) len = 4;
        if (len > 76) len = 76;
        if (v >= 0) { a.setAttribute('y1', 150); a.setAttribute('y2', 150 - len); }
        else { a.setAttribute('y1', 150); a.setAttribute('y2', 150 + len); }
      });
      /* Push arrows: thickness the weight times beta. */
      var th = 1 + w * beta * 3.5;
      push.chosen.setAttribute('stroke-width', th.toFixed(2));
      push.rejected.setAttribute('stroke-width', th.toFixed(2));
      var tc = BASE - hc, tr = BASE - hr;
      push.chosen.setAttribute('y1', tc - 14);
      push.chosen.setAttribute('y2', tc - 40);
      push.rejected.setAttribute('y1', tr - 36);
      push.rejected.setAttribute('y2', tr - 8);
      pushLabels.chosen.setAttribute('y', tc - 26);
      pushLabels.rejected.setAttribute('y', tr - 44);
      /* Margin bar: chosen implicit reward minus rejected, from the centre
         toward the chosen end. */
      var m = c - r, mx = 320 + m * 55;
      if (mx > 446) mx = 446;
      marginFill.setAttribute('x2', mx);
      readout.textContent = outcome();
      stepBtn.disabled = (u === 12);
    }
    var timer = null, playing = false, paused = false, TICK = 3000;
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      playing = false; paused = false;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
      pauseBtn.disabled = true;
    }
    function tick() {
      if (!playing) return;
      if (u >= 12) { stop(); render(); return; }
      stepOnce();
      render();
      if (u >= 12) stop();
    }
    function startRun() {
      playing = true; paused = false;
      playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
      pauseBtn.disabled = false;
      try { playScrollEnsure(document.getElementById('dpoTool')); } catch (e) {}
      timer = setInterval(tick, TICK);
    }
    playBtn.addEventListener('click', function () {
      if (playing) { stop(); return; }
      if (paused) {
        playing = true; paused = false;
        playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
        pauseBtn.disabled = false;
        timer = setInterval(tick, TICK);
        return;
      }
      if (u >= 12) resetState();
      startRun();
    });
    pauseBtn.addEventListener('click', function () {
      if (!playing) return;
      if (timer) { clearInterval(timer); timer = null; }
      playing = false; paused = true;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
      pauseBtn.disabled = true;
    });
    stepBtn.addEventListener('click', function () {
      stop();
      if (u < 12) { stepOnce(); render(); }
    });
    function resetState() {
      stop();
      u = 0; c = 0; r = 0;
      render();
    }
    function resetRun() {
      betaIdx = 1; like = false;
      betaBtns.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-beta') === '1' ? 'true' : 'false'); });
      toggleBtn.setAttribute('aria-pressed', 'false');
      resetState();
      /* Reset restores the load rest state: beta mid, toggle off, paused after update 3. */
      runTo(3);
      render();
    }
    resetBtn.addEventListener('click', resetRun);
    betaBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        betaIdx = BETAS.indexOf(parseFloat(b.getAttribute('data-beta')));
        betaBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        resetState();
      });
    });
    toggleBtn.addEventListener('click', function () {
      like = !like;
      toggleBtn.setAttribute('aria-pressed', like ? 'true' : 'false');
      resetState();
    });
    /* Rest state: beta mid, toggle off, paused after update 3. */
    runTo(3);
    render();
    var wtDemo = document.getElementById('dpoTool');
    if (wtDemo) wtDemo.wtStep = function (ordinal) {
      resetState();
      runTo(Math.max(0, Math.min(12, ordinal | 0)));
      render();
    };
  })();
  