
(function () {
  var demo = document.getElementById('blockTool');
  var svg = document.getElementById('tool-plot');
  var caption = document.getElementById('tool-caption');
  var readout = document.getElementById('tool-readout');
  var stepBtn = document.getElementById('tool-step-control');
  var playBtn = document.getElementById('tool-play-control');
  var dots = document.getElementById('tool-dots').children;
  function mulberry32(seed) {
    return function () {
      var t = (seed += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rng = mulberry32(20270102);
  function base(t) { return 100 + 12 * Math.sin(2 * Math.PI * (t - 7) / 24) + 4 * Math.sin(2 * Math.PI * t / 168 + 1); }
  var observed = [], i, t;
  for (i = 0; i < 384; i++) observed.push(base(i) + (rng() - 0.5) * 3);
  var block1 = [], block2 = [];
  for (i = 0; i < 128; i++) { t = 384 + i; block1.push(base(t) + 9); }
  for (i = 0; i < 128; i++) { t = 512 + i; block2.push(base(t) + 9 - 5 * (i / 127)); }
  var all = observed.concat(block1, block2);
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  var pad = (hi - lo) * 0.18; lo -= pad; hi += pad;
  var X0 = 96, X1 = 408, Y0 = 34, Y1 = 272;
  function X(hour) { return X0 + (X1 - X0) * hour / 640; }
  function Y(v) { return Y1 - (v - lo) / (hi - lo) * (Y1 - Y0); }
  function pts(arr, startHour, count) {
    var s = '', j;
    for (j = 0; j < count; j++) s += (j ? ' L' : 'M') + X(startHour + j).toFixed(1) + ' ' + Y(arr[j]).toFixed(1);
    return s;
  }
  function text(x, y, s, fill, anchor, rot) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" dominant-baseline="central"'
      + (rot ? ' transform="rotate(-90 ' + x + ' ' + y + ')"' : '')
      + ' style="fill:' + fill + ';font-size:13px;font-weight:400">' + s + '</text>';
  }
  var captions = [
    'Step 1 · paper through 2.5, first block ready',
    'Step 2 · paper through 2.5, block joins context',
    'Step 3 · paper through 2.5, next block inherits level',
    'Step 4 · paper through 2.5, horizon kept and tail discarded'];
  var stage = 0, timer = null, internal = false;
  function render(n, announce) {
    stage = Math.max(0, Math.min(3, n | 0));
    var contextHours = stage === 0 ? 384 : 512;
    var kept = [0, 128, 128, 192][stage];
    var discarded = stage === 3 ? 64 : 0;
    var cursor = stage === 0 ? 384 : 512;
    var s = '<rect x="1" y="1" width="418" height="318" rx="12" style="fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1.2px"/>';
    s += '<line x1="' + X(576) + '" y1="' + Y0 + '" x2="' + X(576) + '" y2="' + Y1 + '" style="stroke:var(--fig-teal);stroke-width:1.4px;stroke-dasharray:2 5;opacity:.65"/>';
    s += '<g id="tool-horizon-end">' + text(X(576) - 6, Y1 - 12, 'horizon end', 'var(--fig-teal)', 'end') + '</g>';
    var p;
    s += '<g id="tool-patch-segments">';
    for (p = 32; p < contextHours; p += 32) {
      s += '<line x1="' + X(p) + '" y1="' + Y0 + '" x2="' + X(p) + '" y2="' + Y1 + '" style="stroke:var(--fig-muted);stroke-width:1.6px;opacity:.55"/>';
    }
    s += '</g>';
    s += '<path d="' + pts(observed, 0, 384) + '" style="fill:none;stroke:var(--fig-blue);stroke-width:2.6px;stroke-linejoin:round"/>';
    if (stage === 0) {
      s += '<path id="tool-block-1" d="' + pts(block1, 384, 128) + '" style="fill:none;stroke:var(--fig-teal);stroke-width:3px;stroke-linejoin:round"/>';
    } else {
      s += '<path id="tool-block-1" d="' + pts(block1, 384, 128) + '" style="fill:none;stroke:var(--fig-teal);stroke-width:3px;stroke-linejoin:round"/>';
    }
    if (stage === 2) {
      s += '<path id="tool-block-2" d="' + pts(block2, 512, 64) + '" style="fill:none;stroke:var(--fig-teal);stroke-width:3px;stroke-linejoin:round"/>';
      s += '<path id="tool-discarded-tail" d="' + pts(block2.slice(64), 576, 64) + '" style="fill:none;stroke:var(--fig-muted);stroke-width:3px;stroke-dasharray:5 5;opacity:.75;stroke-linejoin:round"/>';
      s += text(X(640) - 4, 34, 'discarded tail', 'var(--fig-muted)', 'end');
    }
    if (stage === 3) {
      s += '<path id="tool-block-2" d="' + pts(block2, 512, 64) + '" style="fill:none;stroke:var(--fig-teal);stroke-width:3px;stroke-linejoin:round"/>';
    }
    s += '<line id="tool-origin" x1="' + X(384) + '" y1="' + Y0 + '" x2="' + X(384) + '" y2="' + Y1 + '" style="stroke:var(--fig-ink);stroke-width:1.8px;stroke-dasharray:6 4"/>';
    if (stage > 0) {
      s += '<line id="tool-cursor" x1="' + X(512) + '" y1="' + Y0 + '" x2="' + X(512) + '" y2="' + Y1 + '" style="stroke:var(--fig-amber);stroke-width:2px"/>';
      s += text(X(384) - 6, 18, 'forecast origin', 'var(--fig-ink)', 'end');
      s += text(X(512), 18, 'decoding cursor', 'var(--fig-amber)');
    } else {
      s += '<line id="tool-cursor" x1="' + X(384) + '" y1="' + Y0 + '" x2="' + X(384) + '" y2="' + Y1 + '" style="stroke:var(--fig-amber);stroke-width:2px;opacity:.55"/>';
      s += text(X(384) - 6, 18, 'forecast origin · decoding cursor', 'var(--fig-ink)', 'end');
    }
    s += '<line x1="' + X0 + '" y1="' + Y1 + '" x2="' + X1 + '" y2="' + Y1 + '" style="stroke:var(--fig-muted);stroke-width:1.6px"/>';
    s += '<line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X0 + '" y2="' + Y1 + '" style="stroke:var(--fig-muted);stroke-width:1.6px"/>';
    [0, 128, 256, 384, 512, 640].forEach(function (h) {
      s += text(X(h), Y1 + 16, String(h), 'var(--fig-muted)');
    });
    s += text((X0 + X1) / 2, Y1 + 36, 'hours', 'var(--fig-muted)');
    [lo, (lo + hi) / 2, hi].forEach(function (v) {
      s += text(X0 - 6, Y(v), String(Math.round(v)), 'var(--fig-muted)', 'end');
    });
    s += text(34, (Y0 + Y1) / 2, 'demand', 'var(--fig-muted)');
    svg.innerHTML = s;
    caption.textContent = captions[stage];
    for (i = 0; i < 4; i++) dots[i].className = i <= stage ? 'on' : '';
    stepBtn.textContent = stage === 3 ? 'Restart' : 'Step';
    if (!timer) playBtn.textContent = stage === 3 ? 'Replay' : 'Play';
    var tail = stage === 3
      ? ' Forecast complete, horizon end <var class="num">576</var> hours, discarded tail never context.'
      : (stage === 2 ? ' Second block drawn beyond the cursor.' : '');
    readout.setAttribute('aria-live', announce ? 'polite' : 'off');
    readout.innerHTML = '<var class="term">Context</var> <var class="num">' + contextHours + '</var> hours, kept written '
      + '<var class="num">' + kept + '</var>, discarded <var class="num">' + discarded + '</var>, '
      + '<var class="term">decoding cursor</var> <var class="num">' + cursor + '</var> hours.' + tail;
  }
  function stopPlay(announce) {
    if (timer) { clearInterval(timer); timer = null; }
    playBtn.textContent = stage === 3 ? 'Replay' : 'Play';
    if (announce) render(stage, true);
  }
  stepBtn.addEventListener('click', function () {
    stopPlay(false);
    render(stage === 3 ? 0 : stage + 1, true);
  });
  playBtn.addEventListener('click', function () {
    if (timer) { stopPlay(true); return; }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (stage === 3) render(0, false);
    playBtn.textContent = 'Pause';
    timer = setInterval(function () {
      internal = true;
      render(stage + 1, false);
      internal = false;
      if (stage === 3) stopPlay(true);
    }, 2400);
  });
  demo.wtStep = function (ordinal) {
    if (!internal) stopPlay(false);
    render(ordinal, false);
  };
  render(0, true);
})();
