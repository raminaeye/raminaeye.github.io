
   (function () {
     var grid = document.getElementById('postGrid');
     var scaleNote = document.getElementById('postScale');
     var btnU = document.getElementById('postUntrained');
     var btnT = document.getElementById('postTrained');
     if (!grid) return;

     var EXT = ['_', 'c', '_', 'a', '_', 't', '_'];
     var VIDX = { '_': 0, 'c': 1, 'a': 2, 't': 3 };
     var NT = 8, NS = 7;
     var TABLES = {
       untrained: [
         [0.28, 0.24, 0.24, 0.24],
         [0.28, 0.24, 0.24, 0.24],
         [0.28, 0.24, 0.24, 0.24],
         [0.28, 0.24, 0.24, 0.24],
         [0.28, 0.24, 0.24, 0.24],
         [0.28, 0.24, 0.24, 0.24],
         [0.28, 0.24, 0.24, 0.24],
         [0.28, 0.24, 0.24, 0.24]
       ],
       trained: [
         [0.85, 0.05, 0.05, 0.05],
         [0.70, 0.20, 0.05, 0.05],
         [0.10, 0.80, 0.05, 0.05],
         [0.55, 0.25, 0.10, 0.10],
         [0.10, 0.05, 0.80, 0.05],
         [0.60, 0.05, 0.15, 0.20],
         [0.10, 0.05, 0.05, 0.80],
         [0.85, 0.05, 0.05, 0.05]
       ]
     };

     function forward(probs) {
       var al = [];
       for (var t = 0; t < NT; t++) al.push([0, 0, 0, 0, 0, 0, 0]);
       al[0][0] = probs[0][VIDX[EXT[0]]];
       al[0][1] = probs[0][VIDX[EXT[1]]];
       for (var t2 = 1; t2 < NT; t2++) for (var s = 0; s < NS; s++) {
         var stay = al[t2 - 1][s];
         var prev = s - 1 >= 0 ? al[t2 - 1][s - 1] : 0;
         var skip = (s - 2 >= 0 && EXT[s] !== EXT[s - 2]) ? al[t2 - 1][s - 2] : 0;
         al[t2][s] = probs[t2][VIDX[EXT[s]]] * (stay + prev + skip);
       }
       return al;
     }
     function backward(probs) {
       var be = [];
       for (var t = 0; t < NT; t++) be.push([0, 0, 0, 0, 0, 0, 0]);
       be[NT - 1][NS - 1] = probs[NT - 1][VIDX[EXT[NS - 1]]];
       be[NT - 1][NS - 2] = probs[NT - 1][VIDX[EXT[NS - 2]]];
       for (var t2 = NT - 2; t2 >= 0; t2--) for (var s = 0; s < NS; s++) {
         var same = be[t2 + 1][s];
         var nxt = s + 1 < NS ? be[t2 + 1][s + 1] : 0;
         var skip = (s + 2 < NS && EXT[s] !== EXT[s + 2]) ? be[t2 + 1][s + 2] : 0;
         be[t2][s] = probs[t2][VIDX[EXT[s]]] * (same + nxt + skip);
       }
       return be;
     }

     var mode = 'untrained';
     var picked = null;
     var cache = {};

     function compute(m) {
       if (cache[m]) return cache[m];
       var probs = TABLES[m];
       var al = forward(probs), be = backward(probs);
       var total = al[NT - 1][NS - 1] + al[NT - 1][NS - 2];
       var ga = [], gmax = 0;
       for (var t = 0; t < NT; t++) {
         ga.push([]);
         for (var s = 0; s < NS; s++) {
           var e = probs[t][VIDX[EXT[s]]];
           var g = e > 0 ? al[t][s] * be[t][s] / (e * total) : 0;
           if (!isFinite(g)) g = 0;
           ga[t].push(g);
           if (g > gmax) gmax = g;
         }
       }
       cache[m] = { al: al, be: be, total: total, ga: ga, gmax: gmax, probs: probs };
       return cache[m];
     }
     /* the gradient-push tool above reads its shares from this same alpha/beta code */
     window.ctcPostApi = { compute: compute, EXT: EXT, VIDX: VIDX };

     function buildGrid() {
       grid.innerHTML = '';
       /* column labels live above the grid, not below it */
       var ax = document.createElement('tr');
       ax.appendChild(document.createElement('td'));
       var axc = document.createElement('th'); axc.scope = 'colgroup'; axc.className = 'axcap'; axc.colSpan = NS; axc.textContent = 'extended target \u2192';
       ax.appendChild(axc); grid.appendChild(ax);
       var fr = document.createElement('tr');
       var corner = document.createElement('td'); corner.className = 'collab'; corner.textContent = 'frame'; corner.style.fontSize = '0.8em'; corner.style.color = 'var(--fig-muted)'; fr.appendChild(corner);
       EXT.forEach(function (sym) {
         var td = document.createElement('td'); td.className = 'collab'; td.textContent = sym;
         fr.appendChild(td);
       });
       grid.appendChild(fr);
       for (var t = 0; t < NT; t++) {
         (function (tt) {
           var tr = document.createElement('tr');
           var lab = document.createElement('td');
           lab.className = 'rowlab'; lab.textContent = 't' + (tt + 1);
           tr.appendChild(lab);
           for (var s = 0; s < NS; s++) {
             (function (ss) {
               var td = document.createElement('td');
               td.className = 'cell';
               td.setAttribute('data-t', tt); td.setAttribute('data-s', ss);
               tr.appendChild(td);
             })(s);
           }
           grid.appendChild(tr);
         })(t);
       }
     }

     function render() {
       var c = compute(mode);
       var cells = grid.querySelectorAll('td.cell');
       var who = mode === 'trained' ? 'the trained model' : 'the untrained model';
       if (picked) {
         var tt1 = picked.t + 1, ss1 = picked.s + 1;
         scaleNote.textContent = 'At t' + tt1 + ' ' + who + ' puts the most credit in column ' + ss1 + ' (' + (EXT[picked.s] === '_' ? 'blank' : EXT[picked.s]) + ').';
       } else {
         scaleNote.textContent = mode === 'trained' ? 'The trained model concentrates credit on a few alignments' : 'The untrained model spreads credit over every valid alignment';
       }
       for (var i = 0; i < cells.length; i++) {
         (function (td) {
           var t = parseInt(td.getAttribute('data-t'), 10);
           var s = parseInt(td.getAttribute('data-s'), 10);
           var g = c.ga[t][s];
           td.style.setProperty('background', 'rgba(11,110,110,' + (0.05 + 0.95 * g / c.gmax).toFixed(3) + ')', 'important'); /* shared dark td rule is !important, heat must win */
           td.style.color = (g / c.gmax > 0.68) ? '#fff' : 'var(--fig-ink)';
           if (picked && picked.t === t && picked.s === s) td.classList.add('picked');
           else td.classList.remove('picked');
         })(cells[i]);
       }
       btnU.classList.toggle('active', mode === 'untrained');
       btnT.classList.toggle('active', mode === 'trained');
       btnU.setAttribute('aria-pressed', mode === 'untrained' ? 'true' : 'false');
       btnT.setAttribute('aria-pressed', mode === 'trained' ? 'true' : 'false');
       /* the inactive toggle reads as a ghost button, like Reset */
       btnU.classList.toggle('ghost', mode !== 'untrained');
       btnT.classList.toggle('ghost', mode !== 'trained');
     }

     /* Play: sweep frames 0-7 at 3000ms per frame, highlight follows the argmax. */
     var playBtn = document.getElementById('postPlay');
     /* Round 6: Play->Pause widened 57->70px and reflowed the control row.
        Reserve the widest label's border-box width up front (Round 5 pattern).
        Round 7: the mid-run label is now 'Stop' (narrower than 'Pause'), so the
        array keeps 'Pause' as the wider bound and nothing moves. */
     (function () {
       var prev = playBtn.textContent, max = 0;
       ['Play', 'Pause'].forEach(function (t) {
         playBtn.textContent = t;
         max = Math.max(max, playBtn.getBoundingClientRect().width);
       });
       playBtn.textContent = prev;
       playBtn.style.minWidth = Math.ceil(max) + 'px';
     })();
     var playTimer = null, playFrame = 0;
     var POST_TICK = 3000;
     var endHold = false;
     function postStopPlay(hideMs) {
       if (playTimer) { clearTimeout(playTimer); playTimer = null; }
       endHold = false;
       if (playBtn) { playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play posterior credit'); }
     }
     function postTick() {
       if (playFrame > NT - 1) { postStopPlay(2000); return; }
       var t = playFrame;
       var c = compute(mode), bs = 0;
       for (var s = 1; s < NS; s++) if (c.ga[t][s] > c.ga[t][bs]) bs = s;
       picked = { t: t, s: bs };
       render();
       playFrame++;
       if (playFrame > NT - 1) {
         /* Hold the last frame one full tick before stopping, so the last step holds its dwell like every other. */
         if (endHold) { postStopPlay(2000); return; }
         endHold = true;
       }
       playTimer = setTimeout(postTick, POST_TICK);
     }

     btnU.addEventListener('click', function () { postStopPlay(600); mode = 'untrained'; render(); });
     btnT.addEventListener('click', function () { postStopPlay(600); mode = 'trained'; render(); });
     if (playBtn) {
       playBtn.addEventListener('click', function () {
         if (playTimer) { postStopPlay(2000); return; }
         var demo = document.getElementById('postDemo');
         if (demo) playScrollEnsure(demo);
         playFrame = 0;
         endHold = false;
         if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
           /* reduced motion: jump straight to the last frame's state */
           playFrame = NT - 1; postTick(); postStopPlay(2000); return;
         }
         playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop posterior credit');
         postTick();
       });
     }
     var postResetBtn = document.getElementById('postReset');
     if (postResetBtn) postResetBtn.addEventListener('click', function () {
       postStopPlay(600);
       playFrame = 0;
       mode = 'untrained';
       picked = null;
       render();
     });
     buildGrid();
     render();
     var wtDemo = document.getElementById('postDemo');
     if (wtDemo) wtDemo.wtStep = function (ordinal) {
       postStopPlay(0);
       mode = (ordinal | 0) > 0 ? 'trained' : 'untrained';
       picked = null;
       render();
     };
   })();
   