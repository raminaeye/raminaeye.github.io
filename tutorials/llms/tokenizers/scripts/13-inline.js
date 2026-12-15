
(function () {
  'use strict';
  var root = document.getElementById('tokFigChat');
  if (!root || !window.DC) return;
  var variants = [
    { pkt: 'fig13-wide-pkt', path: 'fig13-wide-path', fracs: [0, 0.487, 1], prev: 0, handle: null },
    { pkt: 'fig13-narrow-pkt', path: 'fig13-narrow-path', fracs: [0, 0.448, 1], prev: 0, handle: null }
  ];
  variants.forEach(function (v) {
    v.pktEl = document.getElementById(v.pkt);
    v.pathEl = document.getElementById(v.path);
  });
  function placeAt(v, frac) {
    var total = v.pathEl.getTotalLength();
    var pt = v.pathEl.getPointAtLength(frac * total);
    v.pktEl.setAttribute('cx', pt.x);
    v.pktEl.setAttribute('cy', pt.y);
  }
  function movePacket(v, to) {
    if (v.handle) { v.handle.cancel(); v.handle = null; }
    if (DC.reducedMotion() || suspended) { placeAt(v, to); v.prev = to; return; }
    v.handle = DC.animatePacket(v.pktEl, v.pathEl, { duration: 1400, from: v.prev, to: to, root: root });
    v.prev = to;
  }
  var stepNodes = Array.prototype.slice.call(root.querySelectorAll('[data-dc-step]'));
  var suspended = false;
  var ctrl = DC.controller(root, {
    steps: 3,
    dwellMs: 3000,
    onStep: function (i) {
      stepNodes.forEach(function (n) {
        var r = n.querySelector('rect.dc-node');
        if (r) r.classList.toggle('dc-node-active', parseInt(n.getAttribute('data-dc-step'), 10) === i);
      });
      variants.forEach(function (v) { movePacket(v, v.fracs[i]); });
    }
  });
  function suspendAll() {
    if (suspended) return;
    suspended = true;
    ctrl.suspend();
    variants.forEach(function (v) { if (v.handle) { v.handle.cancel(); v.handle = null; } });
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
  variants.forEach(function (v) { placeAt(v, 0); });
})();
