
(function () {
  'use strict';
  var root = document.getElementById('tokFigMap');
  if (!root || !window.DC) return;
  var variants = [
    { pkt: 'fig1-wide-pkt', edges: ['fig1-wide-edge0', 'fig1-wide-edge1', 'fig1-wide-edge2'],
      pts: [{ x: 75, y: 210 }, { x: 225, y: 210 }, { x: 375, y: 210 }, { x: 525, y: 210 }] },
    { pkt: 'fig1-narrow-pkt', edges: ['fig1-narrow-edge0', 'fig1-narrow-edge1', 'fig1-narrow-edge2'],
      pts: [{ x: 10, y: 60 }, { x: 10, y: 167 }, { x: 10, y: 304 }, { x: 10, y: 441 }] }
  ];
  variants.forEach(function (v) {
    v.pktEl = document.getElementById(v.pkt);
    v.edgeEls = v.edges.map(function (id) { return document.getElementById(id); });
  });
  var current = 0;
  var handles = [];
  var suspended = false;
  var figVisible = true;
  var pktVisible = true;
  function place(v, i) {
    v.pktEl.setAttribute('cx', v.pts[i].x);
    v.pktEl.setAttribute('cy', v.pts[i].y);
  }
  function cancelHandles() {
    handles.forEach(function (h) { h.cancel(); });
    handles = [];
  }
  function onStep(i) {
    cancelHandles();
    if (DC.reducedMotion() || i === 0 || i === current || suspended) {
      variants.forEach(function (v) { place(v, i); });
      current = i;
      return;
    }
    var from = current;
    current = i;
    if (i < from) {
      variants.forEach(function (v) { place(v, i); });
      return;
    }
    variants.forEach(function (v) {
      handles.push(DC.animatePacket(v.pktEl, v.edgeEls[i - 1],
        { duration: 1400, root: root }));
    });
  }
  var ctrl = DC.controller(root, { steps: 4, onStep: onStep });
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
  function updateVisibility() {
    if (figVisible && pktVisible) resumeAll(); else suspendAll();
  }
  /* Reveal (F-490) and off-screen pause/resume (F-491, F-479, R1-I4): leaving the
     viewport suspends the dwell timer from the exact millisecond; returning
     resumes it. DC.reveal also cancels the packet rAF through the registry. */
  DC.reveal(root, function (visible) { figVisible = visible; updateVisibility(); });
  /* R1-I3: the packet sits at the bottom of this figure, so at scrollY 0 the
     figure is still 63% visible (measured first hand) while the packet is below
     the fold, and the figure-level observer alone keeps Map playing while the
     other steppers pause. Observe the visible variant's packet as well, and
     pause when the moving element itself leaves the viewport. */
  var mq = window.matchMedia('(max-width: 560px)');
  var pktObs = null;
  function currentPkt() { return document.getElementById(mq.matches ? 'fig1-narrow-pkt' : 'fig1-wide-pkt'); }
  function observePkt() {
    if (pktObs) pktObs.disconnect();
    pktObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { pktVisible = en.isIntersecting; updateVisibility(); });
    }, { threshold: 0 });
    pktObs.observe(currentPkt());
  }
  observePkt();
  if (mq.addEventListener) mq.addEventListener('change', observePkt);
  else if (mq.addListener) mq.addListener(observePkt);
  DC.bindKeys(root);
})();
