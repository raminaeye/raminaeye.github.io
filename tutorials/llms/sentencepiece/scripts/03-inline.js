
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
            /* A chip click names its section even when that section
               cannot rise to the reading line, as References cannot.
               The lock holds only at the landing spot; the first
               manual scroll gesture or move away from it hands
               naming back to the scrollspy, so the heading at the
               reading line names the section from then on. */
            var clickId = null, clickY = 0;
            ['wheel', 'touchmove'].forEach(function (ev) {
                window.addEventListener(ev, function () { clickId = null; }, { passive: true });
            });
            window.addEventListener('keydown', function (e) {
                if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].indexOf(e.key) >= 0) clickId = null;
            });
            links.forEach(function (a, i) {
                a.addEventListener('click', function (e) {
                    e.preventDefault();
                    var id = a.getAttribute('href').slice(1);
                    var head = document.getElementById(id);
                    var maxY = document.documentElement.scrollHeight - window.innerHeight;
                    var y = head.getBoundingClientRect().top + window.scrollY - 84;
                    /* A short section near the end cannot reach the top
                       line. Keep its click just short of the bottom, where
                       manual scrolling names the same section. The last
                       chip goes to the bottom and its click lock names
                       it there. */
                    if (i === links.length - 1) y = maxY;
                    else if (y > maxY - 24) y = Math.max(0, maxY - 24);
                    window.scrollTo(0, Math.max(0, y));
                    if (window.history && history.replaceState) history.replaceState(null, '', '#' + id);
                    clickId = id; clickY = window.scrollY;
                    setActive(id);
                });
            });
            var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
            var ticking = false;
            function spy() {
                ticking = false;
                var y = window.scrollY, id = links[0].getAttribute('href').slice(1);
                var maxY = document.documentElement.scrollHeight - window.innerHeight;
                if (clickId && Math.abs(y - clickY) > 2) clickId = null;
                if (clickId) {
                    id = clickId;
                } else if (y > 4) {
                    /* Headings that have passed the reading line compete by
                       closeness to the landing line at 84 px, so a short
                       section is not stolen by the next heading already in
                       view below it. Near the bottom a short final section
                       can never rise to the line, so there every heading
                         competes by closeness alone. At the bottom itself
                       the last section wins outright: on a tall screen its
                       heading can sit far from the line with every reference
                       visible, and closeness would still name the section
                       before it. */
                    var nearBottom = maxY - y < 96, best = Infinity;
                    for (var i = 0; i < heads.length; i++) {
                        if (!heads[i]) continue;
                        var top = heads[i].getBoundingClientRect().top;
                        if ((nearBottom || top <= 160) && Math.abs(top - 84) < best) { best = Math.abs(top - 84); id = heads[i].id; }
                    }
                    if (maxY - y <= 4) id = links[links.length - 1].getAttribute('href').slice(1);
                }
                setActive(id);
            }
            function queueSpy() { if (!ticking) { ticking = true; window.requestAnimationFrame(spy); } }
            window.addEventListener('scroll', queueSpy, { passive: true });
            window.addEventListener('resize', queueSpy);
            /* A deep link names its section at the landing spot, even
               when the browser clamps that landing to the bottom of
               the page, where position alone would name a later
               section. Scrolling away hands naming back. */
            var hashId = location.hash.slice(1);
            if (tabMap[hashId]) { clickId = hashId; clickY = window.scrollY; }
            spy();
            window.addEventListener('load', function () {
                var act = document.querySelector('.tab-strip a.active');
                if (act) centerTab(act);
            });
        })();
    