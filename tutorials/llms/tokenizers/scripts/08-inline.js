
(function () {
  var root = document.getElementById('tokFigDigits');
  if (!root || !window.DC) return;
  var playBtn = root.querySelector('.tk-play');
  /* One entry per SVG variant: packet and path elements plus the packet's rest and end points. */
  var variants = [
    { up: { pkt: 'fig7-wide-pkt-up', path: 'fig7-wide-path-up', sx: 10, sy: 45, ex: 290, ey: 45 },
      lo: { pkt: 'fig7-wide-pkt-lo', path: 'fig7-wide-path-lo', sx: 330, sy: 115, ex: 10, ey: 115 } },
    { up: { pkt: 'fig7-narrow-pkt-up', path: 'fig7-narrow-path-up', sx: 10, sy: 63, ex: 285, ey: 63 },
      lo: { pkt: 'fig7-narrow-pkt-lo', path: 'fig7-narrow-path-lo', sx: 285, sy: 123, ex: 10, ey: 123 } }
  ];
  variants.forEach(function (v) {
    ['up', 'lo'].forEach(function (k) {
      v[k].pktEl = document.getElementById(v[k].pkt);
      v[k].pathEl = document.getElementById(v[k].path);
    });
  });
  var dividers = Array.prototype.slice.call(root.querySelectorAll('.tk-div'));
  var loRest = Array.prototype.slice.call(root.querySelectorAll('.tk-lo-rest'));
  var loGrouped = Array.prototype.slice.call(root.querySelectorAll('.tk-lo-grouped'));
  var upRest = Array.prototype.slice.call(root.querySelectorAll('.tk-up-rest'));
  var upGrouped = Array.prototype.slice.call(root.querySelectorAll('.tk-up-grouped'));
  var playing = false, handles = [], doneCount = 0, atEnd = false;
  var suspended = false, runStart = 0, sweepFrom = 0, sweepDur = 10000, runFrac = 0, runRemaining = 10000;
  function place(el, x, y) { el.setAttribute('cx', x); el.setAttribute('cy', y); }
  function setDividers(op) { dividers.forEach(function (d) { d.setAttribute('opacity', op); }); }
  /* R1-N6: the lower lane shows the ungrouped string at rest; the grouped form
     appears only once Play runs. */
  /* R4-D1: the upper lane shows the grouped form (merged cells 123, 456, 7)
     at the end frame, alongside the lower lane's comma form. */
  function showGrouped(on) {
    loRest.forEach(function (g) { g.style.display = on ? 'none' : ''; });
    loGrouped.forEach(function (g) { g.style.display = on ? '' : 'none'; });
    upRest.forEach(function (g) { g.style.display = on ? 'none' : ''; });
    upGrouped.forEach(function (g) { g.style.display = on ? '' : 'none'; });
  }
  function setButton(label, pressed) { playBtn.textContent = label; playBtn.setAttribute('aria-pressed', pressed ? 'true' : 'false'); }
  function cancelHandles() { handles.forEach(function (h) { h.cancel(); }); handles = []; }
  function setRest() {
    cancelHandles();
    playing = false; atEnd = false; suspended = false;
    variants.forEach(function (v) { place(v.up.pktEl, v.up.sx, v.up.sy); place(v.lo.pktEl, v.lo.sx, v.lo.sy); });
    setDividers('1');
    showGrouped(true);
    setButton('Play', false);
  }
  function showEnd() {
    cancelHandles();
    playing = false; atEnd = true; suspended = false;
    variants.forEach(function (v) { place(v.up.pktEl, v.up.ex, v.up.ey); place(v.lo.pktEl, v.lo.ex, v.lo.ey); });
    setDividers('1');
    showGrouped(true);
    setButton('Replay', true);
  }
  function startSweep(fromFrac, durationMs) {
    doneCount = 0;
    sweepFrom = fromFrac; sweepDur = durationMs; runStart = Date.now();
    variants.forEach(function (v) {
      handles.push(DC.animatePacket(v.up.pktEl, v.up.pathEl, { duration: durationMs, from: fromFrac, to: 1, root: root, onDone: stepDone }));
      handles.push(DC.animatePacket(v.lo.pktEl, v.lo.pathEl, { duration: durationMs, from: fromFrac, to: 1, root: root, onDone: stepDone }));
    });
  }
  function play() {
    if (DC.reducedMotion()) { if (atEnd) setRest(); else showEnd(); return; }
    setRest();
    playing = true;
    setDividers('1');
    showGrouped(true);
    setButton('Pause', true);
    startSweep(0, 10000);
  }
  function stepDone() {
    doneCount++;
    if (doneCount >= 4) { playing = false; atEnd = true; setButton('Replay', false); }
  }
  function pause() { cancelHandles(); playing = false; suspended = false; setButton('Play', false); }
  /* R1-I4: leaving the viewport suspends the sweep from the exact paused
     position (F-479); returning resumes it from that position, not from rest.
     The fraction comes from the painted packet position, so the resumed sweep
     starts exactly where the frozen packet sits; the remaining time comes from
     the sweep clock. The Play state stays on (label Pause, aria-pressed true)
     while suspended. */
  function paintedFrac() {
    var v = window.matchMedia('(max-width: 560px)').matches ? variants[1] : variants[0];
    var cx = parseFloat(v.up.pktEl.getAttribute('cx'));
    var f = (cx - v.up.sx) / (v.up.ex - v.up.sx);
    return Math.max(0, Math.min(1, f));
  }
  function suspendSweep() {
    if (!playing || suspended) return;
    suspended = true;
    runFrac = paintedFrac();
    runRemaining = Math.max(120, sweepDur - (Date.now() - runStart));
    cancelHandles();
  }
  function resumeSweep() {
    if (!playing || !suspended) return;
    suspended = false;
    startSweep(runFrac, runRemaining);
  }
  playBtn.addEventListener('click', function () {
    if (DC.reducedMotion()) { play(); return; }
    if (playing) pause(); else play();
  });
  /* Entrance stagger (F-465): the three lanes enter 120ms apart. */
  DC.stagger(Array.prototype.slice.call(root.querySelectorAll('.tk-lane')), 120);
  DC.bindKeys(root);
  /* Reveal (F-490) and off-screen pause/resume (F-491, F-479, R1-I4). */
  DC.reveal(root, function (visible) { if (!visible) suspendSweep(); else resumeSweep(); });
  setRest();
})();
