
    /* Warehouse floor tool: two robots, one fixed epsilon, one shrinking. */
    (function () {
      var SEEDS = [1, 2, 3, 5, 6, 7];
      var EPS = [0.05, 0.1, 0.2];
      var OUT_SETTLED = 'Settled on the short route by the end of the run';
      var OUT_WANDER = 'Still wandering at the end of the run';
      var OUT_TRAIN = 'Still training';
      var seedIdx = 0, epsIdx = 1, run = null, head = 199, playing = false, replayed = false, timer = null, holdStart = 0;
      var playBtn = document.getElementById('erPlay'), finished = false;
      function setLabel() { playBtn.textContent = playing ? 'Pause' : (finished ? 'Play again' : 'Play'); }
      var svgF = document.getElementById('erSvgF'), svgS = document.getElementById('erSvgS');
      var outF = document.getElementById('erOutF'), outS = document.getElementById('erOutS');
      function drawFloor(svg, eps, colour) {
        var s = '', r, c;
        for (r = 0; r < 4; r++) {
          for (c = 0; c < 12; c++) {
            var fill = 'var(--fig-panel)';
            if (r === 3 && c >= 1 && c <= 10) { fill = 'var(--fig-rose-fill)'; }
            if (r === 3 && c === 11) { fill = 'var(--fig-teal-fill)'; }
            var stroke = 'var(--fig-grid)';
            if (r === 3 && c === 0) { stroke = 'var(--fig-blue)'; }
            s += '<rect x="' + (c * 30) + '" y="' + (r * 30) + '" width="30" height="30" style="fill:' + fill + ';stroke:' + stroke + ';stroke-width:' + (r === 3 && c === 0 ? 2.5 : 1) + 'px"/>';
          }
        }
        var pts, li, ei;
        /* Draw the last three episodes' legs, so the picture shows the same
           evidence the settled-or-wandering verdict is computed from. */
        for (ei = 0; ei < eps.length; ei++) {
          var ep = eps[ei];
          var op = (ei === eps.length - 1) ? 1 : 0.45;
          for (li = 0; li < ep.legs.length; li++) {
            pts = ep.legs[li].map(function (p) { return (p[1] * 30 + 15) + ',' + (p[0] * 30 + 15); }).join(' ');
            s += '<polyline points="' + pts + '" style="fill:none;stroke:' + colour + ';stroke-width:3px;stroke-linecap:round;stroke-linejoin:round;opacity:' + op + '"/>';
          }
          ep.fallCells.forEach(function (f) {
            var x = f[1] * 30 + 15, y = f[0] * 30 + 15;
            s += '<line x1="' + (x - 7) + '" y1="' + (y - 7) + '" x2="' + (x + 7) + '" y2="' + (y + 7) + '" style="stroke:var(--fig-rose);stroke-width:3px;stroke-linecap:round;opacity:' + op + '"/>';
            s += '<line x1="' + (x + 7) + '" y1="' + (y - 7) + '" x2="' + (x - 7) + '" y2="' + (y + 7) + '" style="stroke:var(--fig-rose);stroke-width:3px;stroke-linecap:round;opacity:' + op + '"/>';
          });
        }
        var lastEp = eps[eps.length - 1];
        var lastLeg = lastEp.legs[lastEp.legs.length - 1];
        var last = lastLeg[lastLeg.length - 1];
        s += '<circle cx="' + (last[1] * 30 + 15) + '" cy="' + (last[0] * 30 + 15) + '" r="8" style="fill:' + colour + ';stroke:var(--fig-bg);stroke-width:2px"/>';
        s += '<text x="15" y="138" text-anchor="middle" style="font-size:13px">start</text>';
        s += '<text x="180" y="138" text-anchor="middle" style="font-size:13px">ledge</text>';
        s += '<text x="345" y="138" text-anchor="middle" style="font-size:13px">dock</text>';
        svg.innerHTML = s;
      }
      function show(i) {
        head = i;
        var last = (i === 199);
        var from = Math.max(0, i - 2);
        drawFloor(svgF, run.fixed.episodes.slice(from, i + 1), 'var(--fig-blue)');
        drawFloor(svgS, run.shrink.episodes.slice(from, i + 1), 'var(--fig-amber)');
        outF.textContent = last ? (run.fixedSettled ? OUT_SETTLED : OUT_WANDER) : OUT_TRAIN;
        outS.textContent = last ? (run.shrinkSettled ? OUT_SETTLED : OUT_WANDER) : OUT_TRAIN;
      }
      /* The opening frame is a mid-training snapshot, never the final paths
         and verdicts: Play replays the run the reader has not yet seen. */
      function newRun(seed, eps) { run = floorRun(seed, eps, 200); replayed = false; finished = false; stopPlay(); show(100); }
      function stopPlay() { playing = false; holdStart = 0; if (timer) { clearInterval(timer); timer = null; } setLabel(); }
      function play() {
        if (playing) { stopPlay(); return; }
        /* A fresh opening sits mid-run, so the first Play replays the whole
           run from the start instead of continuing from the snapshot. */
        if (head >= 199 || !replayed) {
          if (head >= 199 && replayed) { seedIdx = (seedIdx + 1) % SEEDS.length; run = floorRun(SEEDS[seedIdx], EPS[epsIdx], 200); replayed = false; }
          else { replayed = true; }
          head = -1;
        }
        finished = false;
        playing = true;
        setLabel();
        timer = setInterval(function () {
          if (holdStart) {
            /* The last frame and its verdicts stay up one full dwell before
               the run stops, so the reader can read the ending. */
            show(199);
            if (performance.now() - holdStart >= 3000) { finished = true; stopPlay(); }
            return;
          }
          head++;
          if (head >= 199) { show(199); holdStart = performance.now(); return; }
          show(head);
        }, 60);
      }
      document.getElementById('erPlay').addEventListener('click', play);
      document.getElementById('erReset').addEventListener('click', function () {
        seedIdx = (seedIdx + 1) % SEEDS.length;
        newRun(SEEDS[seedIdx], EPS[epsIdx]);
      });
      var btns = document.querySelectorAll('#epsRace .qw-btn[data-e]');
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
          epsIdx = EPS.indexOf(parseFloat(b.getAttribute('data-e')));
          newRun(SEEDS[seedIdx], EPS[epsIdx]);
        });
      });
      newRun(1, 0.1);
    })();
    