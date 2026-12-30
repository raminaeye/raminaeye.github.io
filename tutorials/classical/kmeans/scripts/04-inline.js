
  /* Tab strip active-chip highlighting (shared) */
  (function () {
    var strip = document.querySelector('.tab-strip');
    if (!strip) return;
    var links = strip.querySelectorAll('.tab-chip');
    if (!links || !links.length) return;
    var tabMap = {};
    links.forEach(function (a) { tabMap[a.getAttribute('href').slice(1)] = a; });
    function centerTab(tab) {
      var strip = tab.parentElement;
      if (!strip || !strip.classList.contains('tab-strip')) return;
      var sr = strip.getBoundingClientRect();
      var pr = tab.getBoundingClientRect();
      strip.scrollLeft += (pr.width >= sr.width) ? (pr.left - sr.left) : (pr.left - sr.left) - (sr.width - pr.width) / 2;
    }
    function setActive(id) {
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      centerTab(tabMap[id]);
    }
    links.forEach(function (a) {
      a.addEventListener('click', function () {
        setActive(a.getAttribute('href').slice(1));
      });
    });
    setActive(links[0].getAttribute('href').slice(1));
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) setActive(en.target.id);
        });
      }, { rootMargin: '-35% 0px -55% 0px' });
      Object.keys(tabMap).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) obs.observe(el);
      });
      window.addEventListener('scroll', function () {
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
          setActive(links[links.length - 1].getAttribute('href').slice(1));
        }
      }, { passive: true });
    }
    window.addEventListener('load', function () {
      var act = document.querySelector('.tab-strip a.active');
      if (act) centerTab(act);
    });
  })();
  
