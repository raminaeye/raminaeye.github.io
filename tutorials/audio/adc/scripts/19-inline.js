
/* adc fixwave 12 dropdowns, one open at a time on the whole page. */
(function(){
  function closeAll(except){
    var drops=document.querySelectorAll('.adc-drop.adc-open');
    for(var i=0;i<drops.length;i++){ if(drops[i]!==except){ drops[i].classList.remove('adc-open'); var hh=drops[i].querySelector('.adc-drop-head'); if(hh) hh.setAttribute('aria-expanded','false'); } }
  }
  document.addEventListener('click',function(e){
    var head=e.target.closest ? e.target.closest('.adc-drop-head') : null;
    if(!head) return;
    var drop=head.closest('.adc-drop'); if(!drop) return;
    var open=drop.classList.contains('adc-open');
    closeAll(drop);
    if(open){ drop.classList.remove('adc-open'); head.setAttribute('aria-expanded','false'); }
    else { drop.classList.add('adc-open'); head.setAttribute('aria-expanded','true'); }
  });
})();
