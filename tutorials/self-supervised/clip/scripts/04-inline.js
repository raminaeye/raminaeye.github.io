
  (function () {
    /* Toy CLIP training by real gradient descent on the symmetric loss.
       d = 8, N = 6, seeded draws (mulberry32, Box-Muller). The dog photo
       starts leaning toward the cat caption, so its row is the last to fix
       while its column is already right: rows and columns catch different
       mistakes. Scale 1/0.07 is CLIP's starting value, held fixed.
       Same algorithm as addendum-build/toy.py (seed 11, a 0.5, c 1.3, lr 0.003). */
    var N = 6, D = 8, STEPS = 100, K = 1 / 0.07, LR = 0.003;
    var NAMES = ['cat', 'dog', 'car', 'tree', 'cup', 'bike'];
    function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    var rng = mulberry32(11);
    function normal(){ var u = Math.max(rng(), 1e-12), v = rng(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
    function mat(){ var m = []; for (var i = 0; i < N; i++){ var r = []; for (var k = 0; k < D; k++) r.push(normal()); m.push(r); } return m; }
    function nrmRow(r){ var s = 0; for (var k = 0; k < D; k++) s += r[k]*r[k]; s = Math.sqrt(s); return r.map(function(x){ return x/s; }); }
    var T = mat().map(nrmRow), E = mat();
    var I = [];
    for (var i = 0; i < N; i++){ var r = []; for (var k = 0; k < D; k++) r.push(0.5*T[i][k] + E[i][k]); I.push(nrmRow(r)); }
    (function(){ var r = []; for (var k = 0; k < D; k++) r.push(1.3*T[0][k] + 0.5*T[1][k] + E[1][k]); I[1] = nrmRow(r); })();
    function cosM(I, T){ var S = []; for (var i = 0; i < N; i++){ var r = []; for (var j = 0; j < N; j++){ var s = 0; for (var k = 0; k < D; k++) s += I[i][k]*T[j][k]; r.push(s); } S.push(r); } return S; }
    function softRows(S){ return S.map(function(r){ var m = Math.max.apply(null, r), e = r.map(function(x){ return Math.exp(x - m); }), z = e.reduce(function(a,b){ return a+b; }, 0); return e.map(function(x){ return x/z; }); }); }
    function transpose(A){ return A[0].map(function(_, j){ return A.map(function(r){ return r[j]; }); }); }
    var frames = [];
    for (var s = 0; s <= STEPS; s++){
      var C = cosM(I, T);
      frames.push(C);
      if (s === STEPS) break;
      var S = C.map(function(r){ return r.map(function(x){ return K*x; }); });
      var Pr = softRows(S), Pc = transpose(softRows(transpose(S)));
      var G = [];
      for (var a = 0; a < N; a++){ var g = []; for (var b = 0; b < N; b++){ var y = a === b ? 1 : 0; g.push((Pr[a][b]-y)/(2*N) + (Pc[a][b]-y)/(2*N)); } G.push(g); }
      var nI = [], nT = [];
      for (a = 0; a < N; a++){ var ri = [], rt = []; for (var k = 0; k < D; k++){ var di = 0, dt = 0; for (b = 0; b < N; b++){ di += G[a][b]*T[b][k]; dt += G[b][a]*I[b][k]; } ri.push(I[a][k] - LR*K*di); rt.push(T[a][k] - LR*K*dt); } nI.push(nrmRow(ri)); nT.push(nrmRow(rt)); }
      I = nI; T = nT;
    }

    var svg = document.getElementById('cgSvg'), read = document.getElementById('cgRead');
    var slider = document.getElementById('cgStep'), sval = document.getElementById('cgStepVal');
    var stageBtns = Array.prototype.slice.call(document.querySelectorAll('#clipGrid .cg-stage'));
    var stage = 0, NS = 'http://www.w3.org/2000/svg';
    var X0 = 50, Y0 = 32, CS = 48;
    var ICONS = (window.CLIP_ICONS || {});
    function el(tag, attrs, text){ var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
    function shade(v){
      v = Math.max(0, Math.min(1, v));
      var dark = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark';
      var a = dark ? [22, 29, 41] : [244, 246, 248];
      var b = dark ? [96, 165, 250] : [31, 97, 141];
      return 'rgb(' + a.map(function(c, i){ return Math.round(c + (b[i]-c)*v); }).join(',') + ')';
    }
    function argmaxRow(r){ var m = 0; for (var j = 1; j < r.length; j++) if (r[j] > r[m]) m = j; return m; }
    function draw(){
      var step = +slider.value, C = frames[step];
      if (sval) sval.textContent = step;
      var S = C.map(function(r){ return r.map(function(x){ return K*x; }); });
      var V, win = [];
      if (stage === 0){ V = C.map(function(r){ var lo = Math.min.apply(null, r), hi = Math.max.apply(null, r); return r.map(function(x){ return 0.08 + 0.92 * Math.pow((x - lo) / ((hi - lo) || 1), 3); }); }); }
      else if (stage === 1){ V = softRows(S); win = V.map(function(r, i){ return [i, argmaxRow(r)]; }); }
      else { var Pc = transpose(softRows(transpose(S))); V = Pc; win = transpose(Pc).map(function(c, j){ return [argmaxRow(c), j]; }); }
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      for (var j = 0; j < N; j++) svg.appendChild(el('text', {x: X0 + j*CS + CS/2, y: 22, 'text-anchor': 'middle', style: 'font-size:13.5px;font-weight:400;fill:var(--fig-ink)'}, 'a ' + NAMES[j]));
      for (var i = 0; i < N; i++){
        var g = el('g', {transform: 'translate(6,' + (Y0 + i*CS + 8) + ')'});
        g.innerHTML = ICONS[NAMES[i]] || '';
        svg.appendChild(g);
        for (j = 0; j < N; j++){
          svg.appendChild(el('rect', {x: X0 + j*CS + 1, y: Y0 + i*CS + 1, width: CS - 2, height: CS - 2, rx: 4, style: 'fill:' + shade(V[i][j]) + ';stroke:var(--fig-border);stroke-width:1px'}));
          if (i === j) svg.appendChild(el('rect', {x: X0 + j*CS + 4, y: Y0 + i*CS + 4, width: CS - 8, height: CS - 8, rx: 3, style: 'fill:none;stroke:var(--fig-teal);stroke-width:2px;stroke-dasharray:5 3'}));
        }
      }
      win.forEach(function(w){
        var ok = w[0] === w[1];
        svg.appendChild(el('circle', {cx: X0 + w[1]*CS + CS/2, cy: Y0 + w[0]*CS + CS/2, r: 15, style: 'fill:var(--fig-panel);fill-opacity:.25;stroke:' + (ok ? 'var(--fig-teal)' : 'var(--fig-rose)') + ';stroke-width:4px'}));
      });
      var key = ['dashed cells are the true pairs', 'each ring is a photo\u2019s pick', 'each ring is a caption\u2019s pick'][stage];
      var keyEl = el('text', {x: 170, y: Y0 + N*CS + 22, 'text-anchor': 'middle', style: 'font-size:13.5px;font-weight:400;fill:var(--fig-muted)'}, key);
      if (stage === 0) svg.appendChild(el('text', {x: 170, y: Y0 + N*CS + 42, 'text-anchor': 'middle', style: 'font-size:13.5px;font-weight:400;fill:var(--fig-muted)'}, 'stronger color scores higher within its row'));
      if (stage > 0){
        var k2 = el('text', {x: 170, y: Y0 + N*CS + 42, 'text-anchor': 'middle', style: 'font-size:13.5px;font-weight:400'}, '');
        var t1 = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); t1.setAttribute('style', 'fill:var(--fig-teal)'); t1.textContent = 'green ring, right';
        var t2 = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); t2.setAttribute('style', 'fill:var(--fig-rose)'); t2.textContent = '; red ring, wrong';
        k2.appendChild(t1); k2.appendChild(t2); svg.appendChild(k2);
      }
      svg.appendChild(keyEl);
      var wrong = win.filter(function(w){ return w[0] !== w[1]; });
      var txt;
      if (stage === 0){ var top = C.filter(function(r, i){ return argmaxRow(r) === i; }).length; txt = top === N ? 'Every photo now scores its own caption highest.' : 'The true pair scores highest in ' + top + ' of 6 rows.'; }
      else if (stage === 1){
        txt = 'Each photo picks a caption along its row';
        if (!wrong.length) txt += ', and every photo picks its own.';
        else txt += '. ' + (N - wrong.length) + ' of 6 ' + (N - wrong.length === 1 ? 'picks its' : 'pick their') + ' own' + (wrong.length <= 2 ? '; ' + wrong.map(function(w){ return '<span style="color:#c0392b">the ' + NAMES[w[0]] + ' photo picks \u201ca ' + NAMES[w[1]] + '\u201d</span>'; }).join(' and ') : '') + '.';
      } else {
        txt = 'Each caption picks a photo down its column';
        if (!wrong.length) txt += ', and every caption picks its own.';
        else txt += '. ' + (N - wrong.length) + ' of 6 ' + (N - wrong.length === 1 ? 'picks its' : 'pick their') + ' own' + (wrong.length <= 2 ? '; ' + wrong.map(function(w){ return '<span style="color:#c0392b">\u201ca ' + NAMES[w[1]] + '\u201d picks the ' + NAMES[w[0]] + ' photo</span>'; }).join(' and ') : '') + '.';
      }
      read.innerHTML = txt;
      slider.setAttribute('aria-valuetext', step + ' of 100');
      var modeName = ['Score pairs', 'Rows pick', 'Columns pick'][stage];
      var plain = txt.replace(/<[^>]+>/g, '');
      svg.setAttribute('aria-label', modeName + ' at training step ' + step + ' of 100. ' + plain + ' Six photos are rows and six captions are columns, and the diagonal holds the true pairs.');
      stageBtns.forEach(function(b){ b.setAttribute('aria-pressed', +b.getAttribute('data-stage') === stage ? 'true' : 'false'); });
    }
    stageBtns.forEach(function(b){ b.addEventListener('click', function(){ stage = +b.getAttribute('data-stage'); draw(); }); });
    slider.addEventListener('input', draw);
    window.addEventListener('site-theme-change', draw);
    window.__clipFrames = frames;
    draw();
    var wtDemo = document.getElementById('clipGrid');
    if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
      var lo = +slider.min || 0, hi = +slider.max || lo, stepN = +slider.step || 1;
      slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * stepN));
      draw();
    };
  })();
  