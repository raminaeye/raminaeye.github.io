
(function () {
  var svg = document.getElementById('snSvg'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var play = document.getElementById('snPlay'), reset = document.getElementById('snReset'), read = document.getElementById('snRead');
  var sBtns = document.querySelectorAll('#snMode button');
  var SLOTS = 14, TMAX = 48, S = 4, t = 30, timer = null, beat = 0;
  function el(tg, a, txt) { var e = document.createElementNS(NS, tg); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.appendChild(e); return e; }
  /* state after tt tokens with s sinks: 'ok' (first tokens still in the cache, or four pinned), 'part' (one pinned), 'bad' (first token evicted) */
  function state(tt, s) { if (tt <= SLOTS || s >= 4) return 'ok'; return s >= 1 ? 'part' : 'bad'; }
  function slotOf(id, s) { if (id < s) return id; return s + (id - s) % (SLOTS - s); }
  function draw() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var st = state(t, S), cx = 160, cy = 128, R = 98, W = SLOTS - S;
    el('text', { x: 4, y: 14, style: 'font-size:14px;font-weight:400;fill:var(--fig-ink)' }, 'cache slots; the newest query in the centre');
    var held = {};
    for (var id = Math.max(0, t - W); id < t; id++) held[slotOf(id, S)] = id;
    for (var p = 0; p < Math.min(S, t); p++) held[p] = p;
    for (var s = 0; s < SLOTS; s++) {
      var ang = -Math.PI / 2 + s / SLOTS * 2 * Math.PI, x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
      var tok = held.hasOwnProperty(s) ? held[s] : null, sink = tok !== null && tok < S;
      var first = tok === 0, wgt = 0;
      if (tok !== null) {
        if (st === 'bad') wgt = 0.25 + 0.6 * ((tok * 7) % 5) / 5;
        else if (first || (sink && st === 'ok')) wgt = first ? 0.95 : 0.35;
        else wgt = 0.12 + 0.45 * Math.max(0, 1 - (t - 1 - tok) / 5);
        if (st === 'part' && first) wgt = 0.6;
        el('line', { x1: cx, y1: cy, x2: x, y2: y, style: 'stroke:' + (st === 'bad' ? 'var(--fig-rose)' : 'var(--fig-teal)') + ';stroke-width:' + (0.8 + 7 * wgt).toFixed(1) + 'px;opacity:.7' });
      }
      el('circle', { cx: x, cy: y, r: 15, style: 'fill:' + (tok === null ? 'var(--fig-panel)' : sink ? 'var(--fig-rose-fill)' : 'var(--fig-teal-fill)') + ';stroke:' + (sink ? 'var(--fig-rose)' : 'var(--fig-teal)') + ';stroke-width:1.6px' });
      if (sink) el('text', { x: x, y: y + 4, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:400;fill:var(--fig-rose)' }, 'sink');
    }
    el('circle', { cx: cx, cy: cy, r: 26, style: 'fill:var(--fig-violet-fill);stroke:var(--fig-violet);stroke-width:2px' });
    el('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:400;fill:var(--fig-violet)' }, 'newest');
    /* where the attention goes */
    var y0 = 252, BW = 312, parts;
    if (st === 'ok') parts = [['parked on sinks', 0.5, 'var(--fig-rose-fill)'], ['recent window', 0.5, 'var(--fig-teal-fill)']];
    else if (st === 'part') parts = [['parked', 0.25, 'var(--fig-rose-fill)'], ['misplaced', 0.25, 'var(--fig-amber-fill)'], ['recent window', 0.5, 'var(--fig-teal-fill)']];
    else parts = [['misplaced on recent', 0.5, 'var(--fig-amber-fill)'], ['recent window', 0.5, 'var(--fig-teal-fill)']];
    el('text', { x: 4, y: y0 - 6, style: 'font-size:14px;font-weight:400;fill:var(--fig-ink)' }, 'where the newest query\u2019s attention goes');
    var xb = 4;
    for (var q = 0; q < parts.length; q++) {
      var wd = BW * parts[q][1];
      el('rect', { x: xb, y: y0, width: wd, height: 26, style: 'fill:' + parts[q][2] + ';stroke:var(--fig-panel);stroke-width:1.5px' });
      el('text', { x: xb + wd / 2, y: y0 + 17, 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--fig-ink)' }, parts[q][0]);
      xb += wd;
    }
    /* stream health, one cell per token */
    var y1 = 316, cw = BW / TMAX;
    el('text', { x: 4, y: y1 - 6, style: 'font-size:14px;font-weight:400;fill:var(--fig-ink)' }, 'stream health, one cell per token');
    for (var k = 1; k <= TMAX; k++) {
      var sk = state(k, S), col = k > t ? 'var(--fig-panel)' : sk === 'ok' ? 'var(--fig-teal)' : sk === 'part' ? 'var(--fig-amber)' : 'var(--fig-rose)';
      el('rect', { x: 4 + (k - 1) * cw, y: y1, width: cw - 1, height: 18, style: 'fill:' + col });
    }
    el('text', { x: 4, y: 368, style: 'font-size:14px;fill:var(--fig-muted)' }, 'Illustrative schematic of the finding');
    var msg;
    if (st === 'bad') msg = 'With <var class="term">no sinks</var>, the first token was overwritten. The attention it caught lands on tokens that never held it in training, and the output can fall apart in this schematic.';
    else if (st === 'part') msg = 'With <var class="term">one sink</var>, only part of the parked attention has its anchor. In this schematic, one kept token anchors only part of the parked attention.';
    else if (t <= SLOTS && S < 4) msg = 'The cache is not full yet. The first tokens are still stored, so the stream still works.';
    else msg = 'With <var class="term">sinks</var> in place, the parked attention keeps its anchor. The window rolls behind them and the stream stays stable.';
    read.innerHTML = S + (S === 1 ? ' first token' : ' first tokens') + ' kept, token ' + t + ' of ' + TMAX + '. ' + msg;
  }
  function stop() { if (timer) clearTimeout(timer); timer = null; play.textContent = 'Play'; read.setAttribute('aria-live', 'polite'); }
  function tick() { beat = Date.now(); if (t >= TMAX) { stop(); return; } t++; draw(); timer = setTimeout(tick, 450); }
  play.addEventListener('click', function () {
    if (timer && Date.now() - beat < 2000) { stop(); return; }
    stop(); if (t >= TMAX) { t = 1; draw(); } read.setAttribute('aria-live', 'off'); play.textContent = 'Pause'; beat = Date.now(); timer = setTimeout(tick, 300);
  });
  reset.addEventListener('click', function () { stop(); t = 1; draw(); });
  for (var i = 0; i < sBtns.length; i++) sBtns[i].addEventListener('click', function () {
    S = +this.getAttribute('data-s');
    for (var k = 0; k < sBtns.length; k++) { sBtns[k].classList.toggle('active', sBtns[k] === this); sBtns[k].setAttribute('aria-pressed', sBtns[k] === this ? 'true' : 'false'); }
    draw();
  });
  /* walkthrough stages: no sinks kept, four sinks kept, one sink kept */
  document.getElementById('snTool').wtStep = function (ordinal) {
    var stages = [0, 4, 1];
    stop(); S = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))]; t = 30;
    for (var k = 0; k < sBtns.length; k++) { sBtns[k].classList.toggle('active', +sBtns[k].getAttribute('data-s') === S); sBtns[k].setAttribute('aria-pressed', +sBtns[k].getAttribute('data-s') === S ? 'true' : 'false'); }
    draw();
  };
  draw();
})();
