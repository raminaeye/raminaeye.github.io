
/* fix wave 2: reserve the widest Play label so the row never reflows */
(function(){ var b = document.getElementById('gmPlay'); if (!b) return;
  function lock(){ var prev = b.textContent, mx = 0; b.style.minWidth = '';
    ['Play', 'Pause'].forEach(function(t){ b.textContent = t; mx = Math.max(mx, b.getBoundingClientRect().width); });
    b.textContent = prev; b.style.minWidth = Math.ceil(mx) + 'px'; }
  lock(); var w0 = window.innerWidth;
  window.addEventListener('resize', function(){ if (window.innerWidth !== w0) { w0 = window.innerWidth; lock(); } });
})();
