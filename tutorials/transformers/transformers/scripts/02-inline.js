
  (function() {
    var TOK = ["the", "cat", "sat"];
    /* Illustrative values picked to show the pattern, not a real trained run. */
    var WORD = { the: [12, 30, 16, 36, 10, 24, 32, 14],
                 cat: [34, 14, 38, 12, 32, 18, 10, 28],
                 sat: [16, 34, 12, 28, 36, 10, 24, 32] };
    var POS  = { the: [26, 22, 18, 14, 14, 18, 22, 26],
                 cat: [22, 18, 14, 12, 12, 14, 18, 22],
                 sat: [18, 14, 12, 10, 10, 12, 14, 18] };
    var COMB = { the: [38, 52, 34, 50, 24, 42, 54, 40],
                 cat: [56, 32, 52, 24, 44, 32, 28, 50],
                 sat: [34, 48, 24, 38, 46, 22, 38, 50] };
    var SCORES  = { the: [3.0, 1.0, 0.5], cat: [1.0, 3.2, 2.0], sat: [1.2, 3.6, 2.4] };
    var WEIGHTS = { the: [0.82, 0.11, 0.07], cat: [0.08, 0.71, 0.21], sat: [0.07, 0.72, 0.21] };
    var BLEND = { rebuilt: [50, 37, 45, 29, 43, 31, 32, 49] };  /* the three value strips scaled by sat's weights, summed over COMB, rounded */

    var OUTCOMES = [
      "Each token adds a position pattern to its word vector, then makes a query, a key and a value.",
      "Each cell is one query-key dot product; \"sat\" matches \"cat\" most.",
      "Softmax turns scores into weights; each row sums to 1, and \"sat\" puts most on \"cat\".",
      "Each value is scaled by its weight and the three are added, so \"sat\"'s output is mostly \"cat\"'s value."
    ];

    /* On a phone the scene stacks in the compact geometry from the
       max-width:480px CSS block, and the strip bars scale down with it.
       SCALE is 1 everywhere else, so desktop rendering is unchanged. */
    var SCALE = 1;
    function phoneScale() {
      return window.matchMedia('(max-width: 480px)').matches ? 0.47 : 1;
    }

    function strip(vals, cls) {
      var h = '<span class="al-strip" aria-hidden="true">';
      for (var i = 0; i < vals.length; i++) {
        h += '<span class="al-bar' + (cls ? ' ' + cls : '') + '" style="height:' + Math.max(2, Math.round(vals[i] * SCALE)) + 'px"></span>';
      }
      return h + '</span>';
    }

    function flatStrip(n) {
      var h = '<span class="al-strip" aria-hidden="true">';
      for ( var i = 0; i < n; i++) {
        h += '<span class="al-bar al-pre" style="height:' + Math.round(24 * SCALE) + 'px"></span>';
      }
      return h + '</span>';
    }

    function regionTokens() {
      var h = "";
      TOK.forEach(function(t) {
        var follow = (t === "sat");
        h += '<div class="al-row' + (follow ? ' follow' : '') + '">' +
          '<span class="al-token">"' + t + '"</span>' +
          strip(WORD[t], "") +
          '<span class="al-op">+</span>' +
          strip(POS[t], "pos") +
          '<span class="al-op">&rarr;</span>' +
          strip(COMB[t], "mix") +
          (follow ? '<span class="al-follow">token we follow</span>' : '') +
          '</div>';
      });
      h += '<p class="al-legend"><span class="sw word"></span>word vector&ensp;<span class="sw pos"></span>position pattern&ensp;<span class="sw mix"></span>word vector + position</p>';
      return h;
    }

    /* Gradual reveal: each region's answer encoding stays neutral until
       its own step runs. Scores shade only from step 2, weight fills only
       from step 3, the rebuilt blend strip only from step 4. */
    function regionScores(revealed) {
      var min = 0.5, max = 3.6, span = max - min;
      var h = '<table class="al-grid" aria-label="Attention score grid">' +
        '<tr><th></th><th class="al-kh">"the"</th><th class="al-kh">"cat"</th><th class="al-kh">"sat"</th></tr>';
      TOK.forEach(function(q) {
        h += '<tr class="' + (q === "sat" ? "follow" : "") + '"><th class="rowhead al-qh">"' + q + '"</th>';
        TOK.forEach(function(k, ki) {
          if (revealed) {
            var v = SCORES[q][TOK.indexOf(k)];
            var a = 0.06 + 0.9 * (v - min) / span;
            h += '<td' + (q === "sat" ? ' class="al-seq" style="animation-delay:' + (ki * 900) + 'ms;' : ' style="') + 'background: rgba(44,62,80,' + a.toFixed(2) + ')"></td>';
          } else {
            h += '<td style="background: #eef1f4"></td>';
          }
        });
        h += '</tr>';
      });
      h += '</table><p class="al-note">Rows are queries, columns are keys. Darker cells are stronger matches.</p>';
      return h;
    }

    function regionWeights(revealed) {
      var h = '<table class="al-grid" aria-label="Attention weight grid">' +
        '<tr><th></th><th class="al-kh">"the"</th><th class="al-kh">"cat"</th><th class="al-kh">"sat"</th></tr>';
      TOK.forEach(function(q) {
        h += '<tr class="' + (q === "sat" ? "follow" : "") + '"><th class="rowhead al-qh">"' + q + '"</th>';
        TOK.forEach(function(k) {
          var v = revealed ? WEIGHTS[q][TOK.indexOf(k)] : 0;
          h += '<td><span class="al-wtrack"><span class="al-wfill" style="width:' + Math.round(v * 100) + '%"></span></span></td>';
        });
        h += '</tr>';
      });
      return h + '</table>';
    }

    function regionBlend(step) {
      var revealed = step >= 3, weighed = step >= 2;
      /* The three value strips, each scaled by "sat"'s weight on it, add up
         to the rebuilt strip. */
      var w = WEIGHTS.sat, src = '';
      TOK.forEach(function(t, i) {
        var scaled = COMB[t].map(function(v) { return v * w[i]; });
        src += '<div class="al-src">' +
          '<span class="al-srclbl">"' + t + '"</span>' +
          (revealed ? strip(scaled, "val") : flatStrip(scaled.length)) +
          '<span class="al-srcw">&#215; ' + (weighed ? 'weight' : '?') + '</span>' +
          (i < TOK.length - 1 ? '<span class="al-op">+</span>' : '') +
          '</div>';
      });
      return '<div class="al-flow">' +
        '<div class="al-srcs">' + src + '</div>' +
        '<span class="al-arrow thick" aria-hidden="true">&rarr;</span>' +
        '<div class="al-fnode">' + (revealed ? strip(BLEND.rebuilt, "out") : flatStrip(BLEND.rebuilt.length)) + '<div class="al-flabel">"sat", output</div></div>' +
        '</div>';
    }

    var REGION_IDS = ['alRegTokens', 'alRegScores', 'alRegWeights', 'alRegBlend'];
    var EQMAP = [
      {lines:[0], terms:['X','Q','K','V']},
      {lines:[1], terms:['S','Q','K']},
      {lines:[2], terms:['A','S']},
      {lines:[3], terms:['out','A','V']}
    ];

    /* The scene rebuilds on every step: regions before their step render
       in the neutral pre-reveal state, the current region is lit, later
       regions stay drawn but dimmed. Nothing is ever display:none. */
    function sceneHTML(step) {
      return '<div class="al-scene">' +
        '<div class="al-region" id="alRegTokens" data-eqk="X Q K V"><p class="al-region-title">token strips</p>' + regionTokens() + '</div>' +
        '<div class="al-region" id="alRegScores" data-eqk="S Q K"><p class="al-region-title">score grid</p>' + regionScores(step >= 1) + '</div>' +
        '<div class="al-region" id="alRegWeights" data-eqk="A S"><p class="al-region-title">weight bars</p>' + regionWeights(step >= 2) + '</div>' +
        '<div class="al-region" id="alRegBlend" data-eqk="out A V"><p class="al-region-title">weighted sum</p>' + regionBlend(step) + '</div>' +
        '</div>';
    }

        function syncEq(cardId, lines, terms){
          var card = document.getElementById(cardId);
          if(!card) return;
          lines = lines || []; terms = terms || [];
          var stepped = lines.length > 0;
          card.classList.toggle('eq-stepped', stepped);
          var ls = card.querySelectorAll('.eq-line');
          for(var i = 0; i < ls.length; i++){
            var li = parseInt(ls[i].getAttribute('data-eqline'), 10);
            ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(li) >= 0);
          }
          var ws = card.querySelectorAll('.eq-why, .eq-why-part');
          for(var i = 0; i < ws.length; i++){
            var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
            ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
          }
          var items = card.querySelectorAll('.eq-item');
          for(var i = 0; i < items.length; i++){
            var show = !stepped;
            if(stepped){
              var dt = items[i].getAttribute('data-terms');
              var dl = items[i].getAttribute('data-lines');
              if(dt){
                var itemTerms = dt.split(',');
                show = terms.some(function(t){ return itemTerms.indexOf(t) >= 0; });
              } else if(dl){
                var itemLines = dl.split(',').map(function(x){ return parseInt(x, 10); });
                show = lines.some(function(l){ return itemLines.indexOf(l) >= 0; });
              } else { show = true; }
            }
            items[i].classList.toggle('eq-active', show);
          }
          var ts = card.querySelectorAll('.eqt');
          for(var j = 0; j < ts.length; j++)
          {
            /* KaTeX puts htmlData on an inner span, so read the key there */
            var kEl = ts[j].hasAttribute('data-k') ? ts[j] : ts[j].querySelector('[data-k]');
            ts[j].classList.toggle('eqt-active',
              !!kEl && terms.indexOf(kEl.getAttribute('data-k')) >= 0);
          }
        }

    var cur = 0;
    var canvas = document.getElementById("attnLayerCanvas");
    var outcome = document.getElementById("attnLayerOutcome");
    var prevBtn = document.getElementById("attnLayerPrev");
    var nextBtn = document.getElementById("attnLayerNext");
    var dots = document.querySelectorAll('#attnLayer .dot');

    function renderScene() {
      canvas.innerHTML = sceneHTML(cur);
      canvas.setAttribute('data-scene', '1');
      for (var r = 0; r < REGION_IDS.length; r++) {
        document.getElementById(REGION_IDS[r]).classList.toggle('eq-dim', r !== cur);
      }
    }

    function go(n) {
      cur = Math.max(0, Math.min(3, n));
      renderScene();
      outcome.innerHTML = OUTCOMES[cur];
      prevBtn.disabled = (cur === 0);
      nextBtn.disabled = (cur === 3);
      for (var i = 0; i < dots.length; i++) {
        dots[i].classList.toggle("active", i === cur);
      }
      syncEq('attnLayerEq', EQMAP[cur].lines, EQMAP[cur].terms);
    }
    prevBtn.addEventListener("click", function() { go(cur - 1); });
    nextBtn.addEventListener("click", function() { go(cur + 1); });
    for (var d = 0; d < dots.length; d++) {
      (function(i) { dots[i].addEventListener("click", function() { go(i); }); })(d);
    }
    /* walkthrough: ordinal steps tokens, scores, weights, output; go clamps */
    document.getElementById("attnLayer").wtStep = function (ordinal) { go(ordinal | 0); };
    // Keep one stable height in every step: reserve the tallest scene and outcome.
    function reserve() {
      var keep = cur, mc = 0, mo = 0;
      canvas.style.minHeight = ''; outcome.style.minHeight = '';
      for (var s = 0; s < 4; s++) {
        cur = s; renderScene(); outcome.innerHTML = OUTCOMES[s];
        mc = Math.max(mc, canvas.getBoundingClientRect().height);
        mo = Math.max(mo, outcome.getBoundingClientRect().height);
      }
      canvas.style.minHeight = Math.ceil(mc) + 'px'; outcome.style.minHeight = Math.ceil(mo) + 'px';
      cur = keep;
    }
    SCALE = phoneScale();
    window.addEventListener("resize", function() {
      var ns = phoneScale();
      if (ns !== SCALE) { SCALE = ns; reserve(); go(cur); }
    });
    reserve();
    go(0);
  })();
  