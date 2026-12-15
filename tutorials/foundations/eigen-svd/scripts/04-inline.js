
/* Walkthrough W1: one diagram, five steps. Per-step geometry per plan section 4. */
(function(){
  var svg=document.getElementById('w1Svg'); if(!svg) return;
  function E(id){ return document.getElementById(id); }
  var DOTS=[E('w1d0'),E('w1d1'),E('w1d2'),E('w1d3')];
  var AX1=[101.8,182.7,178.2,65.3], AX2=[81.4,85.7,198.6,162.3];
  var ROUND1=[[199.1,134.4],[129.6,183.1],[80.9,113.6],[150.4,64.9]];
  var STRETCH=[[164.1,111.4],[114.5,173.5],[115.9,136.6],[165.5,74.5]];
  var ROUND2=[[235.1,134.4],[165.6,183.1],[116.9,113.6],[186.4,64.9]];
  function shift(dots, dx){ return dots.map(function(d){ return [d[0]+dx, d[1]]; }); }
  var STEPS=[
    {dots:ROUND1, circle:[140,124,1], axes:null, ell:null, arrow:false, mean:false,
     labels:{z:[226,52,1]}, ring:['c',140,124,76,0],
     out:'The point z sits in a round cloud, which has the same spread in every direction.', lines:[0], terms:['z'], why:-1},
    {dots:ROUND1, circle:[140,124,1], axes:[140,1], ell:null, arrow:false, mean:false,
     labels:{vt:[264,40,1]}, ring:['c',140,124,76,0],
     out:'Turning a round cloud changes its axes, not its shape.', lines:[0], terms:['VT'], why:-1},
    {dots:STRETCH, circle:[140,124,0.35], axes:[140,0.35], ell:[140,124], arrow:false, mean:false,
     labels:{vt:[264,40,1], l1:[186,58,1], l2:[206,172,1]}, ring:['e',140,124,76,22,-56.87],
     out:'Each axis stretches by its own spread, so the cloud grows long one way and stays short the other.', lines:[0], terms:['L12'], why:-1},
    {dots:shift(STRETCH,36), circle:[176,124,0.35], axes:[176,0.35], ell:[176,124], arrow:true, mean:true, meanLab:[150,114],
     labels:{vt:[300,40,0.35], l1:[222,58,0.35], l2:[242,172,0.35], x:[176,148,1]}, ring:['c',205,95,34,0],
     out:'Turned back and slid to the mean, the round cloud is the data\u2019s tilted cloud.', lines:[0], terms:[], why:0},
    {dots:ROUND2, circle:[176,124,1], axes:null, ell:null, arrow:false, mean:true, meanLab:[150,100],
     labels:{w:[262,52,1], x:[176,148,1]}, ring:['c',176,124,76,0],
     out:'Undo the slide, the stretch and the turn, and the whitened point w sits in a round cloud again.', lines:[1], terms:[], why:1}
  ];
  var LAB={z:'w1LabZ', vt:'w1LabVT', l1:'w1LabL1', l2:'w1LabL2', w:'w1LabW', x:'w1LabX'};
  var step=1;
  function show(){
    var st=STEPS[step-1];
    for(var i=0;i<4;i++){ DOTS[i].setAttribute('cx', st.dots[i][0]); DOTS[i].setAttribute('cy', st.dots[i][1]); }
    var ci=E('w1Circle');
    ci.setAttribute('cx', st.circle[0]); ci.setAttribute('cy', st.circle[1]); ci.style.opacity=st.circle[2];
    var a1=E('w1Ax1'), a2=E('w1Ax2');
    if(st.axes){ var dx=st.axes[0]-140;
      a1.style.display=''; a2.style.display='';
      a1.setAttribute('x1', AX1[0]+dx); a1.setAttribute('y1', AX1[1]); a1.setAttribute('x2', AX1[2]+dx); a1.setAttribute('y2', AX1[3]);
      a2.setAttribute('x1', AX2[0]+dx); a2.setAttribute('y1', AX2[1]); a2.setAttribute('x2', AX2[2]+dx); a2.setAttribute('y2', AX2[3]);
      a1.style.opacity=st.axes[1]; a2.style.opacity=st.axes[1];
    } else { a1.style.display='none'; a2.style.display='none'; }
    var el=E('w1Ell');
    if(st.ell){ el.style.display='';
      el.setAttribute('cx', st.ell[0]); el.setAttribute('cy', st.ell[1]);
      el.setAttribute('transform', 'rotate(-56.87 '+st.ell[0]+' '+st.ell[1]+')');
    } else el.style.display='none';
    E('w1Arrow').style.display=st.arrow?'':'none';
    E('w1ArrowH').style.display=st.arrow?'':'none';
    E('w1MeanDot').style.display=st.mean?'':'none';
    E('w1MeanLab').style.display=st.mean?'':'none';
    if(st.mean&&st.meanLab){ E('w1MeanLab').setAttribute('x', st.meanLab[0]); E('w1MeanLab').setAttribute('y', st.meanLab[1]); }
    Object.keys(LAB).forEach(function(k){
      var t=E(LAB[k]), v=st.labels[k];
      if(v){ t.style.display=''; t.setAttribute('x', v[0]); t.setAttribute('y', v[1]); t.style.opacity=v[2]; }
      else t.style.display='none';
    });
    var rg=E('w1Ring');
    rg.setAttribute('cx', st.ring[1]); rg.setAttribute('cy', st.ring[2]);
    rg.setAttribute('rx', st.ring[3]); rg.setAttribute('ry', st.ring[3]);
    if(st.ring[0]==='e'){ rg.setAttribute('ry', st.ring[4]); rg.setAttribute('transform', 'rotate('+st.ring[5]+' '+st.ring[1]+' '+st.ring[2]+')'); }
    else rg.removeAttribute('transform');
    E('w1Out').textContent=st.out;
    var card=E('w1Card');
    Array.prototype.forEach.call(card.querySelectorAll('.eq-line'), function(l){
      l.classList.toggle('eq-active', st.lines.indexOf(+l.getAttribute('data-eqline'))>=0);
    });
    Array.prototype.forEach.call(card.querySelectorAll('.eq-why-part'), function(l){
      l.classList.toggle('eq-active', +l.getAttribute('data-eqline')===(st.why<0?0:st.why));
    });
    Array.prototype.forEach.call(card.querySelectorAll('[data-k]'), function(sp){
      var t=sp.closest('.eqt');
      if(t) t.classList.toggle('eqt-active', st.terms.indexOf(sp.getAttribute('data-k'))>=0);
    });
    E('w1Step').textContent='Step '+step+' of 5';
    E('w1Prev').disabled=(step===1);
    E('w1Next').disabled=(step===5);
  }
  E('w1Prev').addEventListener('click', function(){ if(step>1){ step--; show(); } });
  E('w1Next').addEventListener('click', function(){ if(step<5){ step++; show(); } });
  /* First load runs show() before KaTeX renders the [data-k] term spans, so
     the step 1 highlight would miss. Re-run once the math is rendered. */
  document.addEventListener('sitemath:ready', show);
  window.addEventListener('load', show);
  show();
})();
