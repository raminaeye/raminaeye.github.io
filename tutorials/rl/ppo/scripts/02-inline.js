/* Dropdown toggles are owned by tutorial-nav.js. */

/* Animated image pause. The Pong gif loops forever with no pause control,
   so give it one. Pausing snapshots the current frame onto a canvas in
   place of the image. Readers who prefer reduced motion start paused. */
(function () {
  'use strict';
  var fig = document.getElementById('fig-12');
  if (!fig) return;
  var img = fig.querySelector('img');
  if (!img) return;
  var canvas = document.createElement('canvas');
  canvas.className = 'gif-still';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', img.getAttribute('alt') || '');
  canvas.style.display = 'none';
  canvas.style.setProperty('max-width', '360px', 'important');
  canvas.style.setProperty('width', '100%', 'important');
  canvas.style.height = 'auto';
  canvas.style.margin = '0 auto';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'gif-pause';
  btn.setAttribute('aria-pressed', 'false');
  btn.setAttribute('aria-label', 'Pause animation');
  img.parentNode.insertBefore(canvas, img.nextSibling);
  img.parentNode.insertBefore(btn, canvas.nextSibling);
  var paused = false;
  function pause() {
    if (!img.naturalWidth) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);
    img.style.display = 'none';
    canvas.style.display = 'block';
    paused = true;
    btn.setAttribute('aria-pressed', 'true');
    btn.setAttribute('aria-label', 'Play animation');
  }
  function play() {
    canvas.style.display = 'none';
    img.style.display = 'block';
    paused = false;
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Pause animation');
  }
  btn.addEventListener('click', function () { if (paused) play(); else pause(); });
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (img.complete) pause();
    else img.addEventListener('load', pause);
  }
})();
