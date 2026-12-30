
  (function(){
    var D = 8, N = 200, NS = 'http://www.w3.org/2000/svg';
    function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    var r = mulberry32(11), E = [];
    for (var i = 0; i < N; i++){ var row = []; for (var k = 0; k < D; k++){ var u = Math.max(1e-9, r()), v = r(); row.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)); } E.push(row); }
    /* Eigenvalues of a symmetric matrix by cyclic Jacobi rotations. */
    function eig(A){
      var n = A.length, a = A.map(function(x){ return x.slice(); });
      for (var sweep = 0; sweep < 60; sweep++){
        var off = 0;
        for (var p = 0; p < n; p++) for (var q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
        if (off < 1e-14) break;
        for (var p = 0; p < n; p++) for (var q = p + 1; q < n; q++){
          if (Math.abs(a[p][q]) < 1e-15) continue;
          var th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
          var t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1));
          var c = 1 / Math.sqrt(t * t + 1), s = t * c;
          for (var k = 0; k < n; k++){ var akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
          for (var k = 0; k < n; k++){ var apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
        }
      }
      return a.map(function(x, i){ return x[i]; }).sort(function(x, y){ return y - x; });
    }
    var svg = document.getElementById('specSvg'), sl = document.getElementById('specN'), stats = document.getElementById('specStats'), live = document.getElementById('specLive'), liveTimer = null, firstDraw = true;
    function reserveH(el, list){ if (el.__rw === el.clientWidth) return; el.__rw = el.clientWidth; var keep = el.innerHTML, mx = 0; el.style.minHeight = ''; el.style.boxSizing = 'border-box'; list.forEach(function(t){ el.innerHTML = t; mx = Math.max(mx, el.getBoundingClientRect().height); }); el.innerHTML = keep; el.style.minHeight = Math.ceil(mx) + 'px'; }
    function specTxt(inUse){ return inUse === 0 ? 'None in use, all images at one point' : (inUse + ' of 8 directions in use' + (inUse >= 2 && inUse < 8 ? '; the 2-D plot still looks spread out' : '')); }
    function el(tag, at, txt){ var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; svg.appendChild(e); return e; }
    function draw(){
      var v = parseFloat(sl.value), sc = [];
      for (var k = 0; k < D; k++) sc.push(Math.max(0.03, Math.min(1, v - k)));
      var Z = E.map(function(row){ return row.map(function(x, k){ return x * sc[k]; }); });
      var mu = []; for (var k = 0; k < D; k++){ var m = 0; Z.forEach(function(z){ m += z[k]; }); mu.push(m / N); }
      var C = []; for (var p = 0; p < D; p++){ C.push([]); for (var q = 0; q < D; q++){ var c = 0; Z.forEach(function(z){ c += (z[p] - mu[p]) * (z[q] - mu[q]); }); C[p].push(c / N); } }
      var lam = eig(C), LINE = 0.25; /* a bar counts only when its top clears the dashed line at this spread */
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      /* left: the top two directions */
      el('rect', {x: 2, y: 2, width: 140, height: 140, rx: 6, style: 'fill:var(--fig-panel);stroke:var(--fig-border);stroke-width:1px'});
      Z.forEach(function(z){ var x = 72 + z[0] * 20, y = 72 - z[1] * 20; if (x > 4 && x < 140 && y > 4 && y < 140) el('circle', {cx: x.toFixed(1), cy: y.toFixed(1), r: 2.2, style: 'fill:var(--fig-blue);fill-opacity:.55'}); });
      el('text', {x: 72, y: 164, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:600;fill:var(--fig-ink)'}, 'top 2 directions');
      /* right: 8 bars, linear axis 0 to 1.6, so no bar caps */
      var bx0 = 158, by1 = 140, bh = 132;
      el('line', {x1: bx0, y1: by1, x2: 298, y2: by1, style: 'stroke:var(--fig-muted);stroke-width:1px'});
      var inUse = 0;
      lam.forEach(function(l, k){
        var h = Math.min(1.6, l) / 1.6 * bh, on = l > LINE; if (on) inUse++;
        el('rect', {x: bx0 + 2 + k * 17.5, y: (by1 - Math.max(h, 7)).toFixed(1), width: 13, height: Math.max(h, 7).toFixed(1), rx: 2, style: 'fill:' + (on ? 'var(--fig-teal)' : 'var(--fig-rose)')});
      });
      var yl = by1 - LINE / 1.6 * bh;
      el('line', {x1: bx0, y1: yl.toFixed(1), x2: 298, y2: yl.toFixed(1), style: 'stroke:var(--fig-rose);stroke-width:1.4px;stroke-dasharray:4 3'});
      el('text', {x: 228, y: 164, 'text-anchor': 'middle', style: 'font-size:15px;font-weight:600;fill:var(--fig-ink)'}, 'spread per direction');
      el('text', {x: 228, y: 186, 'text-anchor': 'middle', style: 'font-size:15px;fill:var(--fig-rose)'}, inUse === 0 ? 'all bars unused' : (inUse === 8 ? 'no bars unused' : 'red bars are unused'));
      reserveH(stats, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(specTxt));
      stats.textContent = specTxt(inUse);
      sl.setAttribute('aria-valuetext', inUse + ' of 8 directions in use');
      svg.setAttribute('aria-label', 'On the left, 200 toy embeddings plotted on their top two directions. On the right, the spread in each of eight directions. ' + specTxt(inUse));
      if (firstDraw) { firstDraw = false; }
      else {
        if (liveTimer) clearTimeout(liveTimer);
        var msg = specTxt(inUse);
        liveTimer = setTimeout(function(){
          liveTimer = null;
          if (live && live.textContent !== msg) live.textContent = msg;
        }, 700);
      }
    }
    sl.addEventListener('input', draw);
    draw();
    var wtDemo = document.getElementById('specDemo');
    if (wtDemo && sl) wtDemo.wtStep = function (ordinal) {
      var lo = +sl.min || 0, hi = +sl.max || lo, stepN = +sl.step || 1;
      sl.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      draw();
    };
  })();
  