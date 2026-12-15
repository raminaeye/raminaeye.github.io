
/* aria-controls for the chrome toggles tutorial-nav.js builds */
(function () {
    function wire() {
        var nav = document.getElementById('prereqNav');
        var strip = document.getElementById('tabStrip');
        var t = document.querySelectorAll('button.chrome-toggle');
        for (var i = 0; i < t.length; i++) {
            if (nav && nav.contains(t[i])) t[i].setAttribute('aria-controls', 'prereqNav');
            else if (strip) t[i].setAttribute('aria-controls', 'tabStrip');
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
    else wire();
})();
