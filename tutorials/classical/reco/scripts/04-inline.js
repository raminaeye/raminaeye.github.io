
   (function () {
     var P = RECO_PAYLOAD;
     var titles = P.titles, genres = P.genres, R = P.ratings;
     var NM = titles.length;
     if (!P || !titles || !document.getElementById('tastePanels')) return;

     var SHORT = {
       'Toy Story (1995)': 'Toy Story',
       'Toy Story 2 (1999)': 'Toy Story 2',
       'Jurassic Park (1993)': 'Jurassic Park',
       'Independence Day (a.k.a. ID4) (1996)': 'Independence Day',
       'Star Wars: Episode IV - A New Hope (1977)': 'Star Wars IV',
       'Forrest Gump (1994)': 'Forrest Gump',
       'Jumanji (1995)': 'Jumanji',
       'Monsters, Inc. (2001)': 'Monsters, Inc.'
     };
     function short(t) { return SHORT[t] || t; }

     /* cosine similarity between rows of a matrix */
     function cosSim(A) {
       var n = A.length, S = [], i, j, k;
       var norms = [];
       for (i = 0; i < n; i++) {
         var s = 0;
         for (k = 0; k < A[i].length; k++) s += A[i][k] * A[i][k];
         norms[i] = Math.sqrt(s) || 1;
       }
       for (i = 0; i < n; i++) {
         S[i] = [];
         for (j = 0; j < n; j++) {
           var d = 0;
           for (k = 0; k < A[i].length; k++) d += A[i][k] * A[j][k];
           S[i][j] = d / (norms[i] * norms[j]);
         }
       }
       return S;
     }

     var ratingSim = cosSim(R);
     var allGenres = [];
     var gsets = genres.map(function (g) {
       return g.split('|');
     });
     gsets.forEach(function (gs) {
       gs.forEach(function (g) { if (allGenres.indexOf(g) < 0) allGenres.push(g); });
     });
     var G = gsets.map(function (gs) {
       return allGenres.map(function (g) { return gs.indexOf(g) >= 0 ? 1 : 0; });
     });
     var genreSim = cosSim(G);

     function top5(S, i) {
       var arr = [];
       for (var j = 0; j < NM; j++) {
         if (j === i) continue;
         var s = S[i][j];
         if (!isFinite(s)) s = 0;
         arr.push({ idx: j, sim: s });
       }
       /* Tie-break, stated in the caption: equal scores keep picker
         order, so the earlier movie in the list ranks first. */
      arr.sort(function (a, b) { return (b.sim - a.sim) || (a.idx - b.idx); });
       return arr.slice(0, 5);
     }

     var picker = document.getElementById('moviePicker');
     var panels = document.getElementById('tastePanels');
     var stats = document.getElementById('tasteStats');
     var playBtn = document.getElementById('tastePlay');
     /* Round 6: Play->Pause widens 57->70px and reflows the control row.
        Reserve the widest label's border-box width up front (Round 5 pattern). */
     (function () {
       var prev = playBtn.textContent, max = 0;
       ['Play', 'Pause'].forEach(function (t) {
         playBtn.textContent = t;
         max = Math.max(max, playBtn.getBoundingClientRect().width);
       });
       playBtn.textContent = prev;
       playBtn.style.minWidth = Math.ceil(max) + 'px';
     })();

     var movieIdx = 0;
     var timer = null, STEP_MS = 3000, PLAY_N = 8;

     for (var m = 0; m < NM; m++) {
       (function (mi) {
         var b = document.createElement('button');
         b.type = 'button';
         b.className = 'ghost' + (mi === 0 ? ' active' : '');
         b.setAttribute('aria-pressed', mi === 0 ? 'true' : 'false');
         b.textContent = short(titles[mi]);
         b.title = titles[mi];
         b.addEventListener('click', function () {
           stop();
           movieIdx = mi;
           var btns = picker.querySelectorAll('button');
           for (var q = 0; q < btns.length; q++) { btns[q].classList.remove('active'); btns[q].setAttribute('aria-pressed', 'false'); }
           b.classList.add('active'); b.setAttribute('aria-pressed', 'true');
           render();
         });
         picker.appendChild(b);
       })(m);
     }

     function methodList(method, i) {
       return method === 'rating' ? top5(ratingSim, i) : top5(genreSim, i);
     }

     function render() {
       var i = movieIdx;
       var left = methodList('rating', i);
       var right = methodList('genre', i);
       var leftSet = {}, rightSet = {};
       left.forEach(function (e) { leftSet[e.idx] = 1; });
       right.forEach(function (e) { rightSet[e.idx] = 1; });

       function panelHTML(method, list, otherSet) {
         var label = method === 'rating' ? 'rating-cosine' : 'genre-cosine';
         var sub = method === 'rating'
           ? 'item similarity from co-ratings'
           : 'content-based similarity from shared genres';
         /* rating cosines on this slice all sit between 0.94 and 1, so that
            panel's bars run from high (empty) to full; the axis row says so */
         var lo = method === 'rating' ? 0.94 : 0;
         var h = '<div class="taste-panel ' + method + '"><h4>' + label + '</h4>' +
                 '<p class="psub">' + sub + '</p>' +
                 '<div class="taste-row axis-row" aria-hidden="true"><span class="taste-axis"><span>bars ' +
                 (lo ? '0.94' : '0') + ' to 1</span></span></div>';
         list.forEach(function (e, r) {
           var mark = otherSet[e.idx] ? '' : ' <span class="disagree">only here</span>';
           var w = Math.max(0, Math.min(1, (e.sim - lo) / (1 - lo))) * 100;
           h += '<div class="taste-row"><span class="taste-rank">' + (r + 1) + '</span>' +
                '<span class="taste-name"><span class="taste-title" title="' + titles[e.idx] + '">' + short(titles[e.idx]) + '</span>' + mark + '</span>' +
                '<span class="taste-track"><span class="taste-fill" style="width:' + w.toFixed(1) + '%"></span></span>' +
                '<span class="taste-val">' + e.sim.toFixed(3) + '</span></div>';
         });
         return h + '</div>';
       }
       panels.innerHTML = panelHTML('rating', left, rightSet) + panelHTML('genre', right, leftSet);

       var d = 0, k;
       for (k = 0; k < left.length; k++) if (!rightSet[left[k].idx]) d++;
       for (k = 0; k < right.length; k++) if (!leftSet[right[k].idx]) d++;
       var gTop = top5(genreSim, i);
       var gTied = gTop.filter(function (e) { return Math.abs(e.sim - gTop[0].sim) < 1e-9; });
       var gLabel = 'genre-cosine top pick <strong>' + short(titles[gTop[0].idx]) + '</strong>' +
         (gTied.length > 1 ? ' (tied at ' + gTop[0].sim.toFixed(3) + ')' : '');
       stats.innerHTML = '<strong>' + short(titles[i]) + '</strong>: <span class="cm-blue">rating-cosine</span> top pick ' +
         '<strong>' + short(titles[top5(ratingSim, i)[0].idx]) + '</strong>, <span class="cm-purple">' + gLabel + '</span> &nbsp;|&nbsp; ' +
         '<strong>' + d + '</strong> movies appear in only one of the two top-five lists';
     }

     function stop() {
       if (timer) { clearTimeout(timer); timer = null; }
       playBtn.textContent = 'Play';
     }
     function step() {
       movieIdx = (movieIdx + 1) % NM;
       var btns = picker.querySelectorAll('button');
       for (var q = 0; q < btns.length; q++) {
         btns[q].classList.toggle('active', q === movieIdx);
         btns[q].setAttribute('aria-pressed', q === movieIdx ? 'true' : 'false');
       }
       render();
     }
     var playCount = 0;
     function tick() {
       step();
       playCount++;
       if (playCount >= PLAY_N) { stop(); playCount = 0; return; }
       timer = setTimeout(tick, STEP_MS);
     }
     playBtn.addEventListener('click', function () {
       if (timer) { stop(); return; }
       var demo = document.getElementById('tasteToyDemo');
       if (demo) playScrollEnsure(demo);
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { step(); return; }
       playBtn.textContent = 'Pause';
       /* Round 8: a paused tour resumes without firing an immediate step:
          re-arm the STEP_MS schedule so the next movie lands a full tick
          after the resume click. Fresh starts keep their immediate first
          movie. */
       var resuming = playCount > 0;
       playCount = 0;
       if (resuming) {
         timer = setTimeout(tick, STEP_MS);
       } else {
         tick();
       }
     });

     var tasteResetBtn = document.getElementById('tasteReset');
     if (tasteResetBtn) tasteResetBtn.addEventListener('click', function () {
       stop();
       playCount = 0;
       movieIdx = 0;
       var mbtns = picker.querySelectorAll('button');
       for (var q = 0; q < mbtns.length; q++) { mbtns[q].classList.toggle('active', q === 0); mbtns[q].setAttribute('aria-pressed', q === 0 ? 'true' : 'false'); }
       render();
     });

     /* Narration stages, idempotent and clamped: ordinal 0 to 7 picks that
        query movie in picker order and stops Play. */
     var tasteEl = document.getElementById('tasteToyDemo');
     if (tasteEl) tasteEl.wtStep = function (ordinal) {
       stop(); playCount = 0;
       movieIdx = Math.max(0, Math.min(NM - 1, Math.round(ordinal) || 0));
       var btns = picker.querySelectorAll('button');
       for (var q = 0; q < btns.length; q++) {
         btns[q].classList.toggle('active', q === movieIdx);
         btns[q].setAttribute('aria-pressed', q === movieIdx ? 'true' : 'false');
       }
       render();
     };
     render();
     reserveTaste();

     /* Scroll-stability (2026-10-09): Play steps through 8 movies; the stats
        line and the two panels wrap to different heights per movie at 390px
        (stats 73<->97px, panels 522<->592px). Without a reserve both breathed
        mid-Play, moving the page. Reserve each region's tallest variant.
        Follows the r3scroll reserve pattern. */
     function reserveTaste() {
       var prevIdx = movieIdx;
       var prevPanels = panels.innerHTML, prevStats = stats.innerHTML;
       var maxP = 0, maxS = 0, i;
       for (i = 0; i < NM; i++) {
         movieIdx = i;
         render();
         maxP = Math.max(maxP, panels.getBoundingClientRect().height);
         maxS = Math.max(maxS, stats.getBoundingClientRect().height);
       }
       movieIdx = prevIdx;
       panels.innerHTML = prevPanels; stats.innerHTML = prevStats;
       panels.style.minHeight = Math.ceil(maxP) + 'px';
       stats.style.minHeight = Math.ceil(maxS) + 'px';
     }
   })();
   
