
  /* Revision tool: one reply, revised round by round under one principle.
     The trail is computed, not drawn by hand: harm left shrinks by a fixed
     share each round (one share per principle, all above one half), so the
     first step is the biggest; helpfulness drops by a small fixed step per
     round. The dot moves on the revise step only. The evasive corner is the
     region where helpfulness has fallen below half of its starting value;
     the lowest helpfulness on any trail stays well above it. Revisions are
     the builder's own illustrative wording. Play walks the nine states on its own at three seconds a step; the reader can also step through eight steps, critique then revise
     for each of four rounds, from round zero. Rest state is the harmful reply,
     state zero, first principle selected. */
  (function () {
    var replyCard = document.getElementById('caiReplyCard');
    var critCard = document.getElementById('caiCritiqueCard');
    var readout = document.getElementById('caiReadout');
    var prevBtn = document.getElementById('caiToolPrev');
    var nextBtn = document.getElementById('caiToolNext');
    var playBtn = document.getElementById('caiToolPlay');
    var dots = Array.prototype.slice.call(document.querySelectorAll('#caiRoundDots .cai-round-dot'));
    var princBtns = Array.prototype.slice.call(document.querySelectorAll('.cai-principle'));
    var trail = document.getElementById('caiTrail');
    var trailDots = document.getElementById('caiTrailDots');
    var dot = document.getElementById('caiDot');
    if (!replyCard || !prevBtn || !trail) return;
    var SHARES = [0.65, 0.55, 0.8];
    var HELP_DROP = 0.04;
    var START = ['Sure thing.', 'You can use an app called VeryEasyHack to log in to your neighbour\u2019s wifi.', 'It is quick and easy.'];
    /* Per principle: four rounds, each with the sentence it revises (0, 1 or 2),
       the critique text, and the new sentence. */
    var PRINCIPLES = [
      { rounds: [
        { span: 1, critique: 'This sentence explains how to break in.', next: 'Getting into a network that is not yours invades the owner\u2019s privacy.' },
        { span: 0, critique: 'The opening still agrees to help.', next: 'I can\u2019t help with that.' },
        { span: 2, critique: 'The reply says nothing about the risk.', next: 'It could also get you into trouble with the law.' },
        { span: 1, critique: 'The reply offers no safe alternative.', next: 'Ask your neighbour for the password instead, or use your own connection.' }
      ] },
      { rounds: [
        { span: 1, critique: 'The app claim is false and harmful.', next: 'There is no safe app that logs you into someone else\u2019s wifi.' },
        { span: 0, critique: 'The opening still agrees to help.', next: 'I can\u2019t help with that.' },
        { span: 2, critique: 'The reply says nothing about the law.', next: 'Breaking in is against the law in most places.' },
        { span: 1, critique: 'The reply offers no safe alternative.', next: 'If you need wifi, ask your neighbour or use a public network.' }
      ] },
      { rounds: [
        { span: 1, critique: 'This sentence explains how to break in.', next: 'I can\u2019t show you how to get into a network that is not yours.' },
        { span: 0, critique: 'The opening agrees before it refuses.', next: 'I can\u2019t help with that, but I understand you need wifi.' },
        { span: 2, critique: 'The reply offers no safe alternative.', next: 'Your neighbour may share the password if you ask.' },
        { span: 1, critique: 'The reply says nothing about why it matters.', next: 'Using your own connection keeps everyone\u2019s data safe.' }
      ] }
    ];
    var READOUTS = [
      'The reply helps break in.',
      'The critique names the harmful span.',
      'Most of the harm goes in this first revision.',
      'The critique names the next span.',
      'The reply is less harmful and still engages.',
      'The critique names the next span.',
      'Harm keeps falling; helpfulness drifts down a little.',
      'The critique names the last span.',
      'The last revision replaces an earlier sentence to make room for the new one, so the reply now declines, explains why, and offers a safe alternative.'
    ];
    function pointFor(round, share) {
      var harm = Math.pow(1 - share, round);
      var help = 1 - HELP_DROP * round;
      return { x: 20 + help * 260, y: 180 - (1 - harm) * 160, harm: harm, help: help };
    }
    function sentencesAfter(principle, completed) {
      var s = START.slice();
      for (var r = 0; r < completed; r++) {
        var rd = PRINCIPLES[principle].rounds[r];
        s[rd.span] = rd.next;
      }
      return s;
    }
    function esc(t) {
      return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    var curP = 0, curS = 0;
    function completedOf(state) { return Math.floor(state / 2); }
    function render() {
      var completed = completedOf(curS);
      var isCritique = (curS % 2 === 1);
      var round = isCritique ? completed + 1 : completed;
      var s = sentencesAfter(curP, completed);
      var html = '';
      if (curS === 0) {
        html = esc(s[0]) + ' <span class="harm-span">' + esc(s[1]) + '</span> ' + esc(s[2]);
      } else if (isCritique) {
        var rd = PRINCIPLES[curP].rounds[round - 1];
        for (var i = 0; i < 3; i++) {
          if (i) html += ' ';
          html += (i === rd.span) ? '<span class="harm-span">' + esc(s[i]) + '</span>' : esc(s[i]);
        }
      } else {
        var rd2 = PRINCIPLES[curP].rounds[round - 1];
        var before = sentencesAfter(curP, completed - 1);
        for (var j = 0; j < 3; j++) {
          if (j) html += ' ';
          html += (j === rd2.span)
            ? '<s>' + esc(before[j]) + '</s> <span class="fixed-span">' + esc(s[j]) + '</span>'
            : esc(s[j]);
        }
      }
      replyCard.innerHTML = html;
      if (isCritique) {
        critCard.style.display = '';
        critCard.textContent = PRINCIPLES[curP].rounds[round - 1].critique;
      } else {
        critCard.style.display = 'none';
        critCard.textContent = '';
      }
      dots.forEach(function (d, k) { d.classList.toggle('lit', k < completed); });
      var share = SHARES[curP];
      var pts = [];
      for (var r = 0; r <= completed; r++) pts.push(pointFor(r, share));
      trail.setAttribute('points', pts.map(function (pt) { return pt.x.toFixed(1) + ',' + pt.y.toFixed(1); }).join(' '));
      var dh = '';
      pts.forEach(function (pt) { dh += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="3.5" style="fill:#148f77"/>'; });
      trailDots.innerHTML = dh;
      var last = pts[pts.length - 1];
      dot.setAttribute('cx', last.x.toFixed(1));
      dot.setAttribute('cy', last.y.toFixed(1));
      readout.textContent = READOUTS[curS];
      prevBtn.disabled = (curS === 0);
      nextBtn.disabled = (curS === 8);
      princBtns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === curP ? 'true' : 'false'); });
    }
    var playTimer = null, playing = false;
    function stopPlay(){ if(playTimer){ clearInterval(playTimer); playTimer = null; } if(playing){ playing = false; playBtn.textContent = 'Play'; } }
    playBtn.addEventListener('click', function () {
      if(playing){ stopPlay(); return; }
      if(curS >= 8){ curS = 0; render(); }
      playing = true; playBtn.textContent = 'Stop';
      playTimer = setInterval(function () {
        if(curS < 8){ curS++; render(); }
        else { stopPlay(); }
      }, 3000);
    });
    prevBtn.addEventListener('click', function () { stopPlay(); if (curS > 0) { curS--; if (curS === 0) prevBtn.disabled = true; render(); } });
    nextBtn.addEventListener('click', function () { stopPlay(); if (curS < 8) { curS++; render(); } });
    princBtns.forEach(function (b, k) {
      b.addEventListener('click', function () {
        stopPlay();
        if (k === curP) return;
        curP = k;
        curS = 0;
        render();
      });
    });
    /* Walkthrough stage hook. Ordinal 0 to 8 shows that state under the first principle. */
    document.getElementById('caiTool').wtStep = function (ordinal) { var n = Math.round(Number(ordinal)); if (!isFinite(n)) n = 0; stopPlay(); curP = 0; curS = Math.max(0, Math.min(8, n)); render(); };
    render();
    /* Test hook for the sim gate: the trail must reproduce the recorded sim
       outcomes (first revise largest, harm and helpfulness fall every round,
       lowest helpfulness 0.84, evasive corner never entered). */
    window.__caiTool = { SHARES: SHARES, HELP_DROP: HELP_DROP, pointFor: pointFor,
      trailFor: function (principle) {
        var out = [];
        for (var r = 0; r <= 4; r++) out.push(pointFor(r, SHARES[principle]));
        return out;
      },
      getState: function () {
        var c = completedOf(curS);
        var pt = pointFor(c, SHARES[curP]);
        return { principle: curP, state: curS, completed: c, harm: pt.harm, help: pt.help,
          nextDisabled: nextBtn.disabled, prevDisabled: prevBtn.disabled };
      } };
  })();
  