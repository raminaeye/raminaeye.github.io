
  /* Tool: labeler size and order. Sixty dots, each one pair of summaries from
     a hidden sample of 4,000 simulated pairs. A dot's place on the axis shows
     which summary the labeler leans toward; its ring is the person's pick and
     a filled dot agrees with the person. In one order the order swaps six
     times, then the field stops with a jump trail on every pick that flipped.
     In both orders the dots sit at the averaged lean and nothing flips. The
     bar is the simulated sample's share that agrees with people. Autoplay runs
     once on load and once after each control change, then still.
     Play replays the six-swap run on its own. From both-orders mode it
     runs the six swaps in one order, then returns to the mode picked. */
  (function () {
    var SVGNS = 'http://www.w3.org/2000/svg';
    var svg = document.getElementById('rlaifFieldSvg');
    var barFill = document.getElementById('rlaifBarFill');
    var readout = document.getElementById('rlaifReadout');
    var runline = document.getElementById('rlaifRunline');
    var playBtn = document.getElementById('rlaifToolPlay');
    var sizeInput = document.getElementById('rlaifSize');
    var oneBtn = document.getElementById('rlaifOne');
    var bothBtn = document.getElementById('rlaifBoth');
    var wordSpans = Array.prototype.slice.call(document.querySelectorAll('.rlaif-knob-words span'));
    /* The sim, ported from the plan's S-RLAIF-JS: lean is the quality weight
       times the pair's quality gap, plus a signed position bias (positive
       toward the first-shown summary), plus logistic noise. Draw order per
       pair is u1, u2, a, b. */
    function mulberry32(a) {
      return function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        var t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    var STOPS = [[0.4, -0.9], [1.5, -0.35], [2.0, 0.25]];
    function compute(seed, w, s) {
      var rnd = mulberry32(seed), pairs = [], ag1 = 0, ag2 = 0, n = 4000;
      for (var i = 0; i < n; i++) {
        var u1 = rnd() || 1e-12, u2 = rnd();
        var gap = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        var a = rnd(); a = Math.min(Math.max(a, 1e-12), 1 - 1e-12);
        var n1 = Math.log(a / (1 - a));
        var b = rnd(); b = Math.min(Math.max(b, 1e-12), 1 - 1e-12);
        var n2 = Math.log(b / (1 - b));
        var l1 = w * gap + s + n1, l2 = -w * gap + s + n2;
        var p1a = l1 > 0, p1b = !(l2 > 0), person = gap > 0;
        if (p1a === person) ag1++;
        if (((l1 - l2) / 2 > 0) === person) ag2++;
        if (i < 60) pairs.push({ l1: l1, l2: l2, person: person, flip: p1a !== p1b });
      }
      return { pairs: pairs, ag1: ag1 / n, ag2: ag2 / n };
    }
    var CX0 = 190, SCALE = 38, CLAMP = 4;
    function leanToX(lean) {
      if (lean > CLAMP) lean = CLAMP;
      if (lean < -CLAMP) lean = -CLAMP;
      return CX0 + lean * SCALE;
    }
    function yFor(i) {
      return 28 + (i % 10) * 16 + ((i * 37) % 7 - 3) * 2;
    }
    var BLUE = 'var(--fig-blue)', ORANGE = 'var(--fig-amber)';
    function ringOf(p) { return p.person ? BLUE : ORANGE; }
    /* Build the field once: axis, end labels, then one trail line and one
       dot per pair. */
    var dots = [], trails = [];
    (function build() {
      var axis = document.createElementNS(SVGNS, 'line');
      axis.setAttribute('x1', 24); axis.setAttribute('y1', 196);
      axis.setAttribute('x2', 356); axis.setAttribute('y2', 196);
      axis.style.stroke = 'var(--fig-muted)'; axis.setAttribute('stroke-width', 2);
      svg.appendChild(axis);
      var tick = document.createElementNS(SVGNS, 'line');
      tick.setAttribute('x1', 190); tick.setAttribute('y1', 185);
      tick.setAttribute('x2', 190); tick.setAttribute('y2', 207);
      tick.style.stroke = 'var(--fig-muted)'; tick.setAttribute('stroke-width', 3);
      svg.appendChild(tick);
      var left = document.createElementNS(SVGNS, 'text');
      left.setAttribute('x', 24); left.setAttribute('y', 218);
      left.setAttribute('text-anchor', 'start');
      left.setAttribute('class', 'rlaif-field-lab');
      left.setAttribute('style', 'font-size:14px;font-weight:400;fill:var(--fig-muted)');
      left.textContent = 'prefers Summary 2';
      svg.appendChild(left);
      var right = document.createElementNS(SVGNS, 'text');
      right.setAttribute('x', 356); right.setAttribute('y', 218);
      right.setAttribute('text-anchor', 'end');
      right.setAttribute('class', 'rlaif-field-lab');
      right.setAttribute('style', 'font-size:14px;font-weight:400;fill:var(--fig-muted)');
      right.textContent = 'prefers Summary 1';
      svg.appendChild(right);
      for (var i = 0; i < 60; i++) {
        var tr = document.createElementNS(SVGNS, 'line');
        tr.setAttribute('y1', yFor(i)); tr.setAttribute('y2', yFor(i));
        tr.style.stroke = 'var(--fig-muted)'; tr.setAttribute('stroke-width', 1.5);
        tr.setAttribute('stroke-dasharray', '4 3');
        tr.style.display = 'none';
        svg.appendChild(tr);
        trails.push(tr);
        var dot = document.createElementNS(SVGNS, 'circle');
        dot.setAttribute('class', 'rlaif-dot');
        dot.setAttribute('cy', yFor(i));
        dot.setAttribute('r', 5.5);
        dot.setAttribute('stroke-width', 2.5);
        svg.appendChild(dot);
        dots.push(dot);
      }
    })();
    var seed = 0, stopIdx = 1, mode = 'one', running = false, timers = [];
    var cur = null;
    var READOUT_ONE = 'Each dot is one simulated pair; its place shows which way the labeler leans. Further out means a stronger lean.';
    var READOUT_BOTH = 'No picks flip, because both orders are averaged. Each dot is one simulated pair; its place shows which way the labeler leans. Further out means a stronger lean.';
  var RUNLINE_ONE = 'Play swaps the order six times, then the dots stop moving, with a trail on every pick that flipped.';
  var RUNLINE_BOTH = 'Play swaps the order six times, then returns to both orders averaged.';
  var savedMode = null;
    function setDots(leanFn) {
      cur.pairs.forEach(function (p, i) {
        var lean = leanFn(p);
        var dot = dots[i];
        dot.setAttribute('cx', leanToX(lean));
        dot.style.stroke = ringOf(p);
        dot.style.fill = (lean > 0) === p.person ? ringOf(p) : 'var(--fig-bg)';
      });
    }
    function setTrails(show) {
      cur.pairs.forEach(function (p, i) {
        var tr = trails[i];
        if (show && p.flip) {
          tr.setAttribute('x1', leanToX(p.l1));
          tr.setAttribute('x2', leanToX(-p.l2));
          tr.style.display = '';
        } else {
          tr.style.display = 'none';
        }
      });
    }
    function setBar(agree) {
      barFill.style.width = (agree * 100).toFixed(1) + '%';
    }
    function clearTimers() {
      timers.forEach(function (t) { clearTimeout(t); });
      timers = [];
      running = false;
      if (playBtn) playBtn.textContent = 'Play';
    }
    /* Six swaps, then rest on the first order: orders 1, 2, 1, 2, 1, 2, 1. */
    var FRAMES = [1, 2, 1, 2, 1, 2, 1], FRAME_MS = 2000;
    function runOnce() {
      clearTimers();
      running = true;
      if (playBtn) playBtn.textContent = 'Stop';
      setTrails(false);
      setDots(function (p) { return p.l1; });
      setBar(cur.ag1);
      readout.textContent = READOUT_ONE;
      if (runline) { runline.textContent = RUNLINE_ONE; runline.style.display = ''; }
      FRAMES.forEach(function (seat, k) {
        if (k === 0) return;
        timers.push(setTimeout(function () {
          setDots(function (p) { return seat === 1 ? p.l1 : -p.l2; });
        }, k * FRAME_MS));
      });
      timers.push(setTimeout(function () {
        running = false;
        setTrails(true);
        if (playBtn) playBtn.textContent = 'Play';
        restoreSavedMode();
      }, (FRAMES.length - 1) * FRAME_MS));
    }
    function glideBoth() {
      clearTimers();
      setTrails(false);
      setDots(function (p) { return (p.l1 - p.l2) / 2; });
      setBar(cur.ag2);
      readout.textContent = READOUT_BOTH;
      /* The runline says what Play does, so it stays visible in both-orders mode. */
      if (runline) { runline.textContent = RUNLINE_BOTH; runline.style.display = ''; }
    }
    /* The reader's mode choice survives Play: pressing Play from
       both-orders mode runs the six swaps in one order, then the mode
       picked returns, with the bar and dots matching that mode. */
    function restoreSavedMode() {
      if (!savedMode) return;
      savedMode = null;
      mode = 'both';
      oneBtn.setAttribute('aria-pressed', 'false');
      bothBtn.setAttribute('aria-pressed', 'true');
      glideBoth();
    }
    function loadStop(nextSeed) {
      if (nextSeed) seed = (seed + 1) % 8;
      cur = compute(seed, STOPS[stopIdx][0], STOPS[stopIdx][1]);
      if (mode === 'one') runOnce(); else glideBoth();
    }
    function markWord() {
      wordSpans.forEach(function (sp, j) {
        sp.style.fontWeight = '400'; sp.style.textDecoration = (j === stopIdx) ? 'underline' : 'none';
        sp.style.color = (j === stopIdx) ? 'var(--fig-ink)' : 'var(--fig-muted)';
      });
    }
    sizeInput.addEventListener('input', function () {
      stopIdx = parseInt(sizeInput.value, 10);
      markWord();
    });
    sizeInput.addEventListener('change', function () {
      stopIdx = parseInt(sizeInput.value, 10);
      markWord();
      loadStop(true);
    });
    function setMode(m) {
      if (m === mode) return;
      mode = m;
      oneBtn.setAttribute('aria-pressed', m === 'one' ? 'true' : 'false');
      bothBtn.setAttribute('aria-pressed', m === 'both' ? 'true' : 'false');
      loadStop(true);
    }
    oneBtn.addEventListener('click', function () { savedMode = null; setMode('one'); });
    bothBtn.addEventListener('click', function () { savedMode = null; setMode('both'); });
    if (playBtn) playBtn.addEventListener('click', function () {
      if (running) {
        clearTimers();
        if (savedMode) { restoreSavedMode(); return; }
        setTrails(false);
        setDots(function (p) { return p.l1; });
        setBar(cur.ag1);
        readout.textContent = READOUT_ONE;
        if (runline) { runline.textContent = RUNLINE_ONE; runline.style.display = ''; }
        return;
      }
      if (mode !== 'one') {
        savedMode = mode;
        setMode('one');
        return;
      }
      runOnce();
    });
    /* Walkthrough stages, from the spoken tool segment: extra small in
       one order, then large in one order, then large with both orders
       averaged. The settled one order state shows its trails at once.
       No timer is started and the sample seed does not move, so seeking
       back shows the same dots. */
    document.getElementById('rlaifTool').wtStep = function (ordinal) {
      var presets = [{ size: 0, mode: 'one' }, { size: 2, mode: 'one' }, { size: 2, mode: 'both' }];
      var n = Math.round(Number(ordinal));
      if (!isFinite(n)) n = 0;
      n = Math.max(0, Math.min(presets.length - 1, n));
      clearTimers();
      savedMode = null;
      stopIdx = presets[n].size;
      sizeInput.value = String(stopIdx);
      markWord();
      mode = presets[n].mode;
      oneBtn.setAttribute('aria-pressed', mode === 'one' ? 'true' : 'false');
      bothBtn.setAttribute('aria-pressed', mode === 'both' ? 'true' : 'false');
      cur = compute(seed, STOPS[stopIdx][0], STOPS[stopIdx][1]);
      if (mode === 'both') { glideBoth(); return; }
      setDots(function (p) { return p.l1; });
      setTrails(true);
      setBar(cur.ag1);
      readout.textContent = READOUT_ONE;
      if (runline) { runline.textContent = RUNLINE_ONE; runline.style.display = ''; }
    };
    markWord();
    loadStop(false);
  })();
  