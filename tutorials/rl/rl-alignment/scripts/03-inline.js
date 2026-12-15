
    (function () {
      var nav = document.querySelector('.topnav');
      function onNavScroll() { if (!nav) return; nav.classList.toggle('scrolled', window.scrollY > 8); }
      window.addEventListener('scroll', onNavScroll, { passive: true });
      onNavScroll();
      var toggle = document.getElementById('navToggle');
      var panel = document.getElementById('navPanel');
      if (toggle && panel) {
        toggle.addEventListener('click', function () {
          var open = panel.classList.toggle('open');
          toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      }
    })();
  