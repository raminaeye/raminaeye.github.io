
/* Code cue: shown only when a listing actually overflows sideways. */
(function(){
  function cues(){
    document.querySelectorAll('pre.cs').forEach(function(pre){
      var cue=pre.nextElementSibling;
      var over=pre.scrollWidth>pre.clientWidth+1;
      if(over&&!(cue&&cue.classList.contains('code-cue'))){
        cue=document.createElement('p');cue.className='code-cue';
        cue.textContent='This listing scrolls sideways. Focus it and use the arrow keys.';
        pre.parentNode.insertBefore(cue,pre.nextSibling);
      }else if(!over&&cue&&cue.classList.contains('code-cue')){cue.remove();}
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cues);else cues();
  window.addEventListener('load',cues);window.addEventListener('resize',cues);
})();
