
(function(){
  'use strict';
  var box=document.getElementById('rmPipe'); if(!box) return;
  var stages=box.querySelectorAll('.pipe-stage');
  var out=document.getElementById('rmPipeOut');
  var prev=document.getElementById('rmPipePrev'), next=document.getElementById('rmPipeNext'), play=document.getElementById('rmPipePlay');
  var NAMES=['The gold model writes the labels smaller models learn from.','Smaller reward models train on the gold model\u2019s labels, copying its picks.','The policy is pushed on a proxy with PPO and with best-of-n.','The gold score is measured against how far the policy moved, the distance from where it started.'];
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
  box.wtStep = function (ordinal) { stop(); st = Math.max(0, Math.min(stages.length - 1, ordinal | 0)); sync(); };
})();
