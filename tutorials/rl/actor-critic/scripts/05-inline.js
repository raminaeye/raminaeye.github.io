
(function(){
  'use strict';
  var fig=document.getElementById('fig-workers'); if(!fig) return;
  var out=document.getElementById('wkOut'), stepBtn=document.getElementById('wkStep'),
      bA3C=document.getElementById('wkA3C'), bA2C=document.getElementById('wkA2C'),
      a3c=fig.querySelectorAll('.w-arr[data-w]'),
      a2c=fig.querySelectorAll('.w-arr[data-a2c]'),
      mode='a3c', step=0;
  function clear(){var i; for(i=0;i<a3c.length;i++) a3c[i].classList.remove('on'); for(i=0;i<a2c.length;i++) a2c[i].classList.remove('on');}
  function reset(){
    step=0; clear(); stepBtn.disabled=false;
    out.textContent='No worker has updated yet. The arrows stay faint until a worker updates. Step through the arrivals.';
  }
  function setMode(m){
    mode=m; bA3C.setAttribute('aria-pressed', m==='a3c'?'true':'false');
    bA2C.setAttribute('aria-pressed', m==='a2c'?'true':'false'); reset();
  }
  stepBtn.addEventListener('click',function(){
    if(mode==='a3c'){
      if(step>=4) return;
      a3c[step].classList.add('on'); step++;
      out.textContent = step<4
        ? 'Worker '+step+' applied its update to the shared network as soon as it was ready.'
        : 'Worker 4 applied its update. All four have now updated, each at its own time.';
      if(step>=4) stepBtn.disabled=true;
    } else {
      if(step>=1) return;
      var i; for(i=0;i<a2c.length;i++) a2c[i].classList.add('on'); step=1;
      out.textContent='All four workers waited, then their steps joined into one batch update.';
      stepBtn.disabled=true;
    }
  });
  bA3C.addEventListener('click',function(){setMode('a3c');});
  bA2C.addEventListener('click',function(){setMode('a2c');});
  document.getElementById('wkReset').addEventListener('click',reset);
})();
