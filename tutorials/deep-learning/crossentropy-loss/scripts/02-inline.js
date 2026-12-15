
   (function () {
     var demo = document.getElementById('squashDemo');
     if (!demo) return;
     var z0 = 0;
     var Z1 = 2.2, Z2 = 0.8, Z3 = 0.0; /* the teacher's dog, car, bird logits: fixed, they never move */
     var mode = 'softmax';
     var sqSweeping = false, playTimer = null;

     var slider = document.getElementById('sqZ0');
     var sval = document.getElementById('sqZ0Val');
     var barsBox = document.getElementById('sqBars');
     var banner = document.getElementById('sqBanner');
     var strip = document.getElementById('sqStrip');
     var fills = [], vals = [];

     /* every bar is a probability p: the table p row (#a5571a) in both modes; the class is named by its label */
     var CLASS_COLORS = ['#a5571a', '#a5571a', '#a5571a', '#a5571a'];
     var SIG_COLORS = CLASS_COLORS;

     function softmax(zs) {
       var m = Math.max.apply(null, zs);
       var e = zs.map(function (x) { return Math.exp(x - m); });
       var s = e.reduce(function (a, b) { return a + b; }, 0);
       return e.map(function (x) { return x / s; });
     }
     function sigmoid(x) { return 1 / (1 + Math.exp(-x)); }

     function buildBars() {
       barsBox.innerHTML = '';
       fills = []; vals = [];
       for (var i = 0; i < 4; i++) {
         var row = document.createElement('div');
         row.className = 'gradbar-row';
         var lab = document.createElement('span');
         lab.className = 'glabel';
         lab.textContent = ['cat', 'dog', 'car', 'bird'][i];
         var track = document.createElement('div');
         track.className = 'gradbar-track';
         var fill = document.createElement('div');
         fill.className = 'gradbar-fill';
         fill.style.background = mode === 'softmax' ? CLASS_COLORS[i] : SIG_COLORS[i];
         track.appendChild(fill);
         var val = document.createElement('span');
         val.className = 'gradbar-val';
         row.appendChild(lab); row.appendChild(track); row.appendChild(val);
         barsBox.appendChild(row);
         fills.push(fill); vals.push(val);
       }
       var track = strip.querySelector('.sq-strip-track');
       if (track) {
         track.innerHTML = '';
         for (var k = 0; k < 4; k++) {
           var seg = document.createElement('div');
           seg.className = 'sq-strip-seg';
           seg.style.width = '0%';
           track.appendChild(seg);
         }
       }
     }

     function update() {
       var zs = [z0, Z1, Z2, Z3];
       var p = mode === 'softmax' ? softmax(zs) : zs.map(sigmoid);
       var i;
       /* the strip is always drawn on a 0 to 4 axis with a marker at 1.0:
          softmax fills exactly to the marker, sigmoid stacks past it */
       var segs = strip.querySelectorAll('.sq-strip-seg');
       var tot = 0;
       for (var k = 0; k < 4; k++) {
         tot += p[k];
         segs[k].style.width = (p[k] / 4 * 100).toFixed(2) + '%';
         segs[k].style.background = mode === 'softmax' ? CLASS_COLORS[k] : SIG_COLORS[k];
       }
       var sl = strip.querySelector('.sq-strip-label');
       if (sl) {
         sl.textContent = mode === 'softmax' ? 'the four bars share one total' : 'the four bars can pass one total';
       }
       for (i = 0; i < 4; i++) {
         fills[i].style.width = (p[i] * 100).toFixed(2) + '%';
         fills[i].style.background = mode === 'softmax' ? CLASS_COLORS[i] : SIG_COLORS[i];
         vals[i].textContent = p[i].toFixed(2);
       }
       /* P33: value text is hidden while the sweep runs and shown at its end */
       var hide = playTimer !== null || sqSweeping;
       vals.concat([sval, sl]).forEach(function (el) { if (el) el.style.visibility = hide ? 'hidden' : 'visible'; });
     }

     function setMode(m) {
       mode = m;
       sqStopPlay();
       buildBars();
       var isSoft = m === 'softmax';
       document.getElementById('sqModeSoft').classList.toggle('active', isSoft);
       document.getElementById('sqModeSig').classList.toggle('active', !isSoft);
       banner.className = 'sq-banner ' + (isSoft ? 'soft' : 'sig');
       banner.textContent = isSoft
         ? 'With softmax the four bars share one total of 1.0'
         : 'With sigmoid each bar is its own yes-or-no bet, no shared total';
       strip.classList.toggle('sq-sig', !isSoft);
       update();
     }

     slider.addEventListener('input', function () {
       sqStopPlay();
       z0 = parseFloat(slider.value);
       sval.textContent = '';
       update();
     });

     document.getElementById('sqModeSoft').addEventListener('click', function () { setMode('softmax'); });
     document.getElementById('sqModeSig').addEventListener('click', function () { setMode('sigmoid'); });

     /* Play: sweep logit 0 from -5 to +5 in 11 integer steps, 800ms per stop. */
     var playBtn = document.getElementById('sqPlay');
     (function () {
       var prev = playBtn.textContent, max = 0;
       ['Play logit sweep', 'Pause'].forEach(function (t) {
         playBtn.textContent = t;
         max = Math.max(max, playBtn.getBoundingClientRect().width);
       });
       playBtn.textContent = prev;
       playBtn.style.minWidth = Math.ceil(max) + 'px';
     })();
     var playIdx = 0;
     function sqStopPlay() {
       if (playTimer) { clearTimeout(playTimer); playTimer = null; }
       if (playBtn) playBtn.textContent = 'Play logit sweep';
       if (sqSweeping) { sqSweeping = false; update(); }
     }
     function sqPlayTick() {
       if (playIdx > 10) { sqStopPlay(); return; }
       var val = -5 + playIdx;
       slider.value = String(val);
       z0 = val;
       sval.textContent = val.toFixed(1);
       update();
       playIdx++;
       playTimer = setTimeout(sqPlayTick, 800);
     }
     if (playBtn) {
       playBtn.addEventListener('click', function () {
         if (playTimer) { sqStopPlay(); return; }
         var demo = document.getElementById('squashDemo');
         if (demo) playScrollEnsure(demo);
         playIdx = 0;
         /* reduced motion: jump to the sweep's end */
         if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { playIdx = 10; sqPlayTick(); sqStopPlay(); return; }
         playBtn.textContent = 'Stop';
         sqSweeping = true;
         sqPlayTick();
       });
     }
     var sqResetBtn = document.getElementById('sqReset');
     if (sqResetBtn) sqResetBtn.addEventListener('click', function () {
       sqStopPlay();
       playIdx = 0;
       slider.value = '0';
       z0 = 0;
       sval.textContent = '';
       setMode('softmax');
     });

     buildBars();
     update();
   })();
   