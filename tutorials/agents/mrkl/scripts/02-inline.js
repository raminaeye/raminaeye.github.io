
        (function () {
            var nav = document.querySelector('.topnav');
            function onNavScroll() {
                nav.classList.toggle('scrolled', window.scrollY > 4);
            }
            window.addEventListener('scroll', onNavScroll, { passive: true });
            function closeNavPanel(handFocus) {
                var panelEl = document.getElementById('navPanel');
                var toggleEl = document.getElementById('navToggle');
                if (!panelEl || !toggleEl || !panelEl.classList.contains('open')) return;
                var hadFocus = panelEl.contains(document.activeElement);
                panelEl.classList.remove('open');
                toggleEl.setAttribute('aria-expanded', 'false');
                if (hadFocus && handFocus !== false) toggleEl.focus();
            }
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') closeNavPanel();
            });
            window.addEventListener('resize', function () {
                if (window.innerWidth <= 768) return;
                var panelEl = document.getElementById('navPanel');
                var toggleEl = document.getElementById('navToggle');
                var act = document.activeElement;
                var focusInNav = !!(act && ((panelEl && panelEl.contains(act)) || act === toggleEl));
                if (!focusInNav) { closeNavPanel(false); return; }
                if (panelEl) panelEl.classList.remove('open');
                if (toggleEl) toggleEl.setAttribute('aria-expanded', 'false');
                var target = document.querySelector('.nav-links a') || document.querySelector('.wordmark');
                if (target) target.focus();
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
                        closeNavPanel(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
                    } else if (e.target && e.target.closest && e.target.closest('.panel-social a')) {
                        closeNavPanel(true);
                    }
                });
                panel.addEventListener('auxclick', function (e) {
                    if (e.button !== 1) return;
                    if (e.target && e.target.closest && e.target.closest('.panel-link, .panel-social a')) {
                        closeNavPanel(true);
                    }
                });
                document.addEventListener('click', function (e) {
                    if (!panel.classList.contains('open')) return;
                    if (e.target && (panel.contains(e.target) || toggle.contains(e.target))) return;
                    closeNavPanel(false);
                });
                var panelPointerAt = 0;
                document.addEventListener('pointerdown', function (e) {
                    if (e.target && (panel.contains(e.target) || toggle.contains(e.target))) panelPointerAt = Date.now();
                }, true);
                document.addEventListener('focusin', function (e) {
                    if (!panel.classList.contains('open')) return;
                    if (e.target && (panel.contains(e.target) || toggle.contains(e.target))) return;
                    if ((!e.target || e.target === document.body) && Date.now() - panelPointerAt < 1000) return;
                    closeNavPanel(false);
                });
                function onPanelFocusOut(e) {
                    if (e.relatedTarget) return;
                    setTimeout(function () {
                        if (!panel.classList.contains('open')) return;
                        var act = document.activeElement;
                        if (act && (panel.contains(act) || toggle.contains(act))) return;
                        if (Date.now() - panelPointerAt < 1000) return;
                        closeNavPanel(false);
                    }, 0);
                }
                panel.addEventListener('focusout', onPanelFocusOut);
                toggle.addEventListener('focusout', onPanelFocusOut);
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
                    if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
                });
                centerTab(tabEls[id]);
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
                Object.keys(tabEls).forEach(function (id) {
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
    