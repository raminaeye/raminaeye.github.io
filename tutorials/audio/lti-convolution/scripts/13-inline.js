
/* fixwave 2: dropdowns, one open at a time; contents fade lifts at the end. */
(function () {
  document.addEventListener('click', function (e) {
    var head = e.target.closest ? e.target.closest('.lti-drop-head') : null;
    if (!head) return;
    var drop = head.closest('.lti-drop'); if (!drop) return;
    var willOpen = !drop.classList.contains('lti-open');
    var open = document.querySelectorAll('.lti-drop.lti-open');
    for (var i = 0; i < open.length; i++) {
      open[i].classList.remove('lti-open');
      var h = open[i].querySelector('.lti-drop-head');
      if (h) h.setAttribute('aria-expanded', 'false');
    }
    if (willOpen) { drop.classList.add('lti-open'); head.setAttribute('aria-expanded', 'true'); }
  });
  var strip = document.querySelector('.tab-strip');
  if (strip) {
    var check = function () {
      strip.classList.toggle('at-end', strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2);
    };
    strip.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();
  }
})();
