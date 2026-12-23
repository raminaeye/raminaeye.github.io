
(function(){
  /* T1: 1,000 audio clips for an always-on keyword spotter. Counts are whole dots; the readout is computed from the drawn dots. */
  var svg = document.getElementById('pbSvg'); if (!svg) return;
  /* draw inside the 640 plate group so the old coordinates fill the plate */
  var root = svg.querySelector('g');
  var STOPS = [0.01, 0.02, 0.05, 0.10, 0.20, 0.50];
  var COLS = 40, ROWS = 25, P = 7.5, X0 = 0, Y0 = 26;
  var r = SD.rng(11), order = [];
  for (var i = 0; i < 1000; i++) order.push(i);
  for (i = 999; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
  var hOrder = []; for (i = 0; i < 1000; i++) hOrder.push(order[(i * 389) % 1000]);
  SD.txt('red holds the word', {x: 2, y: 16, style: 'font-size:12.5px;font-weight:400;fill:var(--fig-rose)'}, root);
  SD.txt('a ring is a firing', {x: 298, y: 16, 'text-anchor': 'end', style: 'font-size:12.5px;font-weight:400;fill:var(--fig-ink)'}, root);
  var dots = [];
  for (i = 0; i < 1000; i++) {
    var cx = X0 + (i % COLS) * P + P / 2, cy = Y0 + Math.floor(i / COLS) * P + P / 2;
    var ring = SD.el('circle', {cx: cx, cy: cy, r: 3.5, style: 'fill:none;stroke:var(--fig-ink);stroke-width:1.3px'}, root);
    var dot = SD.el('circle', {cx: cx, cy: cy, r: 2.5}, root);
    dots.push({ring: ring, dot: dot});
  }
  var barY = Y0 + ROWS * P + 8;
  var barS = SD.el('rect', {x: 0, y: barY, height: 22, style: 'fill:var(--fig-rose)'}, root);
  var barH = SD.el('rect', {x: 0, y: barY, height: 22, style: 'fill:var(--fig-border)'}, root);
  SD.txt('real', {x: 0, y: barY + 39, style: 'font-size:12.5px;font-weight:400;fill:var(--fig-rose)'}, root);
  SD.txt('false alarms', {x: 300, y: barY + 39, 'text-anchor': 'end', style: 'font-size:12.5px;font-weight:400;fill:var(--fig-muted)'}, root);
  var prev = document.getElementById('pbPrev'), fpr = document.getElementById('pbFpr');
  function draw(){
    var pr = STOPS[+prev.value], f = (+fpr.value) / 100;
    var sick = Math.round(1000 * pr), sickPos = Math.round(0.9 * sick), healthyPos = Math.round((1000 - sick) * f); /* sick = clips holding the word, sickPos = real firings, healthyPos = false alarms (rounded to whole dots) */
    var isSick = {}, isPos = {};
    for (var k = 0; k < sick; k++) { isSick[order[k]] = 1; if (k < sickPos) isPos[order[k]] = 1; }
    var hp = 0;
    for (k = 0; k < 1000 && hp < healthyPos; k++) { var id = hOrder[k]; if (!isSick[id]) { isPos[id] = 1; hp++; } }
    for (k = 0; k < 1000; k++) {
      dots[k].dot.setAttribute('style', 'fill:' + (isSick[k] ? 'var(--fig-rose)' : 'var(--fig-border)'));
      dots[k].ring.style.display = isPos[k] ? '' : 'none';
    }
    var tot = sickPos + healthyPos, ws = tot ? 300 * sickPos / tot : 0;
    barS.setAttribute('width', ws.toFixed(1)); barH.setAttribute('x', ws.toFixed(1)); barH.setAttribute('width', (300 - ws).toFixed(1));
    var share = tot ? 100 * sickPos / tot : 0;
    var pct = (sickPos > 0 && share < 0.5) ? 'under 1%' : Math.round(share) + '%';
    document.getElementById('pbOut').innerHTML = '<span style="color:var(--fig-rose);font-weight:400">' + pct + '</span> of firings hold the word';
    document.getElementById('pbPrevVal').textContent = Math.round(1000 * pr) + ' clips';
    document.getElementById('pbFprVal').textContent = (+fpr.value) + ' of 100';
    prev.setAttribute('aria-valuetext', Math.round(1000 * pr) + ' of 1000 clips hold the word');
    fpr.setAttribute('aria-valuetext', (+fpr.value) + ' of 100 empty clips fire');
  }
  prev.addEventListener('input', draw); fpr.addEventListener('input', draw);
  var pbReset = document.getElementById('pbReset');
  if (pbReset) pbReset.addEventListener('click', function(){ prev.value = 0; fpr.value = 9; draw(); });
  /* wtStep stages reuse slider states: rest, word common, false alarms high */
  var pbDemo = document.getElementById('pbDemo');
  if (pbDemo) pbDemo.wtStep = function(ordinal){
    var stages = [[0, 9], [5, 9], [0, 20]];
    var st = stages[Math.max(0, Math.min(stages.length - 1, Math.round(+ordinal) || 0))];
    prev.value = st[0]; fpr.value = st[1]; draw();
  };
  draw();
})();
