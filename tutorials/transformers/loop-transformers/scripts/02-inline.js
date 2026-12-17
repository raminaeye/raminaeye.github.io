
  (function () {
    if (window.__wtEqDropBound) return;
    window.__wtEqDropBound = true;
    document.addEventListener('click', function (ev) {
      var head = ev.target && ev.target.closest ? ev.target.closest('.eq-drop-head') : null;
      if (head) {
        var drop = head.closest('.eq-drop');
        if (!drop) return;
        var open = !drop.classList.contains('eq-open');
        var card = drop.closest('.eq-card'); var all = card ? card.querySelectorAll('.eq-drop.eq-open') : [];
        for (var i = 0; i < all.length; i++) {
          if (all[i] === drop) continue;
          all[i].classList.remove('eq-open');
          var h = all[i].querySelector('.eq-drop-head');
          if (h) h.setAttribute('aria-expanded', 'false');
        }
        drop.classList.toggle('eq-open', open);
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }
      var fhead = ev.target && ev.target.closest ? ev.target.closest('.fig-drop-head') : null;
      if (fhead) {
        var fdrop = fhead.closest('.fig-drop');
        if (!fdrop) return;
        var fopen = !fdrop.classList.contains('fig-open');
        fdrop.classList.toggle('fig-open', fopen);
        fhead.setAttribute('aria-expanded', fopen ? 'true' : 'false');
      }
    });
  })();
  