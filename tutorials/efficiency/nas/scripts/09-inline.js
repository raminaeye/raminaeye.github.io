
/* Code region cue: shown only where a listing overflows sideways. */
(function(){
  document.querySelectorAll('pre.cs').forEach(function(pre){
    var cue=document.createElement('p'); cue.className='cs-cue'; cue.setAttribute('aria-hidden','true');
    cue.textContent='More code to the right \u2192';
    pre.parentNode.insertBefore(cue,pre);
    function cueCheck(){ cue.style.display=(pre.scrollWidth>pre.clientWidth+1)?'':'none'; }
    cueCheck(); window.addEventListener('resize',cueCheck);
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(cueCheck);
    pre.addEventListener('click',function(){ pre.focus(); });
    pre.addEventListener('keydown',function(e){
      var step=40, page=Math.max(80,pre.clientWidth-40), handled=true;
      if(e.key==='ArrowRight') pre.scrollLeft+=step;
      else if(e.key==='ArrowLeft') pre.scrollLeft-=step;
      else if(e.key==='Home') pre.scrollLeft=0;
      else if(e.key==='End') pre.scrollLeft=pre.scrollWidth;
      else if(e.key==='PageDown') pre.scrollLeft+=page;
      else if(e.key==='PageUp') pre.scrollLeft-=page;
      else handled=false;
      if(handled) e.preventDefault();
    });
  });
})();
