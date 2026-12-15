
/* Walkthrough W2: four panels, step-3 Full rank / Rank 1 toggle persists.
   The walked card is esEqSvd itself; the full reading shows at rest and
   stepping only highlights the active line, its three parts and the
   step's term. */
(function(){
  var svg=document.getElementById('w2Svg'); if(!svg) return;
  function E(id){ return document.getElementById(id); }
  var panels=[E('w2p1'),E('w2p2'),E('w2p3'),E('w2p4')];
  var ring=E('w2Ring');
  var RECT=[[5,5],[201,5],[5,137],[201,137]];
  var OUTS=['A circle of inputs goes in, with two directions marked.',
    'The first turn lines the stretched directions up with the axes.',
    'The stretch pulls one axis long and shortens the other.',
    'Rank one keeps only the biggest stretch, so the other axis flattens away entirely and the ellipse becomes a segment.',
    'The last turn puts the stretched shape in the output space.'];
  var TERMS=[['V'],['VT'],['S'],['V','VT','S','U']];
  var step=1, rank='full';
  function show(){
    for(var i=0;i<4;i++) panels[i].style.opacity=(i===step-1)?'1':'0.55';
    ring.setAttribute('x', RECT[step-1][0]); ring.setAttribute('y', RECT[step-1][1]);
    var full=(rank==='full');
    E('w2e3').style.display=full?'':'none';
    E('w2s3').style.display=full?'none':'';
    E('w2e4').style.display=full?'':'none';
    E('w2s4').style.display=full?'none':'';
    E('w2s1').style.display=(step===4)?'':'none';
    E('w2Out').textContent=(!full&&step>=3)?OUTS[3]:OUTS[step===4?4:step-1];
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
  document.addEventListener('sitemath:ready', show);
  window.addEventListener('load', show);
  show();
})();
