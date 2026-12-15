
      // Per-line drop-downs on the equation cards: tap a line name to open its
      // Intuition, Mathematics and Example; only one drop-down is open at a time.
      document.addEventListener('click', function (e) {
        var head = e.target.closest('.eq-drop-head');
        if (!head) return;
        var drop = head.closest('.eq-drop');
        if (!drop) return;
        var wasOpen = drop.classList.contains('eq-open');
        document.querySelectorAll('.eq-drop.eq-open').forEach(function (d) {
          d.classList.remove('eq-open');
          var h2 = d.querySelector('.eq-drop-head');
          if (h2) h2.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          drop.classList.add('eq-open');
          head.setAttribute('aria-expanded', 'true');
        }
      });
    