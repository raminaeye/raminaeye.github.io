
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
            var lockId = null, lockY = null;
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
            links.forEach(function (a, i) {
                a.addEventListener('click', function (e) {
                    e.preventDefault();
                    var id = a.getAttribute('href').slice(1);
                    var head = document.getElementById(id);
                    var maxY = document.documentElement.scrollHeight - window.innerHeight;
                    var y = head.getBoundingClientRect().top + window.scrollY - 84;
                    /* A short final section cannot reach the top line, and the
                       section before it would land on the bottom. Keep that
                       click just short of the bottom, where manual scrolling
                       names the same section. The last chip goes to the bottom. */
                    if (i === links.length - 1) y = maxY;
                    else if (y > maxY - 24) y = Math.max(0, maxY - 24);
                    window.scrollTo(0, Math.max(0, y));
                    if (window.history && history.replaceState) history.replaceState(null, '', '#' + id);
                    /* Hold the clicked chip at its landing spot. A short final
                       section and the section before it share the bottom of
                       the page, so position alone cannot name both. Manual
                       scrolling away from the landing spot releases the hold. */
                    lockId = id; lockY = window.scrollY;
                    setActive(id);
                });
            });
            var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
            var ticking = false;
            function spy() {
                ticking = false;
                var y = window.scrollY, id = links[0].getAttribute('href').slice(1);
                var maxY = document.documentElement.scrollHeight - window.innerHeight;
                if (lockId && lockY !== null && Math.abs(y - lockY) <= 2) {
                    setActive(lockId);
                    return;
                }
                lockId = null; lockY = null;
                if (y > 4) {
                    /* At the page bottom the last section names the chip:
                       on desktop the short References section can never
                       rise to the reading line, and section 7 fills the
                       upper viewport there. The section before it stays
                       reachable by scrolling its heading to the line and
                       by its chip click, which lands just short of the
                       bottom and holds there. */
                    /* Headings that have passed the reading line compete by
                       closeness to it, so a section heading and its first
                       subsection heading just below it do not steal each
                       other. Near the bottom the line reaches further down,
                       because a short final section can never rise to it. */
                    var mark = (maxY - y < 720) ? Math.max(340, window.innerHeight * 0.8) : 160, best = Infinity;
                    for (var i = 0; i < heads.length; i++) {
                        if (!heads[i]) continue;
                        var top = heads[i].getBoundingClientRect().top;
                        if (top <= mark && Math.abs(top - 84) < best) { best = Math.abs(top - 84); id = heads[i].id; }
                    }
                    if (maxY - y <= 2) id = heads[heads.length - 1].id;
                }
                setActive(id);
            }
            function queueSpy() { if (!ticking) { ticking = true; window.requestAnimationFrame(spy); } }
            window.addEventListener('scroll', queueSpy, { passive: true });
            window.addEventListener('resize', queueSpy);
            var hashId = location.hash.slice(1);
            if (tabMap[hashId]) { lockId = hashId; lockY = window.scrollY; }
            spy();
            window.addEventListener('load', function () {
                var act = document.querySelector('.tab-strip a.active');
                if (act) centerTab(act);
            });
        })();
    