
/* Fix wave: mark code blocks that scroll at phone widths, so the reader can
   see there is more code past the right edge (M2(B) affordance). */
(function(){
  function mark(){var ps=document.querySelectorAll('pre.cs');for(var i=0;i<ps.length;i++){ps[i].classList.toggle('cs-scroll', ps[i].scrollWidth > ps[i].clientWidth + 1);}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mark);else mark();
  window.addEventListener('load',mark);
  window.addEventListener('resize',mark);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(mark);
})();
