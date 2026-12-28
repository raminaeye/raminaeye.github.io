
  /* wpStep: bert-base-uncased split of antidisestablishmentarianism (carried from the old page), one piece per step, then an [UNK] case. */
  (function () {
    var root = document.getElementById('wpStep');
    if (!root) return;
    var WORD = 'antidisestablishmentarianism';
    var PIECES = ['anti', '##dis', '##est', '##ab', '##lish', '##ment', '##arian', '##ism'];
    var wordEl = document.getElementById('wsWord'), outEl = document.getElementById('wsOut'), read = document.getElementById('wsRead');
    var count = document.getElementById('wsCount'), prev = document.getElementById('wsPrev'), next = document.getElementById('wsNext');
    var LAST = PIECES.length + 1, step = 0;
    var starts = [0]; PIECES.forEach(function (p) { starts.push(starts[starts.length - 1] + p.replace(/^##/, '').length); });
    function code(s) { return '<code>' + s + '</code>'; }
    function codep(s, p) { return '<span class="nw"><code class="cp-r">' + s + '</code>' + p + '</span>'; }
    function render(word, doneTo, tryFrom, tryTo, cur, bad) {
      wordEl.innerHTML = '';
      for (var i = 0; i < word.length; i++) {
        var sp = document.createElement('span'); sp.textContent = word[i];
        if (i < doneTo) sp.className = 'ws-done';
        if (i >= tryFrom && i < tryTo) sp.className = bad ? 'ws-bad' : 'ws-try';
        if (i === cur) sp.className += ' ws-cur';
        wordEl.appendChild(sp);
      }
    }
    function chips(list, last, unk) {
      outEl.innerHTML = '';
      if (!list.length) { var none = document.createElement('span'); none.className = 'ws-none'; none.textContent = 'no pieces yet'; outEl.appendChild(none); }
      list.forEach(function (p, i) { var c = document.createElement('span'); c.textContent = p; if (unk) c.className = 'ws-unk'; else if (i === last) c.className = 'ws-new'; outEl.appendChild(c); });
    }
    var TEXT = [];
    TEXT.push('The cursor sits at the start of the word. The search begins with the whole word and shrinks it from the right until the vocabulary has a match.');
    PIECES.forEach(function (p, k) {
      var bare = p.replace(/^##/, '');
      TEXT.push((k === 0 ? 'The search shrinks the word from the right until the vocabulary has it. ' : 'From the cursor, the longest ' + code('##') + ' entry that matches is ') +
        (k === 0 ? code(p) + ' is the longest start of the word in the vocabulary, so it becomes the first piece.' : codep(p, '.') + ' It covers ' + codep(bare, '.')) +
        (k === PIECES.length - 1 ? ' The cursor reaches the end: eight pieces.' : ''));
    });
    TEXT.push('Another word, with a character the vocabulary lacks. ' + code('go') + ' matches, but no ' + code('##') + ' entry matches the next character, so the search fails and the whole word becomes ' + codep('[UNK]', ',') + ' not just that character.');
    function show(st) {
      step = st;
      if (st === LAST) {
        var w = 'go\u2766';
        render(w, 0, 2, 3, 2, true);
        chips(['[UNK]'], 0, true);
      } else if (st === 0) {
        render(WORD, 0, 0, WORD.length, 0, false);
        chips([], -1, false);
      } else {
        var a = starts[st - 1], b = starts[st];
        render(WORD, a, a, b, b < WORD.length ? b : -1, false);
        chips(PIECES.slice(0, st), st - 1, false);
      }
      outEl.setAttribute('aria-label', st === LAST ? 'pieces so far, the whole word is [UNK]' : st === 0 ? 'pieces so far, none yet' : 'pieces so far, ' + PIECES.slice(0, st).join(', '));
      read.innerHTML = TEXT[st];
      count.textContent = st === 0 ? 'start' : st === LAST ? 'unknown character' : 'piece ' + st + ' of ' + PIECES.length;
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

  /* wpRace: both rules over the same ##-marked units; ties go to the pair counted first. */
  (function () {
    var root = document.getElementById('wpRace');
    if (!root) return;
    var PRESETS = {
      readme: 'BERT is a method of pre-training language representations, meaning that we train a general-purpose "language understanding" model on a large text corpus (like Wikipedia), and then use that model for downstream NLP tasks that we care about (like question answering).',
      idents: 'validate_case_matches_checkpoint convert_to_unicode printable_text load_vocab convert_by_vocab convert_tokens_to_ids convert_ids_to_tokens whitespace_tokenize basic_tokenizer wordpiece_tokenizer split_tokens orig_tokens output_tokens sub_tokens max_input_chars_per_word do_lower_case init_checkpoint inv_vocab cur_substr start_new_word'
    };
    var MAXM = 24, TOP = 5, SHOW = 10;
    var range = document.getElementById('wrM'), minus = document.getElementById('wrMinus'), plus = document.getElementById('wrPlus');
    var read = document.getElementById('wrRead'), cap = document.getElementById('wrCap'), btns = Array.prototype.slice.call(root.querySelectorAll('.wr-presets button'));
    var runs = {};
    function words(text) {
      var c = {}, order = [];
      text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).forEach(function (w) { if (!(w in c)) { c[w] = 0; order.push(w); } c[w]++; });
      return order.map(function (w) { return { t: w.split('').map(function (ch, i) { return i ? '##' + ch : ch; }), f: c[w] }; });
    }
    function join(a, b) { return a + b.replace(/^##/, ''); }
    function train(text, rule) {
      var ws = words(text), hist = [];
      for (var m = 0; m < MAXM; m++) {
        var pc = {}, order = [], uc = {};
        ws.forEach(function (w) {
          w.t.forEach(function (u) { uc[u] = (uc[u] || 0) + w.f; });
          for (var i = 0; i + 1 < w.t.length; i++) { var k = w.t[i] + ' ' + w.t[i + 1]; if (!(k in pc)) { pc[k] = 0; order.push(k); } pc[k] += w.f; }
        });
        if (!order.length) break;
        var sc = {}; order.forEach(function (k) { var p = k.split(' '); sc[k] = rule === 'bpe' ? pc[k] : pc[k] / (uc[p[0]] * uc[p[1]]); });
        var ranked = order.slice().sort(function (a, b) { return sc[b] - sc[a] || order.indexOf(a) - order.indexOf(b); });
        var top = ranked.slice(0, TOP).map(function (k) { return { k: k, v: sc[k] }; });
        var p = ranked[0].split(' ');
        hist.push({ top: top, a: p[0], b: p[1], made: join(p[0], p[1]) });
        ws = ws.map(function (w) { var o = []; for (var i = 0; i < w.t.length; i++) { if (i + 1 < w.t.length && w.t[i] === p[0] && w.t[i + 1] === p[1]) { o.push(join(p[0], p[1])); i++; } else o.push(w.t[i]); } return { t: o, f: w.f }; });
      }
      var mx = 0; hist.forEach(function (h) { mx = Math.max(mx, h.top[0].v); });
      hist.forEach(function (h) { h.top.forEach(function (c) { c.v /= mx; }); });
      return hist;
    }
    function bars(el, step, name) {
      el.innerHTML = '';
      el.setAttribute('aria-label', name + ' top five pairs, ranked. ' + step.top.map(function (c, i) { return (i + 1) + ', ' + c.k + (i === 0 ? ', the winner' : ''); }).join('. ') + '.');
      step.top.forEach(function (c, i) {
        var row = document.createElement('div'); row.className = 'wr-row' + (i === 0 ? ' wr-win' : '');
        var l = document.createElement('span'); l.className = 'wr-pair'; l.textContent = c.k;
        var tr = document.createElement('span'); tr.className = 'wr-track';
        var f = document.createElement('span'); f.className = 'wr-fill'; f.style.width = (100 * c.v).toFixed(1) + '%';
        tr.appendChild(f); row.appendChild(l); row.appendChild(tr); el.appendChild(row);
      });
    }
    function learned(el, hist, m, other, name) {
      el.innerHTML = '';
      var mine = hist.slice(0, m).map(function (h) { return h.made; });
      var theirs = other.slice(0, m).map(function (h) { return h.made; });
      var shown = mine.reverse().slice(0, SHOW);
      el.setAttribute('aria-label', 'latest pieces ' + name + ' has added, latest ' + shown.length + ' of ' + m + ', newest first. ' + shown.map(function (p) { return p + (theirs.indexOf(p) < 0 ? ', purple outline, the other block has not added it' : ''); }).join(', ') + '.');
      shown.forEach(function (p) { var s = document.createElement('span'); s.textContent = p; if (theirs.indexOf(p) < 0) s.className = 'wr-diff'; el.appendChild(s); });
    }
    var cur = 'readme';
    function code(s) { return '<code>' + s + '</code>'; }
    function codep(s, p) { return '<span class="nw"><code class="cp-r">' + s + '</code>' + p + '</span>'; }
    function draw() {
      var R = runs[cur], m = Math.min(+range.value, R.bpe.length, R.wp.length);
      range.max = Math.min(MAXM, R.bpe.length, R.wp.length);
      bars(document.getElementById('wrBarsB'), R.bpe[m - 1], 'BPE');
      bars(document.getElementById('wrBarsW'), R.wp[m - 1], 'WordPiece');
      learned(document.getElementById('wrLearnB'), R.bpe, m, R.wp, 'BPE');
      learned(document.getElementById('wrLearnW'), R.wp, m, R.bpe, 'WordPiece');
      var b = R.bpe[m - 1], w = R.wp[m - 1];
      var bTie = b.top.length > 1 && Math.abs(b.top[0].v - b.top[1].v) < 1e-12;
      var wTie = w.top.length > 1 && Math.abs(w.top[0].v - w.top[1].v) < 1e-12;
      read.innerHTML = 'Merge ' + m + '. BPE joins ' + codep(b.a + ' ' + b.b, ',') + (bTie ? ' tied for the most frequent pair, and the tie goes to the pair seen first' : ' the most frequent pair') + '; WordPiece joins ' + codep(w.a + ' ' + w.b, ',') + (wTie ? ' tied for the highest score, and the tie goes to the pair seen first.' : ' the pair with the highest score for how common its parts are.');
      cap.textContent = 'Chips show the latest ' + Math.min(SHOW, m) + ' of ' + m + ' per block, newest first. A purple outline marks a piece the other block has not added.';
      range.setAttribute('aria-valuetext', 'merge ' + m + '. BPE joins ' + b.made + ', WordPiece joins ' + w.made);
      minus.disabled = m <= 1; plus.disabled = m >= +range.max;
    }
    Object.keys(PRESETS).forEach(function (k) { runs[k] = { bpe: train(PRESETS[k], 'bpe'), wp: train(PRESETS[k], 'wp') }; });
    btns.forEach(function (bt) { bt.addEventListener('click', function () { cur = bt.getAttribute('data-p'); btns.forEach(function (x) { x.setAttribute('aria-pressed', x === bt ? 'true' : 'false'); }); draw(); }); });
    range.addEventListener('input', draw);
    minus.addEventListener('click', function () { range.value = Math.max(1, +range.value - 1); draw(); });
    plus.addEventListener('click', function () { range.value = Math.min(+range.max, +range.value + 1); draw(); });
    draw();
    root.wtStep = function () {
      cur = 'readme';
      btns.forEach(function (bt) { bt.setAttribute('aria-pressed', bt.getAttribute('data-p') === cur ? 'true' : 'false'); });
      range.value = '4'; draw();
    };
  })();
  