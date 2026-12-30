
  /* drTool: a critic at the horizon. Play grows rollouts to the horizon, then stops.
     Bars are the summed lambda-returns of S5 rev 10 (E4 backward, E5 line 1). */
  /* DRCORE-BEGIN */
  var DR_G = 0.99, DR_LAM = 0.95, DR_T = 400;
  var DR_HOP_START = 24;
  var DR_STOPS = [3, 6, 10, 15, 20];
  var DR_STOP_LABELS = ['3 steps', '6 steps', '10 steps', '15 steps', '20 steps'];
  var DR_BEHAVIOURS = ['hop', 'lean', 'stand'];
  var DR_READOUT_ON = 'With the critic on, training pushes the actor toward the hop that pays later.';
  var DR_READOUT_OFF_LEAN = 'Without the critic, training pushes the actor toward the lean, which pays at once and then falls.';
  var DR_READOUT_OFF_STAND = 'Without the critic, training pushes the actor toward standing still, which keeps earning while the lean has fallen; the hop pays past the horizon, so it never counts.';
  function drRewards(b) {
    var r = new Array(DR_T).fill(0), j;
    if (b === 'lean') for (j = 0; j < 5; j++) r[j] = 0.6;
    if (b === 'stand') for (j = 0; j < DR_T; j++) r[j] = 0.1;
    if (b === 'hop') for (j = DR_HOP_START; j < DR_T; j++) r[j] = 0.8;
    return r;
  }
  function drTrueValue(r) {
    var v = new Array(DR_T + 1).fill(0), j;
    for (j = DR_T - 1; j >= 0; j--) v[j] = r[j] + DR_G * v[j + 1];
    return v;
  }
  function drBar(b, H, critic) {
    var r = drRewards(b);
    var V = critic ? drTrueValue(r).map(function (x) { return 0.9 * x; }) : new Array(DR_T + 1).fill(0);
    var R = V[H], sum = 0, j;
    for (j = H - 1; j >= 0; j--) { R = r[j] + DR_G * ((1 - DR_LAM) * V[j + 1] + DR_LAM * R); sum += R; }
    return sum;
  }
  function drTallest(H, critic) {
    var best = 0, bestV = -1, i, v;
    for (i = 0; i < 3; i++) { v = drBar(DR_BEHAVIOURS[i], H, critic); if (v > bestV) { bestV = v; best = i; } }
    return best;
  }
  function drReadout(H, critic) {
    if (critic) return DR_READOUT_ON;
    return H <= 10 ? DR_READOUT_OFF_LEAN : DR_READOUT_OFF_STAND;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      DR_G: DR_G, DR_LAM: DR_LAM, DR_T: DR_T, DR_HOP_START: DR_HOP_START,
      DR_STOPS: DR_STOPS, DR_STOP_LABELS: DR_STOP_LABELS, DR_BEHAVIOURS: DR_BEHAVIOURS,
      DR_READOUT_ON: DR_READOUT_ON, DR_READOUT_OFF_LEAN: DR_READOUT_OFF_LEAN,
      DR_READOUT_OFF_STAND: DR_READOUT_OFF_STAND,
      drRewards: drRewards, drTrueValue: drTrueValue, drBar: drBar,
      drTallest: drTallest, drReadout: drReadout
    };
  }
  /* DRCORE-END */
  (function () {
    if (typeof document === 'undefined') return;
    var NS = 'http://www.w3.org/2000/svg';
    var wrapEl = document.getElementById('drBarsWrap');
    var barsEl = [document.getElementById('drBar0'), document.getElementById('drBar1'), document.getElementById('drBar2')];
    var critEl = [document.getElementById('drBarC0'), document.getElementById('drBarC1'), document.getElementById('drBarC2')];
    var actorEl = document.getElementById('drActorBox');
    var arrowSvg = document.getElementById('drArrowSvg');
    var arrowLine = document.getElementById('drArrowLine');
    var arrowLabel = document.getElementById('drArrowLabel');
    var outcomeEl = document.getElementById('drToolOutcome');
    var playBtn = document.getElementById('drToolPlay');
    var stepBtn = document.getElementById('drToolStep');
    var resetBtn = document.getElementById('drToolReset');
    var hInput = document.getElementById('drToolH');
    var criticBtn = document.getElementById('drToolCritic');
    var horizonLine = document.getElementById('drHorizonLine');
    var horizonLabel = document.getElementById('drHorizonLabel');
    var wordSpans = Array.prototype.slice.call(document.querySelectorAll('.dr-knob-words span'));
    var BAR_MAX = 80, LOG_MAX = Math.log(1 + 1218.33), TAIL = 28;
    var hIdx = 1, critic = true, shown = 6, playing = false;
    var curH = [0, 0, 0], curC = [0, 0, 0], curAX = 0, curAY = 0;
    var tgtH = [0, 0, 0], tgtC = [0, 0, 0];
    var rafId = null, lastTick = 0, playStart = 0, playFrom = 0;

    function H() { return DR_STOPS[hIdx]; }
    function barHeight(v) { return v <= 0 ? 0 : BAR_MAX * Math.log(1 + v) / LOG_MAX; }

    /* Ghost poses: a fixed deterministic function of the step index (D111, no seed). */
    function drPose(lane, j) {
      var base = [70, 130, 190][lane];
      var x = 75 + j * 8.5;
      var jx = Math.cos(j * 1.3 + lane * 2.1) * Math.min(j, 12) * 0.25;
      var jy = Math.sin(j * 1.7 + lane * 2.1) * Math.min(j, 12) * 0.35;
      var top, hipDx = 0, footY = base;
      if (lane === 0) {
        if (j <= 12) top = base - 16 + j * 0.5;
        else if (j < 24) top = base - 16 + 6 - (j - 12) * 1.5;
        else top = base - 16 + 6 - 18 + (j - 26) * 0.8;
        footY = Math.min(base, top + 20);
      } else if (lane === 1) {
        var tilt = j <= 5 ? j * 7 : 35 + (j - 5) * 6;
        if (tilt > 70) tilt = 70;
        var rad = tilt * Math.PI / 180;
        hipDx = Math.sin(rad) * 12;
        top = base - 16 + (j > 5 ? (j - 5) * 1.5 : 0);
      } else {
        top = base - 16 + Math.sin(j * 0.9) * 1.5;
      }
      return { x: x + jx, top: top + jy, hipDx: hipDx, hipY: top + jy + Math.cos(Math.atan2(hipDx, 12)) * 12, footY: footY };
    }
    var ghosts = [[], [], []];
    function buildGhosts() {
      for (var lane = 0; lane < 3; lane++) {
        var g = document.getElementById('drGhosts' + lane);
        for (var j = 0; j <= TAIL; j += 2) {
          var p = drPose(lane, j);
          var grp = document.createElementNS(NS, 'g');
          grp.setAttribute('class', 'dr-ghost');
          var head = document.createElementNS(NS, 'circle');
          head.setAttribute('cx', p.x); head.setAttribute('cy', p.top); head.setAttribute('r', 2.5);
          head.setAttribute('style', 'fill:#2c3e50');
          var body = document.createElementNS(NS, 'line');
          body.setAttribute('x1', p.x); body.setAttribute('y1', p.top + 2.5);
          body.setAttribute('x2', p.x + p.hipDx); body.setAttribute('y2', p.hipY);
          body.setAttribute('style', 'stroke:#2c3e50;stroke-width:1.5');
          var leg = document.createElementNS(NS, 'line');
          leg.setAttribute('x1', p.x + p.hipDx); leg.setAttribute('y1', p.hipY);
          leg.setAttribute('x2', p.x + p.hipDx + 2); leg.setAttribute('y2', p.footY);
          leg.setAttribute('style', 'stroke:#2c3e50;stroke-width:1.5');
          grp.appendChild(head); grp.appendChild(body); grp.appendChild(leg);
          g.appendChild(grp);
          ghosts[lane].push({ el: grp, j: j });
        }
      }
    }
    function updateGhosts() {
      for (var lane = 0; lane < 3; lane++) {
        ghosts[lane].forEach(function (gh) {
          gh.el.classList.toggle('dr-counted', gh.j <= shown);
        });
      }
      var hx = 75 + H() * 8.5;
      horizonLine.setAttribute('x1', hx); horizonLine.setAttribute('x2', hx);
      horizonLabel.setAttribute('x', hx);
    }
    function updateArrowTarget() {
      /* The arrow start tracks the tallest bar's CURRENT top (curH is the
         lerped height, so the arrow follows the bar as it grows), not the
         top at the last knob change. */
      var top = drTallest(shown, critic);
      var wr = wrapEl.getBoundingClientRect();
      var br = barsEl[top].getBoundingClientRect();
      var tr = barsEl[top].parentElement.getBoundingClientRect();
      var ar = actorEl.getBoundingClientRect();
      arrowTarget.sx = br.left + br.width / 2 - wr.left;
      arrowTarget.sy = (tr.top - wr.top) + (BAR_MAX - curH[top]);
      arrowTarget.ex = ar.left - wr.left;
      arrowTarget.ey = ar.top + ar.height / 2 - wr.top;
    }
    function computeTargets() {
      var i, vOff, vOn, v;
      for (i = 0; i < 3; i++) {
        vOff = drBar(DR_BEHAVIOURS[i], shown, false);
        vOn = drBar(DR_BEHAVIOURS[i], shown, true);
        v = critic ? vOn : vOff;
        tgtH[i] = barHeight(v);
        tgtC[i] = (critic && vOn > 0) ? tgtH[i] * (vOn - vOff) / vOn : 0;
      }
      updateArrowTarget();
    }
    var arrowTarget = { sx: 0, sy: 0, ex: 0, ey: 0 };
    function applyFrame() {
      var i;
      for (i = 0; i < 3; i++) {
        barsEl[i].style.height = curH[i].toFixed(1) + 'px';
        critEl[i].style.height = curC[i].toFixed(1) + 'px';
      }
      var wr = wrapEl.getBoundingClientRect();
      arrowSvg.setAttribute('viewBox', '0 0 ' + wr.width + ' ' + wr.height);
      arrowLine.setAttribute('x1', curAX); arrowLine.setAttribute('y1', curAY);
      arrowLine.setAttribute('x2', arrowTarget.ex); arrowLine.setAttribute('y2', arrowTarget.ey);
      var mx = (curAX + arrowTarget.ex) / 2;
      mx = Math.max(100, Math.min(wr.width - 100, mx));
      /* The label sits in the white strip above the bars (padding-top 32px),
         never on the bars, in any knob state. */
      arrowLabel.setAttribute('x', mx); arrowLabel.setAttribute('y', 20);
    }
    function tick(ts) {
      lastTick = ts;
      var done = true, i;
      if (playing) {
        var prog = playFrom + (ts - playStart) / 900;
        var ns = Math.min(H(), Math.floor(prog));
        if (ns !== shown) { shown = ns; updateGhosts(); computeTargets(); }
        if (prog >= H()) { stopPlay(); }
      }
      for (i = 0; i < 3; i++) {
        curH[i] += (tgtH[i] - curH[i]) * 0.25;
        curC[i] += (tgtC[i] - curC[i]) * 0.25;
        if (Math.abs(tgtH[i] - curH[i]) > 0.2 || Math.abs(tgtC[i] - curC[i]) > 0.2) done = false;
      }
      updateArrowTarget();
      curAX += (arrowTarget.sx - curAX) * 0.25;
      curAY += (arrowTarget.sy - curAY) * 0.25;
      if (Math.abs(arrowTarget.sx - curAX) > 0.5 || Math.abs(arrowTarget.sy - curAY) > 0.5) done = false;
      applyFrame();
      if (playing || !done) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }
    function kick() {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    }
    function stopPlay() {
      playing = false;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
    }
    function render() {
      wordSpans.forEach(function (s, i) { s.classList.toggle('active', i === hIdx); });
      criticBtn.textContent = critic ? 'on' : 'off';
      criticBtn.setAttribute('aria-pressed', critic ? 'true' : 'false');
      outcomeEl.textContent = drReadout(H(), critic);
      updateGhosts();
      computeTargets();
      kick();
    }
    playBtn.addEventListener('click', function () {
      if (playing) { stopPlay(); return; }
      playing = true;
      playBtn.textContent = 'Pause'; playBtn.classList.add('playing');
      try { playScrollEnsure(document.getElementById('drTool')); } catch (e) {}
      playFrom = 0; shown = 0; playStart = performance.now();
      updateGhosts(); computeTargets();
      kick();
    });
    stepBtn.addEventListener('click', function () {
      stopPlay();
      if (shown >= H()) { shown = 0; }
      shown += 1; updateGhosts(); computeTargets(); kick();
    });
    resetBtn.addEventListener('click', function () {
      stopPlay();
      hIdx = 1; critic = true; shown = H();
      hInput.value = '1';
      render();
    });
    hInput.addEventListener('input', function () {
      stopPlay();
      hIdx = parseInt(hInput.value, 10);
      shown = H();
      render();
    });
    criticBtn.addEventListener('click', function () {
      stopPlay();
      critic = !critic;
      render();
    });
    /* Heartbeat: if the rAF chain dies while playing, restart it. */
    setInterval(function () {
      if (playing && performance.now() - lastTick > 800) {
        rafId = null;
        kick();
      }
    }, 500);
    function reserveOutcome() {
      var prev = outcomeEl.textContent, max = 0;
      outcomeEl.style.minHeight = '';
      [DR_READOUT_ON, DR_READOUT_OFF_LEAN, DR_READOUT_OFF_STAND].forEach(function (t) {
        outcomeEl.textContent = t;
        max = Math.max(max, outcomeEl.getBoundingClientRect().height);
      });
      outcomeEl.textContent = prev;
      outcomeEl.style.minHeight = Math.ceil(max) + 'px';
    }
    var drRT = null;
    window.addEventListener('resize', function () {
      if (drRT) clearTimeout(drRT);
      drRT = setTimeout(function () { computeTargets(); applyFrame(); reserveOutcome(); }, 150);
    });
    window.addEventListener('load', function () { reserveOutcome(); computeTargets(); applyFrame(); });
    buildGhosts();
    render();
    reserveOutcome();
    var wtDemo = document.getElementById('drToolDemo');
    if (wtDemo && hInput) wtDemo.wtStep = function (ordinal) {
      stopPlay();
      hIdx = Math.max(0, Math.min(DR_STOPS.length - 1, ordinal | 0));
      hInput.value = String(hIdx);
      render();
    };
    window.__drTool = {
      state: function () {
        var bars = [];
        for (var i = 0; i < 3; i++) bars.push(Math.round(drBar(DR_BEHAVIOURS[i], shown, critic) * 100) / 100);
        return { hIdx: hIdx, H: H(), critic: critic, shown: shown, bars: bars, tallest: drTallest(shown, critic) };
      }
    };
  })();

  