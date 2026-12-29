
        (function () {
            var nav = document.querySelector('.topnav');
            function onNavScroll() {
                nav.classList.toggle('scrolled', window.scrollY > 4);
            }
            window.addEventListener('scroll', onNavScroll, { passive: true });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') {
                    var navPanelEl = document.getElementById('navPanel');
                    var rescueFocus = navPanelEl.classList.contains('open') && navPanelEl.contains(document.activeElement);
                    navPanelEl.classList.remove('open');
                    document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
                    if (rescueFocus) document.getElementById('navToggle').focus();
                }
            });
            window.addEventListener('resize', function () {
                if (window.innerWidth > 768) {
                    var navPanelEl = document.getElementById('navPanel');
                    var rescueFocus = navPanelEl.classList.contains('open') && navPanelEl.contains(document.activeElement);
                    navPanelEl.classList.remove('open');
                    document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
                    if (rescueFocus) document.getElementById('navToggle').focus();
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
            var links = Array.prototype.slice.call(document.querySelectorAll('.tab-strip a.tab-chip[href^="#"]'));
            if (!links.length) return;
            var tabMap = {};
            links.forEach(function (a) { tabMap[a.getAttribute('href').slice(1)] = a; });
            var current = null;
            function centerTab(tab) {
                var strip = tab.parentElement;
                if (!strip || !strip.classList.contains('tab-strip')) return;
                var sr = strip.getBoundingClientRect();
                var pr = tab.getBoundingClientRect();
                strip.scrollLeft += (pr.width >= sr.width) ? (pr.left - sr.left) : (pr.left - sr.left) - (sr.width - pr.width) / 2;
            }
            function setActive(id) {
                if (!tabMap[id] || id === current) return;
                current = id;
                links.forEach(function (a) {
                    var on = a.getAttribute('href') === '#' + id;
                    a.classList.toggle('active', on);
                    if (on) a.setAttribute('aria-current', 'true');
                    else a.removeAttribute('aria-current');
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
    