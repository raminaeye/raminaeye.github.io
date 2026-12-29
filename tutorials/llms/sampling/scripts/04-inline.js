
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
            var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
            var ticking = false;
            function spy() {
                ticking = false;
                var y = window.scrollY, mark = y + window.innerHeight * 0.35, id = links[0].getAttribute('href').slice(1);
                if (y > 4) {
                    for (var i = 0; i < heads.length; i++) {
                        if (heads[i] && heads[i].getBoundingClientRect().top + y <= mark) id = heads[i].id;
                    }
                    if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) id = links[links.length - 1].getAttribute('href').slice(1);
                }
                setActive(id);
            }
            function queueSpy() { if (!ticking) { ticking = true; window.requestAnimationFrame(spy); } }
            window.addEventListener('scroll', queueSpy, { passive: true });
            window.addEventListener('resize', queueSpy);
            spy();
            window.addEventListener('load', function () {
                var act = document.querySelector('.tab-strip a.active');
                if (act) centerTab(act);
            });
        })();
    