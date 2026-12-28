
(function(){
  'use strict';
  /* core start */
  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function softmax(th){var m=Math.max.apply(null,th),e=th.map(function(x){return Math.exp(x-m);}),s=e.reduce(function(a,b){return a+b;},0);return e.map(function(x){return x/s;});}
  function pick(p,u){var a=0,c=p[0];while(u>c&&a<2){a++;c+=p[a];}return a;}
  // each step t is one finished game: the paddle meets this state once, the game is won (+1) or lost (-1), then one update
  var PW=[0.95,0.85,0.75], NPTS=40, RUNS=30, HIGH=2;
  // u: 0 none, 1 the usual result, 2 too high (the usual result plus two points per game)
  function runSet(seedSet,eta,u){
    var rnd=mulberry32(seedSet), runs=[], ends=[];
    for(var r=0;r<RUNS;r++){
      var z=[0,0,0], tr=[softmax(z)[0]];
      for(var t=0;t<NPTS;t++){
        var p=softmax(z), uu=rnd(), w=rnd(), a=pick(p,uu), R=(w<PW[a])?1:-1;
        var V=0; for(var i=0;i<3;i++) V+=p[i]*(2*PW[i]-1);
        var bl= u<=1 ? u*V : V+(u-1)*HIGH;
        for(var b=0;b<3;b++) z[b]+=eta*(R-bl)*((b===a?1:0)-p[b]);
        tr.push(softmax(z)[0]);
      }
      runs.push(tr); ends.push(tr[NPTS]);
    }
    var m=ends.reduce(function(a,b){return a+b;},0)/RUNS;
    var sd=Math.sqrt(ends.reduce(function(a,b){return a+(b-m)*(b-m);},0)/RUNS);
    return {runs:runs, ends:ends, mean:m, sd:sd};
  }
  // the highlighted run: the one that ends nearest the middle of the band
  function repRun(D){var k=0;for(var r=1;r<D.ends.length;r++) if(Math.abs(D.ends[r]-D.mean)<Math.abs(D.ends[k]-D.mean)) k=r;return k;}
  /* core end */
  if (typeof window === 'undefined') { module.exports = {mulberry32:mulberry32, softmax:softmax, pick:pick, runSet:runSet, repRun:repRun}; return; }

  var STEPS=[0.1,0.2,0.3,0.45,0.6], NSETS=8;
  var NS='http://www.w3.org/2000/svg';
  var svg=document.getElementById('rtSvg'), out=document.getElementById('rtOut');
  var base=document.getElementById('rtBase'), step=document.getElementById('rtStep');
  var playB=document.getElementById('rtPlay'), resetB=document.getElementById('rtReset');
  var prevB=document.getElementById('rtPrev'), nextB=document.getElementById('rtNext');
  if(!svg) return;
  var st={set:1, data:null, usual:null, shown:NPTS, running:false, t0:0, last:0, piece:0};
  var X0=64, X1=326, Y0=242, Y1=88, SX=366, ZY=290;
  var VB=['0 0 400 268','0 0 400 268','0 252 400 80'];
  function xp(t){return X0+(X1-X0)*t/NPTS;}
  function yp(p){return Y0-(Y0-Y1)*p;}
  function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);(parent||svg).appendChild(e);return e;}
  function txt(x,y,s,anchor,style,cls){var e=el('text',{x:x,y:y,'text-anchor':anchor||'start'});if(style)e.setAttribute('style',style);if(cls)e.setAttribute('class',cls);e.textContent=s;return e;}
  function compute(){
    var u=+base.value, eta=STEPS[+step.value];
    st.data=runSet(st.set,eta,u);
    st.usual=runSet(st.set,eta,1);
  }
  function path(tr,k){var d='';for(var t=0;t<=k;t++)d+=(t?'L':'M')+xp(t).toFixed(1)+','+yp(tr[t]).toFixed(1);return d;}
  function band(D){return [Math.max(0,D.mean-D.sd), Math.min(1,D.mean+D.sd)];}
  function draw(){
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', VB[st.piece]);
    var k=st.shown, D=st.data, F='font-size:16px', H=repRun(D);
    if(st.piece===0){
      // the plot: the chance of up over forty games
      el('line',{'class':'rf-thick',x1:6,y1:16,x2:32,y2:16});
      txt(38,21,'1 training run','start',F);
      el('line',{'class':'rf-faint',x1:164,y1:16,x2:190,y2:16}).setAttribute('style','opacity:.9');
      txt(196,21,'other training runs','start',F);
      txt(6,72,'chance of up, the best move here','start',F,'mtd-sub');
      el('rect',{'class':'rf-track',x:X0,y:Y1,width:X1-X0,height:Y0-Y1});
      txt(X0-5,Y1+12,'always','end',F,'mtd-sub');
      txt(X0-5,Y0,'never','end',F,'mtd-sub');
      txt(X0,Y0+20,'first game','start',F,'mtd-sub');
      txt(X1,Y0+20,'fortieth','end',F,'mtd-sub');
      for(var r=0;r<D.runs.length;r++) if(r!==H) el('path',{'class':'rf-faint',d:path(D.runs[r],k)});
      el('path',{'class':'rf-thick',d:path(D.runs[H],k)});
    } else if(st.piece===1){
      // the end strip: where each training run ends
      el('rect',{'class':'rf-band',x:6,y:32,width:26,height:12,rx:3});
      txt(38,43,'where training runs end','start',F);
      el('rect',{x:224,y:31,width:26,height:14,rx:3,style:'fill:none;stroke:var(--fig-ink);stroke-width:1.6px;stroke-dasharray:4 3'});
      txt(256,43,'with usual result','start',F);
      txt(X0-5,Y1+12,'always','end',F,'mtd-sub');
      txt(X0-5,Y0,'never','end',F,'mtd-sub');
      txt(SX,Y1-6,'ends','middle',F,'mtd-sub');
      el('line',{'class':'rf-grey-s',x1:SX,y1:Y1,x2:SX,y2:Y0}).setAttribute('style','stroke-width:1px');
      var b=band(D), bu=band(st.usual);
      el('rect',{'class':'rf-band',x:SX-14,y:yp(b[1]),width:28,height:Math.max(2,yp(b[0])-yp(b[1])),rx:4});
      el('rect',{x:SX-20,y:yp(bu[1]),width:40,height:Math.max(2,yp(bu[0])-yp(bu[1])),rx:5,style:'fill:none;stroke:var(--fig-ink);stroke-width:1.6px;stroke-dasharray:4 3'});
      for(var i=0;i<D.ends.length;i++){
        var jx=SX-10+((i*7)%21);
        el('circle',{'class':i===H?'rf-pi':'rf-ink',cx:jx,cy:yp(D.ends[i]).toFixed(1),r:i===H?3.6:2.4}).setAttribute('style',i===H?'':'opacity:.7');
      }
    } else {
      // the push bars: each game's push on the chance of up in the thick training run
      txt(6,268,'each game\u2019s push on the chance of up','start',F,'mtd-sub');
      el('line',{'class':'rf-grey-s',x1:X0,y1:ZY,x2:X1,y2:ZY}).setAttribute('style','stroke-width:1px');
      txt(X0,ZY+30,'first game','start',F,'mtd-sub');
      txt(X1,ZY+30,'fortieth','end',F,'mtd-sub');
      var tr=D.runs[H];
      for(var t=0;t<NPTS;t++){
        var dlt=tr[t+1]-tr[t], h=Math.max(-10,Math.min(10,dlt*260));
        if(Math.abs(h)<1.2) h=h<0?-1.2:1.2;
        var x=(xp(t)+xp(t+1))/2;
        el('line',{'class':'mtd-s '+(h>0?'rf-cgn':'rf-cr'),x1:x,y1:ZY,x2:x,y2:(ZY-h).toFixed(1)}).setAttribute('style','stroke-width:3px');
      }
    }
    if(prevB) prevB.disabled = st.piece===0;
    if(nextB) nextB.disabled = st.piece===2;
  }
  function readout(){
    if(st.piece===0){
      out.textContent = st.shown<NPTS ? 'The training runs are playing.' : 'The thick line is the highlighted training run; the faint lines are the other training runs.';
      return;
    }
    if(st.piece===1){
      var ratio=st.data.sd/st.usual.sd;
      out.textContent = ratio<=1.05 ? 'The shaded band is where the training runs end: about as close together as with the usual result.' : 'The shaded band is where the training runs end: further apart than with the usual result.';
      return;
    }
    out.textContent='Each bar is the push from a game on the chance of up in the thick training run: a bar up raises it, a bar down lowers it.';
  }
  function labels(){
    var u=+base.value, v;
    if(u===0) v='none'; else if(u===1) v='usual result'; else if(u===2) v='too high';
    else v= u<1 ? 'between none and usual result' : 'between usual result and too high';
    base.setAttribute('aria-valuetext',v);
    step.setAttribute('aria-valuetext',['smallest','small','middle','large','largest'][+step.value]);
  }
  var holdT=null, holdEnd=0, holdLeft=0;
  function stop(){st.running=false; playB.textContent='Play';}
  function stopAll(){ stop(); if(holdT){clearTimeout(holdT); holdT=null;} holdLeft=0; }
  function fireHold(){ holdT=null; holdLeft=0; st.piece++; draw(); readout(); advance(); }
  function advance(){
    if(st.piece===0 && st.shown<NPTS){
      st.t0=performance.now()-(st.shown/5)*800; st.last=performance.now(); st.running=true; requestAnimationFrame(frame);
      return;
    }
    if(st.piece<2){
      holdEnd=performance.now()+3000;
      holdT=setTimeout(fireHold, 3000);
      return;
    }
    stopAll();
  }
  function frame(now){
    if(!st.running) return;
    st.last=now;
    // one visible step holds 800 ms and plays five games: 40 games in 8 visible steps, about 6.4 s
    var k=Math.min(NPTS,Math.floor((now-st.t0)/800)*5);
    if(k!==st.shown){st.shown=k; draw();}
    if(k>=NPTS){st.running=false; readout(); advance(); return;}
    requestAnimationFrame(frame);
  }
  // heartbeat: a dead animation chain restarts instead of leaving the tool frozen
  setInterval(function(){ if(st.running && performance.now()-st.last>500){ st.last=performance.now(); requestAnimationFrame(frame);} },500);
  playB.addEventListener('click',function(){
    if(st.running || holdT){
      if(holdT){ holdLeft=Math.max(0,holdEnd-performance.now()); clearTimeout(holdT); holdT=null; }
      st.running=false; playB.textContent='Play'; out.textContent='Paused.'; return;
    }
    playB.textContent='Pause';
    if(holdLeft>0){ var left=holdLeft; holdLeft=0; holdEnd=performance.now()+left; holdT=setTimeout(fireHold, left); return; }
    if(st.piece===2){ st.piece=0; st.shown=0; }
    draw(); readout(); advance();
  });
  prevB.addEventListener('click',function(){ stopAll(); if(st.piece>0){st.piece--; if(st.piece===0) st.shown=NPTS; draw(); readout();} });
  nextB.addEventListener('click',function(){ stopAll(); if(st.piece<2){st.piece++; draw(); readout();} });
  resetB.addEventListener('click',function(){
    stopAll(); base.value='0'; step.value='2'; labels(); st.set = st.set%NSETS+1; compute(); st.shown=NPTS; st.piece=0; draw(); readout();
  });
  function onKnob(){ stopAll(); labels(); compute(); st.shown=NPTS; st.piece=0; draw(); readout(); }
  base.addEventListener('input',onKnob); step.addEventListener('input',onKnob);
  labels(); compute(); draw(); readout();
  window.__rfTool=st;
})();
