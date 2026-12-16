
/* Dropdowns behind equations and figures: one open at a time. */
document.addEventListener('click', function (e) {
  var head = e.target.closest ? e.target.closest('.eq-drop-head,.fig-drop-head') : null;
  if (!head) return;
  var drop = head.closest('.eq-drop,.fig-drop');
  if (!drop) return;
  var wasOpen = drop.classList.contains('eq-open');
  document.querySelectorAll('.eq-drop.eq-open,.fig-drop.eq-open').forEach(function (d) {
    d.classList.remove('eq-open');
    var h2 = d.querySelector('.eq-drop-head,.fig-drop-head');
    if (h2) h2.setAttribute('aria-expanded', 'false');
  });
  if (!wasOpen) {
    drop.classList.add('eq-open');
    head.setAttribute('aria-expanded', 'true');
  }
});
