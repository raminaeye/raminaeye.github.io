
  (function(){
    var K = 8, OWN = [3, 5, 7], SHARED = 1, BIAS = 1.5;
    var svg = document.getElementById('dinoSvg');
    var btn = document.getElementById('dinoCenter');
    var sl = document.getElementById('dinoTau');
    var val = document.getElementById('dinoTauVal');
    var stats = document.getElementById('dinoStats');
    var live = document.getElementById('dinoDemoLive');
    var liveTimer = null;
    var NS = 'http://www.w3.org/2000/svg';
    function el(tag, attrs, text){
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (text) e.textContent = text;
      svg.appendChild(e); return e;
    }
    function logits(){
      return OWN.map(function(o){
        var g = []; for (var k = 0; k < K; k++) g.push((k === o ? 1 : 0) + (k === SHARED ? BIAS : 0));
        return g;
      });
    }
    function draw(){
      var on = btn.getAttribute('aria-pressed') === 'true';
      var tau = 1 - 0.96 * sl.value / 100;
      var tauTxt = tau.toFixed(2);
      var G = logits(), c = [];
      for (var k = 0; k < K; k++) c.push(on ? (G[0][k] + G[1][k] + G[2][k]) / 3 : 0);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var ownSum = 0, sharedSum = 0;
      G.forEach(function(g, r){
        var z = g.map(function(v, k){ return (v - c[k]) / tau; });
        var m = Math.max.apply(null, z), e = z.map(function(v){ return Math.exp(v - m); });
        var t = e.reduce(function(a, b){ return a + b; }, 0), p = e.map(function(v){ return v / t; });
        ownSum += p[OWN[r]]; sharedSum += p[SHARED];
        var y0 = 4 + r * 76;
        el('text', {x: 6, y: y0 + 15, 'class': 'dino-lab', style: 'font-weight:400;fill:var(--fig-ink)'}, 'image ' + 'ABC'[r]);
        el('line', {x1: 6, y1: y0 + 68, x2: 474, y2: y0 + 68, style: 'stroke:var(--fig-border);stroke-width:1px'});
        for (var k = 0; k < K; k++){
          var hh = p[k] * 44, col = k === SHARED ? 'var(--fig-amber)' : (k === OWN[r] ? 'var(--fig-blue)' : 'var(--fig-grid)');
          el('rect', {x: 6 + k * 59, y: (y0 + 68 - Math.max(hh, 1)).toFixed(1), width: 46, height: Math.max(hh, 1).toFixed(1), rx: 2, style: 'fill:' + col});
          if (k === SHARED || k === OWN[r]) {
            el('text', {x: Math.max(6 + k * 59 + 23, 106), y: (y0 + 68 - Math.max(hh, 1) - 4).toFixed(1), 'text-anchor': 'middle', 'class': 'dino-val', style: 'font-weight:400;fill:' + (k === SHARED ? 'var(--fig-amber)' : 'var(--fig-blue)')}, Math.round(p[k] * 100) + '%');
          }
        }
      });
      el('rect', {x: 6, y: 236, width: 16, height: 16, rx: 2, style: 'fill:var(--fig-amber)'});
      el('text', {x: 28, y: 250, 'class': 'dino-leg', style: 'font-weight:400;fill:var(--fig-amber)'}, 'shared output');
      el('rect', {x: 240, y: 236, width: 16, height: 16, rx: 2, style: 'fill:var(--fig-blue)'});
      el('text', {x: 262, y: 250, 'class': 'dino-leg', style: 'font-weight:400;fill:var(--fig-blue)'}, 'each image\u2019s own');
      var own = Math.round(ownSum / 3 * 100), shared = Math.round(sharedSum / 3 * 100);
      var ORG = '<span style="color:var(--fig-amber)">orange shared output</span>';
      var BLU = '<span style="color:var(--fig-blue)">blue own output</span>';
      var verdict;
      if (shared > own) {
        if (shared >= 90) verdict = 'Nearly all the weight sits on the ' + ORG + ', the same peak for every image';
        else if (shared >= 50) verdict = 'Most of the weight sits on the ' + ORG + ', the same peak for every image';
        else verdict = 'The ' + ORG + ' is the largest single share, but most of the weight still sits on the other outputs';
      } else {
        if (own >= 90) verdict = 'Nearly all the weight sits on each image\u2019s ' + BLU + ', a different peak per image';
        else if (own >= 50) verdict = 'Most of the weight sits on each image\u2019s ' + BLU + ', a different peak per image';
        else verdict = 'Each image\u2019s ' + BLU + ' is the largest single share, but the shares are still spread out';
      }
      var msg = 'Centering ' + (on ? 'on' : 'off') + ', temperature ' + tauTxt +
        '. Each image\u2019s own blue output holds ' + own + '% of all the share and the orange shared output holds ' +
        shared + '%, out of 100% in total. Flat over eight outputs would be 12.5% each. ' + verdict + '.';
      stats.innerHTML = msg;
      val.textContent = tauTxt;
      sl.setAttribute('aria-valuetext', 'Temperature ' + tauTxt + ', centering ' + (on ? 'on' : 'off') +
        ', own blue output ' + own + ' percent, orange shared output ' + shared + ' percent. ' +
        'Moving right lowers the temperature and sharpens the shares; moving left raises the temperature and softens them.');
      svg.setAttribute('aria-label', 'Teacher projection head output shares for three toy images, eight outputs each. Centering ' +
        (on ? 'on' : 'off') + ', temperature ' + tauTxt + '. Each image own blue output holds ' + own +
        ' percent of the share and the orange shared output holds ' + shared + ' percent.');
      if (liveTimer) clearTimeout(liveTimer);
      liveTimer = setTimeout(function(){ live.textContent = stats.textContent; }, 600);
    }
    btn.addEventListener('click', function(){
      var on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? 'Centering on' : 'Centering off';
      draw();
    });
    sl.addEventListener('input', draw);
    window.addEventListener('site-theme-change', draw);
    draw();
    if (liveTimer) { clearTimeout(liveTimer); liveTimer = null; }
    live.textContent = stats.textContent;
    var wtDemo = document.getElementById('dinoDemo');
    if (wtDemo && sl) wtDemo.wtStep = function (ordinal) {
      var lo = +sl.min || 0, hi = +sl.max || lo, stepN = +sl.step || 1;
      sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      draw();
    };
  })();
  