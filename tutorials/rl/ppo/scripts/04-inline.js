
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
  /* core end: the hollow dot runs the same sim with the clip widened so it never binds */
  var NS='http://www.w3.org/2000/svg';
  function el(tag,attrs,parent,text){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;parent.appendChild(e);return e;}
  function X(rho){return 40+rho/3.4*250;}
  function Y(obj){return 105-obj/3.4*90;}
  function objClipped(rho,A){return A>0?Math.min(rho,1.2):(rho<=0.8?-0.8:-rho);}
  function curvePts(A,clip){
    var pts=[],rho;
    for(rho=0;rho<=3.41;rho+=0.05){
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
  function kind(A){return A>0?'a move that scored well':'a move that scored badly';}

  /* ---- bar demo ---- */
  var barSt={A:1, pass:0};
  var barSlider=document.getElementById('ptBarStep'),
      barFill=document.getElementById('ptBarFill'),
      barNew=document.getElementById('ptBarNew'),
      barOut=document.getElementById('ptBarOut'),
      barWell=document.getElementById('ptBarWell'), barBad=document.getElementById('ptBarBad');
  function barLabels(){
    var e=+barSlider.value;
    barSlider.setAttribute('aria-valuetext',e<0.15?'small':(e<0.6?'middle':'large'));
    document.getElementById('ptBarStepVal').textContent=e.toFixed(2);
  }
  function drawBar(){
    var t={c:s4Run(+barSlider.value,barSt.A,0.3,0.2,10)};
    var k=barSt.pass, pNew=t.c[k]*0.3;
    barFill.style.width=Math.min(100,Math.max(0,pNew*100)).toFixed(1)+'%';
    barFill.style.background=barSt.A>0?'#1f4e9c':'#b03a2e';
    barNew.textContent=pNew.toFixed(2);
    barOut.textContent = k===0
      ? 'The bar shows '+kind(barSt.A)+' at its old chance of 0.30. No pass has run yet, so the new chance still equals the old chance.'
      : 'After '+plural(k,'pass')+' at a step size of '+barSlider.value+', the new chance of '+kind(barSt.A)+' is '+pNew.toFixed(2)+', against its old chance of 0.30.';
    document.getElementById('ptBarStepBtn').disabled=k>=10;
    barLabels();
  }
  function barSetMode(A){
    barSt.A=A;
    barWell.setAttribute('aria-pressed',A>0?'true':'false');
    barBad.setAttribute('aria-pressed',A<0?'true':'false');
    drawBar();
  }
  var barTick=function(){if(barSt.pass<10){barSt.pass++;} drawBar();};
  var barReset=function(){barSlider.value='0.2'; barSt.A=1; barSt.pass=0; barSetMode(1); drawBar();};
  var barDone=function(){return barSt.pass>=10;};
  var barPlayer=makePlayer('ptBarPlay','ptBarStepBtn','ptBarReset',barTick,barReset,barDone,3000);
  document.getElementById('ppoToolBar').wtStep=barPlayer.step;
  barWell.addEventListener('click',function(){barPlayer.stop(); barSetMode(1);});
  barBad.addEventListener('click',function(){barPlayer.stop(); barSetMode(-1);});
  barSlider.addEventListener('input',function(){barPlayer.stop(); drawBar();});
  drawBar();

  /* ---- plot demo ---- */
  var plotSt={A:1, pass:0};
  var plotSvg=document.getElementById('ptPlotSvg'),
      plotSlider=document.getElementById('ptPlotStep'),
      plotOut=document.getElementById('ptPlotOut'),
      plotWell=document.getElementById('ptPlotWell'), plotBad=document.getElementById('ptPlotBad');
  var clipLine, plainLine, labClip, labPlain, dot, ghost, prev, arrow, ahead;
  if(plotSvg){
    el('line',{x1:40,y1:15,x2:40,y2:195,class:'rf-ink-s',style:'stroke-width:1.5px',id:'ptPlotAxisY'},plotSvg);
    el('line',{x1:40,y1:105,x2:290,y2:105,class:'rf-ink-s',style:'stroke-width:1.5px',id:'ptPlotAxisX'},plotSvg);
    el('text',{x:34,y:109,'text-anchor':'end',style:'font-size:13px',id:'ptPlotTick0'},plotSvg,'0');
    el('line',{x1:X(0.8),y1:15,x2:X(0.8),y2:195,class:'rf-faint',style:'stroke-width:1.5px;stroke-dasharray:4 4',id:'ptPlotEdgeLo'},plotSvg);
    el('line',{x1:X(1.2),y1:15,x2:X(1.2),y2:195,class:'rf-faint',style:'stroke-width:1.5px;stroke-dasharray:4 4',id:'ptPlotEdgeHi'},plotSvg);
    el('text',{x:X(0.8),y:24,'text-anchor':'end',style:'font-size:12px',id:'ptPlotEdgeLabLo'},plotSvg,'clip edge');
    el('text',{x:X(1.2),y:24,'text-anchor':'start',style:'font-size:12px',id:'ptPlotEdgeLabHi'},plotSvg,'clip edge');
    el('text',{x:X(1),y:218,'text-anchor':'middle',style:'font-size:13px',id:'ptPlotTick1'},plotSvg,'1');
    el('text',{transform:'rotate(-90 12 105)',x:12,y:105,'text-anchor':'middle',style:'font-size:14px',id:'ptPlotY'},plotSvg,'objective (times A)');
    el('text',{x:150,y:240,'text-anchor':'middle',style:'font-size:14px',id:'ptPlotX'},plotSvg,'ratio of new to old chance \u03c1');
    clipLine=el('polyline',{points:'',style:'fill:none;stroke:#1f4e9c;stroke-width:2.5px',id:'ptPlotLine'},plotSvg);
    plainLine=el('polyline',{points:'',style:'fill:none;stroke:#85929e;stroke-width:2px;stroke-dasharray:5 4',id:'ptPlotLineNoCap'},plotSvg);
    labClip=el('text',{x:200,y:88,'text-anchor':'middle',style:'font-size:12px;font-weight:600',id:'ptPlotLabClip'},plotSvg,'clipped');
    labPlain=el('text',{x:250,y:60,'text-anchor':'middle',class:'mtd-sub',style:'font-size:12px',id:'ptPlotLabNoCap'},plotSvg,'no cap');
    dot=el('circle',{cx:X(1),cy:Y(1),r:6,style:'fill:none;stroke:#196f3d;stroke-width:2px',id:'ptPlotDot'},plotSvg);
    ghost=el('circle',{cx:X(1),cy:Y(1),r:5,style:'fill:none;stroke:#85929e;stroke-width:2px',id:'ptPlotGhost'},plotSvg);
    prev=el('circle',{cx:X(1),cy:Y(1),r:5,style:'fill:none;stroke:#85929e;stroke-width:2px;stroke-dasharray:3 2',id:'ptPlotPreview'},plotSvg);
    arrow=el('line',{x1:0,y1:0,x2:0,y2:0,style:'stroke:#196f3d;stroke-width:3px',id:'ptPlotArrow'},plotSvg);
    ahead=el('polygon',{points:'',style:'fill:#196f3d',id:'ptPlotHead'},plotSvg);
  }
  function plotLabels(){
    var e=+plotSlider.value;
    plotSlider.setAttribute('aria-valuetext',e<0.15?'small':(e<0.6?'middle':'large'));
    document.getElementById('ptPlotStepVal').textContent=e.toFixed(2);
  }
  function drawPlot(){
    var t={c:s4Run(+plotSlider.value,plotSt.A,0.3,0.2,10), g:s4Run(+plotSlider.value,plotSt.A,0.3,10,10)};
    var k=plotSt.pass, rho=t.c[k], gho=t.g[k], A=plotSt.A, col=A>0?'#196f3d':'#b03a2e';
    clipLine.setAttribute('points',curvePts(A,true));
    plainLine.setAttribute('points',curvePts(A,false));
    if(A>0){labClip.setAttribute('x',200); labClip.setAttribute('y',88); labClip.setAttribute('text-anchor','middle'); labPlain.setAttribute('x',250); labPlain.setAttribute('y',60); labPlain.setAttribute('text-anchor','middle');}
    else {labClip.setAttribute('x',70); labClip.setAttribute('y',155); labClip.setAttribute('text-anchor','middle'); labPlain.setAttribute('x',288); labPlain.setAttribute('y',170); labPlain.setAttribute('text-anchor','end');}
    dot.setAttribute('cx',X(rho)); dot.setAttribute('cy',Y(objClipped(rho,A))); dot.style.stroke=col;
    ghost.setAttribute('cx',X(gho)); ghost.setAttribute('cy',Y(A*gho));
    // The dot and hollow dot both sit at ratio 1 before any pass runs, so the
    // slider shows nothing there; the open preview circle parks at the
    // end-of-round uncapped ratio for the current step size, so dragging the
    // slider moves it.
    var gEnd=t.g[10];
    prev.setAttribute('cx',X(gEnd)); prev.setAttribute('cy',Y(A*gEnd));
    var clipped=(A>0&&rho>=1.2)||(A<0&&rho<=0.8),
        g=clipped?0:A*rho*(1-rho*0.3), len=Math.min(40,Math.abs(g)*45), d=A>0?1:-1,
        dx=X(rho), dy=Y(objClipped(rho,A));
    if(Math.abs(g)>0.02){
      arrow.setAttribute('x1',dx); arrow.setAttribute('y1',dy);
      arrow.setAttribute('x2',dx+d*(len-6)); arrow.setAttribute('y2',dy);
      arrow.style.stroke=col; arrow.style.display='';
      ahead.setAttribute('points',(dx+d*(len-9))+','+(dy-6)+' '+(dx+d*len)+','+dy+' '+(dx+d*(len-9))+','+(dy+6));
      ahead.style.fill=col; ahead.style.display='';
    } else {arrow.style.display='none'; ahead.style.display='none';}
    var edge=A>0?'1.20':'0.80';
    plotOut.textContent = k===0
      ? 'The dot sits at ratio 1, where the new chance equals the old chance. The solid line is the clipped push for '+kind(A)+', the dashed line the push with no cap.'
      : 'After '+plural(k,'pass')+' at a step size of '+plotSlider.value+', the ratio is '+rho.toFixed(2)+(clipped?', past the edge at '+edge+', so the push stopped at the edge.':', inside the band, so the push is still running.')+' The hollow dot sits at '+gho.toFixed(2)+', where the push would be with no cap.';
    document.getElementById('ptPlotStepBtn').disabled=k>=10;
    plotLabels();
  }
  function plotSetMode(A){
    plotSt.A=A;
    plotWell.setAttribute('aria-pressed',A>0?'true':'false');
    plotBad.setAttribute('aria-pressed',A<0?'true':'false');
    drawPlot();
  }
  var plotTick=function(){if(plotSt.pass<10){plotSt.pass++;} drawPlot();};
  var plotReset=function(){plotSlider.value='0.2'; plotSt.A=1; plotSt.pass=0; plotSetMode(1); drawPlot();};
  var plotDone=function(){return plotSt.pass>=10;};
  var plotPlayer=makePlayer('ptPlotPlay','ptPlotStepBtn','ptPlotReset',plotTick,plotReset,plotDone,3000);
  document.getElementById('ppoToolPlot').wtStep=plotPlayer.step;
  plotWell.addEventListener('click',function(){plotPlayer.stop(); plotSetMode(1);});
  plotBad.addEventListener('click',function(){plotPlayer.stop(); plotSetMode(-1);});
  plotSlider.addEventListener('input',function(){plotPlayer.stop(); drawPlot();});
  drawPlot();

  /* ---- pass circles demo ---- */
  var pipsSt={pass:0};
  var pips=document.getElementById('ptPips'), pipsOut=document.getElementById('ptPipsOut');
  function drawPips(){
    var ch=pips.children, j, k=pipsSt.pass;
    for(j=0;j<ch.length;j++) ch[j].classList.toggle('on',j<k);
    pipsOut.textContent = k===0
      ? 'No pass has run yet; all 10 circles are empty.'
      : k===1
      ? '1 of the 10 circles is filled, 1 per pass done.'
      : k+' of the 10 circles are filled, 1 per pass done.';
    document.getElementById('ptPipsStepBtn').disabled=k>=10;
  }
  var pipsTick=function(){if(pipsSt.pass<10){pipsSt.pass++;} drawPips();};
  var pipsReset=function(){pipsSt.pass=0; drawPips();};
  var pipsDone=function(){return pipsSt.pass>=10;};
  var pipsPlayer=makePlayer('ptPipsPlay','ptPipsStepBtn','ptPipsReset',pipsTick,pipsReset,pipsDone,3000);
  document.getElementById('ppoToolPips').wtStep=pipsPlayer.step;
  drawPips();
  window.__ppoTool={bar:barSt,plot:plotSt,pips:pipsSt};
})();
