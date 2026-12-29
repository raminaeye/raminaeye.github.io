
(function(){
  'use strict';
  var slider=document.getElementById('fig18Clip');
  if(!slider) return;
  function X(rho){return 64+(rho-0.5)*272;}
  function Y(kl){return 196-kl/0.14*160;}
  function edgeKl(eps){
    var p=(1+eps)/2;
    return p*Math.log(1+eps)+(1-p)*Math.log(1-eps);
  }
  var band=document.getElementById('fig18-box-fix'),
      edgeLo=document.getElementById('fig18-edge-lo'),
      edgeHi=document.getElementById('fig18-edge-hi'),
      dotLo=document.getElementById('fig18-dot-lo'),
      dotHi=document.getElementById('fig18-dot-hi'),
      klLine=document.getElementById('fig18-kl-line'),
      arrowLo=document.getElementById('fig18-arrow-fix-lo'),
      arrowHi=document.getElementById('fig18-arrow-fix-hi'),
      val=document.getElementById('fig18ClipVal'),
      out=document.getElementById('fig18Out');
  function draw(){
    var eps=+slider.value, lo=X(1-eps), hi=X(1+eps), kl=edgeKl(eps), y=Y(kl);
    band.setAttribute('x',lo.toFixed(1));
    band.setAttribute('width',(hi-lo).toFixed(1));
    edgeLo.setAttribute('x1',lo.toFixed(1)); edgeLo.setAttribute('x2',lo.toFixed(1));
    edgeHi.setAttribute('x1',hi.toFixed(1)); edgeHi.setAttribute('x2',hi.toFixed(1));
    dotLo.setAttribute('cx',lo.toFixed(1)); dotLo.setAttribute('cy',y.toFixed(1));
    dotHi.setAttribute('cx',hi.toFixed(1)); dotHi.setAttribute('cy',y.toFixed(1));
    klLine.setAttribute('x2',hi.toFixed(1));
    klLine.setAttribute('y1',y.toFixed(1)); klLine.setAttribute('y2',y.toFixed(1));
    arrowLo.setAttribute('x1',(lo+1).toFixed(1)); arrowLo.setAttribute('x2',(lo+1).toFixed(1));
    arrowHi.setAttribute('x1',(hi-1).toFixed(1)); arrowHi.setAttribute('x2',(hi-1).toFixed(1));
    val.textContent=eps.toFixed(2);
    slider.setAttribute('aria-valuetext',eps<0.13?'small':(eps<0.23?'middle':'large'));
    out.textContent='A clip range of '+eps.toFixed(2)+' keeps the ratio between '+(1-eps).toFixed(2)+' and '+(1+eps).toFixed(2)+'. At either edge the illustrative KL is about '+kl.toFixed(4)+', for an old chance of one half. Past an edge the push stops, though the KL itself is not strictly bounded.';
  }
  slider.addEventListener('input',draw);
  draw();
})();
