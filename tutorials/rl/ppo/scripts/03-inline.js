
(function(){
  'use strict';
  /* core: ported unchanged from the L1a tool cores (rev 13), s4Run */
  function s4Run(eta,A,p0,eps,passes){
    p0=p0||0.3; eps=eps??0.2; passes=passes||10;
    var z=Math.log(p0/(1-p0)), tr=[];
    for(var k=0;k<passes;k++){
      var p=1/(1+Math.exp(-z)), rho=p/p0;
      var clipped=(A>0&&rho>1+eps+1e-9)||(A<0&&rho<1-eps-1e-9);
      var g=clipped?0:A*rho*(1-p);
      z+=eta*g; tr.push(rho);
    }
    var p=1/(1+Math.exp(-z)); tr.push(p/p0); return tr;
  }
  /* core end: one round at step size 0.2, the walkthrough step */
  var NS='http://www.w3.org/2000/svg';
  function el(tag,attrs,parent,text){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;parent.appendChild(e);return e;}
  function X(rho){return 20+rho/3.4*260;}
  function Y(obj){return 150-obj*16;}
  function objClipped(rho,A){return A>0?Math.min(rho,1.2):(rho<=0.8?-0.8:-rho);}
  function curvePts(A,clip){
    var pts=[],rho;
    for(rho=0;rho<=3.41;rho+=0.1){
      var o=clip?objClipped(rho,A):A*rho;
      pts.push(X(rho).toFixed(1)+','+Y(o).toFixed(1));
    }
    return pts.join(' ');
  }
  function makePlayer(playId, stepId, resetId, tick, reset, done, intervalMs){
    var playB=document.getElementById(playId), stepB=document.getElementById(stepId),
        resetB=document.getElementById(resetId), timer=null, holding=false;
    function stop(){if(timer){clearInterval(timer);timer=null;} holding=false; playB.textContent='Play';}
    playB.addEventListener('click',function(){
      if(timer){stop();return;}
      if(done()){reset();}
      playB.textContent='Pause';
      timer=setInterval(function(){if(holding){stop();return;} tick(); if(done()){holding=true;}},intervalMs||3000);
    });
    stepB.addEventListener('click',function(){stop(); tick();});
    resetB.addEventListener('click',function(){stop(); reset();});
    return {stop:stop, step:function(){stop(); tick();}};
  }
  function plural(k,word){return k+' '+word+(k===1?'':(word.endsWith('s')?'es':'s'));}
  var W=s4Run(0.2,1,0.3,0.2,10), WG=s4Run(0.2,1,0.3,10,10);

  /* ---- chance bar demo ---- */
  var barSvg=document.getElementById('pwBarSvg'), barSt={pass:0};
  var barFill, barNew=document.getElementById('pwBarNew'), barOut=document.getElementById('pwBarOut');
  if(barSvg){
    el('text',{x:8,y:18,style:'font-size:14px;font-weight:400',id:'pwBarTitle'},barSvg,'1 state: the move \u201cup\u201d');
    el('text',{x:292,y:18,'text-anchor':'end',style:'font-size:14px;font-weight:400',class:'mtd-grn',id:'pwBarScore'},barSvg,'scored well');
    el('rect',{x:20,y:30,width:260,height:16,rx:3,class:'rf-track',id:'pwBarTrack'},barSvg);
    barFill=el('rect',{x:20,y:30,width:78,height:16,rx:3,class:'rf-pi',id:'pwBarFill'},barSvg);
    el('rect',{x:20,y:30,width:78,height:16,rx:3,style:'fill:none;stroke:#2c3e50;stroke-width:1.5px;stroke-dasharray:4 3',id:'pwBarGhost'},barSvg);
    el('text',{x:20,y:62,class:'mtd-sub',style:'font-size:12px;font-weight:400',id:'pwBarLabOld'},barSvg,'old chance');
    el('text',{x:280,y:62,'text-anchor':'end',class:'mtd-sub',style:'font-size:12px;font-weight:400',id:'pwBarLabNew'},barSvg,'new chance');
    [0,0.5,1].forEach(function(v,i){
      var x=20+v*260;
      el('line',{x1:x,y1:70,x2:x,y2:75,class:'rf-ink-s',style:'stroke-width:1.5px',id:'pwBarTick'+i},barSvg);
      el('text',{x:x,y:84,'text-anchor':'middle',style:'font-size:12px;font-weight:400',id:'pwBarScale'+i},barSvg,String(v));
    });
  }
  function drawBar(){
    var k=barSt.pass, pNew=W[k]*0.3;
    barFill.setAttribute('width',(pNew*260).toFixed(1));
    barNew.textContent=pNew.toFixed(2);
    barOut.textContent = k===0
      ? 'The bar shows the move up at its old chance of 0.30. No pass has run yet, so the new chance still equals the old chance.'
      : 'After '+plural(k,'pass')+', the new chance of the move up is '+pNew.toFixed(2)+', up from its old chance of 0.30.';
    document.getElementById('pwBarStep').disabled=k>=10;
  }
  var barTick=function(){if(barSt.pass<10){barSt.pass++;} drawBar();};
  var barReset=function(){barSt.pass=0; drawBar();};
  var barDone=function(){return barSt.pass>=10;};
  var barPlayer=makePlayer('pwBarPlay','pwBarStep','pwBarReset',barTick,barReset,barDone,3000);
  document.getElementById('ppoWalkBar').wtStep=barPlayer.step;
  drawBar();

  /* ---- clip plot demo ---- */
  var plotSvg=document.getElementById('pwPlotSvg'), plotSt={pass:0};
  var plotDot, plotGhost, plotArrow, plotAhead, plotOut=document.getElementById('pwPlotOut');
  if(plotSvg){
    el('line',{x1:20,y1:95,x2:20,y2:205,class:'rf-ink-s',style:'stroke-width:1.5px',id:'pwPlotAxisY'},plotSvg);
    el('line',{x1:20,y1:150,x2:280,y2:150,class:'rf-ink-s',style:'stroke-width:1.5px',id:'pwPlotAxisX'},plotSvg);
    el('line',{x1:X(0.8),y1:95,x2:X(0.8),y2:205,class:'rf-faint',style:'stroke-width:1.5px;stroke-dasharray:4 4',id:'pwPlotEdgeLo'},plotSvg);
    el('line',{x1:X(1.2),y1:95,x2:X(1.2),y2:205,class:'rf-faint',style:'stroke-width:1.5px;stroke-dasharray:4 4',id:'pwPlotEdgeHi'},plotSvg);
    el('text',{x:140,y:116,'text-anchor':'middle',style:'font-size:12px;font-weight:400',id:'pwPlotEdgeLab'},plotSvg,'clip edge');
    el('text',{transform:'rotate(-90 10 150)',x:10,y:155,'text-anchor':'middle',style:'font-size:14px;font-weight:400',id:'pwPlotY'},plotSvg,'objective (times A)');
    el('text',{x:150,y:218,'text-anchor':'middle',class:'mtd-sub',style:'font-size:14px;font-weight:400',id:'pwPlotX'},plotSvg,'ratio of new to old chance \u03c1');
    el('polyline',{points:curvePts(1,true),style:'fill:none;stroke:#1f4e9c;stroke-width:2.5px',id:'pwPlotLine'},plotSvg);
    el('polyline',{points:curvePts(1,false),style:'fill:none;stroke:#85929e;stroke-width:2px;stroke-dasharray:5 4',id:'pwPlotLineNoCap'},plotSvg);
    plotDot=el('circle',{cx:X(1),cy:Y(1),r:6,style:'fill:none;stroke:#196f3d;stroke-width:2px',id:'pwPlotDot'},plotSvg);
    plotGhost=el('circle',{cx:X(1),cy:Y(1),r:5,style:'fill:none;stroke:#85929e;stroke-width:2px',id:'pwPlotGhost'},plotSvg);
    plotArrow=el('line',{x1:0,y1:0,x2:0,y2:0,style:'stroke:#196f3d;stroke-width:3px',id:'pwPlotArrow'},plotSvg);
    plotAhead=el('polygon',{points:'',style:'fill:#196f3d',id:'pwPlotHead'},plotSvg);
  }
  function drawPlot(){
    var k=plotSt.pass, rho=W[k], gho=WG[k];
    plotDot.setAttribute('cx',X(rho)); plotDot.setAttribute('cy',Y(objClipped(rho,1)));
    plotGhost.setAttribute('cx',X(gho)); plotGhost.setAttribute('cy',Y(gho));
    var clipped=rho>=1.2, g=clipped?0:rho*(1-rho*0.3),
        len=Math.min(40,Math.abs(g)*45), dx=X(rho), dy=Y(objClipped(rho,1));
    if(k>0&&Math.abs(g)>0.02){
      plotArrow.setAttribute('x1',dx); plotArrow.setAttribute('y1',dy);
      plotArrow.setAttribute('x2',dx+(len-6)); plotArrow.setAttribute('y2',dy);
      plotArrow.style.display='';
      plotAhead.setAttribute('points',(dx+(len-9))+','+(dy-6)+' '+(dx+len)+','+dy+' '+(dx+(len-9))+','+(dy+6));
      plotAhead.style.display='';
    } else {plotArrow.style.display='none'; plotAhead.style.display='none';}
    plotOut.textContent = k===0
      ? 'The dot sits at ratio 1, where the new chance equals the old chance. The solid line is the clipped push, the dashed line the push with no cap.'
      : 'After '+plural(k,'pass')+', the ratio is '+rho.toFixed(2)+(clipped?', past the edge at 1.20, so the push stopped at the edge.':', inside the band, so the push is still running.')+' The hollow dot sits at '+gho.toFixed(2)+', where the push would be with no cap.';
    document.getElementById('pwPlotStep').disabled=k>=10;
  }
  var plotTick=function(){if(plotSt.pass<10){plotSt.pass++;} drawPlot();};
  var plotReset=function(){plotSt.pass=0; drawPlot();};
  var plotDone=function(){return plotSt.pass>=10;};
  var plotPlayer=makePlayer('pwPlotPlay','pwPlotStep','pwPlotReset',plotTick,plotReset,plotDone,3000);
  document.getElementById('ppoWalkPlot').wtStep=plotPlayer.step;
  drawPlot();

  /* ---- clip-edge mechanism & pass progress demo (replaces bare counting circles) ---- */
  var pipsSvg=document.getElementById('pwPipsSvg'), pipsSt={pass:0};
  var pips=[], pipsOut=document.getElementById('pwPipsOut');
  var pipSolid=null, pipHollow=null, pipGap=null, pipPassTxt=null;
  if(pipsSvg){
    var NS_P='http://www.w3.org/2000/svg';
    var mkP=function(tag,attrs,txt){var n=document.createElementNS(NS_P,tag);for(var k in attrs)n.setAttribute(k,attrs[k]);if(txt!=null)n.textContent=txt;pipsSvg.appendChild(n);return n;};
    mkP('rect',{x:1,y:1,width:358,height:150,rx:12,fill:'var(--fig-bg)','stroke':'var(--fig-border)','stroke-width':1.2});
    /* Clip band [0.8, 1.2] mapped to x=[76, 212] on ratio axis [0.6, 1.6] */
    var rx=function(r){return 42+(r-0.6)*(292/1.0);};
    mkP('rect',{x:rx(0.8),y:28,width:rx(1.2)-rx(0.8),height:52,rx:6,fill:'var(--fig-blue-fill)',stroke:'none'});
    mkP('line',{x1:rx(0.8),y1:24,x2:rx(0.8),y2:84,stroke:'var(--fig-amber)','stroke-width':1.5,'stroke-dasharray':'4 3'});
    mkP('line',{x1:rx(1.2),y1:24,x2:rx(1.2),y2:84,stroke:'var(--fig-rose)','stroke-width':1.8,'stroke-dasharray':'4 3'});
    mkP('line',{x1:42,y1:54,x2:334,y2:54,stroke:'var(--fig-grid)','stroke-width':1.5});
    mkP('text',{x:rx(0.8),y:18,'text-anchor':'middle','font-size':14,'font-weight':400,fill:'var(--fig-amber)'},'1−ε (0.8)');
    mkP('text',{x:rx(1.0),y:18,'text-anchor':'middle','font-size':14,'font-weight':400,fill:'var(--fig-muted)'},'1.0');
    mkP('text',{x:rx(1.2),y:18,'text-anchor':'middle','font-size':14,'font-weight':400,fill:'var(--fig-rose)'},'clip 1+ε');
    pipGap=mkP('rect',{x:rx(1.2),y:46,width:0,height:16,rx:4,fill:'var(--fig-rose-fill)',stroke:'var(--fig-rose)','stroke-width':1,opacity:0});
    pipHollow=mkP('circle',{cx:rx(1.0),cy:54,r:7,fill:'var(--fig-bg)',stroke:'var(--fig-muted)','stroke-width':2,'stroke-dasharray':'3 2',id:'pwPipHollow'});
    pipSolid=mkP('circle',{cx:rx(1.0),cy:54,r:6.5,fill:'var(--fig-blue)',stroke:'var(--fig-panel)','stroke-width':1.8,id:'pwPipSolid'});
    mkP('text',{x:18,y:102,'font-size':14,'font-weight':400,fill:'var(--fig-muted)'},'Pass:');
    for(var i=0;i<10;i++){
      pips.push(mkP('circle',{cx:60+i*18,cy:98,r:4.5,fill:'var(--fig-panel)',stroke:'var(--fig-blue)','stroke-width':1.4,id:'pwPip'+i}));
    }
    pipPassTxt=mkP('text',{x:236,y:102,'font-size':14,'font-weight':400,fill:'var(--fig-ink)',id:'pwPipsLab'},'0 / 10 (ratio 1.00)');
    var pipBot=mkP('text',{x:180,y:124,'text-anchor':'middle','font-size':14,'font-weight':400,fill:'var(--fig-muted)'});
    var pipBot1=document.createElementNS(NS_P,'tspan'); pipBot1.setAttribute('x',180); pipBot1.textContent='solid dot stops at clip edge; '; pipBot.appendChild(pipBot1);
    var pipBot2=document.createElementNS(NS_P,'tspan'); pipBot2.setAttribute('x',180); pipBot2.setAttribute('dy',18); pipBot2.textContent='hollow dot = unclipped ratio'; pipBot.appendChild(pipBot2);
  }
  function drawPips(){
    var k=pipsSt.pass;
    var rawR=1.0+k*0.05;
    var clipR=Math.min(1.2,rawR);
    var rx=function(r){return 42+(r-0.6)*(292/1.0);};
    for(var j=0;j<10;j++) pips[j].style.fill=j<k?'var(--fig-blue)':'var(--fig-panel)';
    if(pipSolid) pipSolid.setAttribute('cx',rx(clipR).toFixed(1));
    if(pipHollow) pipHollow.setAttribute('cx',rx(rawR).toFixed(1));
    if(pipGap){
      if(rawR>1.2){
        pipGap.setAttribute('x',rx(1.2).toFixed(1));
        pipGap.setAttribute('width',(rx(rawR)-rx(1.2)).toFixed(1));
        pipGap.setAttribute('opacity','1');
      } else {
        pipGap.setAttribute('width','0');
        pipGap.setAttribute('opacity','0');
      }
    }
    if(pipPassTxt) pipPassTxt.textContent=k+' / 10 (r='+rawR.toFixed(2)+')';
    pipsOut.textContent = k===0
      ? 'Pass 0: both dots start at ratio 1.00 inside the clip band.'
      : rawR<=1.2
      ? 'Pass '+k+': ratio '+rawR.toFixed(2)+' is inside [0.8, 1.2], so full push counts.'
      : 'Pass '+k+': raw ratio '+rawR.toFixed(2)+' passes 1.20; clip stops the solid dot at 1.20 (shaded gap = stopped push).';
    document.getElementById('pwPipsStep').disabled=k>=10;
  }
  var pipsTick=function(){if(pipsSt.pass<10){pipsSt.pass++;} drawPips();};
  var pipsReset=function(){pipsSt.pass=0; drawPips();};
  var pipsDone=function(){return pipsSt.pass>=10;};
  var pipsPlayer=makePlayer('pwPipsPlay','pwPipsStep','pwPipsReset',pipsTick,pipsReset,pipsDone,3000);
  document.getElementById('ppoWalkPips').wtStep=pipsPlayer.step;
  drawPips();
  window.__ppoWalk={bar:barSt,plot:plotSt,pips:pipsSt};
})();
