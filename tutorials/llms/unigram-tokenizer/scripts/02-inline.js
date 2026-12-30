
  /* Shared toy lattices: piece weights are set for the toy; probability = weight / 20, so at alpha 1 rival splits still take a visible share of draws for every word. */
  var UNI_VOC = {
    tokenizers: { token: 6, tok: 3, en: 4, ken: 3, to: 4, izer: 3, izers: 5, iz: 1.5, ers: 3, er: 4, s: 6, t: 1, o: 1, k: 1, e: 1.2, n: 1, i: 1, z: .6, r: 1 },
    unbroken: { un: 7, broken: 5, bro: 3, ken: 3, oken: 2, br: 2, ro: 1.5, en: 4, u: 1, n: 1, b: 1, r: 1, o: 1, k: 1, e: 1.2 },
    Hello: { Hell: 2, o: 4, H: 2, ello: 1.5, He: 3, llo: 1.6, l: 2.5, el: 2, e: 1.2 }
  };
  function uniLatticeOf(word) {
    var v = UNI_VOC[word], arcs = [];
    for (var s = 0; s < word.length; s++) for (var e = s + 1; e <= word.length; e++) {
      var p = word.slice(s, e);
      if (v[p]) arcs.push({ s: s, e: e, p: p, lp: Math.log(v[p] / 20) });
    }
    return arcs;
  }
  function uniViterbi(word, arcs) {
    var n = word.length, best = [0], back = [null];
    for (var i = 1; i <= n; i++) { best.push(-Infinity); back.push(null); }
    for (var e = 1; e <= n; e++) arcs.forEach(function (a) { if (a.e === e && best[a.s] + a.lp > best[e]) { best[e] = best[a.s] + a.lp; back[e] = a; } });
    var path = [], k = n; while (k > 0) { path.unshift(back[k]); k = back[k].s; }
    return { best: best, back: back, path: path };
  }
  // Geometry shared by the walkthrough and the tool.
  function uniGeom(word) {
    var n = word.length, x0 = 20, x1 = 340, dx = (x1 - x0) / n, base = 150;
    return { n: n, dx: dx, base: base, x: function (i) { return x0 + i * dx; } };
  }
  function uniArcPath(G, a) {
    var xa = G.x(a.s), xb = G.x(a.e);
    if (a.e - a.s === 1) return 'M' + (xa + 3) + ' ' + G.base + ' L' + (xb - 3) + ' ' + G.base;
    var ry = Math.min(120, 19 * (a.e - a.s));
    return 'M' + xa + ' ' + G.base + ' A' + ((xb - xa) / 2) + ' ' + ry + ' 0 0 1 ' + xb + ' ' + G.base;
  }
  function uniApexY(G, a) { return a.e - a.s === 1 ? G.base : G.base - Math.min(120, 19 * (a.e - a.s)); }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, text, parent) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    parent.appendChild(e);
    return e;
  }
  function uniBase(svg, word, G) {
    for (var i = 0; i < word.length; i++) sv('text', { 'class': 'ul-ch', x: (G.x(i) + G.x(i + 1)) / 2, y: G.base + 30, 'text-anchor': 'middle' }, word[i], svg);
  }
  function uniLabels(svg, G, arcs, dimFn) {
    arcs.forEach(function (a) {
      if (a.e - a.s < 2) return;
      sv('text', { 'class': 'ul-lab' + (dimFn && dimFn(a) ? ' ul-dim' : ''), x: (G.x(a.s) + G.x(a.e)) / 2, y: uniApexY(G, a) - 4, 'text-anchor': 'middle' }, a.p, svg);
    });
  }

  /* uniViterbi: step 0 the start, steps 1..n one position each, step n+1 the trace back. */
  (function () {
    var root = document.getElementById('uniViterbi');
    if (!root) return;
    var WORD = 'unbroken', arcs = uniLatticeOf(WORD), V = uniViterbi(WORD, arcs), G = uniGeom(WORD), n = WORD.length, LAST = n + 1;
    var svg = document.getElementById('uvSvg'), read = document.getElementById('uvRead'), count = document.getElementById('uvCount');
    var prev = document.getElementById('uvPrev'), next = document.getElementById('uvNext'), card = document.getElementById('uvEq');
    function code(s) { return '<var>' + s + '</var>'; }
    function bestTo(i) { var out = [], k = i; while (k > 0) { out.unshift(V.back[k].p); k = V.back[k].s; } return out; }
    function list(a) { return a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
    var TEXT = ['Start at the left edge, before ' + code('u') + '. Nothing has been read yet.'];
    for (var i = 1; i <= n; i++) {
      var cands = arcs.filter(function (a) { return a.e === i; }).sort(function (a, b) { return (V.best[b.s] + b.lp) - (V.best[a.s] + a.lp); });
      var b = bestTo(i);
      var totals = cands.map(function (a) {
        var way = bestTo(a.s).concat([a.p]);
        return way.map(code).join(' then ') + ' totals ' + (V.best[a.s] + a.lp).toFixed(1);
      });
      if (cands.length === 1) {
        TEXT.push('Only ' + code(cands[0].p) + ' ends at this position, and ' + totals[0] + ', so its arc is kept. The best way here is ' + b.map(code).join(' then ') + '.');
      } else {
        TEXT.push('Pieces ending at this position are ' + list(cands.map(function (a) { return code(a.p); })) + '. Each extends the best score before it by its own piece score: ' + list(totals) + '. The highest total wins, so only the ' + code(V.back[i].p) + ' arc is kept. The best way here is ' + b.map(code).join(' then ') + '.');
      }
    }
    TEXT.push('Follow the kept arcs back from the end, with total score ' + V.best[n].toFixed(1) + ': ' + V.path.slice().reverse().map(function (a) { return code(a.p); }).join(', then ') + '. The best split is ' + V.path.map(function (a) { return code(a.p); }).join(' ') + '.');
    TEXT = TEXT.map(function (t) { return t.replace(/(<var>[^<]*<\/var>)([,.])/g, '<span class="vp">$1$2</span>'); });
    var step = 0;
    function show(st) {
      step = st;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      uniBase(svg, WORD, G);
      var onPath = function (a) { return V.path.indexOf(a) >= 0; };
      arcs.forEach(function (a) {
        var cls = 'ul-arc', w = 1.6;
        if (st === LAST) { cls += onPath(a) ? ' ul-kept' : ' ul-dim'; if (onPath(a)) w = 4; }
        else if (a.e === st) { cls += V.back[st] === a ? ' ul-kept' : ' ul-cand'; w = V.back[st] === a ? 4 : 2.4; }
        else if (a.e < st && V.back[a.e] === a) { cls += ' ul-kept'; w = 2; }
        else cls += ' ul-dim';
        sv('path', { 'class': cls, d: uniArcPath(G, a), style: 'stroke-width:' + w + 'px' }, null, svg);
      });
      uniLabels(svg, G, arcs, function (a) {
        if (st === LAST) return !onPath(a);
        return !(a.e === st || (a.e < st && V.back[a.e] === a));
      });
      for (var k = 0; k <= n; k++) sv('circle', { 'class': k === Math.min(st, n) && st !== LAST ? 'ul-dot-on' : 'ul-dot', cx: G.x(k), cy: G.base, r: k === st ? 6 : 4 }, null, svg);
      read.innerHTML = TEXT[st];
      svg.setAttribute('aria-label', 'Viterbi on the lattice of unbroken, ' + (st === 0 ? 'start' : st === LAST ? 'trace back' : 'step ' + st + ' of ' + LAST) + '. ' + TEXT[st].replace(/<[^>]+>/g, '') + ' All arcs are u, un, n, b, br, bro, broken, r, ro, o, oken, k, ken, e, en and n, with the single letters along the baseline and longer pieces arcing over them. Orange arcs, when shown, are rival candidates ending at the current position, green arcs, when shown, are kept as the best way into their position, and the larger orange dot, when shown, marks the current position while stepping.');
      var ph = st === LAST ? 1 : st === 0 ? -1 : 0;
      Array.prototype.forEach.call(card.querySelectorAll('[data-s]'), function (x) { x.classList.toggle('eq-active', +x.getAttribute('data-s') === ph); });
      count.textContent = st === 0 ? 'start (0 of ' + LAST + ')' : st === LAST ? 'trace back (' + LAST + ' of ' + LAST + ')' : 'step ' + st + ' of ' + LAST;
      prev.disabled = st === 0; next.disabled = st === LAST;
    }
    root.wtStep = function (i) { show(Math.max(0, Math.min(LAST, i))); };
    prev.addEventListener('click', function () { if (step > 0) show(step - 1); });
    next.addEventListener('click', function () { if (step < LAST) show(step + 1); });
    function fitRead() {
      read.style.minHeight = '';
      var mx = 0;
      TEXT.forEach(function (t) { read.innerHTML = t; mx = Math.max(mx, read.offsetHeight); });
      read.style.minHeight = mx + 'px';
      read.innerHTML = TEXT[step];
    }
    window.addEventListener('resize', fitRead);
    show(0);
    fitRead();
  })();

  /* uniLattice: draws over every enumerated split path, chance proportional to split probability raised to alpha; the same 40 uniforms are reused at every alpha so the best split count never falls as alpha rises. */
  (function () {
    var root = document.getElementById('uniLattice');
    if (!root) return;
    var svg = document.getElementById('ulSvg'), bars = document.getElementById('ulBars'), read = document.getElementById('ulRead');
    var range = document.getElementById('ulA'), aval = document.getElementById('ulAVal'), btns = Array.prototype.slice.call(root.querySelectorAll('.ul-words button'));
    var WIN = 40, ROWS = 4, word = 'tokenizers', arcs, V, G, F, hist = [], timer = null, visible = true, last = null, playing = false, uniforms = [], paths = [];
    function lse(a, b) { if (a === -Infinity) return b; if (b === -Infinity) return a; var m = Math.max(a, b); return m + Math.log(Math.exp(a - m) + Math.exp(b - m)); }
    function forward(al) {
      var n = word.length, f = [0];
      for (var i = 1; i <= n; i++) f.push(-Infinity);
      for (var e = 1; e <= n; e++) arcs.forEach(function (a) { if (a.e === e) f[e] = lse(f[e], f[a.s] + al * a.lp); });
      var b = []; for (var j = 0; j <= n; j++) b.push(-Infinity); b[n] = 0;
      for (var s = n - 1; s >= 0; s--) arcs.forEach(function (a) { if (a.s === s) b[s] = lse(b[s], al * a.lp + b[a.e]); });
      arcs.forEach(function (a) { a.m = Math.exp(f[a.s] + al * a.lp + b[a.e] - f[n]); });
      return f;
    }
    function allPaths() {
      var out = [];
      (function walk(pos, path, lp) {
        if (pos === word.length) { out.push({ path: path.slice(), lp: lp }); return; }
        arcs.forEach(function (a) { if (a.s === pos) { path.push(a); walk(a.e, path, lp + a.lp); path.pop(); } });
      })(0, [], 0);
      return out.sort(function (x, y) { return y.lp - x.lp; });
    }
    function pick(al, u) {
      var weights = paths.map(function (p) { return Math.exp(al * (p.lp - paths[0].lp)); });
      var total = weights.reduce(function (t, w) { return t + w; }, 0), acc = 0;
      for (var i = 0; i < paths.length; i++) { acc += weights[i] / total; if (u < acc) return paths[i].path; }
      return paths[paths.length - 1].path;
    }
    var rngState = 1;
    function rand() { rngState |= 0; rngState = rngState + 0x6D2B79F5 | 0; var t = Math.imul(rngState ^ rngState >>> 15, 1 | rngState); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    function sample(al) { return pick(al, rand()); }
    function key(path) { return path.map(function (a) { return a.p; }).join(' '); }
    function verdict(cnt, top, rest, bk) {
      var total = hist.length, bestC = cnt[bk] || 0;
      var rows = top.map(function (k) { return { k: k, c: cnt[k] }; });
      var lead = Math.max.apply(null, rows.map(function (r) { return r.c; }));
      var leaders = rows.filter(function (r) { return r.c === lead; });
      if (bestC === lead && leaders.length === 1) {
        return bestC * 2 > total
          ? 'In these ' + total + ' draws the best split (green) took ' + bestC + ', more than half.'
          : 'In these ' + total + ' draws the best split (green) leads with ' + bestC + ', and the remaining ' + (total - bestC) + ' draws went to splits other than the best.';
      }
      if (bestC === lead) return 'In these ' + total + ' draws the best split (green) is tied for the lead with ' + bestC + ', and the remaining ' + (total - bestC) + ' draws went to splits other than the best.';
      var topRow = leaders[0];
      if (rest > bestC) return 'In these ' + total + ' draws, splits without their own row took ' + rest + ' together, more than the best split (green) at ' + bestC + ', so the draws are spread wide.';
      return 'In these ' + total + ' draws, the leading row is ' + topRow.k + ' with ' + topRow.c + ', ahead of the best split (green) at ' + bestC + '.';
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      uniBase(svg, word, G);
      var lastSet = last || [];
      arcs.forEach(function (a) {
        sv('path', { 'class': 'ul-arc', d: uniArcPath(G, a), style: 'stroke-width:' + (0.8 + 7 * a.m).toFixed(2) + 'px' }, null, svg);
      });
      lastSet.forEach(function (a) { sv('path', { 'class': 'ul-draw', d: uniArcPath(G, a), style: 'stroke-width:7px' }, null, svg); });
      V.path.forEach(function (a) { sv('path', { 'class': 'ul-best', d: uniArcPath(G, a), style: 'stroke-width:2.4px;stroke-dasharray:6 4' }, null, svg); });
      uniLabels(svg, G, arcs, null);
      for (var k = 0; k <= word.length; k++) sv('circle', { 'class': 'ul-dot', cx: G.x(k), cy: G.base, r: 4 }, null, svg);
      var cnt = {}; hist.forEach(function (h) { cnt[h] = (cnt[h] || 0) + 1; });
      var bk = key(V.path); if (!(bk in cnt)) cnt[bk] = 0;
      var ks = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a] || (a === bk ? -1 : b === bk ? 1 : 0); });
      var top = ks.slice(0, ROWS);
      paths.forEach(function (p) {
        var k = key(p.path);
        if (top.length < ROWS && top.indexOf(k) < 0) { if (!(k in cnt)) cnt[k] = 0; top.push(k); }
      });
      if (top.indexOf(bk) < 0) top[top.length - 1] = bk;
      top.sort(function (a, b) { return cnt[b] - cnt[a] || (a === bk ? -1 : b === bk ? 1 : 0); });
      var rest = hist.length; top.forEach(function (k) { rest -= cnt[k]; });
      bars.innerHTML = '<div class="ul-scale"><span style="text-align:right">draws</span><span class="ul-ticks"><span>0</span><span>' + (WIN/2) + '</span><span>' + WIN + '</span></span><span></span></div>';
      var lk = last ? key(last) : null;
      var otherLabel = 'other ' + (paths.length - top.length) + ' splits';
      top.concat(paths.length > top.length ? ['other splits'] : []).forEach(function (k) {
        var c = k === 'other splits' ? rest : cnt[k], row = document.createElement('div'); row.className = 'ul-row';
        var l = document.createElement('span'); l.className = 'ul-split' + (k === bk ? ' ul-isbest' : ''); l.textContent = k === 'other splits' ? otherLabel : k; l.title = k === 'other splits' ? otherLabel + ' grouped into one row, of ' + paths.length + ' candidate splits' : k;
        var tr = document.createElement('span'); tr.className = 'ul-track';
        var f = document.createElement('span'); f.className = 'ul-fill' + (k === bk ? ' ul-isbest' : '');
        f.style.width = (100 * c / WIN).toFixed(1) + '%'; tr.appendChild(f); var cv = document.createElement('span'); cv.className = 'ul-count'; cv.textContent = c; row.appendChild(l); row.appendChild(tr); row.appendChild(cv); bars.appendChild(row);
      });
      read.textContent = verdict(cnt, top, rest, bk);
      var rowNames = top.map(function (k) { return k + ' with ' + cnt[k]; });
      if (paths.length > top.length) rowNames.push(otherLabel + ' grouped into one row with ' + rest);
      svg.setAttribute('aria-label', 'Lattice of ' + word + ' at alpha ' + (+range.value).toFixed(2) + ', with ' + paths.length + ' candidate splits through the drawn arcs and the same 40 random draws reused at every sharpness. Arcs in left to right order: ' + arcs.map(function (a) { return a.p; }).join(', ') + '. The bar scale is labeled draws, marked 0, ' + (WIN/2) + ' and ' + WIN + '. Arc thickness counts how often each piece is used by the last ' + WIN + ' draws, unlike Figure 2 where thickness means a likelier piece. Green dashes mark the best split, ' + bk + '. The orange halo marks the latest draw, ' + (lk || 'none yet') + '. Bar rows in order: ' + rowNames.join('; ') + '. ' + read.textContent);
      if (aval) aval.textContent = (+range.value).toFixed(2);
      range.setAttribute('aria-valuetext', 'alpha ' + (+range.value).toFixed(2) + '; bars count the same ' + WIN + ' draws reused at every sharpness');
    }
    function one() { last = sample(+range.value); hist.push(key(last)); if (hist.length > WIN) hist.shift(); }
    function refill() { hist = uniforms.map(function (u) { return key(pick(+range.value, u)); }); last = pick(+range.value, uniforms[uniforms.length - 1]); }
    function reset() {
      arcs = uniLatticeOf(word); V = uniViterbi(word, arcs); G = uniGeom(word); F = forward(+range.value);
      paths = allPaths();
      rngState = 1; uniforms = []; for (var i = 0; i < WIN; i++) uniforms.push(rand());
      refill();
      draw();
    }
    function tick() { if (playing && visible && !document.hidden) { one(); draw(); } }
    var playBtn = document.getElementById('ulPlay');
    function setPlaying(on) {
      playing = on;
      if (playBtn) { playBtn.textContent = on ? 'Pause draws' : 'Play draws'; playBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      if (on && !timer) timer = setInterval(tick, 3200);
      if (!on && timer) { clearInterval(timer); timer = null; }
    }
    if (playBtn) playBtn.addEventListener('click', function () { setPlaying(!playing); });
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        word = b.getAttribute('data-w');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        reset();
      });
    });
    range.addEventListener('input', function () { F = forward(+range.value); refill(); draw(); });
    root.wtStep = function () {
      setPlaying(false);
      if (word !== 'tokenizers') { word = 'tokenizers'; btns.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-w') === word ? 'true' : 'false'); }); arcs = uniLatticeOf(word); V = uniViterbi(word, arcs); G = uniGeom(word); paths = allPaths(); }
      range.value = '0.3'; F = forward(+range.value); refill(); draw();
    };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es.some(function (e) { return e.isIntersecting; }); }, { rootMargin: '200px 0px' }).observe(root);
    reset();
  })();
  