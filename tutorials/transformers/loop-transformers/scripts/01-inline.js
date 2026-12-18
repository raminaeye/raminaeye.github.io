
(function(){
var demo=document.getElementById('loop-chain-demo');
var slider=document.getElementById('loop-chain-passes');
var out=document.getElementById('loop-chain-readout');
var svg=document.getElementById('loop-chain-svg');
var play=document.getElementById('loop-chain-play');
var names=['a','b','c','d','e','f','g','h'];
var reads=['Pass 0, h points to g and cannot see the value yet.','Pass 1, reach doubles to two names, checks mark names inside reach from h.','Pass 2, reach four names.','Pass 3, reach eight names, the whole chain, answer reached, h holds 7.','Pass 4, extra pass the proof allows, reach stays whole chain.','Pass 5, extra passes the proof allows, h holds 7.'];
var cur=5,timer=null,paused=false;
function render(p,announce){
 cur=Math.max(0,Math.min(5,p|0)); slider.value=cur;
 var reach=Math.min(8,Math.pow(2,cur)); if(cur===0)reach=1;
 var s='<rect x="1" y="1" width="638" height="298" rx="14" fill="#fbfcfd" stroke="#e2e8f0" stroke-width="1.2"/>';
 s+='<text x="320" y="36" text-anchor="middle" font-size="21" font-weight="700" fill="#1e293b">Reach from h, '+reach+' of 8 names</text>';
 for(var i=0;i<8;i++){
  var row=Math.floor(i/4),col=i%4,x=52+col*142,y=64+row*88;
  var resolved=(8-i)<=reach;
  var fill=resolved?'#ecfdf5':'#f1f5f9',stroke=resolved?'#059669':'#475569',ink=resolved?'#047857':'#334155';
  var label=names[i]+(i===0?' = 7':(resolved?' \u2713':''));
  s+='<rect x="'+x+'" y="'+y+'" width="112" height="52" rx="12" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
  s+='<text x="'+(x+56)+'" y="'+(y+27)+'" text-anchor="middle" dominant-baseline="central" font-size="20" font-weight="700" fill="'+ink+'">'+label+'</text>';
  if(i>0){var px=52+((i-1)%4)*142,py=64+Math.floor((i-1)/4)*88;
   if(py===y)s+='<line x1="'+(x-4)+'" y1="'+(y+26)+'" x2="'+(px+118)+'" y2="'+(py+26)+'" stroke="#d97706" stroke-width="3.5"/><path d="M '+(px+124)+' '+(py+18)+' L '+(px+112)+' '+(py+26)+' L '+(px+124)+' '+(py+34)+' z" fill="#d97706"/>';
   else s+='<path d="M '+(x+56)+' '+(y-4)+' L '+(x+56)+' 140 L '+(px+56)+' 140 L '+(px+56)+' '+(py+60)+'" fill="none" stroke="#d97706" stroke-width="3.5"/><path d="M '+(px+48)+' '+(py+64)+' L '+(px+56)+' '+(py+52)+' L '+(px+64)+' '+(py+64)+' z" fill="#d97706"/><rect x="180" y="121" width="88" height="30" rx="8" fill="#fbfcfd" stroke="#e2e8f0"/><text x="224" y="142" text-anchor="middle" font-size="20" font-weight="700" fill="#b45309">e to d</text>';}
 }
 s+='<text x="320" y="262" text-anchor="middle" font-size="20" font-weight="700" fill="'+(cur>=3?'#047857':'#334155')+'">'+(cur>=3?'h = 7 \u2713':'h cannot see 7 yet')+'</text>';
 svg.innerHTML=s;
 out.setAttribute('aria-live',announce===false?'off':'polite');
 out.textContent=reads[cur];
}
demo.wtStep=function(ordinal){if(typeof ordinal!=='number'||!isFinite(ordinal)||ordinal%1!==0)return;stop();paused=false;render(ordinal,true);};
function stop(){if(timer){clearInterval(timer);timer=null;play.textContent='Play';}}
play.addEventListener('click',function(){
 if(timer){stop();paused=true;play.textContent='Resume';return;}
 if(!paused||cur>=5)render(0,true);
 paused=false;
 play.textContent='Pause';
 timer=setInterval(function(){if(cur>=5){stop();render(5,true);return;}render(cur+1,false);if(cur>=5){stop();render(5,true);}},2000);
});
slider.addEventListener('input',function(){stop();paused=false;render(parseInt(slider.value,10),true);});
render(5,true);
})();
