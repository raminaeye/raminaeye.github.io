
   (function () {
     /* Eigenvalue shares: eigvals[k]/sum(eigvals) from the page's embedded PCA
        payload (1024 values, 32x32 precompute of the Olivetti run;
        sum = 18.5005). Top-7 shares below, cumulative kept variance after. */
     var SHARES = [25.39, 14.88, 8.39, 5.23, 3.77, 3.23, 2.49];
     var CUM = [25.39, 40.28, 48.67, 53.90, 57.67, 60.89, 63.38];
     var grid = document.getElementById('eigHotgrid');
     var info = document.getElementById('eigFigInfo');
     var barRow = document.getElementById('eigBarRow');
     var kEl = document.getElementById('eigK');

     var keptEl = document.getElementById('eigKept');
     var playBtn = document.getElementById('eigPlay');
     if (!grid || !info || !barRow) return;
     /* Cell index -> eigenface number: cells 0-5 are faces 1-6, cell 7 is face 7;
        cells 6 and 8 are the empty black cells. */
     function faceOf(cell) { return cell < 6 ? cell + 1 : 7; }
     var barBtns = [];
     for (var f = 1; f <= 7; f++) {
       (function (face) {
         var b = document.createElement('button');
         b.type = 'button';
         b.className = 'eig-bar-btn';
         b.setAttribute('aria-label', 'Keep top ' + face + ' eigenfaces. Eigenface ' + face + ' holds ' + SHARES[face - 1].toFixed(2) + ' percent of the variance.'); b.setAttribute('aria-pressed', 'false');
         var bar = document.createElement('span');
         bar.className = 'eig-bar';
         bar.style.height = (SHARES[face - 1] / SHARES[0] * 100).toFixed(1) + '%';
         var num = document.createElement('span');
         num.className = 'eig-bar-num';
         num.textContent = face;
         b.appendChild(bar); b.appendChild(num);
         b.addEventListener('click', function () { stopPlay(); selectFace(face); });
         barRow.appendChild(b);
         barBtns.push(b);
       })(f);
     }
     var cells = [];
     for (var c = 0; c < 9; c++) {
       (function (idx) {
         var empty = (idx === 6 || idx === 8);
         /* Empty cells are not controls: a plain div with role img keeps
            the label accessible without a clickable dead button. */
         var b = empty ? document.createElement('div') : document.createElement('button');
         if (!empty) { b.type = 'button'; } else { b.setAttribute('role', 'img'); }
         b.className = 'hotcell' + (empty ? ' empty' : '');
         if (!empty) {
           b.setAttribute('aria-label', 'Keep top ' + faceOf(idx) + ' eigenfaces, eigenface ' + faceOf(idx)); b.setAttribute('aria-pressed', 'false');
           var eBadge = document.createElement('span');
           eBadge.className = 'eig-badge';
           eBadge.setAttribute('aria-hidden', 'true');
           eBadge.textContent = faceOf(idx);
           b.appendChild(eBadge);
           b.addEventListener('click', function () { stopPlay(); selectFace(faceOf(idx)); });
         } else {
           b.setAttribute('aria-label', 'Empty cell, since only seven eigenfaces are shown');
           var eNote = document.createElement('span');
           eNote.className = 'eig-empty-note';
           eNote.setAttribute('aria-hidden', 'true');
           eNote.textContent = 'empty';
           b.appendChild(eNote);
         }
         grid.appendChild(b);
         cells.push(b);
       })(c);
     }
     /* Section 6 spotlight: four dark-veil panes with a hole at the selected
        cell. The cells form an exact 3x3 grid over the figure, so the hole
        is computed from the cell index. The selected cell also gets a red
        outline. */
     function setEigVeil(cellIdx) {
       var col = cellIdx % 3, row = Math.floor(cellIdx / 3);
       var l = col * 100 / 3, t = row * 100 / 3, w = 100 / 3, h = 100 / 3;
       /* Clamp to 0..100 and round: 100 - 2*100/3 - 100/3 is a tiny negative
          number, which the browser rejects, so the right pane kept its old
          width and ran past the figure. */
       function pc(v) { return Math.min(100, Math.max(0, Math.round(v * 1000) / 1000)); }
       function pane(id, l, t, w, hh) {
         var el = document.getElementById(id);
         l = pc(l); t = pc(t); w = Math.min(pc(w), 100 - l); hh = Math.min(pc(hh), 100 - t);
         el.style.left = l + '%'; el.style.top = t + '%';
         el.style.width = w + '%'; el.style.height = hh + '%';
       }
       pane('eigVeilT', 0, 0, 100, t);
       pane('eigVeilB', 0, t + h, 100, 100 - t - h);
       pane('eigVeilL', 0, t, l, h);
       pane('eigVeilR', l + w, t, 100 - l - w, h);
       document.getElementById('eigVeil').classList.add('on');
     }
     var selFace = 0;
     function selectFace(face) {
       selFace = face;
       setK(face);  /* picking a bar keeps the top k up to it, so both readouts agree */
       var cellIdx = face <= 6 ? face - 1 : 7;
       setEigVeil(cellIdx);
       /* the red swatch names the red (selected) bar in place */
       info.innerHTML = '<span class="eig-sw" aria-hidden="true"></span>Eigenface ' + face + ' (red), holding ' + SHARES[face - 1].toFixed(2) + ' percent, ' +
         (face === 1 ? 'carries the most variance of any direction.' : 'adds less variance than every eigenface before it.');
     }
     /* Clear the spotlight veil and its note. The pressed and selected
        state is then set by setK, so rest at k 7 names top 7 as selected
        while the veil spotlight appears only on a cell or bar click. */
     function faceRest() {
       for (var q = 0; q < cells.length; q++) { cells[q].classList.remove('sel'); if (q !== 6 && q !== 8) cells[q].setAttribute('aria-pressed', 'false'); }
       for (var r = 0; r < barBtns.length; r++) { barBtns[r].classList.remove('sel'); barBtns[r].setAttribute('aria-pressed', 'false'); }
       document.getElementById('eigVeil').classList.remove('on');
       info.textContent = '';
       selFace = 0;
     }
     function setK(k) {
       k = Math.max(1, Math.min(7, k));
       kEl.value = k;

       for (var q = 0; q < cells.length; q++) {
         var empty = (q === 6 || q === 8);
         cells[q].classList.toggle('dimmed', !empty && faceOf(q) > k);
       }
       for (var r = 0; r < barBtns.length; r++) {
         barBtns[r].classList.toggle('dimmed', r + 1 > k);
       }
       /* a spotlight on a face other than the current k would contradict
          the readout, so moving k away from a clicked face clears it */
       if (selFace && selFace !== k) faceRest();
       /* pressed state always names the current k, at rest and in every
          state the slider, Play, and Reset can reach */
       for (var q2 = 0; q2 < cells.length; q2++) {
         if (q2 === 6 || q2 === 8) continue;
         var cellOn = faceOf(q2) === k;
         cells[q2].classList.toggle('sel', cellOn);
         cells[q2].setAttribute('aria-pressed', cellOn ? 'true' : 'false');
       }
       for (var r2 = 0; r2 < barBtns.length; r2++) {
         barBtns[r2].classList.toggle('sel', r2 + 1 === k);
         barBtns[r2].setAttribute('aria-pressed', r2 + 1 === k ? 'true' : 'false');
       }
       var ev = document.getElementById('eigKVal'); if (ev) ev.textContent = String(k);
       kEl.setAttribute('aria-valuetext', 'k ' + k + ' of 1 to 7, kept share ' + CUM[k - 1].toFixed(2) + ' percent');
       keptEl.innerHTML = 'Keeping top <strong>' + k + '</strong> ' + (k === 1 ? 'eigenface holds' : 'eigenfaces holds') + ' <strong>' + CUM[k - 1].toFixed(2) +
         '%</strong> of the total variance. The red bar marks the last one kept.';
     }
     var timers = [];
     var playing = false;
     function stopPlay(announce) {
       var was = playing;
       timers.forEach(function (t) { clearTimeout(t); });
       timers = [];
       playing = false;
       playBtn.textContent = 'Play'; playBtn.setAttribute('aria-label', 'Play the eigenfaces demo');
       keptEl.setAttribute('aria-live', 'polite');
       if (was && announce) { var h = keptEl.innerHTML; keptEl.innerHTML = ''; keptEl.innerHTML = h; }
     }
     playBtn.addEventListener('click', function () {
       if (playing) { stopPlay(true); return; }
       if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { faceRest(); setK(7); info.innerHTML = 'Counted <var>\\(k\\)</var> from 1 to 7 at once, and each added eigenface adds less.'; if (window.siteMath) siteMath.typeset(info); return; }
       playing = true;
       keptEl.setAttribute('aria-live', 'off');
       faceRest();
       playBtn.textContent = 'Stop'; playBtn.setAttribute('aria-label', 'Stop the eigenfaces demo');
       if (typeof playScrollEnsure === 'function') { try { playScrollEnsure(document.getElementById('eigFigDemo')); } catch (e) {} }
       var STEP_MS = 3000;
       var seq = [1, 2, 3, 4, 5, 6, 7];
       setK(1);
       for (var i = 1; i < seq.length; i++) {
         (function (k, at) {
           timers.push(setTimeout(function () { if (playing) setK(k); }, at));
         })(seq[i], i * STEP_MS);
       }
       timers.push(setTimeout(function () { stopPlay(true); }, seq.length * STEP_MS));
     });
     kEl.addEventListener('input', function () { stopPlay(); setK(parseInt(kEl.value, 10)); });
     var eigResetBtn = document.getElementById('eigReset');
     if (eigResetBtn) eigResetBtn.addEventListener('click', function () {
       stopPlay();
       faceRest();
       setK(7);
     });
     var eigFigDemoEl = document.getElementById('eigFigDemo');
     if (eigFigDemoEl) eigFigDemoEl.wtStep = function (ordinal) {
       stopPlay(); faceRest();
       setK(Math.max(1, Math.min(7, Math.round(ordinal) + 1)));
     };
     faceRest();
     setK(7);
   })();
   
