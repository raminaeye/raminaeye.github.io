
(function(){
  function $(id){return document.getElementById(id);}
  var order=['dinoS1', 'dinoS2', 'dinoS3', 'dinoS4'];
  var prev=$('dinoPrev'),next=$('dinoNext'),playBtn=$('dinoPlay'),resetBtn=$('dinoReset');
  if(!prev||!next||!playBtn||!resetBtn)return;
  var dots=Array.prototype.slice.call(document.querySelectorAll('#dinoWalk .wk-dot'));
  if(dots.length!==order.length)return;
  var cur=order[0],timer=null,dwellMs=3000;
  var DGMAP={dinoS1: ['views','student','teacher'],dinoS2: ['teacher'],dinoS3: ['teacher'],dinoS4: ['student','match','ema']};
  var DGARIA={dinoS1:'In DINO, view 1 goes through the student and view 2 through the teacher, a slow exponential moving average copy of the student. The teacher projection head output has its center subtracted, is sharpened, and sits behind a stop-gradient, and the student is matched to it',
    dinoS2:'The teacher projection head output has the center, the running average of teacher projection head outputs, subtracted from it',
    dinoS3:'The centered teacher projection head output is divided by the small teacher temperature, so each image top projection head output stands out',
    dinoS4:'The student matches the teacher shares, then the teacher follows the student by exponential moving average'};
  function show(id){
    var p=$(id); if(!p)return;
    cur=id;
    order.forEach(function(oid){var el=$(oid); if(el)el.hidden=(oid!==id);});
    var at=order.indexOf(id);
    dots.forEach(function(d,k){
      d.classList.toggle('active',k<=at);
      d.classList.toggle('current',d.getAttribute('data-step')===id);
      if(d.getAttribute('data-step')===id)d.setAttribute('aria-current','step');
      else d.removeAttribute('aria-current');
    });
    var live=$('dinoWalkLive');
    if(live)live.textContent='Step '+(at+1)+' of '+order.length+': '+p.textContent.replace(/\s+/g,' ').trim();
    var dg=DGMAP[id]||[];
    var parts=document.querySelectorAll('#dinoWalk [data-eqk]');
    for(var i=0;i<parts.length;i++){parts[i].classList.toggle('eq-dim',dg.indexOf(parts[i].getAttribute('data-eqk'))<0);parts[i].classList.toggle('eq-hl',dg.indexOf(parts[i].getAttribute('data-eqk'))>=0);}
    var fig=document.querySelector('#dinoWalk svg');
    if(fig&&DGARIA[id])fig.setAttribute('aria-label',DGARIA[id]);
    var ae=document.activeElement;
    prev.disabled=(at===0); prev.style.opacity=(at===0)?'0.45':'';
    next.disabled=(at===order.length-1); next.style.opacity=(at===order.length-1)?'0.45':'';
    if(ae===prev&&prev.disabled)next.focus();
    else if(ae===next&&next.disabled)prev.focus();
  }
  function stop(){if(timer){clearInterval(timer);timer=null;} playBtn.textContent='Play';}
  function isLast(){return cur===order[order.length-1];}
  function tick(){if(isLast()){stop();return;} show(order[order.indexOf(cur)+1]); if(isLast())stop();}
  prev.addEventListener('click',function(){stop(); show(order[Math.max(0,order.indexOf(cur)-1)]);});
  next.addEventListener('click',function(){stop(); show(order[Math.min(order.length-1,order.indexOf(cur)+1)]);});
  playBtn.addEventListener('click',function(){
    if(timer){stop();return;}
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      show(isLast()?order[0]:order[order.indexOf(cur)+1]);return;}
    var restart=isLast();
    playBtn.textContent='Pause';
    timer=setInterval(tick,dwellMs);
    if(restart)show(order[0]);
  });
  resetBtn.addEventListener('click',function(){stop(); show(order[0]);});
  dots.forEach(function(d){d.addEventListener('click',function(){stop(); show(d.getAttribute('data-step'));});});
  show(order[0]);
  var wtDemo = document.getElementById('dinoWalk');
  if (wtDemo) wtDemo.wtStep = function (ordinal) {
    stop();
    show(order[Math.max(0, Math.min(order.length - 1, ordinal | 0))]);
  };
})();
