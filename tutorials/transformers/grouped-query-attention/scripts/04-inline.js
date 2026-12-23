
(function () {
  var svg = document.getElementById('gqaSvg'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var GS = [1, 2, 4, 8, 16, 32], gi = 3, H = 32, TOK = 10, RATE = 60;
  var gLab = document.getElementById('gqaG'), mark = document.getElementById('gqaMark'), read = document.getElementById('gqaRead');
  var cols = ['var(--fig-amber)', 'var(--fig-amber)', 'var(--fig-amber)', 'var(--fig-amber)'];
  var t0 = 0, raf = 0, beat = 0, blocks = [], fill, stream = [];
  function el(t, a, txt, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; (p || svg).appendChild(e); return e; }
  function rnd(i, j) { var x = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return x - Math.floor(x); }
  function build() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var g = GS[gi], W = 330, x0 = 22;
    el('text', { x: 4, y: 14, style: 'font-size:14px;font-weight:400;fill:var(--fig-ink)' }, 'GPU memory, sized for the multi-head cache');
    el('rect', { x: x0 - 4, y: 22, width: W + 8, height: 104, rx: 8, style: 'fill:var(--fig-panel);stroke:var(--fig-muted);stroke-width:1.4px' });
    /* the box is the full multi-head cache (32 stored heads); g groups fill only g/32 of it */
    var cw = W / H, bh = 8.4, used = cw * g; blocks = [];
    el('rect', { x: x0 + used, y: 26, width: Math.max(0, W - used), height: 96, rx: 4, style: 'fill:var(--fig-bg);stroke:var(--fig-border);stroke-width:1px;stroke-dasharray:4 3' });
    for (var c = 0; c < g; c++) for (var t = 0; t < TOK; t++) {
      blocks.push(el('rect', { x: x0 + c * cw + 1, y: 30 + t * 9.2, width: cw - 2, height: bh, style: 'fill:' + cols[c % 4] }));
    }
    if (g < H) el('text', { x: x0 + used + (W - used) / 2, y: 80, 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--fig-muted)' }, 'not stored');
    stream = [];
    var ns = Math.min(6, g);
    for (var s2 = 0; s2 < ns; s2++) stream.push(el('rect', { x: 0, y: 0, width: Math.max(4, used / ns - 3), height: 6, rx: 1, style: 'fill:var(--fig-amber);opacity:0' }));
    el('rect', { x: x0 - 4, y: 172, width: W + 8, height: 30, rx: 6, style: 'fill:var(--fig-panel);stroke:var(--fig-ink);stroke-width:1.4px' });
    fill = el('rect', { x: x0 - 3, y: 173, width: 0, height: 28, rx: 5, style: 'fill:var(--fig-blue-fill)' });
    el('text', { x: x0 + W / 2, y: 192, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:400;fill:var(--fig-ink)' }, 'compute');
    el('text', { x: 4, y: 220, style: 'font-size:14px;fill:var(--fig-muted)' }, 'illustrative: the time to read the cache');
    /* 32 query-head rows with brackets */
    var ry = 244, rh = 6, gap = 2, per = H / g;
    el('text', { x: 4, y: 238, style: 'font-size:14px;font-weight:400;fill:var(--fig-violet)' }, '32 query heads, each attending its own way');
    for (var i = 0; i < H; i++) {
      var grp = Math.floor(i / per), y = ry + 6 + i * (rh + gap);
      for (var k = 0; k < TOK; k++) {
        var wv = rnd(i, k); wv = wv * wv;
        el('rect', { x: x0 + k * (W / TOK), y: y, width: W / TOK - 1, height: rh, style: 'fill:var(--fig-teal);opacity:' + (0.12 + 0.88 * wv).toFixed(2) });
      }
    }
    for (var gq = 0; gq < g; gq++) {
      var ya = ry + 6 + gq * per * (rh + gap), yb = ya + per * (rh + gap) - gap;
      el('path', { d: 'M' + (x0 - 4) + ' ' + ya + ' L' + (x0 - 10) + ' ' + ya + ' L' + (x0 - 10) + ' ' + yb + ' L' + (x0 - 4) + ' ' + yb, style: 'fill:none;stroke:' + cols[gq % 4] + ';stroke-width:' + (g > 16 ? 1.2 : 2) + 'px' });
    }
    gLab.textContent = g === 1 ? '1 group' : g + ' groups';
    var msg = g === 32 ? '<var class="term">Multi-head</var> means every query head reads its own stored head. The box is full, so there is the most to read every step.'
            : g === 1 ? '<var class="term">MQA</var> means one stored head serves every query head. There is the least to read, and the rows still differ.'
            : '<var class="term">' + gLab.textContent + '</var> means each stored head serves a group of query heads. Rows inside a bracket still differ, because each query head keeps its own question.';
    msg += ' Each stored head serves ' + (H / g) + (H / g === 1 ? ' query head' : ' query heads') + ', and the cache read is ' + g + ' over ' + H + ' of the multi-head cache.';
    if (g === 8) msg += ' This is Mistral 7B\'s configuration (32 query heads, 8 key-value heads).';
    read.innerHTML = msg;
    document.getElementById('gqaMinus').disabled = gi === 0; document.getElementById('gqaPlus').disabled = gi === GS.length - 1;
  }
  function frame(now) {
    beat = Date.now();
    var g = GS[gi], total = g * TOK, done = Math.max(0, Math.min(total, Math.floor((now - t0) / 1000 * RATE))), W = 330;
    for (var b = 0; b < blocks.length; b++) {
      var order = (b % TOK) * g + Math.floor(b / TOK); /* token by token across heads */
      blocks[b].style.opacity = order < done ? '0.3' : '1';
    }
    fill.setAttribute('width', (W + 6) * done / total);
    for (var s = 0; s < stream.length; s++) {
      if (done >= total) { stream[s].style.opacity = 0; continue; }
      var ph = ((now - t0) / 500 + s / stream.length) % 1, ns2 = stream.length, sw2 = (W / H) * g / ns2;
      stream[s].setAttribute('x', 22 + s * sw2 + 1); stream[s].setAttribute('y', 130 + ph * 38);
      stream[s].style.opacity = 0.9;
    }
    if (done >= total) { mark.textContent = 'step done'; raf = 0; for (var b2 = 0; b2 < blocks.length; b2++) blocks[b2].style.opacity = '1'; return; }
    mark.textContent = 'reading the cache\u2026';
    raf = requestAnimationFrame(frame);
  }
  function run() { if (raf) cancelAnimationFrame(raf); build(); t0 = performance.now(); raf = requestAnimationFrame(frame); beat = Date.now(); }
  document.getElementById('gqaMinus').addEventListener('click', function () { if (gi > 0) { gi--; run(); } });
  document.getElementById('gqaPlus').addEventListener('click', function () { if (gi < GS.length - 1) { gi++; run(); } });
  /* heartbeat: a stalled rAF chain is restarted */
  setInterval(function () { if (raf && Date.now() - beat > 1500) { raf = 0; run(); } }, 1000);
  /* walkthrough stages: one group, every head its own group, default eight groups */
  document.getElementById('gqaTool').wtStep = function (ordinal) {
    var stages = [0, 5, 3];
    if (raf) cancelAnimationFrame(raf); raf = 0;
    gi = stages[Math.max(0, Math.min(stages.length - 1, ordinal | 0))];
    build(); fill.setAttribute('width', 336); mark.textContent = 'step done';
  };
  build(); fill.setAttribute('width', 336); mark.textContent = 'step done';
})();
