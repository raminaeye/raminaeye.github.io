
/* decLoop: one generate loop, three choosers. Chances for a support-chat reply.
   Switching chooser or a new draw restarts at the first token and first step.
   Beam mode draws the partial replies it keeps; pink marks the kept reply
   followed here, gray marks another kept reply, blue marks log chance bars, and
   green marks chance bars. Only appended tokens are drawn, never future ones. A period-ending
   token stands in for the hidden end token. */
(function () {
  var NEXT = {
    '^': [["I'm", .34], ['Sorry', .30], ['Let', .20], ['Thanks', .16]],
    "I'm": [['sorry', .6], ['checking', .4]],
    'Sorry': [['about', .5], ['for', .3], ['to', .2]],
    'Let': [['me', .9], ['us', .1]],
    'Thanks': [['for', .8], ['so', .2]],
    'sorry': [['about', .5], ['to', .3], ['for', .2]],
    'about': [['the', .6], ['that', .4]],
    'for': [['the', .6], ['your', .4]],
    'to': [['hear', 1]],
    'hear': [['that', .7], ['about', .3]],
    'checking': [['your', .6], ['on', .4]],
    'me': [['check', .6], ['look', .4]],
    'us': [['check', 1]],
    'so': [['much', 1]],
    'much': [['for', 1]],
    'check': [['your', .6], ['on', .4]],
    'look': [['into', .7], ['at', .3]],
    'into': [['your', .6], ['this', .4]],
    'at': [['your', .7], ['this', .3]],
    'on': [['your', .7], ['this', .3]],
    'the': [['delay.', .5], ['wait.', .3], ['trouble.', .2]],
    'that': [['.', .7], ['delay.', .3]],
    'your': [['order.', .6], ['package.', .4]],
    'this': [['now.', .5], ['today.', .5]]
  };
  function ended(t) { return /\.$/.test(t); }
  function cands(prev) { return NEXT[prev] || [['.', 1]]; }
  function greedy() { var r = [], prev = '^'; while (r.length < 8) { var c = cands(prev)[0][0]; r.push(c); if (ended(c)) break; prev = c; } return r; }
  /* Beam search with its kept partials recorded per length. A finished partial is set aside
     and stops growing; the reply returned is the best finished partial by total log chance. */
  function beamTrace(W) {
    var beams = [{ t: [], s: 0 }], done = [], keptByLen = [];
    for (var step = 0; step < 8 && beams.length; step++) {
      var nb = [];
      beams.forEach(function (b) { var prev = b.t.length ? b.t[b.t.length - 1] : '^'; cands(prev).forEach(function (c) { nb.push({ t: b.t.concat([c[0]]), s: b.s + Math.log(c[1]) }); }); });
      nb.sort(function (a, b) { return b.s - a.s; });
      beams = [];
      var kept = nb.slice(0, W).map(function (b) { return { t: b.t, s: b.s, fin: ended(b.t[b.t.length - 1]) }; });
      keptByLen.push(kept);
      kept.forEach(function (b) { if (b.fin) done.push(b); else beams.push(b); });
    }
    done.sort(function (a, b) { return b.s - a.s; });
    return { reply: done[0].t, keptByLen: keptByLen, done: done };
  }
  var rngState = 1;
  function rand() { rngState |= 0; rngState = rngState + 0x6D2B79F5 | 0; var t = Math.imul(rngState ^ rngState >>> 15, 1 | rngState); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function sample() { var r = [], prev = '^'; while (r.length < 8) { var cs = cands(prev), u = rand(), acc = 0, c = cs[cs.length - 1][0]; for (var i = 0; i < cs.length; i++) { acc += cs[i][1]; if (u < acc) { c = cs[i][0]; break; } } r.push(c); if (ended(c)) break; prev = c; } return r; }
  var root = document.getElementById('decLoop'); if (!root) return;
  var mode = 'sample', reply = sample(), pos = 0, st = 0, switchMsg = false, drawMsg = false, drawCount = 1;
  var G = greedy(), BT = beamTrace(3), B = BT.reply;
  var boxes = root.querySelectorAll('[data-st]');
  var rows = document.getElementById('dlRows'), plab = document.getElementById('dlPlab');
  var gl = document.getElementById('dlGreedyLine'), rl = document.getElementById('dlReplyLine'), note = document.getElementById('dlNote');
  var partials = document.getElementById('dlPartials');
  var read = document.getElementById('dlRead'), who = document.getElementById('dlWho'), legend = document.getElementById('dlLegend');
  var reroll = document.getElementById('dlReroll');
  var dotsBox = root.querySelector('.wt-dots'), prevB = root.querySelector('.wt-prev'), nextB = root.querySelector('.wt-next');
  var NAMES = ['The conversation so far goes in, reply included.', 'The model scores every token at the last position.', 'Softmax turns the scores into chances, order kept.', '', 'Appended. The loop returns to the conversation.'];
  var dots = [];
  for (var i = 0; i < 5; i++) (function (i) { var d = document.createElement('button'); d.type = 'button'; d.className = 'wt-dot'; d.textContent = String(i + 1); d.setAttribute('aria-label', 'Step ' + (i + 1)); d.addEventListener('click', function () { st = i; switchMsg = false; drawMsg = false; draw(); }); dotsBox.appendChild(d); dots.push(d); })(i);
  /* Only appended tokens are drawn; future tokens never show. The token just
     appended is highlighted. appended = how many tokens are in the conversation. */
  function chips(el, toks, appended, newIdx) {
    var keep = el.querySelector('.dl-who'); el.innerHTML = ''; el.appendChild(keep);
    if (!appended) { var e = document.createElement('span'); e.className = 'dl-empty'; e.textContent = 'nothing written yet'; el.appendChild(e); }
    toks.slice(0, appended).forEach(function (t, j) { if (t === '.' && el.lastChild && el.lastChild.className.indexOf('dl-chip') >= 0) { el.lastChild.textContent += '.'; if (j === newIdx) el.lastChild.className += ' dl-new'; return; } var s = document.createElement('span'); s.className = 'dl-chip' + (j === newIdx ? ' dl-new' : ''); s.textContent = t; el.appendChild(s); });
  }
  function isPrefix(a, b) { return a.length <= b.length && a.every(function (t, j) { return t === b[j]; }); }
  /* A period token is written attached to the word before it, never spaced. */
  function joinToks(toks) { return toks.join(' ').replace(/ \./g, '.'); }
  /* Before any token is kept the empty reply is not a kept reply yet, so it
     gets no ranked bar and no 0 to best scale. The blank rows keep the panel
     height, and the bar plus scale appear with the first kept token. */
  function drawEmptyPartials() {
    partials.innerHTML = '<p class="dl-plab2">kept replies</p>' +
      '<div class="dl-prow dl-win"><span class="dl-pt">(empty reply)</span><span class="dl-track"></span></div>' +
      '<div class="dl-prow"><span></span><span class="dl-scalebar"><span>&nbsp;</span></span></div>';
  }
  function drawPartials(path, appended) {
    if (mode !== 'beam') {
      if (!appended) { drawEmptyPartials(); return; }
      var prefix = joinToks(path.slice(0, appended));
      partials.innerHTML = '<p class="dl-plab2">kept replies, bar is total chance against best</p>' +
        '<div class="dl-prow dl-win"><span class="dl-pt"></span><span class="dl-track"><span class="dl-fill" style="width:100%"></span></span></div>' +
        '<div class="dl-prow"><span></span><span class="dl-scalebar"><span>0</span><span>best</span></span></div>';
      partials.querySelector('.dl-pt').textContent = prefix;
      return;
    }
    /* Before the chooser step the kept partials end at the previous token; at the
       chooser and append steps they include the token being chosen. At the final
       append the others have grown once more, so the finished replies that decide
       the return are shown instead. Bars are scaled to the best row shown, so
       rows compare within this panel; the label says so. */
    var deciding = (st === 4 && pos === B.length - 1);
    var len = st >= 3 ? pos + 1 : pos;
    if (!deciding && len === 0) { drawEmptyPartials(); return; }
    var kept = deciding ? BT.done.slice(0, 3) : (BT.keptByLen[len - 1] || []);
    var best = Math.max.apply(null, kept.map(function (b) { return b.s; }));
    var html = '<p class="dl-plab2">' + (deciding ?
      'finished, bar is total chance against best' :
      'kept replies, bar is total chance against best') + '</p>';
    kept.forEach(function (b) {
      var win = isPrefix(b.t, B);
      html += '<div class="dl-prow' + (win ? ' dl-win' : '') + '"><span class="dl-pt"></span><span class="dl-track"><span class="dl-fill" style="width:' + (Math.exp(b.s - best) * 100).toFixed(1) + '%"></span></span></div>';
    });
    html += '<div class="dl-prow"><span></span><span class="dl-scalebar"><span>0</span><span>best</span></span></div>';
    partials.innerHTML = html;
    var pts = partials.querySelectorAll('.dl-pt');
    kept.forEach(function (b, j) { pts[j].textContent = joinToks(b.t) + (b.fin && !deciding ? ' (done)' : ''); });
  }
  function plan() { return mode === 'greedy' ? G : mode === 'beam' ? B : reply; }
  function draw() {
    var path = plan();
    if (pos >= path.length) pos = path.length - 1;
    var prev = pos ? path[pos - 1] : '^', cs = cands(prev), pick = path[pos];
    for (var k = 0; k < boxes.length; k++) boxes[k].classList.toggle('dl-on', +boxes[k].getAttribute('data-st') === st);
    rows.innerHTML = '';
    var showBars = st >= 1;
    plab.textContent = st === 0 ? 'The prompt goes in. Nothing is scored yet.' : st === 1 ? (mode === 'beam' ? 'log chances after the reply followed here' : 'log chances for the next token after My order has not arrived') : mode === 'beam' ? (st === 2 ? 'chances after the reply followed here' : 'chances that grew the reply followed here') : 'chances for the next token';
    var dlScaleEl = document.getElementById('dlScale'); dlScaleEl.style.display = st === 0 ? 'none' : ''; dlScaleEl.innerHTML = st === 0 ? '' : st === 1 ? '<span>log chance -3</span><span>0, whole chance</span>' : '<span>0</span><span>whole chance</span>';
    if (!showBars) {
      var wait = document.createElement('p'); wait.className = 'dl-wait';
      wait.textContent = pos === 0 ?
        'The conversation is the prompt, My order has not arrived, with an empty reply. Every chooser starts from that same empty reply, and the next step scores the first token.' :
        'The reply so far goes back in with the prompt. The next step scores the token after ' + path[pos - 1] + '.';
      rows.appendChild(wait);
    }
    if (showBars) {
      cs.forEach(function (c) {
        var r = document.createElement('div'); r.className = 'dl-row' + (st >= 3 && c[0] === pick ? ' dl-pick' : '');
        var w = st === 1 ? 100 * (1 + Math.log(c[1]) / 3) : 100 * c[1];
        r.innerHTML = '<span class="dl-w"></span><span class="dl-track"><span class="dl-fill ' + (st === 1 ? 'dl-z' : 'dl-p') + '" style="width:' + Math.max(4, Math.min(100, w)).toFixed(1) + '%"></span></span>';
        r.querySelector('.dl-w').textContent = c[0]; rows.appendChild(r);
      });
    }
    var appended = st === 4 ? pos + 1 : pos;
    chips(rl, path, appended, st === 4 ? pos : -1);
    chips(gl, G, (st === 4 && pos === path.length - 1) ? G.length : appended, -1); gl.classList.toggle('dl-hide', mode === 'greedy');
    who.textContent = mode === 'greedy' ? 'greedy' : mode === 'beam' ? 'beam' : 'sample';
    reroll.disabled = mode !== 'sample';
    drawPartials(path, appended);
    var BOXES = ['text so far goes in', 'scores', 'softmax', 'chooser', 'append'];
    var decidingNow = (mode === 'beam' && st === 4 && pos === B.length - 1);
    /* Reply and token text can end in a period; strip it before embedding the
       text in an aria sentence so punctuation never doubles or breaks mid-list. */
    function ariaName(t) { return t === '.' ? 'a period' : t.replace(/\.$/, ''); }
    var barTxt = st === 0 ? 'No token bars yet, because nothing is scored at this step.' :
      'Token ' + (st === 1 ? 'log chance' : 'chance') + ' bars for ' + cs.map(function (c) { return ariaName(c[0]); }).join(', ') + (st >= 3 ? ', with ' + ariaName(pick) + ' outlined in pink as ' + (mode === 'beam' ? 'the token that grows the reply followed here.' : 'the token this chooser picks.') : ', with no token picked yet.');
    var greedyTxt = mode === 'greedy' ? 'The greedy reference row is hidden, because greedy is the chooser running.' :
      'Greedy so far row reads ' + ariaName(joinToks((st === 4 && pos === path.length - 1) ? G : G.slice(0, appended)) || 'nothing written yet') + '.';
    var replyTxt = who.textContent + ' reply row reads ' + ariaName(joinToks(path.slice(0, appended)) || 'nothing written yet') + '.';
    var keptRows = Array.prototype.slice.call(partials.querySelectorAll('.dl-prow .dl-pt')).map(function (el) {
      var done = / \(done\)$/.test(el.textContent);
      return ariaName(el.textContent.replace(/ \(done\)$/, '')) + (el.parentElement.classList.contains('dl-win') ? ' in pink, the reply followed here' + (decidingNow ? ', the reply beam returns' : done ? ', finished' : '') : ' in gray, another ' + (decidingNow || done ? 'finished' : 'kept') + ' reply');
    });
    root.querySelector('.dl-svg').setAttribute('aria-label',
      'The loop as five boxes, text so far goes in, scores, softmax, chooser, append, then back to the conversation. ' +
      'The ' + mode + ' chooser is running at token ' + (pos + 1) + ', step ' + (st + 1) + ' of 5, and the lit box is ' + BOXES[st] + '. ' +
      barTxt + ' ' + greedyTxt + ' ' + replyTxt + ' ' + (decidingNow ? 'Finished' : 'Kept') + ' reply rows are ' + keptRows.join('; ') + (partials.querySelector('.dl-fill') ? ', each bar its total chance against the best row shown.' : ', with no bar ranked yet because no token is kept.'));
    var hasGray = !!partials.querySelector('.dl-prow:not(.dl-win) .dl-pt');
    legend.innerHTML = '<span class="dl-key"><span class="dl-sw dl-sw-pink"></span>Pink is the followed reply' +
      (st >= 3 ? ' and its pick' : '') + '.</span>' +
      (st === 1 ? ' <span class="dl-key"><span class="dl-sw dl-sw-blue"></span>Blue shows log chances.</span>' : '') +
      (st >= 2 ? ' <span class="dl-key"><span class="dl-sw dl-sw-green"></span>Green shows chances.</span>' : '') +
      (hasGray ? ' <span class="dl-key"><span class="dl-sw dl-sw-gray"></span>Gray is another ' + (decidingNow ? 'finished' : 'kept') + ' reply.</span>' : '');
    var pinkReply = mode === 'beam' ? 'the reply followed here' : 'the reply being built';
    note.innerHTML = switchMsg ? 'Restarted at the first token, same empty reply for every chooser. No reply is kept yet, so no bar is ranked.' :
      st === 0 && pos === 0 ? (drawMsg ? 'New draw made (draw ' + drawCount + '). ' : '') + 'No reply is kept yet. The empty reply in pink gets its first token in the steps ahead, and its bar appears once a token is kept.' :
      st === 0 ? 'Pink is ' + pinkReply + ' so far. Nothing is scored at this step.' :
      st === 1 ? 'Blue bars are log chances, no length at minus 3 and full length at 0, the whole chance, and no token is picked yet. Pink is ' + pinkReply + ' so far.' :
      st === 2 ? 'Green bars are chances, no token picked yet. Pink is ' + pinkReply + ' so far.' + (mode === 'sample' ? ' Draws use only offered tokens.' : '') :
      decidingNow ? 'Gray replies ran one more token while pink waited, then finished lower. See <a href="beam-search.html#beamWalk">Beam Search, the walkthrough</a> for how beam keeps them.' :
      mode === 'beam' && st === 3 && pos === path.length - 1 ? 'Pink finishes on this token and then waits while the gray replies run one more token and finish. See <a href="beam-search.html#beamWalk">Beam Search, the walkthrough</a> for how beam keeps them.' :
      mode === 'beam' ? 'The token outlined in pink grows ' + pinkReply + '. Gray rows are other kept replies. See <a href="beam-search.html#beamWalk">Beam Search, the walkthrough</a> for how beam keeps them.' :
      mode === 'sample' ? 'The token outlined in pink is the drawn token, and pink is the reply it builds. Draws use only offered tokens.' :
      'The token outlined in pink is the token greedy picks, and pink is the reply it builds. Greedy needs no softmax.';
    var top = cs[0][0];
    var choose = mode === 'greedy' ? 'Greedy takes the longest bar, the largest score.' :
      mode === 'beam' ? (pos === 0 ? 'Beam keeps three starts, and the reply followed here starts on the shorter Sorry bar.' :
        pick === top ? 'The reply followed here grows by the longest bar.' : 'The reply followed here grows by a shorter bar.') :
      'Sampling draws with chance as the odds' + (pick === top ? '; this time the longest bar.' : '; this time not the longest bar.');
    var txt = st === 3 ? choose : NAMES[st];
    if (st === 2 && mode === 'greedy') txt = 'Softmax keeps the order, so greedy could skip it and read scores.';
    if (st === 4 && ended(pick)) txt = mode === 'beam' ? 'Pink waited while the others finished lower, so pink returns.' : 'A period stands in for the hidden end token, so the loop stops.';
    read.innerHTML = '<strong>Token ' + (pos + 1) + ', step ' + (st + 1) + ' of 5.</strong> ' + txt;
    dots.forEach(function (d, j) { d.classList.toggle('active', j === st); d.setAttribute('aria-pressed', j === st ? 'true' : 'false'); if (j === st) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    prevB.disabled = (st === 0 && pos === 0);
    nextB.disabled = (st === 4 && pos === path.length - 1);
    var prevLabel = prevB.disabled ? 'Start of reply, no previous step' : st === 0 ? 'Previous token, step 5 of 5' : 'Previous step';
    var nextLabel = nextB.disabled ? 'End of reply, no next step' : st === 4 ? 'Next token, step 1 of 5' : 'Next step';
    prevB.setAttribute('aria-label', prevLabel); prevB.title = prevLabel;
    nextB.setAttribute('aria-label', nextLabel); nextB.title = nextLabel;
  }
  prevB.addEventListener('click', function () { switchMsg = false; drawMsg = false; if (st > 0) st--; else if (pos > 0) { pos--; st = 4; } draw(); });
  nextB.addEventListener('click', function () { var path = plan(); switchMsg = false; drawMsg = false; if (st < 4) st++; else if (pos < path.length - 1) { pos++; st = 0; } draw(); });
  var segs = root.querySelectorAll('#dlMode button');
  for (var s = 0; s < segs.length; s++) segs[s].addEventListener('click', function () {
    if (mode === this.getAttribute('data-m')) return;
    mode = this.getAttribute('data-m');
    for (var t = 0; t < segs.length; t++) { segs[t].classList.toggle('active', segs[t] === this); segs[t].setAttribute('aria-pressed', segs[t] === this ? 'true' : 'false'); }
    /* Restart where the prefix is shared: first token, first step. */
    pos = 0; st = 1; switchMsg = true; drawMsg = false;
    draw();
  });
  reroll.addEventListener('click', function () {
    reply = sample(); drawCount++;
    switchMsg = false; drawMsg = true;
    /* Land back at the first token and step so the rerun is stepped through. */
    pos = 0; st = 1;
    draw();
  });
  for (var t = 0; t < segs.length; t++) segs[t].setAttribute('aria-pressed', segs[t].classList.contains('active') ? 'true' : 'false');
  /* Indexed by narration segment ordinal (the player's second
     wtStep argument), not by stage: stage 2 and stage 4 each span
     two segments, and the chooser switches between them. */
  root.wtStep = function (stage, ordinal) {
    var i = typeof ordinal === 'number' ? ordinal : stage;
    var table = [
      ['sample',0,0],['greedy',0,0],['greedy',0,1],['greedy',0,2],
      ['greedy',0,2],['greedy',0,3],['greedy',0,4],['greedy',4,4]
    ];
    var s = table[Math.max(0, Math.min(table.length - 1, i))];
    mode = s[0]; pos = s[1]; st = s[2]; switchMsg = false; drawMsg = false;
    for (var t = 0; t < segs.length; t++) {
      var on = segs[t].getAttribute('data-m') === mode;
      segs[t].classList.toggle('active', on);
      segs[t].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    draw();
  };
  /* Rest state starts at the scores step so the blue log chance bars the
     prose just named are on screen with zero interaction. Prev still
     reaches the prompt step, and chooser switches and new draws
     restart at this same scores step. */
  pos = 0; st = 1;
  draw();
})();
