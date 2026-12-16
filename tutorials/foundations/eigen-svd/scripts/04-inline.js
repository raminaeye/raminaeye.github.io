
/* Walkthrough W1: six separated steps, printed coordinates for the
   highlighted point. Eigenvalues 1.90 and 0.10, stretches their square
   roots 1.38 and 0.32, mean (0.95, 0). Screen y is flipped from math y. */
(function(){
  var svg=document.getElementById('w1Svg'); if(!svg) return;
  function E(id){ return document.getElementById(id); }
  var PTS=[[1.2,0.3],[-0.8,0.9],[0.4,-1.1],[-1.3,-0.4],[0.9,0.8],[-0.3,-0.6],
           [1.5,-0.7],[-1.6,0.2],[0.1,1.4],[-0.9,-1.2],[1.8,0.1],[0,-1.7]];
  var DOTS=PTS.map(function(_,i){ return E('w1d'+i); });
  var TH=56.87*Math.PI/180, U1=[Math.cos(TH),Math.sin(TH)], U2=[-Math.sin(TH),Math.cos(TH)];
  var S1=Math.sqrt(1.9), S2=Math.sqrt(0.1), SC=42;
  function vt(p){ return [U1[0]*p[0]+U1[1]*p[1], U2[0]*p[0]+U2[1]*p[1]]; }
  function back(p){ return [p[0]*U1[0]+p[1]*U2[0], p[0]*U1[1]+p[1]*U2[1]]; }
  function stretch(p){ return [S1*p[0], S2*p[1]]; }
  var STEPS=[
    {c:[140,124], f:function(p){return p;}, ell:[57,57,0], axes:'none', lab:['z'],
     out:'Step 1, round cloud. Eigenvalues are lambda 1 = 1.90 and lambda 2 = 0.10. The highlighted point is z = (1.20, 0.30), and the dots sit inside the cloud at many distances, not on a ring.',
     lines:[0], terms:['w1Card-build-z-1']},
    {c:[140,124], f:vt, ell:[57,57,0], axes:'flat', lab:['vt'],
     out:'Step 2, turn only. V transpose turns z onto the eigen-directions, giving (0.91, -0.84). The cloud is still round and no length has changed.',
     lines:[0], terms:['w1Card-build-vt-1']},
    {c:[140,124], f:function(p){return stretch(vt(p));}, ell:[78,18,0], axes:'flat', lab:['l1','l2'],
     out:'Step 3, stretch only. Multiply by the square roots, 1.38 along the long axis and 0.32 along the short axis. The highlighted point becomes (1.38 x 0.91, 0.32 x -0.84) = (1.25, -0.27).',
     lines:[0], terms:['w1Card-build-lambda-half-1']},
    {c:[140,124], f:function(p){return back(stretch(vt(p)));}, ell:[78,18,-56.87], axes:'tilt', lab:['v'],
     out:'Step 4, turn back only. V turns the ellipse to the data tilt, and the highlighted point becomes (0.91, 0.90). The centre is still at zero, nothing has slid yet.',
     lines:[0], terms:['w1Card-build-v-1']},
    {c:[180,124], f:function(p){return back(stretch(vt(p)));}, ell:[78,18,-56.87], axes:'tilt', lab:['x','mean'],
     out:'Step 5, slide only. Add the mean x bar = (0.95, 0.00), so the highlighted point is x = (0.91 + 0.95, 0.90) = (1.86, 0.90), and the white dot at the cloud centre is the mean.',
     lines:[0], terms:['w1Card-build-xbar-1','w1Card-build-x-1']},
    {c:[140,124], f:function(p){return p;}, ell:[57,57,0], axes:'none', lab:['w'],
     out:'Step 6, whitening undoes the build. Subtract the mean, turn onto the eigen-directions and divide by 1.38 and 0.32. The highlighted point is w = (1.20, 0.30) again, in a round cloud centred at zero, so the mean is not its centre.',
     lines:[1], terms:['w1Card-whiten-w-1','w1Card-whiten-lambda-inv-half-1','w1Card-whiten-vt-1']}
  ];
  var LAB={z:'w1LabZ', vt:'w1LabVT', v:'w1LabV', l1:'w1LabL1', l2:'w1LabL2', w:'w1LabW', x:'w1LabX'};
  var step=1;
  function screen(c,p){ return [c[0]+SC*p[0], c[1]-SC*p[1]]; }
  function show(){
    var st=STEPS[step-1], i, q;
    for(i=0;i<PTS.length;i++){ q=screen(st.c, st.f(PTS[i]));
      DOTS[i].setAttribute('cx',q[0].toFixed(1)); DOTS[i].setAttribute('cy',q[1].toFixed(1));
      DOTS[i].setAttribute('r', i===0?'6':'5');
      DOTS[i].style.fill=(i===0)?'#c0392b':'#2c3e50';
    }
    q=screen(st.c, st.f(PTS[0]));
    var ring=E('w1Ring'); ring.setAttribute('cx',q[0]); ring.setAttribute('cy',q[1]);
    var el=E('w1Ell');
    el.setAttribute('cx',st.c[0]); el.setAttribute('cy',st.c[1]);
    el.setAttribute('rx',st.ell[0]); el.setAttribute('ry',st.ell[1]);
    el.setAttribute('transform','rotate('+st.ell[2]+' '+st.c[0]+' '+st.c[1]+')');
    var ci=E('w1Circle');
    ci.setAttribute('cx',st.c[0]); ci.setAttribute('cy',st.c[1]);
    ci.style.display=(step===1||step===6)?'':'none';
    var a1=E('w1Ax1'), a2=E('w1Ax2');
    if(st.axes==='none'){ a1.style.display='none'; a2.style.display='none'; }
    else {
      a1.style.display=''; a2.style.display='';
      var d1=(st.axes==='flat')?[1,0]:U1, d2=(st.axes==='flat')?[0,1]:U2;
      var p1=screen(st.c,[2.3*d1[0],2.3*d1[1]]), p2=screen(st.c,[-2.3*d1[0],-2.3*d1[1]]);
      var p3=screen(st.c,[2.3*d2[0],2.3*d2[1]]), p4=screen(st.c,[-2.3*d2[0],-2.3*d2[1]]);
      a1.setAttribute('x1',p2[0]); a1.setAttribute('y1',p2[1]); a1.setAttribute('x2',p1[0]); a1.setAttribute('y2',p1[1]);
      a2.setAttribute('x1',p4[0]); a2.setAttribute('y1',p4[1]); a2.setAttribute('x2',p3[0]); a2.setAttribute('y2',p3[1]);
    }
    /* mean dot and slide arrow only on the slide step */
    var onMean=(step===5);
    E('w1MeanDot').style.display=onMean?'':'none';
    E('w1MeanLab').style.display=onMean?'':'none';
    E('w1MeanDot').setAttribute('cx',st.c[0]); E('w1MeanDot').setAttribute('cy',st.c[1]);
    E('w1MeanLab').setAttribute('x',st.c[0]); E('w1MeanLab').setAttribute('y',st.c[1]+30);
    E('w1Arrow').style.display='none'; E('w1ArrowH').style.display='none';
    Object.keys(LAB).forEach(function(k){
      var t=E(LAB[k]);
      t.style.display=(st.lab.indexOf(k)>=0)?'':'none';
    });
    /* labels attached to what they name */
    if(step===1||step===6){ var lt=E(step===1?'w1LabZ':'w1LabW');
      lt.setAttribute('x',(q[0]+14).toFixed(1)); lt.setAttribute('y',(q[1]-10).toFixed(1)); }
    if(step===5){ var xt=E('w1LabX');
      xt.setAttribute('x',(q[0]+14).toFixed(1)); xt.setAttribute('y',(q[1]-10).toFixed(1)); }
    E('w1Out').textContent=st.out;
    var card=E('w1Card');
    Array.prototype.forEach.call(card.querySelectorAll('.eq-line'), function(l){
      l.classList.toggle('eq-active', st.lines.indexOf(+l.getAttribute('data-eqline'))>=0);
    });
    Array.prototype.forEach.call(card.querySelectorAll('.eq-why-part'), function(l){
      l.classList.toggle('eq-active', +l.getAttribute('data-eqline')===st.lines[0]);
    });
    Array.prototype.forEach.call(card.querySelectorAll('[data-k]'), function(sp){
      var t=sp.closest('.eqt');
      if(t) t.classList.toggle('eqt-active', st.terms.indexOf(sp.getAttribute('data-k'))>=0);
    });
    E('w1Step').textContent='Step '+step+' of 6';
    E('w1Prev').disabled=(step===1);
    E('w1Next').disabled=(step===6);
  }
  E('w1Prev').addEventListener('click', function(){ if(step>1){ step--; show(); } });
  E('w1Next').addEventListener('click', function(){ if(step<6){ step++; show(); } });
  var demo=document.getElementById('w1Demo');
  if(demo) demo.wtStep=function(ordinal){ step=Math.max(1,Math.min(6,ordinal+1)); show(); };
  document.addEventListener('sitemath:ready', show);
  window.addEventListener('load', show);
  show();
})();
