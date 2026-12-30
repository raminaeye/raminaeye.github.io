
   (function () {
     var demo = document.getElementById('beamDemo');
     if (!demo) return;
     var TABLE = [[0.20, 0.55, 0.25], [0.20, 0.50, 0.30], [0.25, 0.15, 0.60], [0.25, 0.15, 0.60]];
     var SYM = ['_', 'a', 'b'];
     var SEG_A = 'var(--fig-violet)', SEG_B = 'color-mix(in srgb, var(--fig-violet) 55%, var(--fig-panel))'; /* one stripe per path pi: the path probability P(pi|x), page-local P purple, two shades so neighbours separate */

     function collapse(path) {
       var m = [];
       for (var i = 0; i < path.length; i++) {
         if (m.length && m[m.length - 1] === path[i]) continue;
         m.push(path[i]);
       }
       var out = [];
       for (var j = 0; j < m.length; j++) if (m[j] !== 0) out.push(m[j]);
       return out;
     }
     function strOf(c) { return c.length ? c.map(function (s) { return SYM[s]; }).join('') : '(empty)'; }
     function pathStr(p) { return p.map(function (s) { return SYM[s]; }).join(' '); }

     var wSlider = document.getElementById('bmW');
     var wVal = document.getElementById('bmWV');
     var frameEl = document.getElementById('bmFrame');
     var panel = document.getElementById('bmPanel');
     var mergeEl = document.getElementById('bmMerge');
     var punch = document.getElementById('bmPunch');
     var playBtn = document.getElementById('bmPlay');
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

     var width = 3, frame = -1, timer = null, previewing = false;
     var endHold = false;
     var cache = {};

     function beamFrames(w) {
       if (cache[w]) return cache[w];
       var frames = [];
       /* Beam search carries only the surviving hypotheses forward: each
          frame extends the kept hypotheses' paths by one symbol, and
          pruned mass never comes back. This matches the printed listing,
          which prunes its beams dict to beam_size after every frame. */
       var paths = [[]];
       for (var t = 0; t < 4; t++) {
         var next = [], k;
         paths.forEach(function (p) { for (k = 0; k < 3; k++) next.push(p.concat([k])); });
         paths = next;
         var agg = {};
         paths.forEach(function (p) {
           var pr = 1, tt;
           for (tt = 0; tt < p.length; tt++) pr *= TABLE[tt][p[tt]];
           var c = collapse(p), key = c.join(',');
           if (!agg[key]) agg[key] = { str: c, prob: 0, segs: [] };
           agg[key].prob += pr;
           agg[key].segs.push({ path: p, prob: pr });
         });
         var ranked = Object.keys(agg).map(function (key) { return agg[key]; });
         ranked.sort(function (a, b) { return b.prob - a.prob; });
         var kept = ranked.slice(0, w), dropped = ranked.slice(w);
         var droppedMass = dropped.reduce(function (a, h) { return a + h.prob; }, 0);
         frames.push({ kept: kept, dropped: dropped, droppedMass: droppedMass });
         paths = [];
         kept.forEach(function (h) { h.segs.forEach(function (sg) { paths.push(sg.path); }); });
         ranked.forEach(function (h) { h.segs.sort(function (a, b) { return b.prob - a.prob; }); });
       }
       cache[w] = frames;
       return frames;
     }

     function stop(hideMs) {
       if (timer) { clearTimeout(timer); timer = null; }
       endHold = false;
       playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play beam search');
     }

     function render() {
       panel.innerHTML = '';
       mergeEl.style.display = 'none';
       punch.innerHTML = '';
       /* highlight the active frame's row in the fixed probability table */
       var trows = document.querySelectorAll('.bm-static .bm-table tr');
       for (var ri = 0; ri < trows.length; ri++) trows[ri].classList.remove('bm-active');
       if (frame >= 0 && trows[frame + 1]) trows[frame + 1].classList.add('bm-active');
       if (frame < 0) {
         frameEl.textContent = 'Before frame t1: no candidates yet';
         return;
       }
       frameEl.textContent = 'Frame ' + (frame + 1) + ' of 4';
       var maxP = 0;
       var fr = beamFrames(width)[frame];
       fr.kept.forEach(function (h) { if (h.prob > maxP) maxP = h.prob; });
       if (maxP <= 0) maxP = 1;
       var head = document.createElement('div');
       head.className = 'bm-hyp-row bm-head';
       head.innerHTML = '<span class="bm-hyp-label"></span><span class="bm-headbar">one stripe per path</span>';
       panel.appendChild(head);
       fr.kept.forEach(function (h, hi) {
         var row = document.createElement('div');
         row.className = 'bm-hyp-row';
         var label = document.createElement('span');
         label.className = 'bm-hyp-label';
         label.textContent = '"' + strOf(h.str) + '"';
         var bar = document.createElement('div');
         bar.className = 'bm-bar';
         h.segs.forEach(function (sg, si) {
           var seg = document.createElement('div');
           seg.className = 'bm-seg';
           seg.style.width = (sg.prob / maxP * 100).toFixed(2) + '%';
           seg.style.background = si % 2 ? SEG_B : SEG_A;
           seg.title = 'path ' + pathStr(sg.path);
           bar.appendChild(seg);
         });
         row.appendChild(label); row.appendChild(bar);
         panel.appendChild(row);
       });
       if (fr.dropped.length) {
         var pr = document.createElement('div');
         pr.className = 'bm-pruned';
         pr.innerHTML = '<span class="bm-pruned-label">pruned by beam width:</span> ' + fr.dropped.map(function (h) {
           return '<span class="bm-ph">"' + strOf(h.str) + '"</span>';
         }).join('');
         panel.appendChild(pr);
         var sl = document.createElement('div');
         sl.className = 'bm-sliver-track';
         sl.title = 'dropped mass';
         var slf = document.createElement('div');
         slf.className = 'bm-sliver';
         slf.style.width = (fr.droppedMass * 100).toFixed(1) + '%';
         sl.appendChild(slf);
         panel.appendChild(sl);

       }
       var ab = null;
       fr.kept.forEach(function (h) { if (strOf(h.str) === 'ab') ab = h; });
       if (ab) {
         mergeEl.style.display = '';
         mergeEl.innerHTML = '<span class="bm-rule">P("ab") = sum of the paths that collapse to "ab"</span>';
       }
       if (frame === 3 && ab) {
         punch.innerHTML = 'Beam width ' + width + ': "ab" merged mass = <strong>' + ab.prob.toFixed(4) + '</strong>. Greedy keeps one path.';
       }
     }

     function step() {
       previewing = false;
       if (frame >= 3) { stop(2000); return; }
       frame++;
       render();
       if (frame >= 3) {
         /* Hold the last frame one full tick before stopping, so the last step holds its dwell like every other. */
         if (endHold) { stop(2000); return; }
         endHold = true;
         return;
       }
     }

     var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
     function startPlay(fresh) {
       /* Round 8: a paused run resumes without firing an immediate frame:
          re-arm the 3000ms schedule so the next frame lands a full tick
          after the resume click. Fresh starts keep their immediate first
          frame. Reduced motion: show the end state at once, no timer. */
       var resuming = !fresh && !previewing && frame > -1 && frame < 3;
       if (fresh || previewing || frame >= 3) frame = -1;
       endHold = false;
       previewing = false;
       if (RM) { frame = 3; render(); stop(0); return; }
       playBtn.textContent = 'Pause'; playBtn.setAttribute('aria-label', 'Pause beam search');
       if (!resuming) { step(); }
       function bmSchedule() {
         timer = setTimeout(function () {
           step();
           if (timer) bmSchedule();
         }, 3000);
       }
       bmSchedule();
     }
     playBtn.addEventListener('click', function () {
       if (timer) { stop(2000); return; }
       if (demo) playScrollEnsure(demo);
       startPlay(false);
     });
     document.getElementById('bmStep').addEventListener('click', function () { stop(600); if (frame >= 3) frame = -1; step(); });
     /* rest state (load and Reset): the final frame's beams for the current
        width; Play and Step replay from frame 1 */
     document.getElementById('bmReset').addEventListener('click', function () {
       stop(600);
       frame = 3; previewing = false;
       render();
     });
     wSlider.addEventListener('input', function () {
       width = parseInt(wSlider.value, 10);
       wVal.textContent = width;
       wSlider.setAttribute('aria-valuetext', 'beam width ' + width + ', kept per frame');
       if (timer) { stop(0); startPlay(true); return; }
       if (frame < 0) { frame = 0; previewing = true; }
       render();
     });
     /* P34: reserve the tallest state's height (every width, every frame)
        so Play, Step and the slider never reflow the page */
     function reserveHeight() {
       var keepW = width, keepF = frame, maxH = 0;
       demo.style.minHeight = '';
       for (var w = 1; w <= 5; w++) for (var f = -1; f <= 3; f++) {
         width = w; frame = f; render();
         maxH = Math.max(maxH, demo.getBoundingClientRect().height);
       }
       width = keepW; frame = keepF;
       demo.style.minHeight = Math.ceil(maxH) + 'px';
     }
     var bmLastW = window.innerWidth;
     window.addEventListener('resize', function () {
       if (window.innerWidth === bmLastW) return;
       bmLastW = window.innerWidth; reserveHeight(); render();
     });
     wSlider.setAttribute('aria-valuetext', 'beam width ' + width + ', kept per frame');
     frame = 3; reserveHeight(); render();
     if (demo) demo.wtStep = function (ordinal) {
       stop(0);
       frame = Math.max(0, Math.min(3, ordinal | 0));
       previewing = false;
       render();
     };
   })();
   