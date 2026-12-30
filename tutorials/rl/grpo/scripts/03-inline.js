
  /* Tool: the group is the baseline. A group of answers sits around its
     dashed group-average line: right answers above it with up arrows,
     wrong answers below it with down arrows, each arrow sized by the
     answer's advantage, its distance from the line divided by the group's
     standard deviation. A side strip shows how much each of the twelve
     groups pushed, arrow sizes added. The sim is the plan's S-GRPO-JS:
     mulberry32 draws, population standard deviation, twelve groups per
     run. K is the group size, 4, 8 or 16; difficulty sets the share of
     right answers, easy 0.9, medium 0.5, hard 0.1. Play runs twelve groups
     and stops; Step moves one group at a time; a knob change restarts the
     run. Seeds cycle 0 to 7. The run does not play on load; the first
     frame shows group 1, with its answers and arrows, and Play continues from group 2. */
  (function () {
    var SVGNS = 'http://www.w3.org/2000/svg';
    var svg = document.getElementById('grpoToolSvg');
    var readout = document.getElementById('grpoReadout');
    var groupLabel = null;
    var playBtn = document.getElementById('grpoToolPlay');
    var pauseBtn = document.getElementById('grpoToolPause');
    var stepBtn = document.getElementById('grpoToolStep');
    var resetBtn = document.getElementById('grpoToolReset');
    var kBtns = Array.prototype.slice.call(document.querySelectorAll('#grpoTool [data-k]'));
    var diffBtns = Array.prototype.slice.call(document.querySelectorAll('#grpoTool [data-diff]'));
    var TEAL = 'var(--fig-teal)', ORANGE = 'var(--fig-amber)', GREY = 'var(--fig-muted)', DARK = 'var(--fig-ink)';
    var LINE_Y = 200, TOP_Y = 120, BOT_Y = 236, CARD = 44, PITCH = 52, CX = 250;
    var STRIP_X = 490, STRIP_W = 110, STRIP_TOP = 90, STRIP_PITCH = 23;
    function mk(tag, attrs, parent) {
      var n = document.createElementNS(SVGNS, tag);
      Object.keys(attrs).forEach(function (k) { if (k === 'fill' || k === 'stroke') { n.style.setProperty(k, attrs[k]); } else { n.setAttribute(k, attrs[k]); } });
      (parent || svg).appendChild(n);
      return n;
    }
    (function defs() {
      var d = mk('defs', {});
      [['arrUp', TEAL], ['arrDown', ORANGE]].forEach(function (pair) {
        var m = document.createElementNS(SVGNS, 'marker');
        m.setAttribute('id', 'grpo' + pair[0]);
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
    function text(x, y, anchor, cls, size, fill, content, parent) {
      var t = mk('text', { x: x, y: y, 'text-anchor': anchor, 'class': cls }, parent);
      t.setAttribute('style', 'font-size:' + size + 'px;fill:' + fill);
      t.textContent = content;
      return t;
    }
    /* Static labels and the average line. */
    groupLabel = text(CX, 30, 'middle', 'ntitle', 22, DARK, 'Group 1 of 12');
    text(40, 72, 'start', 'nsub', 21, GREY, 'right');
    text(40, 192, 'start', 'nsub', 21, GREY, 'group average');
    text(40, 352, 'start', 'nsub', 21, GREY, 'wrong');
    mk('line', { x1: 40, y1: LINE_Y, x2: 460, y2: LINE_Y, stroke: GREY, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    text(530, 30, 'middle', 'nsub', 19, GREY, 'push per group');
    text(530, 48, 'middle', 'nsub', 19, GREY, 'one bar each');
    text(530, 66, 'middle', 'nsub', 19, GREY, 'arrow sizes added');
    /* Side strip: a track per group, filled as the run goes. */
    var stripFills = [];
    for (var g = 0; g < 12; g++) {
      mk('rect', { x: STRIP_X, y: STRIP_TOP + g * STRIP_PITCH, width: STRIP_W, height: 14, rx: 3, fill: 'var(--fig-panel)' });
      stripFills.push(mk('rect', { x: STRIP_X, y: STRIP_TOP + g * STRIP_PITCH, width: 0, height: 14, rx: 3, fill: 'var(--fig-blue)' }));
    }
    var dyn = mk('g', { id: 'grpoToolDyn' });
    /* The sim, verbatim from the plan's S-GRPO-JS (sims_js.js). */
    function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    function adv(r){
      var m = r.reduce(function(a,b){return a+b;},0)/r.length;
      var sd = Math.sqrt(r.reduce(function(a,b){return a+(b-m)*(b-m);},0)/r.length);
      return r.map(function(x){return (x-m)/(sd+1e-6);});
    }
    function grpo(seed,K,p){
      var rnd = mulberry32(seed);
      var out=[];
      for(var g=0;g<12;g++){
        var rs=[], tot=0;
        for(var i=0;i<K;i++) rs.push(rnd()<p?1:0);
        var A=adv(rs);
        for(var j=0;j<A.length;j++) tot+=Math.abs(A[j]);
        out.push({r:rs,A:A,tot:tot,per:tot/K});
      }
      return out;
    }
    var KS = [4, 8, 16];
    var PS = { easy: 0.9, medium: 0.5, hard: 0.1 };
    var kIdx = 1, diff = 'medium', seedIdx = 0, u = 0, groups = [];
    function regen() {
      groups = grpo(seedIdx, KS[kIdx], PS[diff]);
      /* Rest shows the first group, with its answers, arrows and total
         push, so the tool reads before Play. Play continues from group 2. */
      u = 1;
    }
    function arrowLen(a) {
      return Math.abs(a) * 14;
    }
    function render() {
      while (dyn.firstChild) dyn.removeChild(dyn.firstChild);
      if (u === 0) {
        groupLabel.textContent = 'Group 1 of 12';
        readout.textContent = 'Right answers are pushed up, wrong answers down, from the group average.';
      } else {
        var cur = groups[u - 1];
        groupLabel.textContent = 'Group ' + u + ' of 12';
        var right = [], wrong = [];
        cur.r.forEach(function (r, i) { (r === 1 ? right : wrong).push(i); });
        function drawRow(list, y, up) {
          /* Rows stay in the canvas at every group size: the pitch and the
             card shrink when a row holds more cards, centred on CX. */
          var n = list.length;
          var pitch = Math.min(PITCH, 420 / n);
          var card = Math.min(CARD, pitch - 6);
          var s = card / CARD;
          var startX = CX - (n * pitch) / 2 + (pitch - card) / 2;
          list.forEach(function (i, j) {
            var x = startX + j * pitch, cx = x + card / 2, a = cur.A[i];
            var fill = up ? 'var(--fig-teal-fill)' : 'var(--fig-amber-fill)', stroke = up ? 'var(--fig-teal)' : ORANGE;
            mk('rect', { x: x, y: y, width: card, height: card, rx: 4, fill: fill, stroke: stroke, 'stroke-width': 1.5 }, dyn);
            if (up) {
              mk('path', { d: 'M' + (x + 13 * s) + ',' + (y + 23 * s) + ' l' + (6 * s) + ',' + (6 * s) + ' l' + (12 * s) + ',' + (-12 * s), fill: 'none', stroke: TEAL, 'stroke-width': 2.5 }, dyn);
            } else {
              mk('path', { d: 'M' + (x + 14 * s) + ',' + (y + 14 * s) + ' l' + (16 * s) + ',' + (16 * s) + ' M' + (x + 30 * s) + ',' + (y + 14 * s) + ' l' + (-16 * s) + ',' + (16 * s), fill: 'none', stroke: ORANGE, 'stroke-width': 2.5 }, dyn);
            }
            if (Math.abs(a) > 0.05) {
              var len = arrowLen(a);
              if (up) {
                mk('line', { x1: cx, y1: y, x2: cx, y2: y - len, stroke: TEAL, 'stroke-width': 2.5, 'marker-end': 'url(#grpoarrUp)' }, dyn);
              } else {
                mk('line', { x1: cx, y1: y + card, x2: cx, y2: y + card + len, stroke: ORANGE, 'stroke-width': 2.5, 'marker-end': 'url(#grpoarrDown)' }, dyn);
              }
            }
          });
        }
        drawRow(right, TOP_Y, true);
        drawRow(wrong, BOT_Y, false);
        var allSame = cur.r.every(function (r) { return r === cur.r[0]; });
        if (allSame) {
          readout.textContent = 'This question gives no push, because every answer got the same reward.';
        } else if (u === 12) {
          readout.textContent = '12 groups done. Press Reset to watch again.';
        } else {
          readout.textContent = 'Group ' + u + ' of 12 pushed ' + cur.tot.toFixed(1) + ' in total (arrow sizes added).';
        }
      }
      for (var g = 0; g < 12; g++) {
        var f = stripFills[g];
        if (g < u) {
          var w = groups[g].tot * 6.5;
          if (w > STRIP_W) w = STRIP_W;
          f.setAttribute('width', w.toFixed(1));
          f.style.setProperty('fill', g === u - 1 ? 'var(--fig-blue)' : 'var(--fig-muted)');
        } else {
          f.setAttribute('width', 0);
        }
      }
      playBtn.disabled = (u === 12);
      stepBtn.disabled = (u === 12);
    }
    var timer = null, playing = false, paused = false, TICK = 3000, startTimer = null;
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      if (startTimer) { clearTimeout(startTimer); startTimer = null; }
      playing = false; paused = false;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
      pauseBtn.disabled = true;
    }
    function tick() {
      if (!playing) return;
      if (u >= 12) { stop(); render(); return; }
      u += 1;
      render();
      if (u >= 12) stop();
    }
    function startRun() {
      if (startTimer) { clearTimeout(startTimer); startTimer = null; }
      playing = true; paused = false;
      playBtn.textContent = 'Stop'; playBtn.classList.add('playing');
      pauseBtn.disabled = false;
      try { playScrollEnsure(document.getElementById('grpoTool')); } catch (e) {}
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
      if (u >= 12) { seedIdx = (seedIdx + 1) % 8; regen(); render(); }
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
      if (u < 12) { u += 1; render(); }
    });
    function resetRun() {
      stop();
      u = 1;
      render();
    }
    resetBtn.addEventListener('click', resetRun);
    kBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        stop();
        kIdx = KS.indexOf(parseInt(b.getAttribute('data-k'), 10));
        kBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        regen();
        render();
        startRun();
      });
    });
    diffBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        stop();
        diff = b.getAttribute('data-diff');
        diffBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        regen();
        render();
        startRun();
      });
    });
    /* Rest state: K 8, medium difficulty, seed 0, showing group 1 with its
       answers, arrows and total push. The run does not play on load;
       Play continues from group 2. */
    regen();
    render();
    var wtDemo = document.getElementById('grpoTool');
    if (wtDemo) wtDemo.wtStep = function (ordinal) {
      stop();
      regen();
      u = Math.max(0, Math.min(12, ordinal | 0));
      render();
    };
  })();

/* Figure 2: group size changes the group mean and every advantage bar.
   PPO bars use a fixed critic baseline, GRPO bars use the group mean.
   Memory counts each model as one unit, so removing the critic saves
   one of four units. */
(function () {
  var slider = document.getElementById('fig2K');
  if (!slider) return;
  var rewards = [1,0,1,1,0,1,0,0,1,1,0,1,0,0,1,0];
  var critic = 0.62;
  function bars(x0, base, pos) {
    var k = +slider.value, slot = 158 / k, out = '';
    for (var i = 0; i < k; i++) {
      var v = rewards[i] - base, h = Math.max(Math.abs(v) * 52, 2);
      var cx = x0 + slot * i + slot / 2, w = slot * 0.62;
      out += '<rect x="' + (cx - w / 2).toFixed(1) + '" y="' + (v >= 0 ? 292 - h : 292).toFixed(1) +
        '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' +
        (v >= 0 ? pos : 'var(--fig-rose)') + '" stroke="none"/>';
    }
    return out;
  }
  function draw() {
    var k = +slider.value, sum = 0, i;
    for (i = 0; i < k; i++) sum += rewards[i];
    var mean = sum / k, slot = 114 / k, dots = '';
    for (i = 0; i < k; i++) {
      dots += '<circle cx="' + (264 + slot * i + slot / 2).toFixed(1) + '" cy="' + (rewards[i] ? 166 : 188) +
        '" r="5.5" fill="' + (rewards[i] ? 'var(--fig-teal)' : 'var(--fig-amber)') +
        '" stroke="var(--fig-panel)" stroke-width="1.6"/>';
    }
    document.getElementById('fig2-reward-dots').innerHTML = dots;
    document.getElementById('fig2-ppo-bars').innerHTML = bars(22, critic, 'var(--fig-blue)');
    document.getElementById('fig2-grpo-bars').innerHTML = bars(220, mean, 'var(--fig-teal)');
    document.getElementById('fig2-mean-val').textContent = mean.toFixed(2);
    document.getElementById('fig2KVal').textContent = k;
    document.getElementById('fig2Readout').textContent =
      'K = ' + k + ' answers, group mean ' + mean.toFixed(2) +
      ' against the critic baseline 0.62. Memory is 3 units against 4, counting each model as 1 unit.';
  }
  slider.addEventListener('input', draw);
  draw();
})();
