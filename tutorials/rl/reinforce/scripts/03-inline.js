
(function(){
  'use strict';
  var svg=document.getElementById('rwSvg'); if(!svg) return;
  var out=document.getElementById('rwOut');
  var prev=document.getElementById('rwPrev'), next=document.getElementById('rwNext'), reset=document.getElementById('rwReset'), play=document.getElementById('rwPlay');
  var card=document.getElementById('rfWalkEq');
  var intro=document.getElementById('rfWalkIntro');
  var NS='http://www.w3.org/2000/svg';
  var N=14, GAM=0.8;
  var MOVES=['up','stay','up','stay','up','down','up','stay','up','up','stay','down','stay','down'];
  var BAD=5;
  var R=new Array(N).fill(0); R[3]=1; R[7]=1; R[10]=1; R[13]=-1;   // reward after move t
  var G=new Array(N), g=0; for(var t=N-1;t>=0;t--){ g=R[t]+GAM*g; G[t]=g; }
  // the usual result from each state: a smooth guess, higher than what happened after the bad move
  var V=G.map(function(_,i){var a=G[Math.max(0,i-1)],b=G[i],c=G[Math.min(N-1,i+1)];return (a+b+c)/3*0.9;});
  V[BAD]=G[BAD]+0.22;
  var V2=V.map(function(v,i){return v+0.5*(G[i]-v);});
  var READ=['The game: a game played with the current chances.',
            'The return bars: each bar is the points that followed that step, with a discount of 0.8 in this walkthrough.',
            'The push arrows: every move before a won point is pushed up, good or bad.',
            'The value curve: this curve is the usual result from each state.',
            'The advantage: only the green part of each bar is pushed up now; the red part is pushed down.',
            'The new chances: after the push, this state gives down less chance and up and stay more.',
            'The value curve moves: the solid curve is the new guess of the value network, shifted from the dashed old curve.',
            'The entropy bonus: the bonus keeps the paddle less certain than it would be without it. The gauge at the bottom shows how undecided the paddle is.'];
  var LINES=[[],[0],[1],[2],[3],[3],[4],[5]];
  var VB=['0 0 400 84','0 84 400 160','0 246 400 92','0 84 400 160','0 84 400 160','0 0 400 408','0 84 400 160','0 332 400 76'];
  var P0=[0.46,0.32,0.22], P1=[0.52,0.36,0.12], PNB=[0.58,0.39,0.03];
  function und(p){var h=0;p.forEach(function(x){h-=x*Math.log(x);});return h/Math.log(3);}
  var NSTEP=READ.length, st=0, timer=null;
  function xs(i){return 36+i*25;}
  var ZB=186, SB=50, ZP=300, SP=16, FS='font-size:16px';
  function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);(parent||svg).appendChild(e);return e;}
  function txt(p,x,y,s,anchor,style,cls){var e=el('text',{x:x,y:y,'text-anchor':anchor||'start'},p);if(style)e.setAttribute('style',style);if(cls)e.setAttribute('class',cls);e.textContent=s;return e;}
  function glyph(p,x,y,kind){
    if(kind==='up') el('polygon',{'class':'rf-ink',points:x+','+(y-7)+' '+(x-6)+','+(y+5)+' '+(x+6)+','+(y+5)},p);
    else if(kind==='down') el('polygon',{'class':'rf-ink',points:x+','+(y+7)+' '+(x-6)+','+(y-5)+' '+(x+6)+','+(y-5)},p);
    else el('circle',{'class':'rf-ink',cx:x,cy:y,r:4.5},p);
  }
  function arrow(p,x,y0,len,cls){
    if(Math.abs(len)<3) len = len<0?-3:3;
    var tip=y0-len, d=len>0?1:-1, baseY=tip+d*7;
    if(Math.abs(len)>8) el('line',{'class':'mtd-s '+cls,x1:x,y1:y0,x2:x,y2:baseY,style:'stroke-width:3px'},p);
    el('polygon',{'class':'mtd-f '+cls,points:x+','+tip+' '+(x-5)+','+baseY+' '+(x+5)+','+baseY},p);
  }
  function draw(){
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    var gA=el('g',{}), gB=el('g',{}), gC=el('g',{}), gD=el('g',{}), gE=el('g',{}), gV=el('g',{});
    // row A: the game
    txt(gA,6,18,'1 game','start','font-size:16px;font-weight:700');
    el('line',{'class':'rf-ink-s',x1:20,y1:64,x2:392,y2:64,style:'stroke-width:1.5px'},gA);
    [[3,1],[7,1],[10,1],[13,-1]].forEach(function(q){
      var x=(xs(q[0])+xs(q[0]+1))/2;
      el('circle',{'class':q[1]>0?'rf-g':'rf-red',cx:x,cy:38,r:9},gA);
      if(q[1]>0) el('path',{d:'M'+(x-4.5)+',38 L'+(x-1)+',41.5 L'+(x+5)+',34',style:'stroke:var(--fig-bg);stroke-width:2.2px;fill:none'},gA);
      else el('path',{d:'M'+(x-3.5)+',34.5 L'+(x+3.5)+',41.5 M'+(x+3.5)+',34.5 L'+(x-3.5)+',41.5',style:'stroke:var(--fig-bg);stroke-width:2.2px;fill:none'},gA);
    });
    for(var i=0;i<N;i++) glyph(gA,xs(i),64,MOVES[i]);
    el('circle',{'class':'rf-circ',cx:xs(BAD),cy:64,r:12},gA);
    // row B: return bars
    txt(gB,6,100,'points that followed each step','start',FS,'mtd-sub');
    el('line',{'class':'rf-grey-s',x1:20,y1:ZB,x2:392,y2:ZB,style:'stroke-width:1px'},gB);
    var Vc = st>=6 ? V2 : V;
    for(i=0;i<N;i++){
      var x=xs(i)-8, h=G[i]*SB;
      if(st<3){
        el('rect',{x:x,y:Math.min(ZB,ZB-h),width:16,height:Math.max(1,Math.abs(h)),style:'fill:'+(G[i]>=0?'var(--fig-teal)':'var(--fig-rose)')+';opacity:.55'},gB);
      } else {
        // the part of each bar above the curve is green, the part below is red
        var vb=Vc[i]*SB;
        el('rect',{x:x,y:Math.min(ZB,ZB-h),width:16,height:Math.max(1,Math.abs(h)),style:'fill:var(--fig-muted);opacity:.35'},gB);
        var top=ZB-Math.max(h,vb), mid=ZB-Math.min(h,vb);
        el('rect',{x:x,y:top,width:16,height:Math.max(1,mid-top),style:'fill:'+(h>=vb?'var(--fig-teal)':'var(--fig-rose)')+';opacity:.85'},gB);
      }
    }
    // the value curve lives in its own group so one stage shows the curve alone
    if(st>=3){
      if(st>=6){ var d0=''; for(i=0;i<N;i++) d0+=(i?'L':'M')+xs(i)+','+(ZB-V[i]*SB).toFixed(1);
        el('path',{'class':'rf-curve',d:d0,style:'opacity:.35;stroke-dasharray:4 4'},gV); }
      var d=''; for(i=0;i<N;i++) d+=(i?'L':'M')+xs(i)+','+(ZB-Vc[i]*SB).toFixed(1);
      el('path',{'class':'rf-curve',d:d},gV);
      txt(gV,392,100,'usual result','end','font-size:16px;font-weight:600','mtd-t2');
    }
    // row C: pushes
    txt(gC,6,262,'push on each move','start',FS,'mtd-sub');
    el('line',{'class':'rf-grey-s',x1:20,y1:ZP,x2:392,y2:ZP,style:'stroke-width:1px'},gC);
    if(st>=2){
      for(i=0;i<N;i++){
        var w = st>=4 ? (G[i]-V[i]) : G[i];
        var sc = st>=4 ? SP*2.2 : SP;
        arrow(gC,xs(i),ZP,w*sc,w>=0?'rf-cgn':'rf-cr');
      }
      el('circle',{'class':'rf-circ',cx:xs(BAD),cy:ZP,r:13},gC);
    }
    // row D: chances on the circled state and the undecided gauge
    txt(gD,6,350,'chances, circled state','start',FS,'mtd-sub');
    var P = st>=5 ? P1 : P0, NM=['up','stay','down'];
    P.forEach(function(q,k){
      var y=360+k*16;
      txt(gD,46,y+10,NM[k],'end','font-size:15px','mtd-sub');
      el('rect',{'class':'rf-track',x:52,y:y,width:170,height:11},gD);
      el('rect',{'class':'rf-pi',x:52,y:y,width:170*q,height:11},gD);
      if(st>=5) el('line',{x1:52+170*P0[k],y1:y-2,x2:52+170*P0[k],y2:y+13,style:'stroke:var(--fig-ink);stroke-width:2px;opacity:.6'},gD);
    });
    txt(gE,250,350,'how undecided','start',FS,'mtd-sub');
    el('rect',{'class':'rf-track',x:250,y:362,width:142,height:16,rx:3},gE);
    el('rect',{x:250,y:362,width:142*und(P),height:16,rx:3,style:'fill:var(--fig-teal)'},gE);
    if(st>=7){
      // where the bar would end without the bonus: a white mark inside the bar, a dark stem below it, the label beside the stem
      var tx=250+142*und(PNB);
      el('line',{x1:tx,y1:360,x2:tx,y2:380,style:'stroke:var(--fig-bg);stroke-width:3px'},gE);
      el('line',{x1:tx,y1:380,x2:tx,y2:396,style:'stroke:var(--fig-ink);stroke-width:2px'},gE);
      txt(gE,tx-5,400,'without bonus','end','font-size:15px','mtd-sub');
    }
    // one piece at a time: only the current stage's group shows
    var on=[[gA],[gB],[gC],[gV],[gB,gV],[gD,gA],[gV],[gE]][st];
    if(st===4) gV.setAttribute('style','opacity:.45');
    if(st===5) gA.setAttribute('style','opacity:.45');
    [gA,gB,gC,gD,gE,gV].forEach(function(gg){ if(on.indexOf(gg)<0) gg.setAttribute('class','wd'); });
  }
  function sync(){
    draw();
    svg.setAttribute('viewBox', VB[st]);
    out.textContent=READ[st];
    if(intro) intro.style.display = st===0 ? 'block' : 'none';
    prev.disabled = st===0; next.disabled = st===NSTEP-1;
    if(card){ [].forEach.call(card.querySelectorAll('[data-eqline]'),function(e){ e.classList.toggle('eq-active', LINES[st].indexOf(+e.getAttribute('data-eqline'))>=0); });
      card.classList.toggle('rw-empty', LINES[st].length===0); }
  }
  function stopPlay(){ if(timer){clearInterval(timer); timer=null;} if(play) play.textContent='Play'; }
  prev.addEventListener('click',function(){ stopPlay(); if(st>0){st--; sync();} });
  next.addEventListener('click',function(){ stopPlay(); if(st<NSTEP-1){st++; sync();} });
  reset.addEventListener('click',function(){ stopPlay(); st=0; sync(); });
  play.addEventListener('click',function(){
    if(timer){ stopPlay(); return; }
    if(st>=NSTEP-1){ st=0; sync(); }
    play.textContent='Pause';
    timer=setInterval(function(){ if(st<NSTEP-1){st++; sync();} else stopPlay(); }, 3000);
  });
  /* Walkthrough: the narration steps this tool. wtStep(k) shows
     stage k, one stage per tool segment, no interval started. */
  document.getElementById('rfWalk').wtStep = function (k) {
    stopPlay();
    st = Math.max(0, Math.min(NSTEP - 1, k));
    sync();
  };
  sync();
})();
