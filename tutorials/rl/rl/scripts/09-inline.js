
    /* Reward tool: two learners in the practice arena, one paid for bananas only, one paid a bonus for getting closer. */
    (function () {
      var SEEDS = [0, 1, 3, 4, 7, 8, 11, 12];
      var CVALS = [0, 0.1, 0.6];
      var OUT_EAT = 'Eats the yellow banana';
      var OUT_CIRCLE = 'Steps in and back out without eating it';
      var OUT_TRAIN = 'Still training';
      var seedIdx = 0, cIdx = 2, left = null, right = null, frame = -1, playing = false, replayed = false, timer = null, holdStart = 0;
      var playBtn = document.getElementById('rdPlay'), finished = false;
      function setLabel() { playBtn.textContent = playing ? 'Pause' : (finished ? 'Play again' : 'Play'); }
      var svgL = document.getElementById('rdSvgL'), svgR = document.getElementById('rdSvgR');
      var outL = document.getElementById('rdOutL'), outR = document.getElementById('rdOutR');
      function drawArena(svg, sample, colour) {
        var s = '', r, c;
        for (r = 0; r < 5; r++) {
          for (c = 0; c < 5; c++) {
            s += '<rect x="' + (c * 40) + '" y="' + (r * 40) + '" width="40" height="40" style="fill:var(--fig-panel);stroke:var(--fig-grid);stroke-width:1px"/>';
          }
        }
        if (sample.yLeft) { s += '<circle cx="' + (BANANA_YELLOW[1] * 40 + 20) + '" cy="' + (BANANA_YELLOW[0] * 40 + 20) + '" r="12" style="fill:var(--fig-amber);fill-opacity:.55;stroke:var(--fig-amber);stroke-width:2px"/>'; }
        if (sample.b1Left) { s += '<circle cx="' + (BANANA_BLUES[0][1] * 40 + 20) + '" cy="' + (BANANA_BLUES[0][0] * 40 + 20) + '" r="12" style="fill:var(--fig-blue);fill-opacity:.55;stroke:var(--fig-blue);stroke-width:2px"/>'; }
        if (sample.b2Left) { s += '<circle cx="' + (BANANA_BLUES[1][1] * 40 + 20) + '" cy="' + (BANANA_BLUES[1][0] * 40 + 20) + '" r="12" style="fill:var(--fig-blue);fill-opacity:.55;stroke:var(--fig-blue);stroke-width:2px"/>'; }
        var path = sample.path;
        for (var i = 1; i < path.length; i++) {
          var op = 0.25 + 0.75 * (i / (path.length - 1));
          s += '<line x1="' + (path[i - 1][1] * 40 + 20) + '" y1="' + (path[i - 1][0] * 40 + 20) + '" x2="' + (path[i][1] * 40 + 20) + '" y2="' + (path[i][0] * 40 + 20) + '" style="stroke:' + colour + ';stroke-width:3px;stroke-linecap:round;opacity:' + op.toFixed(2) + '"/>';
        }
        var last = path[path.length - 1];
        s += '<circle cx="' + (last[1] * 40 + 20) + '" cy="' + (last[0] * 40 + 20) + '" r="10" style="fill:' + colour + ';stroke:var(--fig-bg);stroke-width:2px"/>';
        svg.innerHTML = s;
      }
      function showFinal() {
        drawArena(svgL, { path: left.finalPath, yLeft: left.yLeft, b1Left: left.b1Left, b2Left: left.b2Left }, 'var(--fig-blue)');
        drawArena(svgR, { path: right.finalPath, yLeft: right.yLeft, b1Left: right.b1Left, b2Left: right.b2Left }, 'var(--fig-amber)');
        outL.textContent = left.ate ? OUT_EAT : OUT_CIRCLE;
        outR.textContent = right.ate ? OUT_EAT : OUT_CIRCLE;
      }
      function showFrame(i) {
        frame = i;
        drawArena(svgL, left.samples[i], 'var(--fig-blue)');
        drawArena(svgR, right.samples[i], 'var(--fig-amber)');
        outL.textContent = OUT_TRAIN;
        outR.textContent = OUT_TRAIN;
      }
      function newRun(seed, c) {
        left = bananaTrain(seed, 0);
        right = bananaTrain(seed, c);
        replayed = false; finished = false; stopPlay(); showFrame(50);
      }
      function stopPlay() { playing = false; holdStart = 0; if (timer) { clearInterval(timer); timer = null; } setLabel(); }
      function play() {
        if (playing) { stopPlay(); return; }
        /* A fresh opening sits mid-run, so the first Play replays the whole
           run from the start instead of continuing from the snapshot. */
        if (frame < 0 || frame >= left.samples.length - 1 || !replayed) {
          if (frame >= left.samples.length - 1 && replayed) { seedIdx = (seedIdx + 1) % SEEDS.length; newRun(SEEDS[seedIdx], CVALS[cIdx]); }
          else { replayed = true; }
          frame = -1;
        }
        finished = false;
        playing = true;
        setLabel();
        timer = setInterval(function () {
          if (holdStart) {
            /* The last frame and its verdicts stay up one full dwell before
               the run stops, so the reader can read the ending. */
            showFinal();
            if (performance.now() - holdStart >= 3000) { finished = true; stopPlay(); }
            return;
          }
          frame++;
          if (frame >= left.samples.length - 1) { showFinal(); holdStart = performance.now(); return; }
          showFrame(frame);
        }, 110);
      }
      document.getElementById('rdPlay').addEventListener('click', play);
      document.getElementById('rdReset').addEventListener('click', function () {
        seedIdx = (seedIdx + 1) % SEEDS.length;
        newRun(SEEDS[seedIdx], CVALS[cIdx]);
      });
      var btns = document.querySelectorAll('#rewardDemo .qw-btn[data-c]');
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
          cIdx = CVALS.indexOf(parseFloat(b.getAttribute('data-c')));
          newRun(SEEDS[seedIdx], CVALS[cIdx]);
        });
      });
      newRun(0, 0.6);
    })();
    