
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
            if (toggle && panel) {
                toggle.addEventListener('click', function () {
                    var open = panel.classList.toggle('open');
                    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
                });
                panel.addEventListener('click', function (e) {
                    if (e.target && e.target.classList && e.target.classList.contains('panel-link')) {
                        panel.classList.remove('open');
                        toggle.setAttribute('aria-expanded', 'false');
                    }
                });
            }
            var links = Array.prototype.slice.call(document.querySelectorAll('.tab-strip a.tab-link[href^="#"]'));
            if (!links.length) return;
            var tabEls = {};
            links.forEach(function (a) { tabEls[a.getAttribute('href').slice(1)] = a; });
            var current = null;
            /* Click guard: after a tab click, the anchor scroll can leave a
               later heading inside the spy band (at 1280x900, clicking tab 11
               leaves References at 401 px, inside the band), so the observer
               would override the clicked tab. While the guard holds, the
               observer and the bottom handler do not override the click.
               The guard lifts 500 ms after the scroll settles, and then
               re-asserts the clicked tab once, so a click always wins after
               the layout settles. Ordinary scrolling never arms the guard,
               so the observer and bottom gate work as before. */
            var clickGuard = null;
            var guardTimer = null;
            var guardCap = null;
            function releaseGuard() {
                guardTimer = null;
                var id = clickGuard;
                clickGuard = null;
                if (id) setActive(id);
            }
            function armGuard(id) {
                clickGuard = id;
                if (guardTimer) clearTimeout(guardTimer);
                guardTimer = setTimeout(releaseGuard, 500);
                if (guardCap) clearTimeout(guardCap);
                guardCap = setTimeout(function () {
                    if (guardTimer) clearTimeout(guardTimer);
                    releaseGuard();
                }, 3000);
            }
            window.addEventListener('scroll', function () {
                if (!clickGuard) return;
                if (guardTimer) clearTimeout(guardTimer);
                guardTimer = setTimeout(releaseGuard, 500);
            }, { passive: true });
            function centerTab(tab) {
                var strip = tab.parentElement;
                if (!strip || !strip.classList.contains('tab-strip')) return;
                var sr = strip.getBoundingClientRect();
                var pr = tab.getBoundingClientRect();
                strip.scrollLeft += (pr.width >= sr.width) ? (pr.left - sr.left) : (pr.left - sr.left) - (sr.width - pr.width) / 2;
            }
            function setActive(id) {
                if (!tabEls[id] || id === current) return;
                current = id;
                links.forEach(function (a) {
                    a.classList.toggle('active', a.getAttribute('href') === '#' + id);
                });
                centerTab(tabEls[id]);
            }
            links.forEach(function (a) {
                a.addEventListener('click', function () {
                    var id = a.getAttribute('href').slice(1);
                    setActive(id);
                    armGuard(id);
                });
            });
            setActive(links[0].getAttribute('href').slice(1));
            if ('IntersectionObserver' in window) {
                var obs = new IntersectionObserver(function (entries) {
                    if (clickGuard) return;
                    entries.forEach(function (en) {
                        if (en.isIntersecting) setActive(en.target.id);
                    });
                }, { rootMargin: '-35% 0px -55% 0px' });
                Object.keys(tabEls).forEach(function (id) {
                    var el = document.getElementById(id);
                    if (el) obs.observe(el);
                });
                window.addEventListener('scroll', function () {
                    if (clickGuard) return;
                    var last = document.getElementById(links[links.length - 1].getAttribute('href').slice(1));
                    if (last && last.getBoundingClientRect().top <= 0) {
                        setActive(links[links.length - 1].getAttribute('href').slice(1));
                    }
                }, { passive: true });
            }
            window.addEventListener('load', function () {
                var act = document.querySelector('.tab-strip a.active');
                if (act) centerTab(act);
            });
        })();
    