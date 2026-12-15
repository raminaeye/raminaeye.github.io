
    (function () {
      document.addEventListener('click', function (e) {
        var head = e.target.closest('.eq-drop-head');
        if (!head) return;
        var drop = head.closest('.eq-drop');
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
    })();
    