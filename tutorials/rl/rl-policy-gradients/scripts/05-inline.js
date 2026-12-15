
/* Drop-downs under each equation (eq-sections plan sections 22, 44.2): tap opens one, closes the rest. */
(function(){
  function closeAll(except){
    var drops=document.querySelectorAll('.eq-drop.eq-open');
    for(var i=0;i<drops.length;i++){ if(drops[i]!==except){ drops[i].classList.remove('eq-open'); var hh=drops[i].querySelector('.eq-drop-head'); if(hh) hh.setAttribute('aria-expanded','false'); } }
  }
  document.addEventListener('click',function(e){
    var head=e.target.closest ? e.target.closest('.eq-drop-head') : null;
    if(!head) return;
    var drop=head.closest('.eq-drop'); if(!drop) return;
    var open=drop.classList.contains('eq-open');
    closeAll(drop);
    if(open){ drop.classList.remove('eq-open'); head.setAttribute('aria-expanded','false'); }
    else { drop.classList.add('eq-open'); head.setAttribute('aria-expanded','true'); }
  });
})();
