
  /* ============ Tool (a): GradNorm schematic replay ============ */
  (function () {
    var STEPS = 600, KLR = 0.02, NPTS = 150;
    var C = { gray: '#7f8c8d', red: '#e74c3c', purple: '#8e44ad', blue: '#2e86c1', orange: '#d68910' };
    var NS = 'http://www.w3.org/2000/svg';

    function fmt(v) { return v < 0.001 ? 'under 0.001' : v.toFixed(3); }
    function fmtGap(v) { return Math.round(v) + ':1'; }

    /* Port of the app's GradNormSim run(): schematic 2-task replay. */
    function runAll(S2, alpha) {
      var S = [1, S2];
      function run(mode) {
        var L = [1, 1], w = [1, 1];
        var l1 = [], l2 = [], w1 = [], w2 = [], gap = [];
        for (var t = 0; t < STEPS; t++) {
          var G = [w[0] * S[0] * L[0], w[1] * S[1] * L[1]];
          var sum = G[0] + G[1] || 1e-9;
          gap.push(G[1] / Math.max(G[0], 1e-9));
          if (mode === 'alone1') L[0] *= Math.exp(-KLR);
          else if (mode === 'alone2') L[1] *= Math.exp(-KLR);
          else for (var i = 0; i < 2; i++) L[i] *= Math.exp(-KLR * (G[i] / sum));
          if (mode === 'gn') {
            var meanG = (G[0] + G[1]) / 2;
            var meanR = (L[0] + L[1]) / 2 || 1e-9;
            for (var j = 0; j < 2; j++) {
              var r = L[j] / meanR;
              var target = meanG * Math.pow(r, alpha);
              var grad = Math.sign(G[j] - target) * S[j] * L[j];
              w[j] -= 0.015 * (grad / (S[j] * L[j] + 1e-9)) * Math.min(1, Math.abs(G[j] - target) / (meanG + 1e-9));
              w[j] = Math.max(0.02, w[j]);
            }
            var ws = w[0] + w[1]; w[0] *= 2 / ws; w[1] *= 2 / ws;
          }
          l1.push(L[0]); l2.push(L[1]); w1.push(w[0]); w2.push(w[1]);
        }
        return { l1: l1, l2: l2, w1: w1, w2: w2, gap: gap };
      }
      return { a1: run('alone1'), a2: run('alone2'), eq: run('eq'), gn: run('gn') };
    }

    function ds(a) {
      var o = [], step = (a.length - 1) / (NPTS - 1);
      for (var i = 0; i < NPTS; i++) o.push(a[Math.round(i * step)]);
      return o;
    }

    /* Value labels sit in a left gutter of width PL, outside the plot, so
       no curve ever runs under them. Phones get a taller plot so the curves
       near loss 1 spread out. */
    var PHONE_CH = (document.getElementById('gnSvg0').getBoundingClientRect().width || window.innerWidth) < 420;
    var W = 320, H = PHONE_CH ? (window.innerWidth <= 480 ? 130 : 150) : 120, P = 10, PL = PHONE_CH ? 58 : 46, FS = PHONE_CH ? 16 : 13;
    ['gnSvg0', 'gnSvg2'].forEach(function (id) { document.getElementById(id).setAttribute('viewBox', '0 0 320 ' + (H + 30)); });
    function mapX(i) { return PL + (i / (NPTS - 1)) * (W - PL - P); }
    function mapY(v, lo, hi, log) {
      var t = log ? Math.log10(Math.max(v, 1e-9)) : v;
      return H - P - ((t - lo) / ((hi - lo) || 1)) * (H - 2 * P);
    }
    function ptsStr(pts, lo, hi, log, upto) {
      var n = (upto == null) ? pts.length : upto, s = [];
      for (var i = 0; i < n; i++) s.push(mapX(i).toFixed(1) + ',' + mapY(pts[i], lo, hi, log).toFixed(1));
      return s.join(' ');
    }
    function mk(tag, attrs, parent) {
      var el = document.createElementNS(NS, tag);
      for (var k in attrs) el.setAttribute(k, attrs[k]);
      parent.appendChild(el);
      return el;
    }

    /* Panel definitions: (a) the quiet task's loss, (b) the weights. */
    var panels = [
      { svg: 'gnSvg0', box: 'gnPanel0', readId: 'gnRead0', log: true, ghost: 0.3,
        series: function (d) { return [
          { pts: ds(d.a1.l1), c: C.gray },
          { pts: ds(d.eq.l1), c: C.red, full: true },
          { pts: ds(d.gn.l1), c: C.purple, star: true }
        ]; },
        readRest: function (d) { return 'step 0 of 600'; },
        readFinal: function (d) { return 'step 600 of 600'; } },
      { svg: 'gnSvg2', box: 'gnPanel2', readId: 'gnRead2', log: false, ghost: 0.12,
        series: function (d) { return [
          { pts: ds(d.gn.w1), c: C.blue, star: true },
          { pts: ds(d.gn.w2), c: C.orange, star: true }
        ]; },
        readRest: function (d) { return ''; },
        readFinal: function (d) { return ''; } }
    ];

    var built = panels.map(function (p) {
      var svg = document.getElementById(p.svg);
      return { p: p, svg: svg, lines: [], ghosts: [], dots: [], lo: 0, hi: 1 };
    });

    var state = { d: null, S2: 300, alpha: 0.5, playing: false, timers: [], stage: -1, paused: false, curI: 0 };

    /* Fixed y-domains, computed once over the full control range
       (S2 30..600, alpha 0..2). The old code autoscaled every render, which
       normalized the S2 change away: the preview ghosts sat pixel-identical
       at every slider position. With a fixed frame, dragging a slider moves
       the curves inside the frame, which is what the caption promises. */
    var FIXED = panels.map(function (p) {
      var lo = Infinity, hi = -Infinity;
      [30, 150, 300, 600].forEach(function (S2) {
        [0, 0.5, 2].forEach(function (a) {
          var dd = runAll(S2, a);
          p.series(dd).forEach(function (s) {
            s.pts.forEach(function (v) {
              var t = p.log ? Math.log10(Math.max(v, 1e-9)) : v;
              if (t < lo) lo = t;
              if (t > hi) hi = t;
            });
          });
        });
      });
      if (!(hi > lo)) { lo = 0; hi = 1; }
      var pad = (hi - lo) * 0.04;
      return { lo: lo - pad, hi: hi + pad };
    });

    /* Log panel: a gridline and a value label at every second power of ten,
       so the reader can match the final readout to the curves. */
    built.forEach(function (b, bi) {
      if (!b.p.log) return;
      var lo = FIXED[bi].lo, hi = FIXED[bi].hi;
      for (var e = 0; e >= Math.ceil(lo); e -= 2) {
        var v = Math.pow(10, e), y = mapY(v, lo, hi, true);
        mk('line', { x1: PL, x2: W - P, y1: y, y2: y, stroke: 'rgba(44,62,80,0.16)', 'stroke-width': 1 }, b.svg);
        /* Every label sits in the left gutter, level with its gridline. */
        var t = mk('text', { x: PL - 5, y: y + 4.5, 'text-anchor': 'end', 'font-size': FS, fill: '#5d6d7e' }, b.svg);
        t.textContent = (e === 0 ? '1' : v.toFixed(-e));
      }
    });

    /* Horizontal axis on both panels: a tick every 200 training steps under
       the plot area (curves stay inside y 10..110), below the weights panel's
       0 label, with the end values and the axis name on one row. */
    built.forEach(function (b) {
      mk('line', { x1: PL, x2: W - P, y1: H - P + 15, y2: H - P + 15, stroke: 'rgba(44,62,80,0.35)', 'stroke-width': 1 }, b.svg);
      [0, 200, 400, 600].forEach(function (st) {
        var x = PL + (st / STEPS) * (W - PL - P);
        mk('line', { x1: x, x2: x, y1: H - P + 15, y2: H - P + 20, stroke: 'rgba(44,62,80,0.5)', 'stroke-width': 1 }, b.svg);
      });
      [[PL, 'start', '0'], [(PL + W - P) / 2, 'middle', 'training step'], [W - P, 'end', '600']].forEach(function (a) {
        var t = mk('text', { x: a[0], y: H - P + 35, 'text-anchor': a[1], 'font-size': FS, fill: '#5d6d7e' }, b.svg);
        t.textContent = a[2];
      });
    });

    /* Weights panel: gridlines and value labels at weights 0, 1 and 2, all at
       the right end, clear of the dashed preview at the left. No weight goes
       below 0 or above 2 (the two always sum to 2), so the 0 label sits under
       its line and the 1 and 2 labels sit above theirs, where no curve ends. */
    built.forEach(function (b, bi) {
      if (b.p.log) return;
      var lo = FIXED[bi].lo, hi = FIXED[bi].hi;
      [0, 1, 2].forEach(function (v) {
        var y = mapY(v, lo, hi, false);
        mk('line', { x1: PL, x2: W - P, y1: y, y2: y, stroke: 'rgba(44,62,80,0.16)', 'stroke-width': 1 }, b.svg);
        var t = mk('text', { x: PL - 5, y: y + 4.5, 'text-anchor': 'end', 'font-size': FS, fill: '#5d6d7e' }, b.svg);
        t.textContent = String(v);
      });
    });

    function seriesOf(b, d) { return b.p.series(d); }

    function renderRest() {
      var d = state.d;
      built.forEach(function (b, bi) {
        var ss = seriesOf(b, d);
        /* Fixed frame (see FIXED above): never autoscale here. */
        var lo = FIXED[bi].lo, hi = FIXED[bi].hi;
        b.lo = lo; b.hi = hi;
        if (b.lines.length !== ss.length) {
          b.lines.forEach(function (ln) { ln.parentNode.removeChild(ln); });
          b.lines = ss.map(function () { return mk('polyline', { fill: 'none', 'stroke-width': 2, points: '', style: 'display:none' }, b.svg); });
        }
        b.lines.forEach(function (ln) { ln.style.display = 'none'; });
        b.ghosts.forEach(function (g) { g.parentNode.removeChild(g); });
        b.dots.forEach(function (c) { c.parentNode.removeChild(c); });
        b.ghosts = []; b.dots = [];
        ss.forEach(function (s, si) {
          var ln = b.lines[si];
          ln.setAttribute('stroke', s.c);
          if (s.full) {
            /* The equal-weights run is the baseline the slider sets, so its
               whole curve is previewed: a bigger scale pushes its drop
               later, which shows at rest across the whole slider range. */
            b.ghosts.push(mk('polyline', { fill: 'none', stroke: s.c, 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0.45, points: ptsStr(s.pts, lo, hi, b.p.log) }, b.svg));
          }
          if (s.star) {
            /* The dashed preview shows only the opening of the run (enough
               for a slider change to move it), never where the run ends:
               the full trajectory is what Play draws. */
            var g = mk('polyline', { fill: 'none', stroke: s.c, 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0.45, points: ptsStr(s.pts, lo, hi, b.p.log, Math.max(2, Math.ceil(NPTS * b.p.ghost))) }, b.svg);
            b.ghosts.push(g);
          }
          if (b.p.log && (s.full || s.star)) {
            /* An open circle marks where this run's quiet loss has halved,
               so a slider change moves it along the step axis at rest. */
            var half = -1;
            for (var q = 0; q < s.pts.length; q++) { if (s.pts[q] <= 0.5) { half = q; break; } }
            if (half > 0) b.ghosts.push(mk('circle', { cx: mapX(half), cy: mapY(s.pts[half], lo, hi, true), r: 4, fill: '#fff', stroke: s.c, 'stroke-width': 2, 'data-halfi': half }, b.svg));
          }
          var c0 = mk('circle', { cx: mapX(0), cy: mapY(s.pts[0], lo, hi, b.p.log), r: 3.5, fill: s.c }, b.svg);
          b.dots.push(c0);
        });
        document.getElementById(b.p.box).classList.remove('stage-focus');
        document.getElementById(b.p.readId).textContent = b.p.readRest(d);
      });
      narrOff();
    }
    /* Fix wave 6: the narration box takes no space at rest; Play opens it
       at the height of its longest text, so the page below does not move
       again during the run. */
    function narrOff() {
      var nr = document.getElementById('gnNarr');
      state.narrOn = false;
      nr.textContent = '';
      nr.style.minHeight = '';
      nr.style.display = 'none';
    }
    function narrOn() {
      var nr = document.getElementById('gnNarr');
      state.narrOn = true;
      nr.style.display = '';
      if (state.narrH) nr.style.minHeight = state.narrH + 'px';
    }

    function clearTimers() {
      state.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
      state.timers = [];
    }

    /* One shared step clock for both panels: every frame draws panel (a)
       and panel (b) up to the same point and both readouts name that same
       step, so neither panel shows a result the other has not reached.
       The drawing pauses at the midpoint for a reading beat, and the
       finished state is held until Reset, a slider change or the next Play. */
    function stepOf(i) { return Math.round(i * (STEPS - 1) / (NPTS - 1)); }
    function readLive(bi, d, i) {
      if (bi === 1) return '';
      var t = stepOf(i), n = t + 1;
      return 'step ' + n + ' of 600';
    }
    function drawTo(d, i) {
      state.curI = i;
      built.forEach(function (b, bi) {
        var ss = seriesOf(b, d);
        b.lines.forEach(function (ln, si) {
          ln.setAttribute('stroke', ss[si].c);
          ln.setAttribute('points', ptsStr(ss[si].pts, b.lo, b.hi, b.p.log, i + 1));
          ln.style.display = '';
        });
        /* Fix wave F1: each loss-halved ring comes back once the drawn curve
           reaches it, so the legend's open circle stays on the chart after Play. */
        b.ghosts.forEach(function (g) {
          var hi2 = g.getAttribute('data-halfi');
          if (hi2 !== null) { g.style.display = (+hi2 <= i) ? '' : 'none'; if (+hi2 <= i) b.svg.appendChild(g); }
        });
        document.getElementById(b.p.readId).textContent = readLive(bi, d, i);
      });
    }
    function finish(d) {
      state.playing = false; state.stage = -1;
      built.forEach(function (b) {
        document.getElementById(b.p.box).classList.remove('stage-focus');
        document.getElementById(b.p.readId).textContent = b.p.readFinal(d);
      });
      narrOn();
      document.getElementById('gnNarr').textContent = (d.gn.l1[STEPS - 1] < d.eq.l1[STEPS - 1])
        ? 'Task 1\'s loss ends lower with GradNorm than with equal weights, closer to its solo run.'
        : 'At this scale task 1\'s loss ends no lower with GradNorm than with equal weights.';
      document.getElementById('gnPlay').textContent = 'Play';
      document.getElementById('gnPlay').classList.remove('playing');
    }
    var NARR_RUN1 = '';
    var NARR_MID = 'Halfway: w\u2081 has already risen most of the way.';
    var NARR_RUN2 = '';
    function playRun(startI) {
      var d = state.d, MID = Math.floor((NPTS - 1) / 2), LAST = NPTS - 1;
      var SEG_MS = 2400, FR = 24, HOLD_MS = 2200;
      /* Reduced motion: show the finished run at once, no animation. */
      if (window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        drawTo(d, LAST); finish(d); return;
      }
      state.stage = 0;
      built.forEach(function (b) {
        document.getElementById(b.p.box).classList.add('stage-focus');
        b.ghosts.forEach(function (g) { g.style.display = 'none'; });
      });
      narrOn();
      document.getElementById('gnNarr').textContent = (startI >= MID) ? NARR_RUN2 : NARR_RUN1;
      function segment(from, to, done) {
        var f = 0;
        drawTo(d, from);
        /* Frame count scales with the stretch left, so a resumed run keeps
           the same pace. */
        var n = Math.max(1, Math.round(FR * (to - from) / MID));
        var iv = setInterval(function () {
          f++;
          var i = from + Math.round((to - from) * f / n);
          drawTo(d, i);
          if (f >= n) { clearInterval(iv); done(); }
        }, SEG_MS / FR);
        state.timers.push(iv);
      }
      if (startI >= MID) {
        segment(startI, LAST, function () { if (state.playing) finish(d); });
        return;
      }
      segment(startI, MID, function () {
        /* The midpoint reading beat is narrated, so the hold never reads
           as a stall (round 10). */
        document.getElementById('gnNarr').textContent = NARR_MID;
        state.timers.push(setTimeout(function () {
          if (!state.playing) return;
          document.getElementById('gnNarr').textContent = NARR_RUN2;
          segment(MID, LAST, function () { if (state.playing) finish(d); });
        }, HOLD_MS));
      });
    }

    function stopPlay() {
      clearTimers();
      state.playing = false; state.stage = -1; state.paused = false;
      document.getElementById('gnPlay').textContent = 'Play';
      document.getElementById('gnPlay').classList.remove('playing');
    }

    /* Reserve each text box's height for its longest state at the current
       width, so a narration or readout change during Play never moves the
       controls or the page below the demo. */
    function reserveBox(node, texts) {
      var keep = node.textContent;
      node.style.minHeight = '';
      var h = 0;
      texts.forEach(function (t) { node.textContent = t; h = Math.max(h, node.offsetHeight); });
      node.textContent = keep;
      node.style.minHeight = h + 'px';
    }
    function reserveHeights() {
      var d = state.d, LAST = NPTS - 1;
      var nr = document.getElementById('gnNarr');
      nr.style.display = '';
      reserveBox(nr, [
        NARR_RUN1,
        NARR_MID,
        NARR_RUN2,
        'Task 1\'s loss ends lower with GradNorm than with equal weights, closer to its solo run.',
        'At this scale task 1\'s loss ends no lower with GradNorm than with equal weights.'
      ]);
      state.narrH = parseFloat(nr.style.minHeight) || 0;
      if (!state.narrOn) { nr.style.minHeight = ''; nr.style.display = 'none'; }
      built.forEach(function (bx, bi) {
        reserveBox(document.getElementById(bx.p.readId), [bx.p.readRest(d), bx.p.readFinal(d), readLive(bi, d, LAST)]);
      });
    }

    function recompute() {
      state.d = runAll(state.S2, state.alpha);
      renderRest();
      reserveHeights();
    }
    var rzT = null;
    window.addEventListener('resize', function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () { if (state.d) reserveHeights(); }, 150);
    });

    /* Play starts a fresh run from step 0, or resumes a paused one from the
       step it holds; Pause freezes both panels and their readouts on the
       same step. */
    document.getElementById('gnPlay').addEventListener('click', function () {
      if (state.playing) {
        clearTimers();
        state.playing = false; state.paused = true;
        this.textContent = 'Play';
        this.classList.remove('playing');
        return;
      }
      var resume = state.paused;
      stopPlay();
      state.playing = true;
      this.textContent = 'Pause';
      this.classList.add('playing');
      if (resume) { playRun(state.curI); return; }
      renderRest();
      playRun(0);
    });
    /* Reset stops the replay, puts the slider back at its rest value and
       rewinds both panels to step 0 (fix wave 6: same as the MGDA and intro
       tools). */
    document.getElementById('gnReset').addEventListener('click', function () {
      stopPlay();
      var sl = document.getElementById('gnScale');
      sl.value = sl.defaultValue;
      state.S2 = +sl.value;
      recompute();
    });
    document.getElementById('gnScale').addEventListener('input', function () {
      stopPlay();
      state.S2 = +this.value;
      recompute();
    });

    recompute();
    var wtDemo = document.getElementById('gnSim');
    var wtSl = document.getElementById('gnScale');
    if (wtDemo && wtSl) wtDemo.wtStep = function (ordinal) {
      stopPlay();
      var lo = +wtSl.min || 30, hi = +wtSl.max || lo, stepN = +wtSl.step || 10;
      wtSl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      state.S2 = +wtSl.value;
      recompute();
    };
  })();

  