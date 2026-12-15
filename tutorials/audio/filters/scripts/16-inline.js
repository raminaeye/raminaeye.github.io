/* fix wave 1 row 58: Play and Pause buttons keep the width of their widest label, so the control row never rewraps during Play */
(function () {
  function fit() { document.querySelectorAll('.aud-btn.play').forEach(function (b) { var t = b.textContent; b.style.minWidth = ''; b.textContent = 'Pause'; var w = b.getBoundingClientRect().width; b.textContent = 'Play'; w = Math.max(w, b.getBoundingClientRect().width); b.textContent = t; b.style.minWidth = Math.ceil(w) + 'px'; var c = b.parentNode; c.style.columnGap = ''; if (b.getBoundingClientRect().top > c.firstElementChild.getBoundingClientRect().top + 4) c.style.columnGap = '4px'; }); }
  window.addEventListener('resize', fit);
  fit(); window.addEventListener('load', fit);
})();
