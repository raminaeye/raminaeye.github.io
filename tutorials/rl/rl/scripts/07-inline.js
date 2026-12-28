
    /* Walkthrough: one learning step on state values, six steps, equation card lights per step. */
    (function () {
      var READS = [
        'The agent is in a state; the bar for its spot shows the current guess of that state\u2019s value.',
        'The policy picks a move. The arrow names the move as the policy\u2019s choice, not a step the world forced.',
        'The world answers with a reward and the next state. The gold chip above the agent is the reward the move earned.',
        'The bar for the new spot lights, showing the agent\u2019s guess for where it landed, while the first bar stays as it was, so the two guesses can be read side by side.',
        'The target marker appears beside the first bar at the reward plus the discounted guess for the new spot; the gap between bar and marker shades as the TD error, the target minus the guess.',
        'The first bar moves part of the way to the marker, by a share of the error, not all the way to it, so the new guess sits between the old guess and the target.'
      ];
      var step = 1;
      var svg = document.getElementById('lkSvg');
      var read = document.getElementById('lkRead');
      var dots = document.querySelectorAll('#lkDots .qw-dot');
      var prevBtn = document.getElementById('lkPrev');
      var nextBtn = document.getElementById('lkNext');
      var playBtn = document.getElementById('lkPlay');
      var playing = false, paused = false, finished = false, timer = null, holdTimer = null;
      function setLabel() { playBtn.textContent = playing ? 'Pause' : (finished ? 'Play again' : 'Play'); }
      function stopPlay() { playing = false; if (timer) { clearInterval(timer); timer = null; } if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } setLabel(); }
      function advance() { if (step < 6) { step++; render(); } }
      /* A manual step stops a run in progress and leaves the Play label at
         rest, so a later Play starts a fresh walk from step 1. */
      function manualNav() { if (playing) { stopPlay(); } paused = false; if (finished) { finished = false; setLabel(); } }
      function play() {
        if (playing) { paused = true; stopPlay(); return; }
        /* A fresh Play walks steps 1 to 6 from the start; resuming a paused
           run carries on from the step it paused on. */
        if (!paused) { step = 1; finished = false; render(); }
        paused = false;
        playing = true;
        setLabel();
        /* The last step holds one full dwell: a timeout, not an interval
           tick, ends the run, so the hold is a full 3000 ms. A 3000 ms
           interval checking elapsed time against 3000 ms can miss by a
           fraction and land a whole tick late. */
        if (step === 6) { holdTimer = setTimeout(function () { finished = true; stopPlay(); }, 3000); return; }
        timer = setInterval(function () {
          if (step < 6) {
            advance();
            if (step === 6) {
              clearInterval(timer); timer = null;
              holdTimer = setTimeout(function () { finished = true; stopPlay(); }, 3000);
            }
          }
        }, 3000);
      }
      playBtn.addEventListener('click', play);
      function render() {
        var ax = 80, ay = 100;
        var bx = 280, by = 80;
        var thisW = 120, nextW = 80;
        var targetX = 15 + thisW + 30;
        var barW = (step === 6) ? thisW + 15 : thisW;
        var s = '';
        s += '<rect x="15" y="15" width="370" height="130" rx="8" style="fill:var(--fig-panel);stroke:var(--fig-blue);stroke-width:2px"/>';
        s += '<circle cx="320" cy="60" r="11" style="fill:var(--fig-amber);fill-opacity:.55;stroke:var(--fig-amber);stroke-width:2px"/>';
        s += '<circle cx="60" cy="130" r="11" style="fill:var(--fig-blue);fill-opacity:.55;stroke:var(--fig-blue);stroke-width:2px"/>';
        s += '<text x="60" y="158" text-anchor="middle" style="font-size:13px;fill:var(--fig-blue)">blue banana</text>';
        s += '<text x="343" y="88" text-anchor="middle" style="font-size:12px;fill:var(--fig-amber)">yellow banana</text>';
        var px = (step >= 3) ? bx : ax, py = (step >= 3) ? by : ay;
        if (step >= 2) {
          var mx = (ax + bx) / 2, my = (ay + by) / 2;
          var dx = bx - ax, dy = by - ay, len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len;
          var hx = bx - ux * 12, hy = by - uy * 12;
          s += '<g id="lkMoveArrow"><line x1="' + ax + '" y1="' + ay + '" x2="' + bx + '" y2="' + by + '" style="stroke:var(--fig-blue);stroke-width:3px"/>';
          s += '<polygon points="' + bx + ',' + by + ' ' + (hx - uy * 5) + ',' + (hy + ux * 5) + ' ' + (hx + uy * 5) + ',' + (hy - ux * 5) + '" style="fill:var(--fig-blue)"/>';
          s += '<text x="' + mx + '" y="' + (my - 12) + '" text-anchor="middle" style="font-size:14px;font-weight:600">the policy\u2019s move</text></g>';
        }
        if (step >= 3) {
          var chipFill = 'var(--fig-amber)', chipStroke = 'var(--fig-amber)';
          s += '<g id="lkReward"><circle cx="' + px + '" cy="' + (py - 28) + '" r="9" style="fill:' + chipFill + ';fill-opacity:.55;stroke:' + chipStroke + ';stroke-width:2px"/>';
          s += '<text x="' + px + '" y="' + (py - 44) + '" text-anchor="middle" style="font-size:14px;font-weight:600">reward</text></g>';
        }
        s += '<g id="lkAgent"><circle cx="' + px + '" cy="' + py + '" r="12" style="fill:var(--fig-blue);stroke:var(--fig-bg);stroke-width:2px"/>';
        if (step >= 3) { s += '<text x="' + px + '" y="' + (py + 28) + '" text-anchor="middle" style="font-size:14px">agent</text>'; }
        else { s += '<text x="' + px + '" y="' + (py - 22) + '" text-anchor="middle" style="font-size:14px">agent</text>'; }
        s += '</g>';
        s += '<g id="lkBarThis"><text x="15" y="175" style="font-size:14px">this spot</text>';
        s += '<rect x="15" y="185" width="' + barW + '" height="20" rx="3" style="fill:var(--fig-violet)"/></g>';
        if (step >= 5) {
          s += '<g id="lkTarget"><rect x="' + (15 + thisW) + '" y="185" width="30" height="20" style="fill:var(--fig-rose-fill);opacity:.8"/>';
          s += '<line x1="' + targetX + '" y1="180" x2="' + targetX + '" y2="210" style="stroke:var(--fig-rose);stroke-width:3px;stroke-dasharray:5 4"/></g>';
        }
        s += '<g id="lkBarNext"><text x="15" y="220" style="font-size:14px">next spot</text>';
        var lit = (step >= 4);
        s += '<rect x="15" y="230" width="' + nextW + '" height="20" rx="3" style="fill:var(--fig-violet);opacity:' + (lit ? 1 : 0.45) + ';' + (lit ? 'stroke:var(--fig-ink);stroke-width:2.5px' : '') + '"/></g>';
        svg.innerHTML = s;
        var readText = READS[step - 1];
        read.textContent = readText;
        dots.forEach(function (d) { d.classList.toggle('on', parseInt(d.getAttribute('data-step'), 10) === step); });
        prevBtn.disabled = (step === 1);
        nextBtn.disabled = (step === 6);
      }
      document.getElementById('rlLoopDemo').wtStep = function (ordinal) {
        if (playing) stopPlay();
        var s = Math.min(Math.max(typeof ordinal === 'number' ? ordinal : 1, 1), 6);
        if (s !== step) { step = s; render(); }
      };
      document.getElementById('lkNext').addEventListener('click', function () { manualNav(); advance(); });
      prevBtn.addEventListener('click', function () {
        if (step > 1) { manualNav(); step--; render(); }
      });
      document.getElementById('lkReset').addEventListener('click', function () { manualNav(); step = 1; render(); });
      dots.forEach(function (d) {
        d.addEventListener('click', function () { manualNav(); step = parseInt(d.getAttribute('data-step'), 10); render(); });
      });
      render();
    })();
    