
  (function () {
    var demo = document.getElementById('wordsDemo');
    if (!demo) return;
    var CLASSES = ['alt.atheism','comp.graphics','comp.os.ms-windows.misc','comp.sys.ibm.pc.hardware','comp.sys.mac.hardware','comp.windows.x','misc.forsale','rec.autos','rec.motorcycles','rec.sport.baseball','rec.sport.hockey','sci.crypt','sci.electronics','sci.med','sci.space','soc.religion.christian','talk.politics.guns','talk.politics.mideast','talk.politics.misc','talk.religion.misc'];
    var DOCS = [
      [0,"atheist arguments against intelligent design"],
      [0,"religion and science debate on the forum"],
      [0,"morality without god discussion thread"],
      [1,"rendering polygons with texture mapping"],
      [1,"ray tracing for shadows and reflections"],
      [1,"jpeg compression artifacts in scanned images"],
      [2,"windows registry driver installation problem"],
      [2,"reboot windows after updating display driver"],
      [2,"blue screen error during windows startup"],
      [3,"hard drive controller dma settings motherboard"],
      [3,"memory chips cache upgrade for the pc"],
      [3,"scsi controller conflicts with sound card"],
      [4,"macintosh monitor flicker on quadra display"],
      [4,"apple keyboard mouse adb bus issues"],
      [4,"powermac upgrade with nubus video card"],
      [5,"port applications to windows using motif and openwindows"],
      [5,"x emulator for sun workstations running openwindows"],
      [5,"windows manager configuration help with motif window manager"],
      [5,"need references for porting to sun openwindows platform"],
      [6,"selling used bicycle in good condition"],
      [6,"car for sale with low mileage"],
      [6,"furniture moving sale this weekend"],
      [7,"engine oil change and brake pads replacement"],
      [7,"car tires alignment for highway driving"],
      [7,"fuel injection problems in cold weather"],
      [8,"helmet and leather jacket for highway riding"],
      [8,"bike engine tune up before the rally"],
      [8,"harley exhaust pipes replacement advice"],
      [9,"pitcher threw a no hitter last night"],
      [9,"home run record for the season opener"],
      [9,"umpire called the runner safe at home"],
      [10,"goalie saved the penalty shot in overtime"],
      [10,"playoff game went to sudden death overtime"],
      [10,"hockey stick broke during the slap shot"],
      [11,"encryption key exchange with public keys"],
      [11,"des cipher strength against brute force"],
      [11,"digital signature verification with rsa"],
      [12,"oscilloscope probe for measuring circuit voltage"],
      [12,"soldering iron tips for surface mount boards"],
      [12,"transistor amplifier gain calculation"],
      [13,"patient symptoms include fever and fatigue"],
      [13,"doctor prescribed antibiotics for infection"],
      [13,"blood pressure medication side effects"],
      [14,"nasa launched the shuttle into orbit"],
      [14,"telescope images of the moon landing site"],
      [14,"astronaut spacewalk to repair the satellite"],
      [15,"bible study group meets on wednesday"],
      [15,"jesus teachings on forgiveness sermon"],
      [15,"church choir practice schedule"],
      [16,"gun control legislation debate in congress"],
      [16,"second amendment rights discussion"],
      [16,"rifle safety course registration open"],
      [17,"peace talks in the middle east"],
      [17,"israel and palestine negotiations update"],
      [17,"united nations resolution on the region"],
      [18,"election campaign debates on the economy"],
      [18,"congress voted on the new bill"],
      [18,"senator announced retirement plans"],
      [19,"church service schedule for sunday"],
      [19,"prayer meeting at the temple tonight"],
      [19,"religious freedom debate in schools"]
    ];
    var PLAY_WORDS = ['port','motif','emulator','sun','openwindows','applications','references','need','talent','hire','rewrite','information'];
    var LOGFLOOR = -50;

    function tokenize(s) {
      var m = s.toLowerCase().match(/\b\w\w+\b/g);
      return m ? m : [];
    }

    var C = CLASSES.length;
    var counts = [], Nc = [], docN = [], priors = [], V = 0;
    var seen = {};
    var ci, i;
    for (ci = 0; ci < C; ci++) { counts.push({}); Nc.push(0); docN.push(0); }
    DOCS.forEach(function (d) {
      var c = d[0], toks = tokenize(d[1]);
      docN[c]++; Nc[c] += toks.length;
      toks.forEach(function (w) {
        counts[c][w] = (counts[c][w] || 0) + 1;
        if (!seen[w]) { seen[w] = 1; V++; }
      });
    });
    var totalDocs = DOCS.length;
    for (ci = 0; ci < C; ci++) priors.push(docN[ci] / totalDocs);

    /* Rest state: the post already holds its first word, "port", so the
       bars show one class pulling away before anything is tapped. */
    var activeWords = ['port'];
    var lastAdded = 'port';
    var alpha = 0.1;

    function scoreAll(words, a) {
      var scores = [], zeroed = [];
      for (var c = 0; c < C; c++) {
        var s = Math.log(priors[c]);
        var z = false;
        for (i = 0; i < words.length; i++) {
          var cnt = counts[c][words[i]] || 0;
          var p = (cnt + a) / (Nc[c] + a * V);
          if (p <= 0) { s += LOGFLOOR; z = true; }
          else s += Math.log(p);
        }
        scores.push(s); zeroed.push(z);
      }
      return { scores: scores, zeroed: zeroed };
    }

    var rowsBox = document.getElementById('nbRows');
    rowsBox.innerHTML = CLASSES.map(function (name, idx) {
      return '<div class="gradbar-row nb-row">' +
        '<span class="glabel">' + name + '</span>' +
        '<div class="nb-col"><div class="gradbar-track"><div class="gradbar-fill" id="nbFill' + idx + '" style="background:var(--fig-blue)"></div>' +
        '<span class="nb-zero" id="nbZero' + idx + '"></span></div></div>' +
        '<span class="gradbar-val" id="nbVal' + idx + '"></span></div>';
    }).join('');

    var chipsBox = document.getElementById('nbChips');
    PLAY_WORDS.forEach(function (w) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'wordchip';
      b.textContent = w;
      b.setAttribute('data-word', w);
      b.setAttribute('aria-label', 'word ' + w);
      b.addEventListener('click', function () {
        stopPlay();
        var k = activeWords.indexOf(w);
        if (k >= 0) { activeWords.splice(k, 1); lastAdded = null; }
        else { activeWords.push(w); lastAdded = w; }
        render();
      });
      chipsBox.appendChild(b);
    });
    function renderChips() {
      var btns = chipsBox.children;
      for (var k = 0; k < btns.length; k++) {
        var w = btns[k].getAttribute('data-word');
        if (btns[k].classList) {
          btns[k].classList.toggle('on', activeWords.indexOf(w) >= 0);
          btns[k].setAttribute('aria-pressed', activeWords.indexOf(w) >= 0 ? 'true' : 'false');
          btns[k].classList.toggle('latest', w === lastAdded);
        }
      }
    }

    function render() {
      var r = scoreAll(activeWords, alpha);
      var rest = activeWords.length === 0;
      var best = -1, bestS = -Infinity, alive = 0, c;
      for (c = 0; c < C; c++) {
        if (!r.zeroed[c]) { alive++; if (r.scores[c] > bestS) { bestS = r.scores[c]; best = c; } }
      }
      /* log score lead: winner log score minus runner up log score. It keeps
         moving on every word after the winner probability rounds to 1.000. */
      var secondS = -Infinity;
      for (c = 0; c < C; c++) {
        if (!r.zeroed[c] && c !== best && r.scores[c] > secondS) secondS = r.scores[c];
      }
      var lead = (alive > 1 && isFinite(secondS)) ? (bestS - secondS) : null;
      var probs = [];
      for (c = 0; c < C; c++) probs.push(0);
      if (alive > 0) {
        var sum = 0;
        for (c = 0; c < C; c++) {
          if (!r.zeroed[c]) { probs[c] = Math.exp(r.scores[c] - bestS); sum += probs[c]; }
        }
        for (c = 0; c < C; c++) probs[c] /= sum;
      }
      for (c = 0; c < C; c++) {
        var fill = document.getElementById('nbFill' + c);
        var val = document.getElementById('nbVal' + c);
        var zr = document.getElementById('nbZero' + c);
        var w = Math.max(0, Math.min(100, probs[c] * 100));
        if (fill) {
          fill.style.width = w.toFixed(2) + '%';
          /* Rest state stays neutral: no winner color until words arrive. */
          fill.style.background = rest ? 'var(--fig-border)' : ((c === best) ? 'var(--fig-teal)' : 'var(--fig-blue)');
        }
        if (val) val.textContent = probs[c].toFixed(3);
        if (zr) zr.textContent = '';
      }
      var stats = document.getElementById('nbStats');
      if (stats) {
        var html;
        var zc = C - alive;
        if (rest) {
          html = 'no words on at alpha ' + alpha.toFixed(2) + ', so the bars are the priors, 4 of 61 posts for comp.windows.x and 3 of 61 for each other class, log score lead ' + lead.toFixed(2);
        } else if (alive === 0) {
          html = activeWords.length + ' words on at alpha ' + alpha.toFixed(2) + ', and all 20 classes are zeroed, so no class can win';
        } else {
          html = activeWords.length + (activeWords.length === 1 ? ' word' : ' words') + ' on at alpha ' + alpha.toFixed(2) + ', winner <strong style="color:var(--fig-teal)">' + CLASSES[best] + '</strong> with probability ' + probs[best].toFixed(3);
          html += (lead === null) ? ', the only class left standing' : ', log score lead ' + lead.toFixed(2);
          if (zc > 0) html += ', and ' + zc + ' of 20 classes zeroed';
        }
        stats.innerHTML = html;
      }
      var av = document.getElementById('nbAlphaVal');
      if (av) av.textContent = alpha.toFixed(2);
      var sl = document.getElementById('nbAlpha');
      if (sl) sl.setAttribute('aria-valuetext', 'alpha ' + alpha.toFixed(2) + (rest ? ', no words on, bars are the priors' : (alive === 0 ? ', all 20 classes zeroed' : ', winner ' + CLASSES[best] + ' with probability ' + probs[best].toFixed(3))));
      renderChips();
    }

    var playBtn = document.getElementById('nbPlay');
    var resetBtn = document.getElementById('nbReset');
    var alphaSlider = document.getElementById('nbAlpha');
    var playTimer = null, playIdx = 0, playing = false;
    function statsEl() { return document.getElementById('nbStats'); }
    function stopPlay(announceSettled) {
      var wasPlaying = playing;
      if (playTimer) { clearTimeout(playTimer); playTimer = null; }
      playing = false;
      var st = statsEl();
      if (st) st.setAttribute('aria-live', 'polite');
      if (playBtn) playBtn.textContent = 'Play';
      if (announceSettled && wasPlaying && st) {
        var settled = st.innerHTML;
        st.innerHTML = '';
        setTimeout(function () { if (!playing) st.innerHTML = settled; }, 60);
      }
    }
    function playTick() {
      if (playIdx >= PLAY_WORDS.length) { stopPlay(true); return; }
      activeWords.push(PLAY_WORDS[playIdx]);
      lastAdded = PLAY_WORDS[playIdx];
      playIdx++;
      render();
      /* each added word holds 2100 ms so the bars and readout can be read */
      playTimer = setTimeout(playTick, 2100);
    }
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        if (playTimer) { stopPlay(true); return; }
        playScrollEnsure(demo);
        activeWords = []; playIdx = 0; lastAdded = null;
        playing = true;
        var st0 = statsEl();
        if (st0) st0.setAttribute('aria-live', 'off');
        playBtn.textContent = 'Stop';
        playTick();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        stopPlay();
        activeWords = ['port'];
        lastAdded = 'port';
        alpha = 0.1;
        if (alphaSlider) alphaSlider.value = '0.1';

        render();
      });
    }
    if (alphaSlider) {
      alphaSlider.addEventListener('input', function () {
        stopPlay();
        alpha = parseFloat(alphaSlider.value);
        if (!isFinite(alpha)) alpha = 0.1;
        alpha = Math.max(0, Math.min(1, alpha));

        render();
      });
    }
    demo.wtStep = function (ordinal) {
      var o = Math.max(0, Math.min(PLAY_WORDS.length, Math.round(ordinal) || 0));
      stopPlay();
      activeWords = PLAY_WORDS.slice(0, o);
      lastAdded = o > 0 ? PLAY_WORDS[o - 1] : null;
      playIdx = o;
      alpha = 0.1;
      if (alphaSlider) alphaSlider.value = '0.1';
      render();
    };
    render();
    window.__nb = {
      CLASSES: CLASSES, DOCS: DOCS, PLAY_WORDS: PLAY_WORDS,
      tokenize: tokenize, scoreAll: scoreAll,
      counts: counts, Nc: Nc, V: V, priors: priors
    };
  })();
  
