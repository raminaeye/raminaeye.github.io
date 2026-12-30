
(function(){
  function $(id){return document.getElementById(id);}
  var order=['simS1', 'simS2', 'simS3'];
  var prev=$('simPrev'),next=$('simNext'),playBtn=$('simPlay'),resetBtn=$('simReset');
  if(!prev||!next||!playBtn||!resetBtn)return;
  var dots=Array.prototype.slice.call(document.querySelectorAll('#simWalk .wk-dot'));
  if(dots.length!==order.length)return;
  var cur=order[0],timer=null,dwellMs=3000;
  function panelEl(id){return $(id);}
  var DGMAP={simS1: ['views','encoder'],simS2: ['predictor','sg'],simS3: ['views','encoder','predictor2','sg2','match']};
  var DGARIA={simS1:'In SimSiam, both views go through the same encoder with the same weights; view 1 then goes through a predictor; view 2 output sits behind a stop-gradient; the prediction is matched to the other view',simS2:'View 1 goes through the predictor and its prediction is matched to view 2 output, held fixed behind the stop-gradient',simS3:'The views swap: view 2 goes through the predictor and its prediction is matched to view 1 output, held fixed behind the stop-gradient'};
  function syncStep(id){
    var p=panelEl(id); if(!p)return;
    var dg=DGMAP[id]||[];
    var parts=document.querySelectorAll('#simWalk [data-eqk]');
    for(var i=0;i<parts.length;i++){
      var side=parts[i].getAttribute('data-side');
      if(side)parts[i].style.display=((id==='simS3')===(side==='swap'))?'':'none';
      parts[i].classList.toggle('eq-dim',dg.indexOf(parts[i].getAttribute('data-eqk'))<0);
    }
    var fig=document.querySelector('#simWalk svg');
    if(fig&&DGARIA[id])fig.setAttribute('aria-label',DGARIA[id]);
  }
  function show(id){
    var p=panelEl(id); if(!p)return;
    cur=id;
    order.forEach(function(oid){var el=panelEl(oid); if(el)el.hidden=(oid!==id);});
    var at=order.indexOf(id);
    dots.forEach(function(d,k){
      d.classList.toggle('active',k<=at);
      d.classList.toggle('current',d.getAttribute('data-step')===id);
      if(d.getAttribute('data-step')===id)d.setAttribute('aria-current','step');
      else d.removeAttribute('aria-current');
    });
    var live=$('simWalkLive');
    if(live)live.textContent='Step '+(at+1)+' of '+order.length+': '+p.textContent.replace(/\s+/g,' ').trim();
    syncStep(id);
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
      /* Reduced motion: one step per press, no timer, no jump to the end. */
      show(isLast()?order[0]:order[order.indexOf(cur)+1]);return;}
    var restart=isLast();
    playBtn.textContent='Pause';
    timer=setInterval(tick,dwellMs);
    if(restart)show(order[0]);
  });
  resetBtn.addEventListener('click',function(){stop(); show(order[0]);});
  dots.forEach(function(d){d.addEventListener('click',function(){stop(); show(d.getAttribute('data-step'));});});
  show(order[0]);
  var wtDemo = document.getElementById('simWalk');
  if (wtDemo) wtDemo.wtStep = function (ordinal) {
    stop();
    show(order[Math.max(0, Math.min(order.length - 1, ordinal | 0))]);
  };
})();
