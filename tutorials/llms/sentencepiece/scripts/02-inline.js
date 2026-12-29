
  /* Toy SentencePiece: normalize, escape spaces, split by fewest pieces over a toy vocabulary (a Unigram with equal piece probabilities), bytes or <unk> for uncovered characters. */
  var SP_VOCAB = (function () {
    var v = {}, i, next = 259; /* ids 0, 1, 2 stay for <unk>, <s>, </s>, and 3 to 258 for the byte pieces */
    var add = function (s) { v[s] = next++; };
    for (i = 32; i < 127; i++) add(String.fromCharCode(i));
    ['\u2581', '\u2581Good', '\u2581morning', '\u2581morn', 'ing', '\u2581cats', '\u2581return', '\u2581tokens', '\u2581token', 'izers', '\u2581I', '\u2581love', '\u2581foxes', '\u2581fox', 'es', '\u2581fi', 'le', '42',
     '\u2581\u6771\u4eac', '\u6771\u4eac', '\u306f', '\u6674\u308c', '\u3067\u3059', '\u3067', '\u3059'].forEach(add);
    delete v[' '];
    return v;
  })();
  var SP_SETS = {
    def: { norm: true, ws: true, bytes: false, digits: false, dummy: true, say: 'default: NFKC-style rules, extra spaces removed, dummy prefix on, byte fallback and digit splitting off' },
    llama: { norm: false, ws: false, bytes: true, digits: true, dummy: true, say: 'identity rules, runs of spaces kept, byte_fallback and split_digits on, dummy prefix on, as in Llama 2' },
    gemma: { norm: false, ws: false, bytes: true, digits: true, dummy: false, say: 'identity rules, runs of spaces kept, byte_fallback and split_digits on, dummy prefix off, as in Gemma' },
    ident: { norm: false, ws: true, bytes: false, digits: false, dummy: true, say: 'identity rules: no character rewriting; extra spaces still removed, dummy prefix on, byte fallback and digit splitting off' },
    exact: { norm: false, ws: false, bytes: true, digits: false, dummy: true, say: 'identity rules, runs of spaces kept, byte_fallback on, digit splitting off, dummy prefix on' }
  };
  function spNormalize(t, S) {
    if (S.norm) t = t.normalize('NFKC');
    if (S.ws) t = t.replace(/ +/g, ' ').replace(/^ | $/g, '');
    return t;
  }
  function spEscape(t, S) { return (S.dummy ? '\u2581' : '') + t.replace(/ /g, '\u2581'); }
  function spUtf8(ch) { return Array.prototype.map.call(unescape(encodeURIComponent(ch)), function (c) { return '<0x' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0') + '>'; }); }
  function spSplit(t, S) {
    var chars = Array.from(t), n = chars.length, best = [0], back = [null];
    for (var i = 1; i <= n; i++) { best.push(Infinity); back.push(null); }
    for (var e = 1; e <= n; e++) for (var s = Math.max(0, e - 12); s < e; s++) {
      var p = chars.slice(s, e).join(''), ok = SP_VOCAB[p] && !(S.digits && /\d\d/.test(p));
      var unk = !ok && e - s === 1;
      if ((ok || unk) && best[s] + (unk ? 50 : 1) < best[e]) { best[e] = best[s] + (unk ? 50 : 1); back[e] = { s: s, p: p, unk: unk }; }
    }
    var out = [], k = n;
    while (k > 0) { var b = back[k]; out.unshift(b); k = b.s; }
    var pieces = [];
    out.forEach(function (b) {
      if (!b.unk) pieces.push({ t: b.p, k: 'piece', src: b.p, id: SP_VOCAB[b.p] });
      else if (S.bytes) spUtf8(b.p).forEach(function (x, j, arr) { pieces.push({ t: x, k: 'byte', src: j === arr.length - 1 ? b.p : '', id: 3 + parseInt(x.slice(3, 5), 16) }); });
      else pieces.push({ t: '<unk>', k: 'unk', src: b.p, id: 0 });
    });
    return pieces;
  }
  function spDecode(pieces, S) {
    var s = pieces.map(function (p) { return p.k === 'unk' ? ' \u2047 ' : p.k === 'byte' ? p.src : p.t; }).join('');
    s = s.replace(/\u2581/g, ' ');
    return S.dummy ? s.replace(/^ /, '') : s;
  }
  /* Mark characters of b that are not matched in a by an LCS alignment. */
  function spDiff(a, b) {
    var A = Array.from(a), B = Array.from(b), m = A.length, n = B.length, L = [], i, j;
    for (i = 0; i <= m; i++) { L.push(new Array(n + 1).fill(0)); }
    for (i = m - 1; i >= 0; i--) for (j = n - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var keepA = new Array(m).fill(false), keepB = new Array(n).fill(false); i = 0; j = 0;
    while (i < m && j < n) { if (A[i] === B[j]) { keepA[i] = keepB[j] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return { A: A, B: B, keepA: keepA, keepB: keepB };
  }
  function spEsc(c) { return c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c; }
  function spPaint(chars, keep, cls) {
    return chars.map(function (c, i) {
      if (c === ' ') return '<span class="sp-sp' + (keep[i] ? '' : ' ' + cls) + '"> </span>';
      var t = spEsc(c); return keep[i] ? t : '<span class="' + cls + '">' + t + '</span>';
    }).join('');
  }
  /* Decoded line with an unknown marker: every space in the run touching
     the marker is an outlined slot, on both sides, so the slot count the
     verdict states can be read from the drawing. The marker itself is
     plain bold text with clear space around it, never covered by a slot. */
  function spPaintDecoded(chars, keep) {
    var slot = chars.map(function () { return false; });
    chars.forEach(function (c, i) {
      if (c !== '\u2047') return;
      for (var j = i - 1; j >= 0 && chars[j] === ' '; j--) slot[j] = true;
      for (var k = i + 1; k < chars.length && chars[k] === ' '; k++) slot[k] = true;
    });
    return chars.map(function (c, i) {
      if (slot[i]) return '<span class="sp-slot"> </span>';
      if (c === '\u2047') return '<span class="sp-unkmark">' + c + '</span>';
      if (c === ' ') return '<span class="sp-sp' + (keep[i] ? '' : ' sp-diff') + '"> </span>';
      var t = spEsc(c); return keep[i] ? t : '<span class="sp-diff">' + t + '</span>';
    }).join('');
  }
  function spCells(el, pieces) {
    el.innerHTML = '';
    pieces.forEach(function (p) { var c = document.createElement('span'); c.className = 'sp-c' + (p.k === 'byte' ? ' sp-byte' : p.k === 'unk' ? ' sp-unk' : ''); c.textContent = p.t; el.appendChild(c); });
  }

  /* spStep: one chat line, default settings, six steps. */
  (function () {
    var root = document.getElementById('spStep');
    if (!root) return;
    var RAW = '\uff27ood  morning, tokenizers', S = SP_SETS.def;
    var norm = spNormalize(RAW, S), esc = spEscape(norm, S), pieces = spSplit(esc, S), dec = spDecode(pieces, S);
    var body = document.getElementById('ssBody'), lab = document.getElementById('ssLab'), read = document.getElementById('ssRead');
    var count = document.getElementById('ssCount'), prev = document.getElementById('ssPrev'), next = document.getElementById('ssNext');
    var LAST = 5, step = 0;
    function code(s) { return '<span class="ex">' + s + '</span>'; }
    var D1 = spDiff(norm, RAW), D2 = spDiff(RAW, dec);
    var STEPS = [
      { lab: 'raw text', html: function () { return '<div class="sp-text">' + spPaint(D1.B, D1.keepB, 'sp-mark') + '</div>'; },
        read: 'The raw line has a full-width ' + code('\uff27') + ' and a double space, both marked.' },
      { lab: 'after normalize + space rule', html: function () { return '<div class="sp-text">' + spEsc(norm) + '</div>'; },
        read: 'Two stored switches act here. The NFKC-style character rule turns the full-width ' + code('\uff27') + ' into a plain <span class="nw">' + code('G') + ',</span> and the space rule, <span class="nw"><code>remove_extra_whitespaces</code>,</span> collapses the double space into one.' },
      { lab: 'dummy prefix + spaces become \u2581', html: function () { return '<div class="sp-text">' + esc + '</div>'; },
        read: 'Every space becomes <span class="nw">' + code('\u2581') + ',</span> and the dummy prefix adds one more mark at the start, so the first word looks like every other word.' },
      { lab: 'pieces', html: function () { var d = document.createElement('div'); d.className = 'sp-row'; spCells(d, pieces); return d.outerHTML; },
        read: 'The model splits the marked line into pieces from its vocabulary; ' + code('tokenizers') + ' splits into more than one piece. Every character here is covered, so nothing falls back in this run.' },
      { lab: 'ids', html: function () { return '<div class="sp-row">' + pieces.map(function (p) { return '<span class="sp-c sp-id">' + p.id + '</span>'; }).join('') + '</div>'; },
        read: 'Each piece becomes its id, its row number in the toy vocabulary, one id per piece in the same order. The ids are what the model reads.' },
      { lab: 'decoded', html: function () { return '<div class="sp-text">' + spPaint(D2.B, D2.keepB, 'sp-diff') + '</div>'; },
        read: 'Decoding joins the pieces, turns ' + code('\u2581') + ' back into spaces, and removes the one leading space from the dummy prefix. The result is the cleaned line: the outlined ' + code('G') + ' differs from the raw text, and the double space is gone.' }
    ];
    function show(st) {
      step = st;
      var S0 = STEPS[st];
      lab.textContent = S0.lab; body.innerHTML = S0.html(); read.innerHTML = S0.read;
      count.textContent = 'step ' + (st + 1) + ' of 6';
      prev.disabled = st === 0; next.disabled = st === LAST;
      if (window.siteMath && window.siteMath.typeset) window.siteMath.typeset(body);
    }
    root.wtStep = function (i) { show(Math.max(0, Math.min(LAST, i))); };
    prev.addEventListener('click', function () { if (step > 0) show(step - 1); });
    next.addEventListener('click', function () { if (step < LAST) show(step + 1); });
    show(0);
  })();

  /* spRoundTrip: text preset x settings preset. */
  (function () {
    var root = document.getElementById('spRoundTrip');
    if (!root) return;
    var TEXTS = {
      emoji: 'I love \ud83e\udd8a foxes',
      wide: '\uff27ood  morning, 42 cats',
      code: '    return tokens',
      ja: '\u6771\u4eac\u306f\u6674\u308c\u3067\u3059'
    };
    var tb = Array.prototype.slice.call(root.querySelectorAll('.rt-text button')), sb = Array.prototype.slice.call(root.querySelectorAll('.rt-set button'));
    var inEl = document.getElementById('rtIn'), pe = document.getElementById('rtPieces'), out = document.getElementById('rtOut'), read = document.getElementById('rtRead');
    var t = 'emoji', s = 'def', typed = document.getElementById('rtType');
    /* A tab stop only when a box clips its content, so the clipped
       part can be scrolled from the keyboard. */
    function markScroll() {
      [inEl, pe, out].forEach(function (x) {
        x.tabIndex = x.scrollHeight > x.clientHeight + 1 ? 0 : -1;
      });
    }
    function draw() {
      var S = SP_SETS[s], raw = t === 'typed' ? typed.value : TEXTS[t];
      if (t === 'typed' && !raw) {
        inEl.innerHTML = ''; pe.innerHTML = ''; out.innerHTML = '';
        read.textContent = 'Type a line and it splits against the toy vocabulary under these settings.';
        markScroll();
        return;
      }
      var norm = spNormalize(raw, S), pieces = spSplit(spEscape(norm, S), S), dec = spDecode(pieces, S);
      var D = spDiff(raw, dec);
      inEl.innerHTML = spPaint(D.A, D.keepA, 'sp-diff');
      spCells(pe, pieces);
      out.innerHTML = spPaintDecoded(D.B, D.keepB);
      var unk = pieces.some(function (p) { return p.k === 'unk'; });
      var bytes = pieces.some(function (p) { return p.k === 'byte'; });
      var literal = raw.indexOf('\u2581') >= 0;
      var msg;
      if (dec === raw) {
        var why = [];
        why.push(S.norm ? 'the character rules found no look-alike character to fold' : 'the character rules are off');
        why.push(S.ws ? 'the space rule found no run of spaces and no edge space to trim' : 'the space rule is off, so runs of spaces stay');
        why.push(bytes ? 'every uncovered character travels as bytes and is rebuilt' : 'every character is covered by the toy vocabulary');
        why.push(S.dummy ? 'the dummy prefix is removed again on decoding' : 'no dummy prefix is added or removed');
        if (S.digits) why.push('digit splitting changes the pieces only, never the decoded text');
        msg = 'The text comes back exactly for this line: ' + why.slice(0, -1).join(', ') + ', and ' + why[why.length - 1] + '.';
      } else if (unk) {
        var chars = Array.from(dec), before = [], after = [];
        chars.forEach(function (c, i) {
          if (c !== '\u2047') return;
          var b = 0, a = 0;
          while (i - b - 1 >= 0 && chars[i - b - 1] === ' ') b++;
          while (i + a + 1 < chars.length && chars[i + a + 1] === ' ') a++;
          before.push(b); after.push(a);
        });
        var sp = function (n) { return n + (n === 1 ? ' space' : ' spaces'); };
        var counts = before.length === 1
          ? 'Counting from the decoded line, where each outlined slot is one space, the marker has ' + sp(before[0]) + ' before it and ' + sp(after[0]) + ' after it.'
          : 'Counting from the decoded line, where each outlined slot is one space, the ' + before.length + ' markers have ' + sp(before.reduce(function (x, y) { return x + y; }, 0)) + ' before them in total and ' + sp(after.reduce(function (x, y) { return x + y; }, 0)) + ' after them in total, counting each marker separately.';
        msg = (before.length === 1
          ? 'The text comes back with the unknown marker \u2047 where a character became <span class="nw"><span class="ex">&lt;unk&gt;</span>.</span> ' + counts + ' That character is lost.'
          : 'The text comes back with ' + before.length + ' unknown markers \u2047 where ' + before.length + ' characters became <span class="nw"><span class="ex">&lt;unk&gt;</span>.</span> ' + counts + ' Those characters are lost.')
          + (literal ? ' A literal \u2581 in the input also decodes as a space.' : '');
      } else {
        var causes = [];
        if (S.norm && raw.normalize('NFKC') !== raw) causes.push('the character rules folded a look-alike character');
        if (S.ws && / {2,}|^ | $/.test(raw)) causes.push('the space rule collapsed or trimmed the spaces');
        if (literal) causes.push('a literal \u2581 in the input decodes as a space' + (s === 'exact' ? ', even under exact text' : ''));
        msg = 'The text comes back changed: the outlined characters differ from the input, because ' + (causes.length ? causes.join(' and ') : 'the stored switches rewrote it') + '.';
      }
      read.innerHTML = msg;
      markScroll();
    }
    function bind(list, set) {
      list.forEach(function (b) { b.addEventListener('click', function () { set(b); list.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); }); });
    }
    bind(tb, function (b) { t = b.getAttribute('data-t'); typed.value = ''; typed.classList.remove('rt-on'); });
    typed.addEventListener('input', function () {
      t = 'typed';
      typed.classList.toggle('rt-on', !!typed.value);
      tb.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      draw();
    });
    bind(sb, function (b) { s = b.getAttribute('data-s'); });
    /* Clipping depends on width, so a width change rechecks the tab stops. */
    var lastW = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth !== lastW) { lastW = window.innerWidth; markScroll(); }
    });
    root.wtStep = function () {
      t = 'emoji'; s = 'def'; typed.value = ''; typed.classList.remove('rt-on');
      tb.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-t') === t ? 'true' : 'false'); });
      sb.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-s') === s ? 'true' : 'false'); });
      draw();
    };
    draw();
  })();
  