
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
    el('text',{x:8,y:18,style:'font-size:15px;font-weight:700',id:'pwBarTitle'},barSvg,'1 state: the move \u201cup\u201d');
    el('text',{x:292,y:18,'text-anchor':'end',style:'font-size:14px;font-weight:700',class:'mtd-grn',id:'pwBarScore'},barSvg,'scored well');
    el('rect',{x:20,y:30,width:260,height:16,rx:3,class:'rf-track',id:'pwBarTrack'},barSvg);
    barFill=el('rect',{x:20,y:30,width:78,height:16,rx:3,class:'rf-pi',id:'pwBarFill'},barSvg);
    el('rect',{x:20,y:30,width:78,height:16,rx:3,style:'fill:none;stroke:#2c3e50;stroke-width:1.5px;stroke-dasharray:4 3',id:'pwBarGhost'},barSvg);
    el('text',{x:20,y:62,class:'mtd-sub',style:'font-size:10px',id:'pwBarLabOld'},barSvg,'old chance');
    el('text',{x:280,y:62,'text-anchor':'end',class:'mtd-sub',style:'font-size:10px',id:'pwBarLabNew'},barSvg,'new chance');
    [0,0.5,1].forEach(function(v,i){
      var x=20+v*260;
      el('line',{x1:x,y1:70,x2:x,y2:75,class:'rf-ink-s',style:'stroke-width:1.5px',id:'pwBarTick'+i},barSvg);
      el('text',{x:x,y:84,'text-anchor':'middle',style:'font-size:12px',id:'pwBarScale'+i},barSvg,String(v));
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
    el('text',{x:140,y:116,'text-anchor':'middle',style:'font-size:10px',id:'pwPlotEdgeLab'},plotSvg,'clip edge');
    el('text',{transform:'rotate(-90 10 150)',x:10,y:155,'text-anchor':'middle',style:'font-size:14px',id:'pwPlotY'},plotSvg,'objective (times A)');
    el('text',{x:150,y:218,'text-anchor':'middle',class:'mtd-sub',style:'font-size:14px',id:'pwPlotX'},plotSvg,'ratio of new to old chance \u03c1');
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

  /* ---- pass circles demo ---- */
  var pipsSvg=document.getElementById('pwPipsSvg'), pipsSt={pass:0};
  var pips=[], pipsOut=document.getElementById('pwPipsOut');
  if(pipsSvg){
    for(var i=0;i<10;i++) pips.push(el('circle',{cx:60+i*20,cy:261,r:5.5,style:'fill:#ffffff;stroke:#1f618d;stroke-width:2px',id:'pwPip'+i},pipsSvg));
    el('text',{x:150,y:284,'text-anchor':'middle',class:'mtd-sub',style:'font-size:10px',id:'pwPipsLab'},pipsSvg,'1 circle per pass');
  }
  function drawPips(){
    var k=pipsSt.pass;
    for(var j=0;j<10;j++) pips[j].style.fill=j<k?'#1f618d':'#ffffff';
    pipsOut.textContent = k===0
      ? 'No pass has run yet; all 10 circles are empty.'
      : k===1
      ? '1 of the 10 circles is filled, 1 per pass done.'
      : k+' of the 10 circles are filled, 1 per pass done.';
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
