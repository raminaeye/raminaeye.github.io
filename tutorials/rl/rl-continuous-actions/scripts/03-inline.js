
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
            var clickId = null, clickY = null, clickPending = false;
            links.forEach(function (a) {
                a.addEventListener('click', function () {
                    var id = a.getAttribute('href').slice(1);
                    setActive(id);
                    clickId = id;
                    clickY = null;
                    clickPending = true;
                    setTimeout(function () { clickY = window.scrollY; clickPending = false; }, 100);
                });
            });
            setActive(links[0].getAttribute('href').slice(1));
            function updateActive() {
                if (clickPending) { setActive(clickId); return; }
                if (clickId !== null && clickY !== null) {
                    if (Math.abs(window.scrollY - clickY) <= 2) { setActive(clickId); return; }
                    clickId = null;
                    clickY = null;
                }
                var line = window.innerHeight * 0.4;
                var id = links[0].getAttribute('href').slice(1);
                links.forEach(function (a) {
                    var el = document.getElementById(a.getAttribute('href').slice(1));
                    if (el && el.getBoundingClientRect().top <= line) id = a.getAttribute('href').slice(1);
                });
                if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
                    id = links[links.length - 1].getAttribute('href').slice(1);
                }
                setActive(id);
            }
            window.addEventListener('scroll', updateActive, { passive: true });
            window.addEventListener('resize', updateActive);
            updateActive();
            window.addEventListener('load', function () {
                var act = document.querySelector('.tab-strip a.active');
                if (act) centerTab(act);
            });
        })();
    