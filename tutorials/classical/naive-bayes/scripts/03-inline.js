
  /* Nav toggle (shared) */
  (function () {
    var nav = document.querySelector('.topnav');
    function onNavScroll() {
        nav.classList.toggle('scrolled', window.scrollY > 4);
    }
    window.addEventListener('scroll', onNavScroll, { passive: true });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            document.getElementById('navPanel').classList.remove('open');
            document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
        }
    });
    window.addEventListener('resize', function () {
        if (window.innerWidth > 768) {
            document.getElementById('navPanel').classList.remove('open');
            document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
        }
    });
    onNavScroll();
    var toggle = document.getElementById('navToggle');
    var panel = document.getElementById('navPanel');
    if (!toggle || !panel) return;
    toggle.addEventListener('click', function () {
      var open = panel.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  })();
  
