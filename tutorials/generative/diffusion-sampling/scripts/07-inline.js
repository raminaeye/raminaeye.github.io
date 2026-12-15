
(function () {
  var cv = document.createElement('canvas').getContext('2d');
  function cidx(t, node) { var n = 0, w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), x; while ((x = w.nextNode())) { if (node.contains(x)) return n; n += x.nodeValue.length; } return -1; }
  function draw() {
    document.querySelectorAll('svg text tspan.rsym').forEach(function (s) {
      var t = s.closest('text'), b = s.nextElementSibling;
      if (!t || !b || !b.classList.contains('rdc')) return;
      if (s._bar && s._bar.parentNode) s._bar.parentNode.removeChild(s._bar);
      var i = cidx(t, s); if (i < 0) return;
      var j0 = cidx(t, b), j1 = j0 + b.textContent.length; if (j0 < 0 || j1 <= j0) return;
      var p, ext, x2 = -1e9;
      try { p = t.getStartPositionOfChar(i); ext = t.getExtentOfChar(i); } catch (e) { return; }
      if (!ext.width) return;
      var cs = getComputedStyle(s), fs = parseFloat(cs.fontSize) || 12;
      cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily;
      var m = cv.measureText('\u221a');
      var txt = t.textContent;
      for (var k = j0; k < j1; k++) { if (/[\u200b\s]/.test(txt.charAt(k))) continue; try { var e2 = t.getExtentOfChar(k); if (e2.width) x2 = Math.max(x2, e2.x + e2.width); } catch (e) {} }
      if (x2 < -1e8) return;
      var sw = Math.max(0.8, fs * 0.065), y = p.y - m.actualBoundingBoxAscent + sw / 2;
      var x1 = p.x + Math.min(ext.width, m.actualBoundingBoxRight) - sw * 0.6;
      var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      ln.setAttribute('class', 'rbar'); ln.setAttribute('data-rt', t.getAttribute('data-rt') || '');
      ln.setAttribute('x1', x1.toFixed(2)); ln.setAttribute('x2', (x2 + fs * 0.06).toFixed(2));
      ln.setAttribute('y1', y.toFixed(2)); ln.setAttribute('y2', y.toFixed(2));
      ln.setAttribute('aria-hidden', 'true');
      ln.style.stroke = cs.fill; ln.style.strokeWidth = sw.toFixed(2); ln.style.strokeLinecap = 'butt';
      if (t.getAttribute('transform')) ln.setAttribute('transform', t.getAttribute('transform'));
      t.parentNode.insertBefore(ln, t.nextSibling); s._bar = ln;
    });
  }
  function soon() { requestAnimationFrame(draw); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
  window.addEventListener('load', draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  document.addEventListener('click', soon); document.addEventListener('input', soon);
})();
