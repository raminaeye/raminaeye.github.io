
(function () {
  'use strict';
  var root = document.getElementById('tokFigWhen');
  if (!root || !window.DC) return;
  var variants = [
    { pkt: 'fig5-wide-pkt', path: 'fig5-wide-path',
      pts: [{ x: 100, y: 150 }, { x: 300, y: 150 }, { x: 500, y: 150 }] },
    { pkt: 'fig5-narrow-pkt', path: 'fig5-narrow-path',
      pts: [{ x: 280, y: 82 }, { x: 280, y: 216 }, { x: 280, y: 350 }] }
  ];
  variants.forEach(function (v) {
    v.pktEl = document.getElementById(v.pkt);
    v.pathEl = document.getElementById(v.path);
  });
  var current = 0;
  var handles = [];
  function place(v, i) {
    v.pktEl.setAttribute('cx', v.pts[i].x);
    v.pktEl.setAttribute('cy', v.pts[i].y);
  }
  function cancelHandles() {
    handles.forEach(function (h) { h.cancel(); });
    handles = [];
  }
  function onStep(i) {
    if (DC.reducedMotion() || suspended) {
      cancelHandles();
      variants.forEach(function (v) { place(v, i); });
      current = i;
      return;
    }
    var from = current / 2;
    var to = i / 2;
    current = i;
    if (from === to) {
      cancelHandles();
      variants.forEach(function (v) { place(v, i); });
      return;
    }
    cancelHandles();
    variants.forEach(function (v) {
      handles.push(DC.animatePacket(v.pktEl, v.pathEl,
        { duration: 1400, from: from, to: to, root: root }));
    });
  }
  var suspended = false;
  var ctrl = DC.controller(root, { steps: 3, onStep: onStep });
  function suspendAll() {
    if (suspended) return;
    suspended = true;
    ctrl.suspend();
    cancelHandles();
  }
  function resumeAll() {
    if (!suspended) return;
    suspended = false;
    ctrl.resume();
  }
  DC.stagger(Array.prototype.slice.call(root.querySelectorAll('.dc-node-enter')), 120);
  /* Reveal (F-490) and off-screen pause/resume (F-491, F-479, R1-I4): leaving the
     viewport suspends the dwell timer from the exact millisecond; returning
     resumes it. DC.reveal also cancels the packet rAF through the registry. */
  DC.reveal(root, function (visible) { if (visible) resumeAll(); else suspendAll(); });
  DC.bindKeys(root);
})();
