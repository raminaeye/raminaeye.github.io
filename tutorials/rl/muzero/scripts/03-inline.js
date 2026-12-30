
  /* muTool: how far training checks the learned model. Play grows the
     unroll one card at a time up to the depth knob, then stops. */
  /* MUCORE-BEGIN */
  var MU_DEPTH_STOPS = [2, 4, 5, 7];
  var MU_DEPTH_LABELS = ['short', 'medium', 'long', 'longest'];
  var MU_K_STOPS = [3, 5, 6];
  var MU_K_LABELS = ['shorter', 'trained length', 'longer'];
  var MU_READOUT_UPTO = 'Up to the trained length, training keeps the predictions close to what really happened.';
  var MU_READOUT_PAST = 'Past the trained length nothing in training checks the predictions.';
  var MU_FRAMES = [
    { ball: [18, 52], paddle: 24, bricks: 5 },
    { ball: [34, 38], paddle: 32, bricks: 5 },
    { ball: [50, 52], paddle: 40, bricks: 4 },
    { ball: [64, 40], paddle: 50, bricks: 4 },
    { ball: [52, 54], paddle: 44, bricks: 4 },
    { ball: [36, 40], paddle: 34, bricks: 3 },
    { ball: [20, 54], paddle: 26, bricks: 3 },
    { ball: [42, 36], paddle: 38, bricks: 3 }
  ];
  var MU_BRICK_COLORS = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db'];
  function muGap(step, K) { return step <= K ? 2 : 2 + (step - K) * 4; }
  function muReadout(deepestStep, K) {
    return deepestStep <= K ? MU_READOUT_UPTO : MU_READOUT_PAST;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      MU_DEPTH_STOPS: MU_DEPTH_STOPS, MU_DEPTH_LABELS: MU_DEPTH_LABELS,
      MU_K_STOPS: MU_K_STOPS, MU_K_LABELS: MU_K_LABELS,
      MU_READOUT_UPTO: MU_READOUT_UPTO, MU_READOUT_PAST: MU_READOUT_PAST,
      MU_FRAMES: MU_FRAMES, muGap: muGap, muReadout: muReadout
    };
  }
  /* MUCORE-END */
  (function () {
    if (typeof document === 'undefined') return;
    var cardsEl = document.getElementById('muToolCards');
    var wrapEl = document.getElementById('muToolCardsWrap');
    var markerEl = document.getElementById('muToolKMarker');
    var bandEl = document.getElementById('muToolBandTag');
    var outcomeEl = document.getElementById('muToolOutcome');
  var bandLineEl = document.getElementById('muToolBandLine');
    var depthLabelEl = document.getElementById('muToolDepthLabel');
    var playBtn = document.getElementById('muToolPlay');
    var stepBtn = document.getElementById('muToolStep');
    var resetBtn = document.getElementById('muToolReset');
    var depthInput = document.getElementById('muToolDepth');
    var kInput = document.getElementById('muToolK');
    var canvas = document.getElementById('muToolFrames');
    var depthIdx = 3, kIdx = 1, shown = 8, playing = false, timer = null;
    function depth() { return MU_DEPTH_STOPS[depthIdx]; }
    function K() { return MU_K_STOPS[kIdx]; }
    function cardSvg(step, k) {
      var gap = muGap(step, k);
      var s = '<svg viewBox="0 0 76 84" role="img" aria-label="Imagined hidden state ' + (step + 1) + ' of ' + (depth() + 1) + '">';
      s += '<line x1="' + (60 - gap) + '" y1="14" x2="60" y2="14" style="stroke:#e67e22;stroke-width:3"/>';
      s += '<circle cx="' + (60 - gap) + '" cy="14" r="5" style="fill:#1f618d"/>';
      s += '<circle cx="60" cy="14" r="5" style="fill:none;stroke:#95a5a6;stroke-width:2"/>';
      s += '<line x1="' + (58 - gap) + '" y1="39" x2="58" y2="39" style="stroke:#e67e22;stroke-width:3"/>';
      s += '<rect x="' + (50 - gap) + '" y="32" width="16" height="14" rx="2" style="fill:#1f618d"/>';
      s += '<rect x="50" y="32" width="16" height="14" rx="2" style="fill:none;stroke:#95a5a6;stroke-width:2"/>';
      [38, 50, 62].forEach(function (x) {
        s += '<line x1="' + (x + 4 - gap) + '" y1="67" x2="' + (x + 4) + '" y2="67" style="stroke:#e67e22;stroke-width:3"/>';
        s += '<rect x="' + (x - gap) + '" y="58" width="8" height="18" rx="1" style="fill:#1f618d"/>';
        s += '<rect x="' + x + '" y="58" width="8" height="18" rx="1" style="fill:none;stroke:#95a5a6;stroke-width:2"/>';
      });
      s += '</svg>';
      return s;
    }
    function drawFrames() {
      if (!canvas || !canvas.getContext) return;
      var ctx = canvas.getContext('2d');
      var W = canvas.width, H = canvas.height, cw = W / MU_FRAMES.length;
      ctx.clearRect(0, 0, W, H);
      MU_FRAMES.forEach(function (f, i) {
        var x0 = i * cw;
        ctx.globalAlpha = i < shown ? 1 : 0.25;
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(x0 + 1, 1, cw - 2, H - 2);
        for (var r = 0; r < f.bricks; r++) {
          ctx.fillStyle = MU_BRICK_COLORS[r % MU_BRICK_COLORS.length];
          for (var c = 0; c < 6; c++) {
            ctx.fillRect(x0 + 5 + c * 12, 5 + r * 7, 10, 5);
          }
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x0 + f.ball[0], f.ball[1], 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e67e22';
        ctx.fillRect(x0 + f.paddle, 70, 22, 4);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(x0 + cw - 1, 0, 1, H);
      });
    }
    function positionMarkers() {
      if (!wrapEl || !cardsEl) return;
      var cards = cardsEl.querySelectorAll('.mu-card');
      if (!cards.length) return;
      var wrapRect = wrapEl.getBoundingClientRect();
      var k = K(), d = depth();
      var boundaryLeft;
      if (k + 1 < cards.length) {
        boundaryLeft = cards[k + 1].getBoundingClientRect().left - wrapRect.left;
      } else {
        var last = cards[cards.length - 1].getBoundingClientRect();
        boundaryLeft = last.right - wrapRect.left;
      }
      var mw = markerEl.offsetWidth;
      var wrapW = wrapEl.getBoundingClientRect().width;
      if (boundaryLeft + mw > wrapW) {
        markerEl.style.left = (boundaryLeft - mw) + 'px';
        markerEl.classList.add('mu-flip');
      } else {
        markerEl.style.left = boundaryLeft + 'px';
        markerEl.classList.remove('mu-flip');
      }
      markerEl.style.display = '';
      var past = d > k;
      bandEl.style.display = past ? '' : 'none';
      if (past) {
        var first = cards[k + 1] || cards[cards.length - 1];
        bandEl.style.left = (first.getBoundingClientRect().left - wrapRect.left + 10) + 'px';
      }
    }
    function render() {
      var d = depth(), k = K();
      var html = '';
      for (var s = 0; s <= d; s++) {
        var cls = s > k ? 'mu-card mu-past' : 'mu-card';
        var vis = s < shown ? '' : ' style="visibility:hidden"';
        html += '<div class="' + cls + '"' + vis + '>' + cardSvg(s, k) + '</div>';
      }
      cardsEl.innerHTML = html;
      depthLabelEl.textContent = MU_DEPTH_LABELS[depthIdx];
      outcomeEl.textContent = muReadout(shown - 1, k);
  if (bandLineEl) bandLineEl.style.display = (shown - 1 > k) ? '' : 'none';
      stepBtn.disabled = shown >= depth() + 1;
      drawFrames();
      positionMarkers();
    }
    function stop() {
      if (timer) { clearTimeout(timer); timer = null; }
      playing = false;
      playBtn.textContent = 'Play'; playBtn.classList.remove('playing');
    }
    function grow() {
      if (shown < depth() + 1) {
        shown++;
        render();
        if (shown < depth() + 1) {
          var flipped = (shown - 1 === K() + 1);
          timer = setTimeout(grow, flipped ? 2200 : 900);
        } else {
          stop();
        }
      } else {
        stop();
      }
    }
    playBtn.addEventListener('click', function () {
      if (playing) { stop(); return; }
      playing = true;
      playBtn.textContent = 'Pause'; playBtn.classList.add('playing');
      try { playScrollEnsure(document.getElementById('muToolDemo')); } catch (e) {}
      if (shown >= depth() + 1) { shown = 1; render(); }
      timer = setTimeout(grow, 900);
    });
    stepBtn.addEventListener('click', function () {
      stop();
      if (shown < depth() + 1) { shown++; render(); }
    });
    resetBtn.addEventListener('click', function () {
      stop();
      depthIdx = 3; kIdx = 1; shown = 8;
      depthInput.value = 3; kInput.value = 1;
      render();
    });
    depthInput.addEventListener('input', function () {
      stop();
      depthIdx = parseInt(depthInput.value, 10);
      shown = depth() + 1;
      render();
    });
    kInput.addEventListener('input', function () {
      stop();
      kIdx = parseInt(kInput.value, 10);
      render();
    });
    window.addEventListener('resize', function () { positionMarkers(); });
    window.addEventListener('load', function () { positionMarkers(); });
    render();
    var wtDemo = document.getElementById('muToolDemo');
    if (wtDemo && depthInput) wtDemo.wtStep = function (ordinal) {
      stop();
      depthIdx = Math.max(0, Math.min(+depthInput.max || 3, ordinal | 0));
      depthInput.value = String(depthIdx);
      shown = depth() + 1;
      render();
    };
  })();

  