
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
        /* Tab strip sync (same pattern as rl.html / ddpg.html): highlight the
           tab for the section currently in view. */
        (function () {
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
            /* A tab click names the section the reader asked for. The jump it
               starts can land at the very bottom (section 11 is short and
               References is short), and the bottom rule below would then
               light References instead. Remember the click so the scroll
               that follows it keeps the clicked tab; a real scroll by the
               reader clears it again. */
            var lastTabClick = 0;
            links.forEach(function (a) {
                a.addEventListener('click', function () {
                    lastTabClick = Date.now();
                    setActive(a.getAttribute('href').slice(1));
                });
            });
            ['wheel', 'touchmove', 'keydown'].forEach(function (ev) {
                window.addEventListener(ev, function () { lastTabClick = 0; }, { passive: true });
            });
            setActive(links[0].getAttribute('href').slice(1));
            if ('IntersectionObserver' in window) {
                var atBottom = false;
                var obs = new IntersectionObserver(function (entries) {
                    if (atBottom) return;
                    entries.forEach(function (en) {
                        if (en.isIntersecting) setActive(en.target.id);
                    });
                }, { rootMargin: '-35% 0px -55% 0px' });
                Object.keys(tabEls).forEach(function (id) {
                    var el = document.getElementById(id);
                    if (el) obs.observe(el);
                });
                window.addEventListener('scroll', function () {
                    atBottom = (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4);
                    if (atBottom && Date.now() - lastTabClick > 2000) {
                        setActive(links[links.length - 1].getAttribute('href').slice(1));
                    }
                }, { passive: true });
            }
            window.addEventListener('load', function () {
                var act = document.querySelector('.tab-strip a.active');
                if (act) centerTab(act);
            });
        })();
    })();
    