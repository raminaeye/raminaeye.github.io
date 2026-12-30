
   (function () {
     var grid = document.getElementById('ctcGrid');
     var readout = document.getElementById('ctcReadout');
     if (!grid) return;

     var CONFIGS = {
       cat: {
         word: 'cat', vocab: ['_', 'c', 'a', 't'], T: 6,
         preset: [1, 1, 0, 2, 3, 3],
         probs: [
           [0.0928, 0.7002, 0.0898, 0.1172],
           [0.0865, 0.7162, 0.0973, 0.1000],
           [0.6984, 0.1346, 0.0839, 0.0831],
           [0.1191, 0.0680, 0.7460, 0.0669],
           [0.0551, 0.0790, 0.0919, 0.7740],
           [0.0963, 0.0641, 0.0894, 0.7501]
         ]
       }
     };

     var cfg = CONFIGS.cat;
     var path = [];
     /* Play: auto-build the preset path cell by cell, 3000ms per frame. */
     var playBtn = document.getElementById('ctcPlay');
     /* Round 6: 'Play path build'->Pause shrank 123->70px and reflowed the
        control row. Reserve the widest label's border-box width up front.
        Round 7: the mid-run label is now 'Stop' (narrower than 'Pause'), so the
        array keeps 'Pause' as the wider bound and nothing moves. */
     (function () {
       var prev = playBtn.textContent, max = 0;
       ['Play path build', 'Pause'].forEach(function (t) {
         playBtn.textContent = t;
         max = Math.max(max, playBtn.getBoundingClientRect().width);
       });
       playBtn.textContent = prev;
       playBtn.style.minWidth = Math.ceil(max) + 'px';
     })();
     var playTimer = null, playIdx = 0;
     var PLAY_TICK = 3000;
     var endHold = false;
     function ctcStopPlay(hideMs) {
       if (playTimer) { clearTimeout(playTimer); playTimer = null; }
       endHold = false;
       if (playBtn) { playBtn.textContent = 'Play path build'; playBtn.setAttribute('aria-label', 'Play path build'); }
     }
     function ctcPlayTick() {
       if (playIdx >= cfg.T) { ctcStopPlay(2000); return; }
       path[playIdx] = cfg.preset[playIdx];
       playIdx++;
       render();
       if (playIdx >= cfg.T) {
         /* Hold the last cell one full tick before stopping, so the last step holds its dwell like every other. */
         if (endHold) { ctcStopPlay(2000); return; }
         endHold = true;
       }
       playTimer = setTimeout(ctcPlayTick, PLAY_TICK);
     }

     function extOf(word) {
       var e = ['_'];
       word.split('').forEach(function (ch) { e.push(ch, '_'); });
       return e;
     }
     function vidxOf(vocab) { var m = {}; vocab.forEach(function (v, i) { m[v] = i; }); return m; }

     function forward(T, ext, vidx) {
       var S = ext.length, Tm = T.length, al = [];
       for (var t = 0; t < Tm; t++) al.push(new Array(S).fill(0));
       al[0][0] = T[0][vidx[ext[0]]]; al[0][1] = T[0][vidx[ext[1]]];
       for (var t2 = 1; t2 < Tm; t2++) for (var s = 0; s < S; s++) {
         var stay = al[t2 - 1][s], prev = s - 1 >= 0 ? al[t2 - 1][s - 1] : 0;
         var skip = (s - 2 >= 0 && ext[s] !== ext[s - 2]) ? al[t2 - 1][s - 2] : 0;
         al[t2][s] = T[t2][vidx[ext[s]]] * (stay + prev + skip);
       }
       return al;
     }
     function totalProb() {
       var ext = extOf(cfg.word), vidx = vidxOf(cfg.vocab);
       var al = forward(cfg.probs, ext, vidx);
       return al[cfg.T - 1][ext.length - 1] + al[cfg.T - 1][ext.length - 2];
     }
     function pathCount() {
       /* number of valid alignments: the forward DP with every cell set to 1 */
       var ext = extOf(cfg.word), vidx = vidxOf(cfg.vocab);
       var U = [];
       for (var t = 0; t < cfg.T; t++) U.push(cfg.vocab.map(function () { return 1; }));
       var a2 = forward(U, ext, vidx);
       return a2[cfg.T - 1][ext.length - 1] + a2[cfg.T - 1][ext.length - 2];
     }

     function collapseSyms(syms) {
       var out = [];
       for (var i = 0; i < syms.length; i++) { if (i === 0 || syms[i] !== syms[i - 1]) out.push(syms[i]); }
       return out.filter(function (s) { return s !== '_'; }).join('');
     }
     function diagnose(got, want) {
       if (got.length === 0) return 'collapses to nothing: every frame is blank, so no letters survive';
       var i = 0;
       while (i < got.length && i < want.length && got[i] === want[i]) i++;
       if (got === want) return null;
       if (got.length < want.length && want.indexOf(got) === 0)
         return 'collapses to "' + got + '": the "' + want.slice(i) + '" never gets emitted';
       if (i < got.length && i < want.length)
         return 'collapses to "' + got + '": it emits "' + got[i] + '" where "' + want[i] + '" belongs';
       if (got.length > want.length)
         return 'collapses to "' + got + '": too many symbols survive, want "' + want + '"';
       return 'collapses to "' + got + '" instead of "' + want + '"';
     }

     function buildGrid() {
       grid.innerHTML = '';
       var axrow = document.createElement('tr');
       axrow.appendChild(document.createElement('th'));
       var axth = document.createElement('th');
       axth.scope = 'colgroup'; axth.colSpan = cfg.T; axth.className = 'axcap'; axth.textContent = 'frames \u2192';
       axrow.appendChild(axth);
       grid.appendChild(axrow);
       var header = document.createElement('tr');
       var corner = document.createElement('th');
       corner.scope = 'col'; corner.className = 'cornerlab'; corner.textContent = 'vocabulary';
       header.appendChild(corner);
       for (var t = 0; t < cfg.T; t++) {
         var th = document.createElement('th'); th.scope = 'col'; th.className = 'thead'; th.textContent = 't' + (t + 1); header.appendChild(th);
       }
       grid.appendChild(header);
       cfg.vocab.forEach(function (sym, vi) {
         var tr = document.createElement('tr');
         var lab = document.createElement('td');
         lab.className = 'rowlab';
         lab.textContent = sym === '_' ? 'blank (_)' : sym;
         tr.appendChild(lab);
         for (var t2 = 0; t2 < cfg.T; t2++) {
           (function (v, tt) {
             var td = document.createElement('td');
             td.className = 'cell'; td.textContent = sym;
             td.setAttribute('data-v', v); td.setAttribute('data-t', tt);
             td.setAttribute('role', 'button'); td.setAttribute('tabindex', '0');
             td.setAttribute('aria-label', 'frame t' + (tt + 1) + ', pick ' + (sym === '_' ? 'blank' : sym));
             td.setAttribute('aria-pressed', 'false');
             td.addEventListener('click', function () { ctcStopPlay(600); path[tt] = v; render(); });
             td.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ctcStopPlay(600); path[tt] = v; render(); } });
             tr.appendChild(td);
           })(vi, t2);
         }
         grid.appendChild(tr);
       });
     }

     function render() {
       var cells = grid.querySelectorAll('td.cell');
       var nextT = -1;
       for (var nt = 0; nt < cfg.T; nt++) if (path[nt] < 0) { nextT = nt; break; }
       grid.querySelectorAll('th.thead').forEach(function (th, ti) {
         th.innerHTML = 't' + (ti + 1) + (ti === nextT ? '<span class="ctc-tap">tap</span>' : '');
       });
       cells.forEach(function (td) {
         var v = parseInt(td.getAttribute('data-v'), 10), t = parseInt(td.getAttribute('data-t'), 10);
         td.classList.toggle('sel', path[t] === v);
         td.setAttribute('aria-pressed', path[t] === v ? 'true' : 'false');
         td.classList.toggle('ctc-next', t === nextT);
         /* every cell is shaded by its probability p_t(k) on the table p
            orange ramp, so P(pi|x) has a
            visible source; a picked cell (the path pi) takes the P purple fill */
         var p = cfg.probs[t][v];
         var picked = path[t] === v;
         td.style.setProperty('background', picked ? 'var(--fig-violet)' : 'rgba(165,87,26,' + (0.05 + 0.75 * p).toFixed(3) + ')', 'important'); /* shared dark td rule is !important, heat must win */
         td.style.color = picked ? '#fff' : 'var(--fig-ink)';
       });
       updateReadout();
     }

     function updateReadout() {
       var syms = [], complete = true, pp = 1;
       for (var t = 0; t < cfg.T; t++) {
         if (path[t] < 0) { complete = false; syms.push('\u00b7'); }
         else {
           syms.push(cfg.vocab[path[t]]);
           var f = cfg.probs[t][path[t]];
           pp *= f;
         }
       }
       var html = '<span class="dim">path:</span> ' + syms.join(' ') + '<br>';
       if (!complete) {
         var filledSyms = syms.filter(function (s) { return s !== '·'; });
         if (filledSyms.length > 0) {
           html += '<span class="dim">collapse so far:</span> "' + collapseSyms(filledSyms) +
             '" <span class="dim">(still building)</span><br>';
         }
         html += '<span class="dim">frames picked: ' + filledSyms.length + ' of ' + cfg.T + '</span>';
       } else {
         var got = collapseSyms(syms.map(function (s) { return s; }));
         var bad = diagnose(got, cfg.word);
         if (bad) html += '<span class="dim">collapse:</span> <span class="bad">invalid</span> <span class="dim">' + bad + '</span><br>';
         else html += '<span class="dim">collapse:</span> <span class="ok">"' + got + '" valid</span><br>';
         html += '<span style="color:var(--fig-violet)"><var>\\(P(\\pi \\mid x)\\)</var></span> <span class="dim">=</span> <strong style="color:var(--fig-violet)">' + pp.toFixed(4) + '</strong>';
       }
       readout.innerHTML = html;
      if (window.siteMath) siteMath.typeset(readout);
     }

     function reset() {
       ctcStopPlay(600);
       path = new Array(cfg.T).fill(-1);
       buildGrid(); render();
     }

     if (playBtn) {
       playBtn.addEventListener('click', function () {
         if (playTimer) { ctcStopPlay(2000); return; }
         var demo = document.getElementById('ctcDemo');
         if (demo) playScrollEnsure(demo);
         reset();
         playIdx = 0;
         endHold = false;
         if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
           /* reduced motion: show the finished path at once */
           path = cfg.preset.slice(); playIdx = cfg.T; render(); return;
         }
         playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop path build');
         ctcPlayTick();
       });
     }
     /* at rest and on Reset the preset path c c _ a t t is picked with its
        result; Clear empties the grid so the reader can tap a path in */
     document.getElementById('ctcReset').addEventListener('click', function () {
       reset(); path = cfg.preset.slice(); render();
     });
     document.getElementById('ctcClear').addEventListener('click', function () {
       reset();
     });
     reset(); path = cfg.preset.slice(); render();
     var wtDemo = document.getElementById('ctcDemo');
     if (wtDemo) wtDemo.wtStep = function (ordinal) {
       ctcStopPlay(0);
       var n = Math.max(0, Math.min(cfg.T, (ordinal | 0) + 1));
       path = cfg.preset.map(function (v, i) { return i < n ? v : -1; });
       render();
     };
   })();
   