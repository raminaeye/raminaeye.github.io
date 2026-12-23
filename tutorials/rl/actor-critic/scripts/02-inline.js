
(function(){
  'use strict';
  var NS='http://www.w3.org/2000/svg', svg=document.getElementById('awSvg');
  if(!svg) return;
  svg.setAttribute('viewBox','0 0 300 312');
  function el(tag,attrs,parent,text){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;(parent||svg).appendChild(e);return e;}
  function X(i){return 26+36*i;}
  // schematic stretch: the critic's guess V for 8 screens, one reward (the point won after move 7);
  // gamma = 1 and a fixed lambda for the drawing only. Every push and target below is computed from these.
  var V=[0.3,0.45,0.62,0.3,0.5,0.68,0.84,0.5], R=[0,0,0,0,0,0,0.6], LAM=0.5, NM=7;
  var D=[],A=[],T=[],i;
  for(i=0;i<NM;i++) D.push(R[i]+V[i+1]-V[i]);
  for(i=NM-1;i>=0;i--) A[i]=D[i]+(i<NM-1?LAM*A[i+1]:0);
  for(i=0;i<NM;i++) T.push(V[i]+A[i]);
  function Y(v){return 160-v*80;}
  var gPlay=el('g',{}), gCurve=el('g',{}), gB=el('g',{}), gFade=el('g',{}), gArr=el('g',{}), gTar=el('g',{}), gFadeLab=el('g',{}), gArrLab=el('g',{});
  el('text',{x:8,y:18,style:'font-size:15px;font-weight:700'},gPlay,'one short stretch of play');
  el('line',{x1:16,y1:46,x2:288,y2:46,class:'rf-ink-s',style:'stroke-width:1.5px'},gPlay);
  for(i=0;i<8;i++) el('circle',{cx:X(i),cy:46,r:5,class:'rf-ink'},gPlay);
  el('circle',{cx:X(0),cy:46,r:10,style:'fill:none;stroke:#b03a2e;stroke-width:2px'},gPlay);
  el('text',{x:8,y:72,'text-anchor':'start',class:'mtd-sub',style:'font-size:14px'},gPlay,'this move');
  el('text',{x:X(6),y:33,'text-anchor':'middle',class:'mtd-grn',style:'font-size:14px;font-weight:700'},gPlay,'point won');
  var oldC=el('polyline',{points:V.map(function(v,k){return X(k)+','+Y(v);}).join(' '),style:'fill:none;stroke:#a04000;stroke-width:2.5px'},gCurve);
  var gCurveLab=el('g',{});
  el('text',{x:8,y:156,class:'mtd-t2',style:'font-size:14px'},gCurveLab,'critic\u2019s guess');
  // one lookahead from the circled move (step 2: one step, step 3: four steps)
  var bPath=el('path',{d:'',style:'fill:none;stroke-width:3px'},gB), bDia=el('polygon',{points:'',class:'mtd-f mtd-c2'},gB);
  var bTxt=el('text',{x:0,y:204,'text-anchor':'middle',style:'font-size:14px'},gB,''), bGuess=el('text',{x:0,y:185,'text-anchor':'start',class:'mtd-t2',style:'font-size:14px'},gB,'');
  function bracket(p,x0,x1,y){p.setAttribute('d','M'+x0+','+(y+8)+' L'+x0+','+y+' L'+x1+','+y+' L'+x1+','+(y+8));}
  function dia(p,x,y){p.setAttribute('points',x+','+(y-7)+' '+(x+7)+','+y+' '+x+','+(y+7)+' '+(x-7)+','+y);}
  [[1,1],[2,.6],[4,.3],[6,.12]].forEach(function(b,k){var p=el('path',{style:'fill:none;stroke:#196f3d;stroke-width:3px;opacity:'+b[1]},gFade);bracket(p,X(0),X(b[0]),172+k*11);});
  el('text',{x:150,y:230,'text-anchor':'middle',class:'mtd-grn',style:'font-size:14px'},gFadeLab,'longer lookaheads count less');
  // actor arrows: length and colour from each move's blended estimate A (target minus guess)
  el('text',{x:8,y:252,style:'font-size:14px;font-weight:700'},gArrLab,'actor\u2019s push');
  el('line',{x1:16,y1:288,x2:288,y2:288,class:'rf-grey-s',style:'stroke-width:1px'},gArr);
  A.forEach(function(a,k){
    var len=Math.max(9,Math.abs(a)*100), up=a>0, c=up?'#196f3d':'#b03a2e', x=X(k), y2=up?288-len:288+len, d=up?1:-1;
    el('line',{x1:x,y1:288,x2:x,y2:y2+d*6,style:'stroke:'+c+';stroke-width:3px'},gArr);
    el('polygon',{points:(x-5)+','+(y2+d*8)+' '+(x+5)+','+(y2+d*8)+' '+x+','+y2,style:'fill:'+c},gArr);
  });
  // critic targets: guess plus estimate, and the moved curve
  T.forEach(function(t,k){el('circle',{cx:X(k),cy:Y(t),r:4.5,style:'fill:#196f3d'},gTar);});
  el('polyline',{points:V.map(function(v,k){return X(k)+','+Y(k<NM?v+(T[k]-v)*0.6:v);}).join(' '),style:'fill:none;stroke:#a04000;stroke-width:2.5px'},gTar);
  var READ=[
    'The paddle plays a short stretch; the circled move is the one being judged, and a point is won near the end.',
    'The critic guesses how good each screen looks; its guess dips after the third move and climbs as the point gets close.',
    'One step: the reward after the move plus the guess of the next screen, minus the guess here. It beat the guess, so the lookahead is green.',
    'A longer lookahead counts more real rewards before it trusts the critic\u2019s guess. It also beat the guess.',
    'GAE blends every lookahead length; the lower \u03bb, the fainter the longer ones.',
    'Every move gets its own blended estimate the same way. The actor pushes each move by it: up and green when its estimate is above zero, down and red when its estimate is below zero.',
    'The critic\u2019s curve moves toward the dots, its targets: a dot above the old dashed curve goes with a green push, and a dot below the old dashed curve goes with a red push.'];
  var LINES=[-1,-1,0,1,2,3,4], st=0, out=document.getElementById('awOut'), card=document.getElementById('acWalkEq');
  function show(g,on){g.style.opacity=on?'1':'0.22';}
  function draw(){
    show(gCurve,st>=1); show(gB,st===2||st===3); show(gFade,st===4); show(gArr,st>=5); show(gTar,st>=6);
    oldC.style.opacity = st>=6 ? '.3' : '1'; oldC.style.strokeDasharray = st>=6 ? '5 4' : '';
    bGuess.textContent=(st===2||st===3)?'critic\u2019s guess':'';
    if(st===2||st===3){
      var n=st===2?1:4, x1=X(n), est=0; for(var k=0;k<n;k++) est+=R[k]; est+=V[n]-V[0];
      var c=est>=0?'#196f3d':'#b03a2e';
      bracket(bPath,X(0),x1,180); bPath.style.stroke=c; dia(bDia,x1,180);
      bGuess.setAttribute('x',x1+11);
      bTxt.style.fill=c; bTxt.textContent= n===1?'a short lookahead':'a longer lookahead';
      bTxt.setAttribute('x',Math.max((X(0)+x1)/2, bTxt.getComputedTextLength()/2+2));
    }
    else{bPath.setAttribute('d',''); bPath.setAttribute('style','fill:none;stroke-width:3px'); bDia.setAttribute('points',''); bTxt.textContent=''; bTxt.setAttribute('x',0); bTxt.setAttribute('style','font-size:14px'); bGuess.setAttribute('x',0);}
    out.textContent=READ[st];
    var lines=card.querySelectorAll('.eq-line, .eq-why, .eq-why-part');
    for(var k=0;k<lines.length;k++){var on=(+lines[k].getAttribute('data-eqline'))===LINES[st];lines[k].classList.toggle('eq-active',on);}
    card.classList.toggle('rw-empty',LINES[st]<0);
    document.getElementById('awPrev').disabled=st===0; document.getElementById('awNext').disabled=st===READ.length-1;
  }
  document.getElementById('awPrev').addEventListener('click',function(){if(st>0){st--;draw();}});
  document.getElementById('awNext').addEventListener('click',function(){if(st<READ.length-1){st++;draw();}});
  document.getElementById('awReset').addEventListener('click',function(){st=0;draw();});
  /* Walkthrough stage hook. Ordinal 0 to 6 shows that stage directly. */
  var acWalkEl=document.getElementById('acWalk');
  if(acWalkEl) acWalkEl.wtStep=function(ordinal){var n=Math.round(Number(ordinal));if(!isFinite(n))n=0;st=Math.max(0,Math.min(READ.length-1,n));draw();};
  draw();
})();
