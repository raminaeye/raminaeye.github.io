
(function(){
  'use strict';
  var fig=document.getElementById('fig-4');
  if(!fig) return;
  var boxes=fig.querySelectorAll('.pp-box'), notes=fig.querySelectorAll('.fig-notes li'),
      prev=document.getElementById('ppPrev'), next=document.getElementById('ppNext'), play=document.getElementById('ppPlay'),
      st=0, timer=null;
  function sync(){
    var i;
    for(i=0;i<boxes.length;i++){boxes[i].classList.toggle('on',i===st); notes[i].classList.toggle('on',i===st);}
    prev.disabled=st===0; next.disabled=st===boxes.length-1;
  }
  function stop(){if(timer){clearInterval(timer);timer=null;} play.textContent='Play';}
  prev.addEventListener('click',function(){stop(); if(st>0){st--;sync();}});
  next.addEventListener('click',function(){stop(); if(st<boxes.length-1){st++;sync();}});
  play.addEventListener('click',function(){
    if(timer){stop();return;}
    if(st>=boxes.length-1){st=0;sync();}
    play.textContent='Pause';
    timer=setInterval(function(){if(st<boxes.length-1){st++;sync();}else stop();},3000);
  });
  sync();
})();
