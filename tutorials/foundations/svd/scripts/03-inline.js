/* Walkthrough W2: four panels, step-3 Full rank / Rank 1 toggle persists.
   The walked card is esEqSvd itself; the full reading shows at rest and
   stepping only highlights the active line, its three parts and the
   step's term. */
(function(){
  var svg=document.getElementById('w2Svg'); if(!svg) return;
  function E(id){ return document.getElementById(id); }
  var panels=[E('w2p1'),E('w2p2'),E('w2p3'),E('w2p4')];
  var ring=E('w2Ring');
  var ringB=E('w2RingB');
  var RECT=[[5,5],[201,5],[5,137],[201,137]];
  var OUTS=['Step 1, a circle of inputs of radius 1 goes in, with the blue and orange directions marked. Later panels build one step at a time.',
    'Step 2, the first turn lines the marked directions up with the axes. Both arrows still have length 1, a turn changes no length.',
    'Step 3, the stretch pulls the blue axis to s1 = 2.83 times its length and shortens the orange axis to s2 = 0.44, so the circle becomes an ellipse whose half-widths, its semi-axes, are 2.83 and 0.44.',
    'Step 3, rank one keeps only s1 = 2.83 and sets s2 = 0, so the orange axis flattens away entirely and the ellipse becomes a segment of half-length 2.83.',
    'Step 4, the last turn puts the stretched shape in the output space. The longest stretch s1 = 2.83 is the spectral norm, the most any input arrow can grow.',
    'Step 4, rank one, the last turn puts the segment in the output space. Only s1 = 2.83 is kept and s2 = 0, so the turned segment has half-length 2.83, the spectral norm, and the orange direction stays flattened to the centre.'];
  var TERMS=[['esEqSvd-split-m-1'],['esEqSvd-split-vt-1'],['esEqSvd-split-s-1','esEqSvd-largest-s1-1'],['esEqSvd-split-u-1','esEqSvd-split-s-1','esEqSvd-split-vt-1','esEqSvd-largest-s1-1']];
  var step=1, rank='full';
  function show(){
    for(var i=0;i<4;i++){
      panels[i].style.visibility=(i<=step-1)?'visible':'hidden';
      panels[i].style.opacity='1'; /* completed panels stay at full contrast, the ring marks the current panel */
      var wait=E('w2wait'+(i+1));
      if(wait) wait.style.display=(i>step-1)?'':'none';
    }
    var slab=E('w2StretchLab');
    if(slab) slab.textContent=(rank==='full')?'s\u2081 = 2.83, s\u2082 = 0.44':'s\u2081 = 2.83, s\u2082 = 0';
    var activeRing=(step<=2)?ring:ringB;
    ring.style.display=(step<=2)?'':'none';
    if(ringB) ringB.style.display=(step<=2)?'none':'';
    activeRing.setAttribute('x', RECT[step-1][0]);
    activeRing.setAttribute('y', RECT[step-1][1]);
    var full=(rank==='full');
    E('w2e3').style.display=full?'':'none';
    E('w2a3').style.display=full?'':'none';
    E('w2a4').style.display=full?'':'none';
    E('w2s3').style.display=full?'none':'';
    E('w2e4').style.display=full?'':'none';
    E('w2s4').style.display=full?'none':'';
    E('w2s1').style.display=(step===4)?'':'none';
    E('w2s1').textContent='s\u2081 = 2.83, spectral norm';
    E('w2Out').textContent=(!full&&step===3)?OUTS[3]:(!full&&step===4)?OUTS[5]:OUTS[step===4?4:step-1];
    var card=E('esEqSvd');
    /* Full reading at rest: stepping highlights only. Steps 1 to 3
       highlight the first line and its parts, step 4 highlights all. */
    var done=(step===4);
    Array.prototype.forEach.call(card.querySelectorAll('.eq-line'), function(l){
      l.classList.toggle('eq-active', done || +l.getAttribute('data-eqline')===0);
    });
    Array.prototype.forEach.call(card.querySelectorAll('.eq-why-part'), function(l){
      l.classList.toggle('eq-active', done || +l.getAttribute('data-eqline')===0);
    });
    Array.prototype.forEach.call(card.querySelectorAll('[data-k]'), function(sp){
      var keys=sp.getAttribute('data-k').split(' ');
      var on=keys.some(function(k){ return TERMS[step-1].indexOf(k)>=0; });
      var t=sp.closest('.eqt');
      if(t) t.classList.toggle('eqt-active', on);
    });
    E('w2Step').textContent='Step '+step+' of 4';
    E('w2Prev').disabled=(step===1);
    E('w2Next').disabled=(step===4);
  }
  E('w2Prev').addEventListener('click', function(){ if(step>1){ step--; show(); } });
  E('w2Next').addEventListener('click', function(){ if(step<4){ step++; show(); } });
  var btns=document.querySelectorAll('#w2Toggle button');
  for(var q=0;q<btns.length;q++) btns[q].addEventListener('click', function(){
    rank=this.getAttribute('data-r');
    for(var z=0;z<btns.length;z++){ var on=btns[z]===this; btns[z].classList.toggle('on', on); btns[z].setAttribute('aria-pressed', on?'true':'false'); }
    show();
  });
  /* First load runs show() before KaTeX renders the [data-k] term spans, so
     the step 1 highlight would miss. Re-run once the math is rendered. */
  var demo=document.getElementById('fig-2');
  if(demo) demo.wtStep=function(ordinal){ step=Math.max(1,Math.min(4,ordinal+1)); show(); };
  document.addEventListener('sitemath:ready', show);
  window.addEventListener('load', show);
  show();
})();
