
(function () {
  var svg = document.getElementById('kvSvg'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var T = document.getElementById('kvT'), read = document.getElementById('kvRead'), play = document.getElementById('kvPlay');
  var mBtns = document.querySelectorAll('#kvMode button'), on = true, timer = null, beat = 0;
  var TMAX = 14, cell = 15;
  function el(t, a, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.appendChild(e); return e; }
  function draw(anim) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var n = +T.value, x0 = 14, y0 = 40;
    el('text', { x: x0, y: 22, style: 'font-size:14px;font-weight:400' }, 'scores computed this step');
    for (var r = 0; r < TMAX; r++) for (var c = 0; c <= r; c++) {
      if (r >= n) { el('rect', { x: x0 + c * cell, y: y0 + r * cell, width: cell - 1, height: cell - 1, style: 'fill:none;stroke:var(--fig-panel);stroke-width:.8px' }); continue; }
      var lit = !on || r === n - 1;
      el('rect', { x: x0 + c * cell, y: y0 + r * cell, width: cell - 1, height: cell - 1, class: lit && anim ? 'tc-flash' : '',
        style: lit ? 'fill:var(--fig-amber);stroke:var(--fig-amber);stroke-width:.8px' : 'fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:.8px' });
    }
    if (on && n > 1) {
      el('path', { d: 'M' + x0 + ' ' + y0 + ' L' + (x0 + cell) + ' ' + y0 + ' L' + (x0 + n * cell) + ' ' + (y0 + (n - 1) * cell) + ' L' + (x0 + n * cell) + ' ' + (y0 + n * cell) + ' L' + x0 + ' ' + (y0 + n * cell) + ' Z', style: 'fill:none;stroke:var(--fig-amber);stroke-width:1.2px;stroke-dasharray:4 3;opacity:.7' });
      el('text', { x: x0 + 4, y: y0 + (n - 1) * cell - 4 > y0 + 10 ? y0 + Math.max(12, (n - 1) * cell / 2) : y0 + 12, style: 'font-size:14px;fill:var(--fig-muted)' }, 'reused');
    }
    /* GPU memory frame: what is HELD between steps. Cache on: the stack stays; cache off: rebuilt, used, then freed */
    var fx = 238, fy = 30, fw = 116, fh = 270;
    el('rect', { x: fx, y: fy, width: fw, height: fh, rx: 8, style: 'fill:var(--fig-panel);stroke:var(--fig-muted);stroke-width:1.6px' });
    el('text', { x: fx + fw / 2, y: fy + 18, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:400;fill:var(--fig-ink)' }, 'GPU memory');
    el('text', { x: fx + fw / 2, y: fy + 34, 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--fig-ink)' }, on ? 'held: the cache' : 'held: nothing');
    el('text', { x: fx + 30, y: fy + fh - 8, 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--fig-amber)' }, 'K');
    el('text', { x: fx + 86, y: fy + fh - 8, 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--fig-amber)' }, 'V');
    var bh = 13, by = fy + fh - 26;
    for (var i = 0; i < n; i++) {
      var newest = on ? (i === n - 1) : true;
      var cls = on ? (newest && anim ? 'tc-flash' : '') : (anim ? 'tc-fade' : 'tc-gone');
      var a = { y: by - (i + 1) * bh, height: bh - 2, rx: 2, class: cls,
        style: (on ? 'fill:' + (i < n - 1 ? 'var(--fig-amber-fill)' : 'var(--fig-amber)') + ';stroke:var(--fig-amber);stroke-width:1px' : 'fill:var(--fig-amber-fill);stroke:var(--fig-amber);stroke-width:1px;stroke-dasharray:3 2') };
      a.x = fx + 10; a.width = 40; el('rect', a);
      var b2 = {}; for (var k in a) b2[k] = a[k]; b2.x = fx + 66; el('rect', b2);
    }
    if (!on) {
      el('text', { x: fx + fw / 2, y: fy + 50, 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--fig-muted)' }, 'rebuilt, then freed');
    }
    T.setAttribute('aria-valuetext', n + ' total tokens');
    read.textContent = (!on && n === 1 ? 'Cache off at 1 total token: one score computed this step, the same work as cache on, since no earlier row exists yet. Nothing is held between steps.' : on && n === 1 ? 'Cache on at 1 total token: one score computed this step, and no earlier row exists to reuse yet. The stack stays in memory between steps: that is the price of the saved work.' : on ? 'Cache on at ' + n + ' total tokens: one new row of work, ' + n + ' scores computed this step; memory held grows by one block. Earlier rows are reused, and the stack stays in memory between steps: that is the price of the saved work.'
                        : 'Cache off at ' + n + ' total tokens: the whole table is recomputed, ' + (n * (n + 1) / 2) + ' scores computed this step, and the projections and feed-forward work at earlier positions are redone with them; nothing is held between steps. Every row lights again, and the keys and values are rebuilt, held only for that step, and freed.');
  }
  function stop() { if (timer) clearTimeout(timer); timer = null; play.textContent = 'Play'; }
  function tick() {
    beat = Date.now();
    if (+T.value >= TMAX) { stop(); return; }
    T.value = +T.value + 1; draw(true);
    timer = setTimeout(tick, 900);
  }
  play.addEventListener('click', function () {
    if (timer && Date.now() - beat < 2000) { stop(); return; }
    stop(); if (+T.value >= TMAX) { T.value = 1; draw(true); }
    play.textContent = 'Pause'; timer = setTimeout(tick, 400); beat = Date.now();
  });
  T.addEventListener('input', function () { stop(); draw(true); });
  for (var j = 0; j < mBtns.length; j++) mBtns[j].addEventListener('click', function () {
    on = this.getAttribute('data-m') === '1';
    for (var k = 0; k < mBtns.length; k++) { mBtns[k].classList.toggle('active', mBtns[k] === this); mBtns[k].setAttribute('aria-pressed', mBtns[k] === this ? 'true' : 'false'); }
    draw(true);
  });
  /* walkthrough stages: cache off, cache on, longer reply held */
  document.getElementById('kvTool').wtStep = function (ordinal) {
    var stages = [[false, 8], [true, 8], [true, 14]];
    var s = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
    stop(); on = s[0]; T.value = s[1];
    for (var k = 0; k < mBtns.length; k++) { var mOn = (mBtns[k].getAttribute('data-m') === '1') === on; mBtns[k].classList.toggle('active', mOn); mBtns[k].setAttribute('aria-pressed', mOn ? 'true' : 'false'); }
    draw(false);
  };
  draw(false);
})();
