
(function(){
  if (window.__wtEqDropBound) return;
  window.__wtEqDropBound = true;
  document.addEventListener('click', function(ev){
    var head = ev.target && ev.target.closest ? ev.target.closest('.eq-drop-head') : null;
    if (!head) return;
    var drop = head.closest('.eq-drop');
    if (!drop) return;
    var open = !drop.classList.contains('eq-open');
    var all = document.querySelectorAll('.eq-drop.eq-open');
    for (var i = 0; i < all.length; i++) {
      if (all[i] === drop) continue;
      all[i].classList.remove('eq-open');
      var h = all[i].querySelector('.eq-drop-head');
      if (h) h.setAttribute('aria-expanded', 'false');
    }
    drop.classList.toggle('eq-open', open);
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
})();
