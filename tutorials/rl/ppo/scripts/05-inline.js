
(function(){
  'use strict';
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
  var NS='http://www.w3.org/2000/svg', svg=document.getElementById('psSvg');
  if(!svg) return;
  function el(tag,attrs,parent,text){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;parent.appendChild(e);return e;}
  function X(rho){return 40+rho/3.4*250;}
  function Y(obj){return 195-obj*55;}
  var clipSlider=document.getElementById('psClip'), passSlider=document.getElementById('psPass'),
      out=document.getElementById('psOut'), playB=document.getElementById('psPlay'),
      stepB=document.getElementById('psStep'), resetB=document.getElementById('psReset'),
      st={pass:10}, timer=null, holding=false;
  var band=el('rect',{x:X(0.8),y:15,width:X(1.2)-X(0.8),height:180,style:'fill:#eaf2f8',id:'psBand'},svg);
  el('line',{x1:40,y1:15,x2:40,y2:195,class:'rf-ink-s',style:'stroke-width:1.5px',id:'psAxisY'},svg);
  el('line',{x1:40,y1:195,x2:290,y2:195,class:'rf-ink-s',style:'stroke-width:1.5px',id:'psAxisX'},svg);
  var edgeLo=el('line',{x1:X(0.8),y1:15,x2:X(0.8),y2:195,class:'rf-faint',style:'stroke-width:1.5px;stroke-dasharray:4 4',id:'psEdgeLo'},svg),
      edgeHi=el('line',{x1:X(1.2),y1:15,x2:X(1.2),y2:195,class:'rf-faint',style:'stroke-width:1.5px;stroke-dasharray:4 4',id:'psEdgeHi'},svg),
      labLo=el('text',{x:X(0.8)-4,y:24,'text-anchor':'end',style:'font-size:12px',id:'psEdgeLabLo'},svg,'clip edge'),
      labHi=el('text',{x:X(1.2)+4,y:24,'text-anchor':'start',style:'font-size:12px',id:'psEdgeLabHi'},svg,'clip edge');
  el('text',{x:X(1),y:210,'text-anchor':'middle',style:'font-size:13px',id:'psTick1'},svg,'1');
  el('text',{transform:'rotate(-90 12 105)',x:12,y:105,'text-anchor':'middle',style:'font-size:14px',id:'psY'},svg,'objective (times A)');
  el('text',{x:150,y:226,'text-anchor':'middle',style:'font-size:14px',id:'psX'},svg,'ratio of new to old chance \u03c1');
  var curve=el('polyline',{points:'',style:'fill:none;stroke:#1f4e9c;stroke-width:2.5px',id:'psCurve'},svg);
  var dot=el('circle',{cx:X(1),cy:Y(1),r:6,style:'fill:none;stroke:#196f3d;stroke-width:2px',id:'psDot'},svg);
  function labels(){
    var e=+clipSlider.value;
    clipSlider.setAttribute('aria-valuetext',e<0.15?'small':(e<0.35?'middle':'large'));
    document.getElementById('psClipVal').textContent=e.toFixed(2);
    document.getElementById('psPassVal').textContent=String(st.pass);
    passSlider.setAttribute('aria-valuetext',st.pass<=3?'few':(st.pass<=7?'some':'most'));
  }
  function draw(){
    var eps=+clipSlider.value, k=st.pass, tr=s4Run(0.2,1,0.3,eps,10), rho=tr[k];
    band.setAttribute('x',X(1-eps)); band.setAttribute('width',X(1+eps)-X(1-eps));
    edgeLo.setAttribute('x1',X(1-eps)); edgeLo.setAttribute('x2',X(1-eps));
    edgeHi.setAttribute('x1',X(1+eps)); edgeHi.setAttribute('x2',X(1+eps));
    labLo.setAttribute('x',X(1-eps)-4); labHi.setAttribute('x',X(1+eps)+4);
    var pts=[],r;
    for(r=0;r<=3.41;r+=0.05){pts.push(X(r).toFixed(1)+','+Y(Math.min(r,1+eps)).toFixed(1));}
    curve.setAttribute('points',pts.join(' '));
    dot.setAttribute('cx',X(rho)); dot.setAttribute('cy',Y(Math.min(rho,1+eps)));
    var past=rho>1+eps;
    out.textContent='With a clip range of '+eps.toFixed(2)+' and '+k+(k===1?' pass':' passes')+', the ratio reaches '+rho.toFixed(2)+(past?', past the edge at '+(1+eps).toFixed(2)+', so the push stopped at the edge.':', inside the band, so the push is still running.');
    stepB.disabled=k>=10;
    labels();
  }
  function tick(){if(st.pass<10){st.pass++; passSlider.value=String(st.pass);} draw();}
  function reset(){clipSlider.value='0.2'; st.pass=10; passSlider.value='10'; draw();}
  function done(){return st.pass>=10;}
  function stop(){if(timer){clearInterval(timer);timer=null;} holding=false; playB.textContent='Play';}
  playB.addEventListener('click',function(){
    if(timer){stop();return;}
    if(done()){st.pass=1; passSlider.value='1'; draw();}
    playB.textContent='Pause';
    timer=setInterval(function(){if(holding){stop();return;} tick(); if(done()){holding=true;}},3000);
  });
  stepB.addEventListener('click',function(){stop(); tick();});
  resetB.addEventListener('click',function(){stop(); reset();});
  clipSlider.addEventListener('input',function(){stop(); draw();});
  passSlider.addEventListener('input',function(){stop(); st.pass=+passSlider.value; draw();});
  document.getElementById('ppoSet').wtStep=function(){stop(); tick();};
  draw();
  window.__ppoSet=st;
})();
