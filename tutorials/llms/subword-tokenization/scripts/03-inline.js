
    /* tok-pure-start */
// Byte-level BPE, GPT-2 style: a regex cuts text into chunks, each chunk is UTF-8 bytes,
// and the learned merges are replayed inside each chunk in the order they were learned.
// Token ids: 0..255 are the bytes, 256 + k is merge k (k = 0 .. M - 1). V = 256 + M.
// This block is copied verbatim into tokenizers.html (between the tok-pure markers).
var TOK_PAT = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;
function tokChunks(text) { return text.match(TOK_PAT) || []; }
function tokUtf8(s) { return Array.from(new TextEncoder().encode(s)); }
// Merge table text form: every id is 2 characters of TOK_ALPH (id = 64 * hi + lo, ids < 4096);
// all left ids first, then all right ids (two columns compress better than pairs).
var TOK_ALPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function tokDecodeMerges(s) {
  var n = s.length / 4, m = new Array(2 * n), D = {};
  for (var i = 0; i < 64; i++) D[TOK_ALPH.charCodeAt(i)] = i;
  for (var k = 0; k < n; k++) {
    m[2 * k] = 64 * D[s.charCodeAt(2 * k)] + D[s.charCodeAt(2 * k + 1)];
    m[2 * k + 1] = 64 * D[s.charCodeAt(2 * n + 2 * k)] + D[s.charCodeAt(2 * n + 2 * k + 1)];
  }
  return m;
}
// One sequential pass over the merges: apply merge 0, then merge 1, ... to every chunk.
// Ms: ascending list of merge counts; returns the token ids after exactly Ms[i] merges, for every i.
function tokStaircase(text, MERGES, Ms) {
  var chunks = tokChunks(text).map(tokUtf8), out = [], i = 0, last = null, dirty = true;
  // A snapshot is rebuilt only after a merge applied; unchanged steps share the previous array.
  function snap() { if (!dirty) return last; var s = []; chunks.forEach(function (c) { for (var j = 0; j < c.length; j++) s.push(c[j]); }); dirty = false; return (last = s); }
  for (var k = 0; ; k++) {
    while (i < Ms.length && Ms[i] === k) { out.push(snap()); i++; }
    if (i >= Ms.length || 2 * k >= MERGES.length) break;
    var a = MERGES[2 * k], b = MERGES[2 * k + 1];
    for (var ci = 0; ci < chunks.length; ci++) {
      var w = chunks[ci], hit = false;
      for (var p = 0; p + 1 < w.length; p++) if (w[p] === a && w[p + 1] === b) { hit = true; break; }
      if (!hit) continue;
      var nw = [];
      for (var q = 0; q < w.length; q++) { if (q + 1 < w.length && w[q] === a && w[q + 1] === b) { nw.push(256 + k); q++; } else nw.push(w[q]); }
      chunks[ci] = nw; dirty = true;
    }
  }
  while (out.length < Ms.length) out.push(snap());
  return out;
}
// Bytes of every id, built from the merge list.
function tokBytesTable(MERGES) {
  var t = [];
  for (var i = 0; i < 256; i++) t.push([i]);
  for (var k = 0; k < MERGES.length / 2; k++) t.push(t[MERGES[2 * k]].concat(t[MERGES[2 * k + 1]]));
  return t;
}
// Text shown in a cell: the token's bytes as text with a space drawn as U+2581,
// or null when the bytes are not whole UTF-8 characters (a byte fragment, drawn hatched).
var TOK_DEC = null;
function tokLabel(bytes) {
  try {
    var s = (TOK_DEC || (TOK_DEC = new TextDecoder('utf-8', { fatal: true }))).decode(new Uint8Array(bytes));
    return s.replace(/ /g, '\u2581');
  } catch (e) { return null; }
}
// Display width of a label in character advances: wide (East Asian W/F) characters count 2.
function tokAdv(label) {
  var n = 0;
  Array.from(label).forEach(function (ch) {
    var c = ch.codePointAt(0);
    n += (c >= 0x1100 && (c <= 0x115f || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) ||
      (c >= 0xf900 && c <= 0xfaff) || (c >= 0xfe30 && c <= 0xfe4f) || (c >= 0xff00 && c <= 0xff60) ||
      (c >= 0xffe0 && c <= 0xffe6) || c >= 0x1f300)) ? 2 : 1;
  });
  return n;
}
// Cut a string to at most maxBytes UTF-8 bytes on a character boundary.
function tokClip(s, maxBytes) {
  var out = '', n = 0;
  var chars = Array.from(s);
  for (var i = 0; i < chars.length; i++) {
    var b = tokUtf8(chars[i]).length;
    if (n + b > maxBytes) break;
    out += chars[i]; n += b;
  }
  return out;
}
/* tok-pure-end */
  /* bpeStep: BPE on the toy corpus. State k shows the corpus after k merges; the last state shows the merge list. */
  (function () {
    var root = document.getElementById('bpeStep');
    if (!root) return;
    var NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('bpeSvg');
    var CORPUS = [['decode', 6], ['encode', 2], ['encoder', 2], ['models', 2]], NM = 5, END = '</w>';
    function pairsOf(words) {
      var order = [], cnt = {};
      words.forEach(function (w) {
        for (var i = 0; i + 1 < w.t.length; i++) {
          var k = w.t[i] + '\u0001' + w.t[i + 1];
          if (!(k in cnt)) { cnt[k] = 0; order.push(k); }
          cnt[k] += w.f;
        }
      });
      return order.map(function (k) { var p = k.split('\u0001'); return { a: p[0], b: p[1], c: cnt[k] }; });
    }
    function best(ps) { var b = null; ps.forEach(function (p) { if (!b || p.c > b.c) b = p; }); return b; }
    function apply(words, m) {
      return words.map(function (w) {
        var out = [], i = 0;
        while (i < w.t.length) {
          if (i + 1 < w.t.length && w.t[i] === m.a && w.t[i + 1] === m.b) { out.push(m.a + m.b); i += 2; }
          else { out.push(w.t[i]); i += 1; }
        }
        return { t: out, f: w.f };
      });
    }
    // States: 0 characters; 1 counts; 2..NM+1 after merges 1..NM; NM+2 the merge list.
    var words = CORPUS.map(function (c) { return { t: c[0].split('').concat([END]), f: c[1] }; });
    var W = [words], P = [], made = [];
    for (var k = 0; k < NM; k++) { var ps = pairsOf(W[k]); P.push(ps); var nx = best(ps); made.push(nx); W.push(apply(W[k], nx)); }
    P.push(pairsOf(W[NM]));
    var MAXC = 0; P.forEach(function (ps) { ps.forEach(function (p) { MAXC = Math.max(MAXC, p.c); }); });
    var LAST = NM + 1;
    function el(tag, attrs, text, parent) {
      var e = document.createElementNS(NS, tag);
      for (var a in attrs) e.setAttribute(a, attrs[a]);
      if (text != null) e.textContent = text;
      (parent || svg).appendChild(e);
      return e;
    }
    function tw(s) { return Math.max(24, s.length * 9.2 + 10); }
    var read = document.getElementById('bpeRead'), count = document.getElementById('bpeCount');
    var fig3Caption = document.getElementById('bpeFig3Caption');
    var prev = document.getElementById('bpePrev'), next = document.getElementById('bpeNext');
    var card = document.getElementById('bpeStepEq');
    function code(s) { return '<code>' + s.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</code>'; }
    var TEXT = [
      'Every word starts as single characters, with ' + code(END) + ' marking its end. The grey bars show how often each word appears. Every adjacent pair is counted over the whole corpus, each word&rsquo;s pairs weighted by its bar, and the top five counts are shown: ' + code('d e') + ' leads with 18, since it sits twice in the most common word, so it merges first.'
    ];
    var SAY = [
      ' The counts are taken again, and ' + code('o de') + ' leads now.',
      ' The new piece keeps growing: ' + code('c ode') + ' is next.',
      ' Next the end marker joins ' + code('code') + ', making a piece that only fits at the end of a word.',
      ' ' + code('code</w>') + ' differs from the ' + code('code') + ' inside ' + code('encoder') + '. Next, ' + code('de code</w>') + '.',
      ' The most common word is now a single token.'
    ];
    for (var j = 0; j < NM; j++) TEXT.push(code(made[j].a + ' ' + made[j].b) + ' became one token, ' + code(made[j].a + made[j].b) + ', everywhere in the corpus, and the vocabulary gained one entry.' + SAY[j]);
    TEXT.push('Training stops after the chosen number of merges. What it keeps is this ranked merge list; new text is split by replaying it in this order. One more merge, ' + code('e n') + ', makes the six of Figure 1; it is not stepped here.');
    var step = 1; /* Open after merge 1, which Figure 2 already showed; first Next merges o de. State 0 is the start, before any merge. */
    function show(i) {
      step = i;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var nMerged = Math.min(NM, Math.max(0, i)), ws = W[Math.min(nMerged, NM)], fused = nMerged > 0 ? made[nMerged - 1].a + made[nMerged - 1].b : null;
      var dim = i === LAST;
      el('text', { 'class': 'bp-h', x: 8, y: 16 }, 'corpus');
      el('text', { 'class': 'bp-s', x: 262, y: 16 }, 'how often');
      ws.forEach(function (w, r) {
        var x = 8, y = 26 + r * 30, g = el('g', dim ? { 'class': 'bp-dim' } : {});
        w.t.forEach(function (t) {
          var wd = tw(t);
          el('rect', { 'class': 'bp-cell' + (t === fused ? ' bp-fused' : ''), x: x, y: y, width: wd, height: 24, rx: 4 }, null, g);
          el('text', { 'class': 'bp-tok', x: x + wd / 2, y: y + 17, 'text-anchor': 'middle' }, t, g);
          x += wd + 3;
        });
        el('rect', { 'class': 'bp-wbar', x: 262, y: y + 5, width: 72 * w.f / 6, height: 14, rx: 2 }, null, g);
        el('text', { 'class': 'bp-s', x: 340, y: y + 17 }, String(w.f), g);
      });
      if (i < LAST) {
        el('text', { 'class': 'bp-h', x: 8, y: 162 }, 'top five pair counts now');
        var ps = P[Math.min(nMerged, NM)].slice().sort(function (p, q) { return q.c - p.c; }).slice(0, 5);
        var nx = nMerged < NM ? made[nMerged] : null;
        ps.forEach(function (p, r) {
          var y = 172 + r * 21, isN = nx && p.a === nx.a && p.b === nx.b;
          el('text', { 'class': 'bp-tok', x: 8, y: y + 13 }, p.a + ' ' + p.b);
          el('rect', { 'class': isN ? 'bp-bar bp-next' : 'bp-bar', x: 130, y: y + 1, width: 185 * p.c / MAXC, height: 15, rx: 2 });
          el('text', { 'class': 'bp-s', x: 322, y: y + 13 }, String(p.c));
        });
        var allPs = P[Math.min(nMerged, NM)].slice().sort(function (p, q) { return q.c - p.c; });
        if (allPs.length > 5 && allPs[5].c === allPs[4].c) {
          var tiedBelow = allPs.slice(5).filter(function (p) { return p.c === allPs[4].c; }).length;
          var tiedTotal = allPs.filter(function (p) { return p.c === allPs[4].c; }).length;
          el('text', { 'class': 'bp-s', x: 8, y: 286 }, 'tie at the cut, ' + tiedBelow + ' of ' + tiedTotal + ' pairs at ' + allPs[4].c + (tiedBelow === 1 ? ' is below' : ' are below'));
        }
      }
      el('text', { 'class': 'bp-h', x: 8, y: dim ? 162 : 312 }, 'merge list');
      var yy = dim ? 172 : 322, xx = 8;
      for (var m = 0; m < nMerged; m++) {
        var lab = made[m].a + made[m].b, wd = tw(lab);
        if (dim) { el('text', { 'class': 'bp-s', x: 8, y: yy + 17 }, (m + 1) + '.'); xx = 34; }
        if (!dim && xx + wd > 352) { xx = 8; yy += 30; }
        el('rect', { 'class': 'bp-chip' + (!dim && m === nMerged - 1 ? ' bp-new' : ''), x: xx, y: yy, width: wd, height: 24, rx: 4 });
        el('text', { 'class': 'bp-tok', x: xx + wd / 2, y: yy + 17, 'text-anchor': 'middle' }, lab);
        if (dim) { el('text', { 'class': 'bp-s', x: xx + wd + 10, y: yy + 17 }, 'joins ' + made[m].a + ' and ' + made[m].b); yy += 30; }
        else xx += wd + 4;
      }
      if (!dim && nMerged === 0) el('text', { 'class': 'bp-s', x: 8, y: 339 }, 'none yet, d e, the orange bar, merges first');
      read.innerHTML = TEXT[i];
      var ph = i === 0 ? 0 : i === LAST ? 2 : 1;
      if (card) {
        card.classList.toggle('bp-rest', i === 0);
        Array.prototype.forEach.call(card.querySelectorAll('[data-s]'), function (x) { x.classList.toggle('eq-active', +x.getAttribute('data-s') === ph); });
        Array.prototype.forEach.call(card.querySelectorAll('[data-w]'), function (x) { x.classList.toggle('eq-active', +x.getAttribute('data-w') === ph); });
      }
      count.textContent = i === 0 ? 'start' : i === LAST ? 'done' : 'merge ' + i + ' of ' + NM;
      prev.disabled = i === 0; next.disabled = i === LAST;
      /* Round 5: at merge 5 there is no orange bar and Next shows the
         ranked list; at the done state there is no orange bar and Next is
         disabled. The caption and the svg label say so in those states. */
      if (fig3Caption) fig3Caption.innerHTML = '<span class="fignum">Figure 3.</span> ' + (
        i === LAST ? 'The ranked merge list training keeps.'
        : i === NM ? 'After the fifth merge decode with its end marker is one whole piece; the other words still split.'
        : 'The toy corpus merge by merge; the orange bar is the pair that merges next.');
      var stageName = i === 0 ? 'Start, before any merge' : i === LAST ? 'Done, after ' + NM + ' merges' : 'Merge ' + i + ' of ' + NM;
      var rowText = ws.map(function (w, r) {
        return 'Row ' + (r + 1) + ', ' + CORPUS[r][0] + ', ' + w.f + ' times, tokens ' + w.t.join(', ');
      }).join('. ');
      var pairText = '';
      if (i < LAST) {
        var topPs = P[Math.min(nMerged, NM)].slice().sort(function (p, q) { return q.c - p.c; });
        pairText = ' Top five pair counts, rows in order, ' + topPs.slice(0, 5).map(function (p) { return p.a + ' ' + p.b + ' ' + p.c; }).join(', ') + '.';
        if (topPs.length > 5 && topPs[5].c === topPs[4].c) {
          var tiedN = topPs.slice(5).filter(function (p) { return p.c === topPs[4].c; }).length;
          var tiedAll = topPs.filter(function (p) { return p.c === topPs[4].c; }).length;
          pairText += ' Tie at the cut, ' + tiedN + ' of the ' + tiedAll + ' pairs at ' + topPs[4].c + (tiedN === 1 ? ' is' : ' are') + ' below the top five, counted later.';
        }
        if (nMerged < NM) pairText += ' The orange bar is ' + made[nMerged].a + ' ' + made[nMerged].b + ', the pair that merges next.';
      }
      var listText = nMerged === 0 ? ' Merge list, none yet.'
        : ' Merge list so far, in order, ' + made.slice(0, nMerged).map(function (m, k) { return (k + 1) + ', ' + m.a + ' plus ' + m.b + ' makes ' + m.a + m.b; }).join('; ') + '.';
      svg.setAttribute('aria-label', stageName + '. Corpus rows. ' + rowText + '.' + pairText + listText);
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
    show(1);
    fitRead();
  })();

  /* bpeCorpus: byte-level BPE merge tables trained offline on each preset (build script train_presets.js, same chunk rule and tie rule). */
  (function () {
    var root = document.getElementById('bpeCorpus');
    if (!root) return;
    var TABLES = {"prose":"BpAgBhByB1AgAgEBBvAgAgAgBhEABhBlBnAgBzEJEGBvByBzBpEHBCEaEbELAgECEfEgEhEYERB1EKEBEnEoAgBsAgEHEEAgAgBwAgBsEUE0E1EKB0E4EeEUBuB0BuBlBzBhBtBoByBpBvBwEABnB0ByBlB3B0BzBlBkEMBlBvEOBFBSBUEDBsBnB1BhEQBuBlBuBuBlB4B0BjBpECBlBlBmBkEPBiB5B0BoEVBmEWENEiEC","code":"AgEAEABlB0EEEFEGAKBvAKAgAgBwENEOBkBnApAgAgEUEVEWAgEYEZEaAgEKAgEeAgEKEhEXEQAgElEmEnEoEpAgEDEsEtB0EvEwEbAgAgE0E1EMAgAgBhE6AgEAAgBuBvBrEDBzECB1EBA9BpBhBpByBlBlA6EHBjEJBuB0BtBlByEREPECEJB0ArEBECBzBmByBlB0B1ByBuBiBjBvEQBlB4B0BzBsBmBvByBuAwAyBwBw","chat":"AgBhAgBsAgBlAgBvBpEAAgBkB1AgAgEGEJEKAgAgBvBoEOEWEPEYEAEBBzAgEREAEfBnESEAEjECBhBzAgBvB0ByBwBlBhByBjBtBuBoBsBlBlBuB5EHBlEDBlB3BzBvBvB1EIBnBvB0BpB2BnEBELBvBsByBhByBzBlBtBy"};
    var TEST = '    return tokens';
    var btns = Array.prototype.slice.call(root.querySelectorAll('.bc-presets button'));
    var range = document.getElementById('bcM'), mBox = document.getElementById('bcMerges'), mVal = document.getElementById('bcMVal');
    var lBox = document.getElementById('bcLine'), read = document.getElementById('bcRead');
    var note = document.getElementById('bcNote'), legend = document.getElementById('bcLegend');
    var scrollHint = document.getElementById('bcScrollHint');
    var mergeCount = document.getElementById('bcMergeCount');
    var maxVal = document.getElementById('bcMaxVal');
    var cache = {}, key = 'code';
    function table(k) {
      if (!cache[k]) { var m = tokDecodeMerges(TABLES[k]); cache[k] = { m: m, bt: tokBytesTable(m), n: m.length / 2 }; }
      return cache[k];
    }
    function lab(bytes) { var s = tokLabel(bytes); return s === null ? '\u00b7' : s.replace(/\n/g, '\u21b5'); }
    /* Round 3: the readout is built from the cells themselves, so it
       cannot claim a piece the drawing does not show. */
    function describe(labels, used) {
      if (used === 0) return 'With no merges, every byte of the test line is its own token: ' + labels.length + ' tokens.';
      var merged = labels.filter(function (s) { return Array.from(s).length > 1; });
      var lead = [];
      for (var i = 0; i < labels.length && /^\u2581+$/.test(labels[i]); i++) lead.push(Array.from(labels[i]).length);
      var spacePart, next = labels[lead.length];
      if (lead.length === 4) spacePart = 'each of the four leading spaces is its own token';
      else if (lead.length === 1 && lead[0] === 3 && next && next.charAt(0) === '\u2581' && Array.from(next).length > 1) spacePart = 'three leading spaces are one token, and the fourth space rides on <code>' + next + '</code>';
      else if (lead.length === 2 && lead[0] === 3 && lead[1] === 1) spacePart = 'three leading spaces are one token, and the fourth space stands on its own';
      else {
        if (lead.length === 1 && lead[0] === 4) spacePart = 'all four leading spaces are one token';
        else if (lead.length) spacePart = 'the leading spaces shown as their own tokens are ' + lead.map(function (n) { return n === 1 ? 'one space' : n + ' spaces in one token'; }).join(', then ');
        else spacePart = 'no leading space stands as its own token';
        if (next && next.charAt(0) === '\u2581' && Array.from(next).length > 1) spacePart += ', and the next space rides on <code>' + next + '</code>';
        else if (next === '\u2581') spacePart += ', then one more space on its own';
      }
      return 'The test line is ' + labels.length + ' tokens. ' +
        (merged.length ? (merged.length === 1 ? 'The merged piece in it is ' : 'Merged pieces in it are ') + merged.map(function (s) { return '<code>' + s + '</code>'; }).join(', ') + '. ' : 'No merged piece fits it. ') +
        'At the left, ' + spacePart + '.';
    }
    function draw() {
      var T = table(key);
      /* The slider top is the merges this text can yield, so its
         value always agrees with the merges learned label. */
      var cap = Math.min(60, T.n);
      range.max = String(cap);
      if (+range.value > cap) range.value = String(cap);
      if (maxVal) maxVal.textContent = String(cap);
      var used = +range.value;
      if (note) note.hidden = key !== 'chat';
      if (legend) legend.innerHTML = used === 0
        ? 'No merges yet, so no newest merge chip. \u2581 space, \u21b5 newline.'
        : 'Thick outline, <span class="bc-chip bc-last">like this</span>, is the newest merge. \u2581 space, \u21b5 newline.';
      if (mVal) mVal.textContent = String(used);
      mBox.innerHTML = '';
      if (used === 0) { var e = document.createElement('span'); e.className = 'bc-none'; e.textContent = 'no merges yet'; mBox.appendChild(e); }
      for (var k = 0; k < used; k++) {
        var c = document.createElement('span'); c.className = 'bc-chip' + (k === used - 1 ? ' bc-last' : '');
        c.textContent = lab(T.bt[256 + k]); mBox.appendChild(c);
      }
      var ids = tokStaircase(TEST, T.m, [used])[0], labels = [];
      lBox.innerHTML = '';
      ids.forEach(function (id) {
        var s = lab(T.bt[id]); labels.push(s);
        var c = document.createElement('span'); c.className = 'bc-cell' + (id >= 256 ? ' bc-long' : ''); c.textContent = s; lBox.appendChild(c);
      });
      var t = describe(labels, used);
      read.innerHTML = t;
      if (mergeCount) mergeCount.textContent = used + (used === 1 ? ' merge' : ' merges');
      var mergeLabels = [];
      for (var q = 0; q < used; q++) mergeLabels.push((q + 1) + ' ' + lab(T.bt[256 + q]));
      var clipped = mBox.scrollHeight > mBox.clientHeight + 1;
      mBox.setAttribute('aria-label', 'Merge list, newest last, ' + used + (used === 1 ? ' merge' : ' merges') +
        (used ? (clipped ? '. Scroll up for earlier merges.' : '') + ' Merges in order, ' + mergeLabels.join(', ') + '.' : '. No merges yet.'));
      lBox.setAttribute('aria-label', 'Test line split into ' + labels.length + ' tokens, in order, ' + labels.join(', ') + '.');
      mBox.scrollTop = mBox.scrollHeight;
      if (scrollHint) scrollHint.hidden = !clipped;
      /* A tab stop only when there is clipped content to scroll. */
      mBox.tabIndex = clipped ? 0 : -1;
      range.setAttribute('aria-valuetext', used + ' merges; test line in ' + ids.length + ' tokens');
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        key = b.getAttribute('data-k');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        draw();
      });
    });
    range.addEventListener('input', draw);
    window.addEventListener('pageshow', draw);
    /* Clipping depends on width, so a width change redraws and the
       scroll hint and tab stop stay true at the new width. */
    var lastW = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth !== lastW) { lastW = window.innerWidth; draw(); }
    });
    root.wtStep = function () {
      key = 'code';
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-k') === key ? 'true' : 'false'); });
      range.value = '30'; draw();
    };
    draw();
  })();
  