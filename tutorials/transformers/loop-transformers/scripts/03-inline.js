
    document.addEventListener('click', function (ev) {
      var head = ev.target && ev.target.closest ? ev.target.closest('.code-drop-head') : null;
      if (!head) return;
      var drop = head.closest('.code-drop');
      if (!drop) return;
      ev.stopPropagation();
      var open = !drop.classList.contains('code-open');
      drop.classList.toggle('code-open', open);
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      drop.setAttribute('data-wt-reader', open ? 'open' : 'closed');
    }, true);
    