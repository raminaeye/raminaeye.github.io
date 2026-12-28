
(function(){
  /* T1: sticky weather. sunny stays s, rainy stays 2s - 1. One random stream (seed 132) for every slider value. */
  var svg = document.getElementById('hmmWeatherSvg'); if (!svg) return; svg = document.getElementById('fig3-plate-content') || svg;
  var r = SD.rng(132), U = []; for (var i = 0; i < 5000; i++) U.push(r());
  var sl = document.getElementById('hwStay');
  var loopS = SD.el('path', {d: 'M58,52 C34,8 102,8 78,52', style: 'fill:none;stroke:var(--fig-amber)'}, svg);
  var loopR = SD.el('path', {d: 'M222,52 C198,8 266,8 242,52', style: 'fill:none;stroke:var(--fig-blue)'}, svg);
  SD.el('circle', {cx: 68, cy: 62, r: 15, style: 'fill:var(--fig-panel);stroke:var(--fig-amber);stroke-width:3px'}, svg);
  SD.el('circle', {cx: 232, cy: 62, r: 15, style: 'fill:var(--fig-panel);stroke:var(--fig-blue);stroke-width:3px'}, svg);
  SD.txt('sunny', {x: 68, y: 96, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:400;fill:var(--fig-amber)'}, svg);
  SD.txt('rainy', {x: 232, y: 96, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:400;fill:var(--fig-blue)'}, svg);
  SD.txt('rainy leaves', {x: 150, y: 52, 'text-anchor': 'middle', style: 'font-size:11px'}, svg);
  SD.txt('more often', {x: 150, y: 70, 'text-anchor': 'middle', style: 'font-size:11px'}, svg);
  var cells = [];
  for (i = 0; i < 120; i++) cells.push(SD.el('rect', {x: 21 + (i % 20) * 13, y: 108 + Math.floor(i / 20) * 13, width: 12, height: 12, rx: 2}, svg));
  var GY0 = 214, GY1 = 264, GX0 = 22, GX1 = 290, ymax = 0.6;
  function gy(v){ return GY1 - v / ymax * (GY1 - GY0); }
  SD.el('line', {x1: GX0, y1: GY1, x2: GX1, y2: GY1, style: 'stroke:var(--fig-muted);stroke-width:1.5px'}, svg);
  SD.el('line', {x1: GX0, y1: gy(1 / 3), x2: GX1, y2: gy(1 / 3), style: 'stroke:var(--fig-teal);stroke-width:2px;stroke-dasharray:6 4'}, svg);
  SD.txt('long-run share', {x: GX1 - 3, y: gy(1 / 3) - 8, 'text-anchor': 'end', style: 'font-size:11px;fill:var(--fig-teal);font-weight:400'}, svg);
  SD.txt('rainy share so far', {x: GX0, y: GY0 - 6, style: 'font-size:11px;fill:var(--fig-blue)'}, svg);
  SD.txt('0', {x: GX0 - 2, y: GY1 + 17, style: 'font-size:11px;fill:var(--fig-muted)'}, svg);
  SD.txt('5000 days', {x: GX1, y: GY1 + 17, 'text-anchor': 'end', style: 'font-size:11px;fill:var(--fig-muted)'}, svg);
  SD.txt('0.6', {x: GX0, y: GY0 + 14, style: 'font-size:11px;fill:var(--fig-muted);stroke:var(--fig-bg);stroke-width:3px;paint-order:stroke'}, svg);
  SD.txt('0', {x: GX0, y: GY1 - 4, style: 'font-size:11px;fill:var(--fig-muted)'}, svg);
  var line = SD.el('path', {style: 'fill:none;stroke:var(--fig-blue);stroke-width:2.5px'}, svg);
  function draw(){
    var s = +sl.value, st = 0, rain = 0, d = '';
    for (var t = 0; t < 5000; t++) {
      if (t < 120) cells[t].setAttribute('style', 'fill:' + (st ? 'var(--fig-blue)' : 'var(--fig-amber)'));
      if (st) rain++;
      if (t % 25 === 24) d += (d ? ' L' : 'M') + (GX0 + (t + 1) / 5000 * (GX1 - GX0)).toFixed(1) + ',' + gy(Math.min(ymax, rain / (t + 1))).toFixed(1);
      var u = U[t]; st = st === 0 ? (u < s ? 0 : 1) : (u < 2 * s - 1 ? 1 : 0);
    }
    line.setAttribute('d', d);
    loopS.style.strokeWidth = (1 + 9 * s) + 'px'; loopR.style.strokeWidth = (1 + 9 * (2 * s - 1)) + 'px';
    var runS = 1 / (1 - s);
    function f(v){ return v >= 10 ? Math.round(v) : (Math.round(v * 10) / 10); }

    document.getElementById('hwStayVal').textContent = s.toFixed(2);
    sl.setAttribute('aria-valuetext', 'sunny stay chance ' + s.toFixed(2) + ', rainy stay chance ' + (2 * s - 1).toFixed(2));
    document.getElementById('hwOut').innerHTML = 'Sunny stays <strong>' + s.toFixed(2) + '</strong>, rainy stays <strong>' + (2 * s - 1).toFixed(2) + '</strong>. Sunny runs last <strong>' + f(runS) + '</strong> days on average, rainy runs <strong>' + f(1 / (2 - 2 * s)) + '</strong> days. Long-run rainy share <strong>one third</strong> by construction.';
  }
  sl.addEventListener('input', draw);
  if (window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  draw();
})();
(function(){
  /* T2: catch the loaded die. Model: fair->loaded p, loaded->fair 2p, start 1/2 each. Viterbi and posterior computed live. */
  var svg = document.getElementById('hmmCasinoSvg'); if (!svg) return; svg = document.getElementById('fig8-plate-content') || svg;
  var SEEDS = [[[4, 1, 4, 1, 6, 5, 2, 2, 4, 6, 6, 3, 6, 6, 2, 6, 3, 1, 6, 6, 6, 6, 5, 1, 6, 2, 2, 4, 3, 2], "FFFFFFFFFLLLLLLLLLLLLLFFFFFFFF"], [[3, 2, 1, 2, 4, 5, 3, 6, 5, 5, 3, 5, 1, 1, 4, 6, 6, 6, 6, 3, 1, 6, 6, 6, 3, 2, 4, 5, 5, 5], "FFFFFFFFFFFFFFFLLLLLLLLLLFFFFF"], [[1, 2, 5, 4, 3, 6, 4, 5, 5, 1, 6, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 2, 3, 1, 1, 3, 6, 1, 1, 1], "FFFFFFFFFLLLLLLLLLLLFFFFFFFFFF"], [[4, 1, 4, 2, 4, 2, 3, 6, 6, 6, 2, 6, 6, 6, 2, 4, 3, 4, 6, 4, 1, 3, 1, 5, 4, 3, 6, 5, 4, 1], "FFFFFFFFLLLLLLFFFFFFFFFFFFFFFF"], [[2, 4, 1, 4, 2, 4, 2, 2, 1, 3, 6, 6, 6, 6, 6, 6, 6, 6, 5, 6, 6, 6, 6, 2, 2, 3, 5, 1, 5, 6], "FFFFFFFFFFFFLLLLLLLLLLLFFFFFFF"]], si = 0, sl = document.getElementById('hcP');
  var B = [[1/6, 1/6, 1/6, 1/6, 1/6, 1/6], [0.1, 0.1, 0.1, 0.1, 0.1, 0.5]];
  var X0 = 16, CW = 9, TW = 8;
  function cx(t){ return X0 + t * CW; }
  var gR = SD.el('g', {}, svg), gT = SD.el('g', {}, svg), gV = SD.el('g', {}, svg);
  SD.txt('rolls (sixes drawn tall)', {x: X0, y: 14, style: 'font-size:11px;fill:var(--fig-muted)'}, svg);
  SD.txt('real die', {x: X0, y: 82, style: 'font-size:11px;fill:var(--fig-muted)'}, svg);
  SD.txt('Viterbi picks', {x: X0, y: 118, style: 'font-size:11px;fill:var(--fig-muted)'}, svg);
  SD.txt('chance loaded', {x: X0, y: 154, style: 'font-size:11px;fill:var(--fig-amber)'}, svg);
  var GY0 = 160, GY1 = 214;
  SD.el('line', {x1: X0, y1: GY1, x2: cx(29) + TW, y2: GY1, style: 'stroke:var(--fig-muted);stroke-width:1px'}, svg);
  SD.el('line', {x1: X0, y1: (GY0 + GY1) / 2, x2: cx(29) + TW, y2: (GY0 + GY1) / 2, style: 'stroke:var(--fig-grid);stroke-width:1px;stroke-dasharray:4 3'}, svg);
  SD.txt('1', {x: X0, y: GY0 + 14, style: 'font-size:11px;fill:var(--fig-muted)'}, svg);
  SD.txt('one half', {x: cx(29) + TW, y: (GY0 + GY1) / 2 - 6, 'text-anchor': 'end', style: 'font-size:11px;fill:var(--fig-muted)'}, svg);
  SD.txt('0', {x: X0, y: GY1 + 15, style: 'font-size:11px;fill:var(--fig-muted);stroke:var(--fig-bg);stroke-width:3px;paint-order:stroke'}, svg);
  var curve = SD.el('path', {style: 'fill:var(--fig-amber);fill-opacity:.15;stroke:var(--fig-amber);stroke-width:2.5px'}, svg);
  SD.txt('fair', {x: 226, y: 14, 'text-anchor': 'end', style: 'font-size:11px;font-weight:400;fill:var(--fig-blue)'}, svg);
  SD.txt('loaded', {x: 284, y: 14, 'text-anchor': 'end', style: 'font-size:11px;font-weight:400;fill:var(--fig-rose)'}, svg);
  function model(p){ return [[1 - p, p], [2 * p, 1 - 2 * p]]; }
  function viterbi(o, p){ var A = model(p), lA = A.map(function(r){ return r.map(Math.log); }), d = [Math.log(0.5) + Math.log(B[0][o[0]]), Math.log(0.5) + Math.log(B[1][o[0]])], back = [];
    for (var t = 1; t < o.length; t++) { var nd = [], bk = []; for (var j = 0; j < 2; j++) { var a = d[0] + lA[0][j], b = d[1] + lA[1][j]; bk.push(a >= b ? 0 : 1); nd.push(Math.max(a, b) + Math.log(B[j][o[t]])); } back.push(bk); d = nd; }
    var path = [d[1] > d[0] ? 1 : 0]; for (t = back.length - 1; t >= 0; t--) path.push(back[t][path[path.length - 1]]); return path.reverse(); }
  function post(o, p){ var A = model(p), T = o.length, al = [], be = [], k;
    al[0] = [0.5 * B[0][o[0]], 0.5 * B[1][o[0]]]; k = al[0][0] + al[0][1]; al[0] = [al[0][0] / k, al[0][1] / k];
    for (var t = 1; t < T; t++) { var a = [(al[t-1][0] * A[0][0] + al[t-1][1] * A[1][0]) * B[0][o[t]], (al[t-1][0] * A[0][1] + al[t-1][1] * A[1][1]) * B[1][o[t]]]; k = a[0] + a[1]; al[t] = [a[0] / k, a[1] / k]; }
    be[T - 1] = [1, 1];
    for (t = T - 2; t >= 0; t--) { var n0 = B[0][o[t+1]] * be[t+1][0], n1 = B[1][o[t+1]] * be[t+1][1]; var b = [A[0][0] * n0 + A[0][1] * n1, A[1][0] * n0 + A[1][1] * n1]; k = b[0] + b[1]; be[t] = [b[0] / k, b[1] / k]; }
    return al.map(function(x, t){ var g0 = x[0] * be[t][0], g1 = x[1] * be[t][1]; return g1 / (g0 + g1); }); }
  function draw(){
    var p = +sl.value, rolls = SEEDS[si][0], truth = SEEDS[si][1], o = rolls.map(function(v){ return v - 1; });
    SD.clear(gR); SD.clear(gT); SD.clear(gV);
    var v = viterbi(o, p), g = post(o, p), right = 0, d = '';
    for (var t = 0; t < 30; t++) {
      var six = rolls[t] === 6, h = six ? 46 : 10 + rolls[t] * 3;
      SD.el('rect', {x: cx(t), y: 66 - h, width: TW, height: h, style: 'fill:' + (six ? 'var(--fig-rose)' : 'var(--fig-muted)')}, gR);
      SD.el('rect', {x: cx(t), y: 88, width: TW, height: 12, style: 'fill:' + (truth[t] === 'L' ? 'var(--fig-rose)' : 'var(--fig-blue)') + ';opacity:.45'}, gT);
      SD.el('rect', {x: cx(t), y: 124, width: TW, height: 14, style: 'fill:' + (v[t] ? 'var(--fig-rose)' : 'var(--fig-blue)')}, gV);
      if ((v[t] ? 'L' : 'F') === truth[t]) right++;
      d += (t ? ' L' : 'M') + (cx(t) + TW / 2).toFixed(1) + ',' + (GY1 - g[t] * (GY1 - GY0)).toFixed(1);
    }
    curve.setAttribute('d', d + ' L' + (cx(29) + TW / 2) + ',' + GY1 + ' L' + (cx(0) + TW / 2) + ',' + GY1 + ' Z');

    document.getElementById('hcPVal').textContent = p.toFixed(2);
    sl.setAttribute('aria-valuetext', 'q ' + p.toFixed(2) + ', return switch chance ' + (2 * p).toFixed(2));
    document.getElementById('hcOut').innerHTML = 'Roll set <strong>' + (si + 1) + ' of 5</strong>. Expected switch chance q <strong>' + p.toFixed(2) + '</strong>, return chance <strong>' + (2 * p).toFixed(2) + '</strong>. Viterbi gets <strong>' + right + ' of 30</strong> rolls right.';
  }
  sl.addEventListener('input', draw);
  document.getElementById('hcNew').addEventListener('click', function(){ si = (si + 1) % SEEDS.length; draw(); });
  if (window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  draw();
})();
(function(){
  /* T3: Viterbi trellis, rolls 3 1 4 2 5 3 6 6 6 with the casino numbers. */
  var svg = document.getElementById('hmmViterbiSvg'); if (!svg) return; svg = document.getElementById('fig7-plate-content') || svg;
  var R = [3, 1, 4, 2, 5, 3, 6, 6, 6], A = [[0.95, 0.05], [0.10, 0.90]], B = [[1/6, 1/6, 1/6, 1/6, 1/6, 1/6], [0.1, 0.1, 0.1, 0.1, 0.1, 0.5]];
  var D = [[Math.log(0.5 / 6), Math.log(0.5 * B[1][R[0] - 1])]], W = [null];
  for (var t = 1; t < 9; t++) { var row = [], win = []; for (var j = 0; j < 2; j++) { var a = D[t-1][0] + Math.log(A[0][j]), b = D[t-1][1] + Math.log(A[1][j]); win.push(a >= b ? 0 : 1); row.push(Math.max(a, b) + Math.log(B[j][R[t] - 1])); } D.push(row); W.push(win); }
  var path = [D[8][1] > D[8][0] ? 1 : 0]; for (t = 8; t >= 1; t--) path.push(W[t][path[path.length - 1]]); path.reverse();
  var X0 = 30, CW = 32, YF = 66, YL = 128;
  function X(t){ return X0 + t * CW; }
  var COL = ['var(--fig-blue)', 'var(--fig-rose)'];
  SD.el('rect', {x: 0, y: YF - 9, width: 14, height: 18, rx: 3, style: 'fill:var(--fig-blue)'}, svg); SD.txt('F', {x: 7, y: YF + 5, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:400;fill:var(--fig-panel)'}, svg);
  SD.el('rect', {x: 0, y: YL - 9, width: 14, height: 18, rx: 3, style: 'fill:var(--fig-rose)'}, svg); SD.txt('L', {x: 7, y: YL + 5, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:400;fill:var(--fig-panel)'}, svg);
  for (t = 0; t < 9; t++) SD.txt(String(R[t]), {x: X(t), y: 24, 'text-anchor': 'middle', style: 'font-size:11px;font-weight:' + 400 + ';fill:' + (R[t] === 6 ? 'var(--fig-rose)' : 'var(--fig-ink)')}, svg);
  SD.txt('roll', {x: 0, y: 24, style: 'font-size:11px;fill:var(--fig-muted)'}, svg);
  var gA = SD.el('g', {}, svg), gC = SD.el('g', {}, svg);
  var S = 0, MAX = 9, timer = null;
  function y(k){ return k ? YL : YF; }
  function draw(){
    SD.clear(gA); SD.clear(gC);
    var cols = Math.min(S + 1, 9), traced = S === 9;
    for (var t = 1; t < cols; t++) for (var j = 0; j < 2; j++) {
      var i = W[t][j], on = traced ? (path[t] === j && path[t - 1] === i) : true, last = !traced && t === cols - 1;
      var x1 = X(t - 1) + 12, x2 = X(t) - 13, y1 = y(i), y2 = y(j);
      if (i !== j) { y1 += (j > i ? 9 : -9); y2 += (j > i ? -9 : 9); }
      var ang = Math.atan2(y2 - y1, x2 - x1), ex = x2 - 8 * Math.cos(ang), ey = y2 - 8 * Math.sin(ang), px = -Math.sin(ang) * 5, py = Math.cos(ang) * 5;
      var c = i !== j ? 'var(--fig-violet)' : COL[j], op = traced && !on ? 0.15 : (last || traced ? 1 : 0.55);
      if (i === j) { SD.el('line', {x1: X(t - 1) + 9, y1: y(i), x2: X(t) - 9, y2: y(j), style: 'stroke:' + c + ';stroke-width:6px;opacity:' + op}, gA); continue; }
      SD.el('line', {x1: x1, y1: y1, x2: ex, y2: ey, style: 'stroke:' + c + ';stroke-width:3.5px;opacity:' + op}, gA);
      SD.el('polygon', {points: x2 + ',' + y2 + ' ' + (ex + px) + ',' + (ey + py) + ' ' + (ex - px) + ',' + (ey - py), style: 'fill:' + c + ';opacity:' + op}, gA);
    }
    for (t = 0; t < 9; t++) for (j = 0; j < 2; j++) {
      var filled = t < cols, better = filled && (D[t][j] >= D[t][1 - j]), onP = traced && path[t] === j;
      var fill = !filled ? 'var(--fig-bg)' : (onP ? COL[j] : (better ? COL[j] : 'var(--fig-bg)'));
      var fo = !filled ? 1 : (traced ? (onP ? 1 : 0.15) : (better ? 0.85 : 1));
      SD.el('circle', {cx: X(t), cy: y(j), r: 10, style: 'fill:' + fill + ';fill-opacity:' + fo + ';stroke:' + (filled ? COL[j] : 'var(--fig-grid)') + ';stroke-width:2.5px'}, gC);
    }
    var tt = S + 1, txt;
    if (S === 0) txt = 'This roll is a 3. Fair starts ahead, since it rolls a 3 more often.';
    else if (traced) txt = 'Trace back from the better last cell: fair for six rolls, then loaded.';
    else if (tt === 7) txt = 'This roll is a 6. The best previous die for loaded is now fair.';
    else txt = 'This roll is a ' + R[S] + '. Each die’s best previous die is itself.';
    var dc = D[Math.min(S, 8)];
    document.getElementById('hvOut').textContent = 'State ' + (S + 1) + ' of 10. ' + txt + ' Best path log chances at this roll are fair ' + dc[0].toFixed(2) + ' and loaded ' + dc[1].toFixed(2) + '.';
    document.querySelectorAll('#hmmEqH4 .eq-line').forEach(function(l){ l.classList.add('eq-active'); });
    document.getElementById('hvPrev').disabled = S === 0; document.getElementById('hvStep').disabled = S === MAX;
  }
  var hvLive = document.getElementById('hvOut');
  function stop(announce){ var was = !!timer; if (timer) { clearInterval(timer); timer = null; } document.getElementById('hvPlay').textContent = 'Play';
    hvLive.setAttribute('aria-live', 'polite');
    if (was && announce) { var t = hvLive.textContent; hvLive.textContent = ''; hvLive.textContent = t; } }
  document.getElementById('hvStep').addEventListener('click', function(){ stop(); if (S < MAX) { S++; draw(); } });
  document.getElementById('hvPrev').addEventListener('click', function(){ stop(); if (S > 0) { S--; draw(); } });
  document.getElementById('hvReset').addEventListener('click', function(){ stop(); S = 0; draw(); });
  document.getElementById('hvPlay').addEventListener('click', function(){
    if (timer) { stop(true); return; }
    if (S >= MAX) S = 0;
    this.textContent = 'Pause';
    hvLive.setAttribute('aria-live', 'off'); draw();
    timer = setInterval(function(){ if (S >= MAX) { stop(true); return; } S++; draw(); }, 3000);
  });
  if (window.MutationObserver) new MutationObserver(function(){ draw(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

  var demoEl = document.getElementById('hmmViterbiDemo');
  if (demoEl) demoEl.wtStep = function(ordinal){
    stop();
    S = Math.max(0, Math.min(MAX, Math.round(+ordinal || 0))); draw();
  };
  draw();
})();
