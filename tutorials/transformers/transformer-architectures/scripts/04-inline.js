
        (function () {
            var nav = document.querySelector('.topnav');
            function onNavScroll() {
                nav.classList.toggle('scrolled', window.scrollY > 4);
            }
            window.addEventListener('scroll', onNavScroll, { passive: true });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') {
                    var wasOpen = panel && panel.classList.contains('open');
                    setMenu(false);
                    if (wasOpen && toggle) toggle.focus();
                }
            });
            window.addEventListener('resize', function () {
                if (window.innerWidth > 768) {
                    setMenu(false);
                }
            });
            onNavScroll();
            var toggle = document.getElementById('navToggle');
            var panel = document.getElementById('navPanel');
            function setMenu(open) {
                if (!toggle || !panel) return;
                panel.classList.toggle('open', open);
                toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
                toggle.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
            }
            if (toggle && panel) {
                toggle.addEventListener('click', function () {
                    setMenu(!panel.classList.contains('open'));
                });
                /* Keep keyboard focus inside the open phone menu instead
                   of letting it walk behind the panel. */
                document.addEventListener('keydown', function (e) {
                    if (e.key !== 'Tab' || !panel.classList.contains('open')) return;
                    var items = [toggle].concat(Array.prototype.slice.call(
                        panel.querySelectorAll('a[href]')));
                    var idx = items.indexOf(document.activeElement);
                    if (idx === -1) return;
                    if ((!e.shiftKey && idx === items.length - 1) ||
                        (e.shiftKey && idx === 0)) { setMenu(false); return; }
                    e.preventDefault();
                    var step = e.shiftKey ? -1 : 1;
                    items[(idx + step + items.length) % items.length].focus();
                });
                document.addEventListener('click', function (e) {
                    if (!panel.classList.contains('open')) return;
                    if (panel.contains(e.target) || toggle.contains(e.target)) return;
                    setMenu(false);
                });
                panel.addEventListener('click', function (e) {
                    if (e.target && e.target.classList && e.target.classList.contains('panel-link')) {
                        setMenu(false);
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
                var first = current === null;
                current = id;
                links.forEach(function (a) {
                    var on = a.getAttribute('href') === '#' + id;
                    a.classList.toggle('active', on);
                    if (on) a.setAttribute('aria-current', 'location');
                    else a.removeAttribute('aria-current');
                });
                centerTab(tabMap[id]);
            }
            var lockUntil = 0, clickId = null, clickY = null, userMoved = false, lastY = window.scrollY;
            links.forEach(function (a) {
                a.addEventListener('click', function (e) {
                    lockUntil = Date.now() + 900;
                    clickId = a.getAttribute('href').slice(1);
                    clickY = null; userMoved = false; lastY = window.scrollY;
                    setTimeout(function () { clickY = window.scrollY; }, 950);
                    setActive(clickId);
                    if (e.detail === 0) {
                        var dest = document.getElementById(clickId);
                        if (dest) { dest.setAttribute('tabindex', '-1'); setTimeout(function () { dest.focus({ preventScroll: true }); }, 60); }
                    }
                    /* Fast scroll during chip travel must not leave a stale
                       highlight: recheck once the lock expires. */
                    setTimeout(checkBottom, 950);
                });
            });
            function markOverflow() {
                var strip = links[0].parentElement;
                if (strip) strip.classList.toggle('overflows', strip.scrollWidth > strip.clientWidth + 1);
            }
            function checkBottom() {
                markOverflow();
                if (Date.now() < lockUntil) return;
                if (clickId && !userMoved && clickY !== null && Math.abs(window.scrollY - clickY) < 80) {
                    setActive(clickId); return;
                }
                var doc = document.documentElement;
                if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
                    setActive(links[links.length - 1].getAttribute('href').slice(1));
                    return;
                }
                var line = Math.min(window.innerHeight * 0.2, 160), best = null;
                links.forEach(function (a) {
                    var el = document.getElementById(a.getAttribute('href').slice(1));
                    if (el && el.getBoundingClientRect().top <= line) best = a.getAttribute('href').slice(1);
                });
                setActive(best || links[0].getAttribute('href').slice(1));
            }
            var initialHash = location.hash ? location.hash.slice(1) : '';
            if (tabMap[initialHash]) {
                lockUntil = Date.now() + 1400;
                clickId = initialHash;
                setActive(initialHash);
            } else {
                setActive(links[0].getAttribute('href').slice(1));
            }
            checkBottom();
            /* Chrome toggles are built by tutorial-nav.js without
               aria-controls; wire each to the region it opens. */
            function wireChromeToggles() {
                var toggles = document.querySelectorAll('button.chrome-toggle');
                var regions = [document.getElementById('prereqNav'),
                               document.getElementById('onThisPageStrip')];
                toggles.forEach(function (b, i) {
                    if (regions[i]) b.setAttribute('aria-controls', regions[i].id);
                });
            }
            document.addEventListener('DOMContentLoaded', wireChromeToggles);
            window.addEventListener('load', wireChromeToggles);
            document.querySelectorAll('a.xref[href^="#"]').forEach(function (a) {
                a.addEventListener('click', function (e) {
                    if (e.detail !== 0) return;
                    var dest = document.getElementById(a.getAttribute('href').slice(1));
                    if (dest) { dest.setAttribute('tabindex', '-1'); setTimeout(function () { dest.focus({ preventScroll: true }); }, 60); }
                });
            });
            window.addEventListener('scroll', function () {
                if (Date.now() < lockUntil && Math.abs(window.scrollY - lastY) > 300) userMoved = true;
                lastY = window.scrollY;
                checkBottom();
            }, { passive: true });
            window.addEventListener('resize', checkBottom);
            window.addEventListener('load', function () {
                var act = document.querySelector('.tab-strip a.active');
                if (act) centerTab(act);
            });
        })();
    