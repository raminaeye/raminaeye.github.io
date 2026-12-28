
(function(){
  /* T2: two coins EM, values computed exactly as toys/coins.py. */
  var svg = document.getElementById('emCoinSvg'); if (!svg) return;
  function plate(svgEl, id, W, H2) { var defs = SD.el('defs', {}, svgEl), grad = SD.el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); SD.el('stop', { offset: '0%', 'stop-color': 'var(--fig-panel)' }, grad); SD.el('stop', { offset: '100%', 'stop-color': 'var(--fig-blue-fill)' }, grad); SD.el('rect', { x: 1, y: 1, width: 638, height: H2 - 2, rx: 14, style: 'fill:url(#' + id + ');stroke:var(--fig-blue-fill);stroke-width:1.2' }, svgEl); return SD.el('g', { transform: 'translate(20 20) scale(' + (600 / W) + ')' }, svgEl); }
  var root = plate(svg, 'f2-plate', 300, 684);
  var H = [5, 9, 8, 4, 7], n = 10;
  function binom(k, p){ var c = 1; for (var j = 0; j < k; j++) c = c * (n - j) / (j + 1); return c * Math.pow(p, k) * Math.pow(1 - p, n - k); }
  var TA = [0.6], TB = [0.5], R = [], LL = [];
  for (var t = 0; t <= 10; t++) {
    var a = TA[t], b = TB[t], r = [], ll = 0, sa = 0, sna = 0, sb = 0, snb = 0;
    for (var i = 0; i < 5; i++) { var pa = binom(H[i], a), pb = binom(H[i], b); r.push(pa / (pa + pb)); ll += Math.log(0.5 * pa + 0.5 * pb);
      sa += r[i] * H[i]; sna += r[i] * n; sb += (1 - r[i]) * H[i]; snb += (1 - r[i]) * n; }
    R.push(r); LL.push(ll);
    if (t < 10) { TA.push(sa / sna); TB.push(sb / snb); }
  }
  /* state s: 0..19. Even s = 2k: E step of round k+1 done with theta_k. Odd s = 2k+1: M step done, theta_{k+1}. */
  var S = 0, MAX = 19, timer = null, playing = false;
  var gRows = SD.el('g', {}, root), bars = [];
  for (i = 0; i < 5; i++) {
    var y = 6 + i * 26;
    for (var k = 0; k < 10; k++) {
      var hd = k < H[i], cx = 8 + k * 15.5;
      SD.el('circle', {cx: cx, cy: y + 10, r: 7.5, style: 'fill:' + (hd ? 'var(--fig-blue)' : 'var(--fig-panel)') + ';stroke:var(--fig-muted);stroke-width:1.2px'}, gRows);
    }
    var ra = SD.el('rect', {x: 196, y: y + 1, height: 18, style: 'fill:var(--fig-blue)'}, gRows);
    var rb = SD.el('rect', {y: y + 1, height: 18, style: 'fill:var(--fig-amber)'}, gRows);
    var rp = SD.txt('', {x: 192, y: y + 15, 'text-anchor': 'end', style: 'font-size:13px;font-weight:400;fill:var(--fig-blue)'}, gRows);
    bars.push([ra, rb, rp]);
  }
  SD.txt('dark circles are heads', {x: 2, y: 152, style: 'font-size:14px;fill:var(--fig-blue)'}, root);
  SD.txt('A share', {x: 196, y: 152, style: 'font-size:14px;font-weight:400;fill:var(--fig-blue)'}, root);
  SD.txt('B', {x: 298, y: 152, 'text-anchor': 'end', style: 'font-size:14px;font-weight:400;fill:var(--fig-amber)'}, root);
  /* bias line */
  var LY = 196, LX0 = 14, LX1 = 286;
  function LX(v){ return LX0 + v * (LX1 - LX0); }
  SD.el('line', {x1: LX0, y1: LY, x2: LX1, y2: LY, style: 'stroke:var(--fig-muted);stroke-width:1.5px'}, root);
  [0, 0.5, 1].forEach(function(v){ SD.el('line', {x1: LX(v), y1: LY - 4, x2: LX(v), y2: LY + 4, style: 'stroke:var(--fig-muted);stroke-width:1.5px'}, root); if (v !== 0.5) SD.txt(String(v), {x: LX(v), y: LY + 19, 'text-anchor': 'middle', style: 'font-size:14px'}, root); });
  SD.txt('chance of heads', {x: 150, y: LY + 19, 'text-anchor': 'middle', style: 'font-size:14px;fill:var(--fig-muted)'}, root);
  var trail = SD.el('g', {}, root);
  var dA = SD.el('circle', {cy: LY, r: 7, style: 'fill:var(--fig-blue)'}, root), dB = SD.el('circle', {cy: LY, r: 7, style: 'fill:var(--fig-amber)'}, root);
  var tA = SD.txt('', {y: LY - 12, 'text-anchor': 'start', style: 'font-size:14px;font-weight:400;fill:var(--fig-blue)'}, root);
  var tB = SD.txt('', {y: LY - 12, 'text-anchor': 'end', style: 'font-size:14px;font-weight:400;fill:var(--fig-amber)'}, root);
  /* log-likelihood line */
  var GY0 = 232, GY1 = 272, GX0 = 108, GX1 = 290;
  SD.txt('log-likelihood', {x: 2, y: 256, style: 'font-size:14px;fill:var(--fig-violet)'}, root);
  SD.el('line', {x1: GX0, y1: GY1, x2: GX1, y2: GY1, style: 'stroke:var(--fig-border);stroke-width:1px'}, root);
  var gl = SD.el('path', {style: 'fill:none;stroke:var(--fig-violet);stroke-width:2.5px'}, root), glDot = SD.el('circle', {r: 4, style: 'fill:var(--fig-violet)'}, root);
  function GX(k){ return GX0 + k * (GX1 - GX0) / 10; }
  function GY(v){ return GY1 - (v - LL[0]) / (LL[10] - LL[0]) * (GY1 - GY0); }
  SD.txt('-11.3', {x: GX0, y: GY1 + 15, style: 'font-size:13px;fill:var(--fig-violet)'}, root);
  SD.txt('-9.8', {x: 262, y: GY0 - 6, 'text-anchor': 'middle', style: 'font-size:13px;fill:var(--fig-violet)'}, root);
  var pips = []; for (k = 0; k < 10; k++) pips.push(SD.el('circle', {cx: 60 + k * 20, cy: 300, r: 6}, root));
  SD.txt('rounds 1 to 10', {x: 150, y: 318, 'text-anchor': 'middle', style: 'font-size:13px;fill:var(--fig-muted)'}, root);
  var card = document.getElementById('emEqL7'), lines = card.querySelectorAll('[data-eqline]');
  function draw(){
    var k = Math.floor(S / 2), mDone = S % 2 === 1, th = mDone ? k + 1 : k, r = R[k];
    for (var i = 0; i < 5; i++) { var w = 94 * r[i]; bars[i][0].setAttribute('width', w.toFixed(1)); bars[i][1].setAttribute('x', (196 + w).toFixed(1)); bars[i][1].setAttribute('width', (94 - w).toFixed(1)); bars[i][2].textContent = Math.round(100 * r[i]) + '%'; }
    SD.clear(trail);
    for (var j = 0; j < th; j++) { SD.el('circle', {cx: LX(TA[j]), cy: LY, r: 3, style: 'fill:var(--fig-blue);opacity:.55'}, trail); SD.el('circle', {cx: LX(TB[j]), cy: LY, r: 3, style: 'fill:var(--fig-amber);opacity:.55'}, trail); }
    dA.setAttribute('cx', LX(TA[th])); dB.setAttribute('cx', LX(TB[th]));
    tA.setAttribute('x', LX(TA[th]) + 9); tA.textContent = 'A ' + TA[th].toFixed(2);
    tB.setAttribute('x', LX(TB[th]) - 9); tB.textContent = 'B ' + TB[th].toFixed(2);
    var d = ''; for (j = 0; j <= th; j++) d += (j ? ' L' : 'M') + GX(j).toFixed(1) + ',' + GY(LL[j]).toFixed(1);
    gl.setAttribute('d', d); glDot.setAttribute('cx', GX(th)); glDot.setAttribute('cy', GY(LL[th]));
    for (j = 0; j < 10; j++) pips[j].setAttribute('style', j < th ? 'fill:var(--fig-blue)' : (j === th && !mDone ? 'fill:var(--fig-panel);stroke:var(--fig-blue);stroke-width:2px' : 'fill:var(--fig-grid)'));
    tA.style.display = tB.style.display = playing ? 'none' : '';
    card.querySelectorAll('[data-eqline]').forEach(function(l){ var ix = +l.getAttribute('data-eqline'); l.classList.toggle('eq-active', mDone ? ix === 2 : ix < 2); });
    var out = document.getElementById('emCoinOut');
    if (out) out.innerHTML = 'Round ' + (k + 1) + ' of 10, ' + (mDone
      ? 'M step refits both biases from the credited flips. '
      : 'E step splits each set between the coins. ')
      + 'Bias <b style="color:var(--fig-blue)">A ' + TA[th].toFixed(2) + '</b>, bias <b style="color:var(--fig-amber)">B ' + TB[th].toFixed(2) + '</b>. '
      + 'Log-likelihood ' + LL[th].toFixed(2) + '. '
      + 'Shares for A by set: ' + r.map(function(v){ return Math.round(100 * v) + '%'; }).join(', ') + '.';
    document.getElementById('emPrev').disabled = S === 0;
    document.getElementById('emStep').disabled = S === MAX;
  }
  function stop(){ var was = playing; if (timer) { clearInterval(timer); timer = null; } playing = false; document.getElementById('emPlay').textContent = 'Play'; var out = document.getElementById('emCoinOut'); if (out) out.setAttribute('aria-live', 'polite'); if (was) draw(); }
  document.getElementById('emStep').addEventListener('click', function(){ stop(); if (S < MAX) { S++; draw(); } });
  document.getElementById('emPrev').addEventListener('click', function(){ stop(); if (S > 0) { S--; draw(); } });
  document.getElementById('emReset').addEventListener('click', function(){ stop(); S = 0; draw(); });
  document.getElementById('emPlay').addEventListener('click', function(){
    if (timer) { stop(); return; }
    /* Play advances one state per tick, so E and M states alternate and each beat lights only the current step's lines (3 s). */
    if (S >= MAX) S = 0;
    playing = true; this.textContent = 'Pause';
    /* Hold each sentence readout 3000 ms so it can be read, and keep the live region quiet during Play so a screen reader is not flooded; stop() restores polite and announces the resting state. */
    var out = document.getElementById('emCoinOut'); if (out) out.setAttribute('aria-live', 'off');
    draw();
    timer = setInterval(function(){ if (S >= MAX) { stop(); return; } S = Math.min(MAX, S + 1); draw(); if (S >= MAX) stop(); }, 3000);
  });
  var demoEl = document.getElementById('emCoinDemo');
  if (demoEl) demoEl.wtStep = function(ordinal){
    stop();
    S = Math.max(0, Math.min(MAX, Math.round(+ordinal || 0))); draw();
  };
  draw();
})();
