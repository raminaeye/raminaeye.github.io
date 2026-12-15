
(function(){
  'use strict';
  var box=document.getElementById('rfPipe'); if(!box) return;
  var stages=box.querySelectorAll('.pipe-stage');
  var out=document.getElementById('rpOut');
  var prev=document.getElementById('rpPrev'), next=document.getElementById('rpNext'), play=document.getElementById('rpPlay');
  var NAMES=['Make the game.','Prepare the state.','Pick a move.','Play a game.','Work out each move’s return.','Push.'];
  var st=0, timer=null;
  function sync(){
    for(var i=0;i<stages.length;i++) stages[i].classList.toggle('on', i===st);
    out.textContent=NAMES[st];
    prev.disabled = st===0; next.disabled = st===stages.length-1;
  }
  function stop(){ if(timer){clearInterval(timer); timer=null;} play.textContent='Play'; }
  play.addEventListener('click',function(){
    if(timer){ stop(); return; }
    if(st>=stages.length-1){ st=0; sync(); }
    play.textContent='Pause';
    timer=setInterval(function(){ if(st<stages.length-1){st++; sync();} else stop(); }, 3000);
  });
  prev.addEventListener('click',function(){ stop(); if(st>0){st--; sync();} });
  next.addEventListener('click',function(){ stop(); if(st<stages.length-1){st++; sync();} });
  sync();
})();
