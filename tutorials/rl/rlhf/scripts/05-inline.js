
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
            var tabClickAt = 0;
            /* An explicit tab click wins over the scroll spy for a short
               while: the click scrolls the page, and the spy must not
               re-light a different tab at the resting position. A later
               wheel or touch scroll clears the hold at once. */
            function tabSuppressed() { return Date.now() - tabClickAt < 2500; }
            window.addEventListener('wheel', function () { tabClickAt = 0; }, { passive: true });
            window.addEventListener('touchmove', function () { tabClickAt = 0; }, { passive: true });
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
                    tabClickAt = Date.now();
                    setActive(a.getAttribute('href').slice(1));
                });
            });
            setActive(links[0].getAttribute('href').slice(1));
            if ('IntersectionObserver' in window) {
                /* Band 35% to 55% of viewport height: at 1280 px wide the
                   page ends before the section 10 heading can reach the old
                   45% band edge (it stops 45 px below it at max scroll), so
                   scrolling to the bottom left tab 9 lit. The wider band
                   covers that resting position; the closest headings are
                   257 px apart, wider than the 180 px band, so at most one
                   heading is ever in it. */
                var obs = new IntersectionObserver(function (entries) {
                    entries.forEach(function (en) {
                        if (en.isIntersecting && !tabSuppressed()) setActive(en.target.id);
                    });
                }, { rootMargin: '-35% 0px -45% 0px' });
                Object.keys(tabEls).forEach(function (id) {
                    var el = document.getElementById(id);
                    if (el) obs.observe(el);
                });
                window.addEventListener('scroll', function () {
                    if (tabSuppressed()) return;
                    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
                        var ref = document.getElementById('references');
                        if (ref) {
                            var top = ref.getBoundingClientRect().top;
                            var H = window.innerHeight;
                            if (top <= 0 || (top >= H * 0.35 && top <= H * 0.55)) {
                                setActive(links[links.length - 1].getAttribute('href').slice(1));
                            }
                        }
                    }
                }, { passive: true });
            }
            window.addEventListener('load', function () {
                var act = document.querySelector('.tab-strip a.active');
                if (act) centerTab(act);
            });
        })();
    