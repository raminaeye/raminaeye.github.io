
/* Code listings scroll sideways from the keyboard, region not page. */
(function () {
  document.querySelectorAll('pre.cs[tabindex]').forEach(function (pre) {
    pre.addEventListener('keydown', function (e) {
      var max = Math.max(0, pre.scrollWidth - pre.clientWidth);
      var step = 40;
      if (e.key === 'ArrowRight') pre.scrollLeft = Math.min(max, pre.scrollLeft + step);
      else if (e.key === 'ArrowLeft') pre.scrollLeft = Math.max(0, pre.scrollLeft - step);
      else if (e.key === 'Home') pre.scrollLeft = 0;
      else if (e.key === 'End') pre.scrollLeft = max;
      else if (e.key === 'PageDown') pre.scrollLeft = max;
      else if (e.key === 'PageUp') pre.scrollLeft = 0;
      else return;
      e.preventDefault();
    });
  });
})();
