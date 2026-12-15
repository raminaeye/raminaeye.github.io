
(function () {
  'use strict';
  var root = document.getElementById('tokFigArith');
  if (!root || !window.DC) return;
  DC.reveal(root);
  DC.stagger(Array.prototype.slice.call(root.querySelectorAll('.dc-node-enter')), 120);
  DC.bindKeys(root);
})();
