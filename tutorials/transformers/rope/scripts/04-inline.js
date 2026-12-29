
        (function () {
            var nav = document.querySelector('.topnav');
            function onNavScroll() {
                nav.classList.toggle('scrolled', window.scrollY > 4);
            }
            window.addEventListener('scroll', onNavScroll, { passive: true });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') {
                    var wasOpen = document.getElementById('navPanel').classList.contains('open');
                    document.getElementById('navPanel').classList.remove('open');
                    document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
                    if (wasOpen) document.getElementById('navToggle').focus();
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
                    if (on) { a.setAttribute('aria-current', 'location'); } else { a.removeAttribute('aria-current'); }
                });
                centerTab(tabMap[id]);
            }
            var clickLockUntil = 0, clickTarget = null, clickTimer = null;
            links.forEach(function (a) {
                a.addEventListener('click', function () {
                    clickLockUntil = Date.now() + 900;
                    clickTarget = a.getAttribute('href').slice(1);
                    setActive(clickTarget);
                    if (clickTimer) clearTimeout(clickTimer);
                    clickTimer = setTimeout(function () { clickLockUntil = 0; clickTarget = null; onScroll(); }, 950);
                });
            });
            setActive(links[0].getAttribute('href').slice(1));
            function onScroll() {
                var band = window.innerHeight * 0.35;
                if (Date.now() < clickLockUntil && clickTarget) {
                    var t = document.getElementById(clickTarget);
                    if (t && Math.abs(t.getBoundingClientRect().top - 84) <= window.innerHeight * 0.5) { setActive(clickTarget); return; }
                    clickLockUntil = 0; clickTarget = null;
                }
                if (window.scrollY <= 4) { setActive(links[0].getAttribute('href').slice(1)); return; }
                var doc = document.documentElement;
                if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) {
                    setActive(links[links.length - 1].getAttribute('href').slice(1)); return;
                }
                var best = null;
                links.forEach(function (a) {
                    var el = document.getElementById(a.getAttribute('href').slice(1));
                    if (el && el.getBoundingClientRect().top <= band) best = a;
                });
                if (best) setActive(best.getAttribute('href').slice(1));
            }
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
            window.addEventListener('load', function () {
                var act = document.querySelector('.tab-strip a.active');
                if (act) centerTab(act);
            });
        })();
    