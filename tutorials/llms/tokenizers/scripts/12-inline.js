
(function () {
  'use strict';
  var root = document.getElementById('tokFigGlitch');
  if (!root || !window.DC) return;
  /* Fixwave 3: static cells are not controls, so they carry no button
     role, no tab stop and no click toggle. The svg aria-label reads them. */
  DC.stagger(Array.prototype.slice.call(root.querySelectorAll('.dc-node-enter')), 120);
  DC.reveal(root);
  DC.bindKeys(root);
})();
