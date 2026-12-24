
/* Reply tree for Il fait froid. (illustrative chances), shared by the walkthrough and the tool. */
var BS = (function () {
  var T = {'^': [['It', .5], ['The', .28], ['Today', .22]], 'It': [['is', .55], ['was', .45]], 'It is': [['cold.', .5], ['chilly.', .5]],
    'It was': [['cold.', .9], ['freezing.', .1]], 'The': [['weather', .85], ['air', .15]], 'The weather': [['is', .9]],
    'The weather is': [['cold.', .9], ['chilly.', .1]], 'The air': [['is', .9]], 'The air is': [['cold.', .9]], 'Today': [['it', .5]], 'Today it': [['is', .9]], 'Today it is': [['cold.', .9]]};
  var NS = 'http://www.w3.org/2000/svg', nodes = {}, order = [];
  function walk(key, d, p) {
    var kids = T[key] || [];
    var n = nodes[key] = { key: key, d: d, kids: [], p: p };
    kids.forEach(function (c) { var k = key === '^' ? c[0] : key + ' ' + c[0]; n.kids.push(k); walk(k, d + 1, n.p * c[1]); nodes[k].word = c[0]; nodes[k].parent = key; });
    if (!kids.length) order.push(key);
  }
  walk('^', 0, 1);
  order.forEach(function (k, i) { nodes[k].y = 38 + i * 35; });
  (function place(k) { var n = nodes[k]; if (n.kids.length) { n.kids.forEach(place); n.y = n.kids.reduce(function (s, c) { return s + nodes[c].y; }, 0) / n.kids.length; } })('^');
  var X = [2, 52, 122, 192, 258];
  function el(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function build(svg) {
    var src = el('text', { x: 2, y: 15, 'class': 'bs-src' }); src.textContent = 'French sentence Il fait froid. English reply'; svg.appendChild(src);
    var edgeLayer = el('g', {}); svg.appendChild(edgeLayer);
    var nodeLayer = el('g', {}); svg.appendChild(nodeLayer);
    var refs = {};
    Object.keys(nodes).forEach(function (k) {
      var n = nodes[k]; if (k === '^') return;
      var pn = nodes[n.parent];
      var x1 = X[pn.d] + (pn.d ? textW(pn.word) : 40), x2 = X[n.d] - 4, xm = x1 + (x2 - x1) * 0.65;
      var e = el('path', { d: 'M' + x1 + ' ' + pn.y + ' H' + xm + ' V' + n.y + ' H' + x2, 'class': 'bs-edge' });
      edgeLayer.appendChild(e); refs[k] = { edge: e, layer: edgeLayer };
    });
    var root = el('g', { 'class': 'bs-node bs-c' }); var rt = el('text', { x: X[0], y: nodes['^'].y + 4, 'class': 'bs-word' }); rt.textContent = 'start'; root.appendChild(rt); nodeLayer.appendChild(root);
    Object.keys(nodes).forEach(function (k) {
      var n = nodes[k]; if (k === '^') return;
      var g = el('g', { 'class': 'bs-node' });
      g.appendChild(el('rect', { 'class': 'bs-wbg', x: X[n.d] - 3, y: n.y - 13, width: textW(n.word) + 6, height: 16, rx: 3 }));
      var t = el('text', { x: X[n.d], y: n.y + 1, 'class': 'bs-word' }); t.textContent = n.word; g.appendChild(t);
      var track = el('rect', { 'class': 'bs-track', x: X[n.d], y: n.y + 5, height: 4, width: 0 }); g.appendChild(track);
      var bar = el('rect', { 'class': 'bs-bar', x: X[n.d], y: n.y + 5, height: 4, width: 0 }); g.appendChild(bar);
      var sc = el('text', { 'class': 'bs-score', x: X[n.d] + 1, y: n.y + 18.5 }); g.appendChild(sc);
      nodeLayer.appendChild(g); refs[k].g = g; refs[k].bar = bar; refs[k].track = track; refs[k].score = sc;
    });
    return refs;
  }
  function textW(w) { return w.length * 8.2; }
  function paint(refs, st) {
    Object.keys(refs).forEach(function (k) {
      var c = st.cls[k] || '';
      refs[k].g.setAttribute('class', 'bs-node' + (c ? ' bs-' + c : ''));
      refs[k].edge.setAttribute('class', 'bs-edge' + (c && c !== 'w' ? ' bs-' + c : c === 'w' ? ' bs-k' : ''));
      var showBar = st.bars && st.bars.indexOf(k) >= 0;
      refs[k].track.setAttribute('width', showBar ? 42 : 0);
      refs[k].bar.setAttribute('width', showBar ? Math.max(5, 42 * nodes[k].p).toFixed(1) : 0);
      refs[k].score.textContent = showBar ? Math.log(nodes[k].p).toFixed(2) : '';
      refs[k].bar.setAttribute('class', 'bs-bar' + (c.indexOf('g') === 0 ? ' bs-gb' : c === 'k' || c === 'w' ? ' bs-kb' : c === 'x' ? ' bs-xb' : ''));
    });
    var prio = function (k) { var c = st.cls[k] || ''; return c === 'w' ? 5 : c.indexOf('g') === 0 ? 4 : c === 'k' ? 3 : c === 'c' ? 2 : c === 'x' ? 1 : 0; };
    Object.keys(refs).sort(function (a, b) { return prio(a) - prio(b); }).forEach(function (k) { refs[k].layer.appendChild(refs[k].edge); });
  }
  function catName(c) {
    return c === 'w' ? 'the winner' : c === 'g bs-k' ? 'greedy and kept' : c === 'g' ? 'greedy' :
      c === 'k' ? 'kept' : c === 'x' ? 'pruned' : c === 'c' ? 'a candidate' : 'not chosen yet';
  }
  function describe(st, finText) {
    var rows = (st.bars || []).map(function (k) {
      return k + ' at ' + Math.log(nodes[k].p).toFixed(2) + ', ' + catName(st.cls[k] || '');
    });
    var lit = Object.keys(st.cls).filter(function (k) { return (st.bars || []).indexOf(k) < 0; }).map(function (k) {
      return k + ' ' + catName(st.cls[k]);
    });
    return 'Tree of candidate English replies for Il fait froid. Each branch adds a token. ' +
      'The bar under a word sits in a pale track that is the full length for a chance of one, so a chance of one half fills half the track, and the number under it is its plain summed log chance. Tiny bars keep a small visible floor. ' +
      'Candidate rows shown with scores are ' + rows.join('; ') + '. ' +
      (lit.length ? 'Other marked words are ' + lit.join('; ') + '. ' : '') + finText +
      ' Where drawn branches sum to less than one, undrawn tokens carry the rest.';
  }
  function search(W, alpha) {
    var beams = [{ k: '^', s: 0, L: 0 }], done = [], kept = {}, pruned = {};
    for (var step = 0; step < 6 && beams.length; step++) {
      var nb = [];
      beams.forEach(function (b) { nodes[b.k].kids.forEach(function (c) { nb.push({ k: c, s: b.s + Math.log(nodes[c].p / nodes[b.k].p), L: b.L + 1 }); }); });
      nb.sort(function (a, b) { return b.s - a.s; });
      beams = [];
      nb.forEach(function (b, i) { if (i < W) { kept[b.k] = 1; if (/\.$/.test(nodes[b.k].word)) done.push(b); else beams.push(b); } else pruned[b.k] = 1; });
    }
    done.forEach(function (d) { d.n = d.s / Math.pow(d.L, alpha); });
    done.sort(function (a, b) { return b.n - a.n; });
    return { done: done, kept: kept, pruned: pruned };
  }
  function greedyPath() { var k = '^', path = []; while (nodes[k].kids.length) { k = nodes[k].kids[0]; path.push(k); } return path; }
  function leaves() { return order.slice(); }
  return { nodes: nodes, build: build, paint: paint, search: search, greedyPath: greedyPath, leaves: leaves, describe: describe };
})();

/* Walkthrough */
(function () {
  var svg = document.getElementById('bwSvg'); if (!svg) return;
  var refs = BS.build(svg), fin = document.getElementById('bwFin');
  var g = BS.greedyPath();
  var S = [
    { text: 'The reply is empty. Every branch is a possible next token and its grey bar shows its chance; nothing is chosen yet. Whole replies will be scored by the highlighted sum.', lines: [1], eq: 'The score this step uses is the summed log chance of the reply so far, the highlighted line.', terms: ['sym-s'], st: { cls: {}, bars: ['It', 'The', 'Today'] } },
    { text: 'Greedy takes the likeliest next token, <span class="nw"><em>It</em>,</span> and never looks back.', lines: [0], eq: 'The pick rule this step uses is the greedy pick, the likeliest next token, the highlighted line.', terms: ['sym-x'], st: { cls: { 'It': 'g' }, bars: ['It', 'The', 'Today'] } },
    { text: 'Beam search keeps the two likeliest first tokens, <em>It</em> and <span class="nw"><em>The</em>,</span> scoring whole replies by the sum of token log chances. <em>Today</em> is pruned.', lines: [1], eq: 'The score this step uses is the summed log chance of the reply so far, the highlighted line.', terms: ['sym-s'], st: { cls: { 'It': 'k', 'The': 'k', 'Today': 'x' }, bars: ['It', 'The', 'Today'] } },
    { text: 'Each kept reply grows by every next token; each added token lowers its score, making it more negative, because a log chance is negative.', lines: [1], eq: 'The score this step uses is the summed log chance of the reply so far, the highlighted line.', terms: ['sym-s'], st: { cls: { 'It': 'k', 'The': 'k', 'Today': 'x', 'It is': 'c', 'It was': 'c', 'The weather': 'c', 'The air': 'c' }, bars: ['It is', 'It was', 'The weather', 'The air'] } },
    { text: 'Only the best two survive: <em>The weather</em> and <span class="nw"><em>It is</em>.</span> The rest are pruned.', lines: [1], eq: 'The score this step uses is the summed log chance of the reply so far, the highlighted line.', terms: ['sym-s'], st: { cls: { 'It': 'k', 'The': 'k', 'Today': 'x', 'It is': 'k', 'It was': 'x', 'The weather': 'k', 'The air': 'x' }, bars: ['It is', 'It was', 'The weather', 'The air'] } },
    { text: 'At depth three, <em>The weather is</em> leads. <em>It is cold.</em> and <em>It is chilly.</em> tie; <em>cold.</em> was generated first, so it takes the second slot, green outline marking it kept, and <em>chilly.</em> is pruned. Only <em>The weather is</em> continues.', lines: [1], eq: 'The score this step uses is the summed log chance of the reply so far, the highlighted line.', terms: ['sym-s'], st: { cls: { 'It': 'k', 'The': 'k', 'Today': 'x', 'It is': 'k', 'It was': 'x', 'The weather': 'k', 'The air': 'x', 'The weather is': 'k', 'It is cold.': 'g bs-k', 'It is chilly.': 'x' }, bars: ['The weather is', 'It is cold.', 'It is chilly.'] } },
    { text: 'The last partial reply finishes two ways, so three finished replies remain. On the plain sum, <em>The weather is cold.</em> leads and greedy&rsquo;s <em>It is cold.</em> is second.', lines: [1], eq: 'The score this step uses is the summed log chance of the reply so far, the highlighted line.', terms: ['sym-s'], fin: 0, st: { cls: { 'It': 'k', 'The': 'k', 'Today': 'x', 'It is': 'g', 'It was': 'x', 'The weather': 'k', 'The air': 'x', 'It is cold.': 'g bs-k', 'It is chilly.': 'x', 'The weather is': 'k', 'The weather is cold.': 'k', 'The weather is chilly.': 'k' }, bars: ['It is cold.', 'The weather is cold.', 'The weather is chilly.'] } },
    { text: 'Extra tokens lower the sum, so each finished score is now divided by its length, the length power at one. Every score moves toward zero, most for <span class="nw"><em>The weather is chilly.</em>,</span> and <em>The weather is cold.</em> wins.', lines: [2], eq: 'Equation 3 extends Equation 2, the summed log chance, by dividing it by L raised to \u03b1, alpha. The highlighted line is the score this step uses.', terms: ['sym-a'], fin: 1, st: { cls: { 'It': 'k', 'The': 'k', 'Today': 'x', 'It is': 'g', 'It was': 'x', 'The weather': 'k', 'The air': 'x', 'It is cold.': 'g bs-k', 'It is chilly.': 'x', 'The weather is': 'k', 'The weather is cold.': 'w', 'The weather is chilly.': 'k' }, bars: ['It is cold.', 'The weather is cold.', 'The weather is chilly.'] } }
  ];
  function finRows(alpha) {
    fin.innerHTML = '';
    if (alpha === undefined) {
      var note = document.createElement('p'); note.className = 'bs-note';
      note.textContent = 'Finished reply rows appear here at the last two steps.';
      fin.appendChild(note); return;
    }
    var R = BS.search(2, alpha).done;
    var top = R[0].n;
    var scale = alpha === 1 ? 100 : 82;
    R.forEach(function (r, i) {
      var d = document.createElement('div'); d.className = 'bs-row bs-on' + (i === 0 && alpha === 1 ? ' bs-win' : '');
      d.innerHTML = '<span class="bs-t"></span><span class="bs-track"><span class="bs-fill"></span></span>';
      d.querySelector('.bs-t').textContent = r.k + (r.k === 'It is cold.' ? ' (greedy)' : '') + (i === 0 && alpha !== 1 ? ' (leads)' : '') + '  ' + r.n.toFixed(2);
      d.querySelector('.bs-fill').style.width = (scale * Math.exp(r.n - top)).toFixed(1) + '%';
      fin.appendChild(d);
    });
  }
  mdWalk('beamWalkFig', S, function (i) {
    document.getElementById('bwEqWhat').textContent = S[i].eq;
    BS.paint(refs, S[i].st); finRows(S[i].fin);
    var finText;
    if (S[i].fin === undefined) {
      finText = 'No finished reply rows yet, and no winner yet.';
    } else {
      var R = BS.search(2, S[i].fin).done;
      finText = 'Finished reply rows are ' + R.map(function (r) {
        return r.k + (r.k === 'It is cold.' ? ' (greedy)' : '') + ' at ' + r.n.toFixed(2);
      }).join('; ') + (S[i].fin === 1 ? '. The winner is ' + R[0].k + '. Finished reply bars fill the track for the winner and shrink by exp of the score gap below the winner, exp undoing the log, so half length means a gap of about 0.69.'
        : '. No winner yet: ' + R[0].k + ' leads on the plain sum, and the winner is picked at the next step, after each finished score is divided by its length. The leader bar stops short of the full track, since no winner is picked yet, and the other bars shrink by exp of the score gap below it, exp undoing the log, so half its length means a gap of about 0.69.');
    }
    svg.setAttribute('aria-label', 'Step ' + (i + 1) + ' of 8. ' + BS.describe(S[i].st, finText));
  });
})();

/* Tool */
(function () {
  var svg = document.getElementById('btSvg'); if (!svg) return;
  var refs = BS.build(svg), fin = document.getElementById('btFin'), read = document.getElementById('btRead');
  var wS = document.getElementById('btW'), aS = document.getElementById('btA');
  var A = [0, .25, .5, .75, 1];
  function upd() {
    var W = +wS.value, alpha = A[+aS.value], r = BS.search(W, alpha), cls = {};
    Object.keys(r.pruned).forEach(function (k) { cls[k] = 'x'; });
    Object.keys(r.kept).forEach(function (k) { cls[k] = 'k'; });
    var win = r.done[0].k; cls[win] = 'w';
    var k = BS.nodes[win].parent; while (k && k !== '^') { cls[k] = 'k'; k = BS.nodes[k].parent; }
    BS.paint(refs, { cls: cls, bars: Object.keys(cls) });
    fin.innerHTML = '';
    var found = {}; r.done.forEach(function (d) { found[d.k] = d; });
    var all = BS.leaves(), vals = r.done.map(function (d) { return d.n; }), hi = Math.max.apply(null, vals);
    all.forEach(function (lk) {
      var d = document.createElement('div'), f = found[lk];
      d.className = 'bs-row' + (f ? ' bs-on' : ' bs-off') + (lk === win ? ' bs-win' : '');
      d.innerHTML = '<span class="bs-t"></span><span class="bs-track"><span class="bs-fill"></span></span>';
      d.querySelector('.bs-t').textContent = lk + (f ? '  ' + f.n.toFixed(2) : '');
      d.querySelector('.bs-fill').style.width = f ? (100 * Math.exp(f.n - hi)).toFixed(1) + '%' : '0%';
      fin.appendChild(d);
    });
    var N = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
    document.getElementById('btWv').textContent = String(W); wS.setAttribute('aria-valuetext', String(W));
    document.getElementById('btAv').textContent = String(alpha);
    aS.setAttribute('aria-valuetext', String(alpha));
    var plain = r.done.slice().sort(function (a, b) { return b.s - a.s; })[0].k;
    var finText = 'Finished reply rows are ' + all.map(function (lk) {
      return lk + (found[lk] ? ' at ' + found[lk].n.toFixed(2) : ', not reached');
    }).join('; ') + '. The winner is ' + win + '. Finished reply bars fill the track for the winner and shrink by exp of the score gap below the winner, exp undoing the log, so half length means a gap of about 0.69.';
    svg.setAttribute('aria-label', 'Beam width ' + W + ', length power ' + alpha + '. ' +
      BS.describe({ cls: cls, bars: Object.keys(cls) }, finText));
    read.textContent = W === 1 ? 'Width one is greedy: \u201c' + win + '\u201d wins at every length power.' :
      'Width ' + N[W] + ' reaches ' + N[r.done.length] + ' finished replies; \u201c' + win + '\u201d wins' +
      (alpha === 0 ? ' on the plain sum.' : plain === win ? ', and it also wins on the plain sum.' :
       ', while the plain sum would pick \u201c' + plain + '\u201d.');
  }
  var btRoot = document.getElementById('beamTool');
  if (btRoot) btRoot.wtStep = function (i) {
    /* [beam width, length-power slider index] per narration
       segment: width 2 at power 0.5, width 1, width 3 on the plain
       sum, then width 3 at length power 1 for the finished rows. */
    var table = [[2,2],[1,2],[3,0],[3,4],[3,4],[3,4]];
    var s = table[Math.max(0, Math.min(table.length - 1, i))];
    wS.value = String(s[0]); aS.value = String(s[1]); upd();
  };
  wS.addEventListener('input', upd); aS.addEventListener('input', upd);
  upd();
})();
