
(function(){
  function $(id){return document.getElementById(id);}
  var order=['byolS1', 'byolS2', 'byolS3', 'byolS4'];
  var prev=$('byolPrev'),next=$('byolNext'),playBtn=$('byolPlay'),resetBtn=$('byolReset');
  if(!prev||!next||!playBtn||!resetBtn)return;
  var dots=Array.prototype.slice.call(document.querySelectorAll('#byolWalk .wk-dot'));
  if(dots.length!==order.length)return;
  var cur=order[0],timer=null,dwellMs=3000;
  function panelEl(id){return $(id);}
  var DGMAP={byolS1: ['views'],byolS2: ['online','target'],byolS3: ['loss'],byolS4: ['ema']};
  function syncStep(id){
    var dg=DGMAP[id]||[];
    var parts=document.querySelectorAll('#byolWalk [data-eqk]');
    for(var i=0;i<parts.length;i++)
      parts[i].classList.toggle('eq-dim',dg.indexOf(parts[i].getAttribute('data-eqk'))<0);
  }
  function show(id){
    var p=panelEl(id); if(!p)return;
    cur=id;
    order.forEach(function(oid){var el=panelEl(oid); if(el)el.hidden=(oid!==id);});
    var at=order.indexOf(id);
    dots.forEach(function(d,k){
      d.classList.toggle('active',k<=at);
      d.classList.toggle('current',d.getAttribute('data-step')===id);
      d.setAttribute('aria-current',d.getAttribute('data-step')===id?'true':'false');
    });
    syncStep(id);
    prev.disabled=(at===0); prev.style.opacity=(at===0)?'0.45':'';
    next.disabled=(at===order.length-1); next.style.opacity=(at===order.length-1)?'0.45':'';
    if(prev.disabled&&document.activeElement===prev)next.focus();
    if(next.disabled&&document.activeElement===next)prev.focus();
  }
  function stop(){if(timer){clearInterval(timer);timer=null;} playBtn.textContent='Play';}
  function isLast(){return cur===order[order.length-1];}
  function tick(){if(isLast()){stop();return;} show(order[order.indexOf(cur)+1]); if(isLast())stop();}
  prev.addEventListener('click',function(){stop(); show(order[Math.max(0,order.indexOf(cur)-1)]);});
  next.addEventListener('click',function(){stop(); show(order[Math.min(order.length-1,order.indexOf(cur)+1)]);});
  playBtn.addEventListener('click',function(){
    if(timer){stop();return;}
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){show(isLast()?order[0]:order[order.indexOf(cur)+1]);return;}
    var restart=isLast();
    playBtn.textContent='Pause';
    timer=setInterval(tick,dwellMs);
    if(restart)show(order[0]);
  });
  resetBtn.addEventListener('click',function(){stop(); show(order[0]);});
  dots.forEach(function(d){d.addEventListener('click',function(){stop(); show(d.getAttribute('data-step'));});});
  show(order[0]);
  var wtDemo = document.getElementById('byolWalk');
  if (wtDemo) wtDemo.wtStep = function (ordinal) {
    stop();
    show(order[Math.max(0, Math.min(order.length - 1, ordinal | 0))]);
  };
})();
