
/* P80 code sections (CODE-SECTIONS.md) */
(function(){
  var C=['121,184,255','255,171,112','133,232,157','210,168,255','255,161,152','118,227,234'];
  function lay(pre){
    var code=pre.querySelector('code'); if(!code) return;
    var lh=parseFloat(getComputedStyle(code).lineHeight);
    var pt=parseFloat(getComputedStyle(pre).paddingTop);
    var old=pre.querySelectorAll('.cs-g'); for(var j=0;j<old.length;j++) pre.removeChild(old[j]);
    var imgs=[],sizes=[],pos=[];
    (pre.getAttribute('data-cs')||'').split(',').forEach(function(r,i){
      var m=r.trim().match(/^(\d+)(?:-(\d+))?$/); if(!m) return;
      var a=+m[1],b=+(m[2]||m[1]),c=C[i%C.length],top=pt+(a-1)*lh,h=(b-a+1)*lh;
      imgs.push('linear-gradient(rgba('+c+',.55),rgba('+c+',.55))','linear-gradient(rgba('+c+',.13),rgba('+c+',.13))');
      sizes.push('3px '+h+'px','100% '+h+'px'); pos.push('0 '+top+'px','0 '+top+'px');
      var g=document.createElement('span'); g.className='cs-g'; g.setAttribute('aria-hidden','true');
      g.setAttribute('data-n',String(i+1)); g.style.top=(top+(lh-11)/2)+'px'; g.style.color='rgb('+c+')';
      pre.insertBefore(g,code);
    });
    pre.style.backgroundImage=imgs.join(','); pre.style.backgroundSize=sizes.join(',');
    pre.style.backgroundPosition=pos.join(','); pre.style.backgroundRepeat='no-repeat';
  }
  function all(){ var p=document.querySelectorAll('pre.cs'); for(var i=0;i<p.length;i++) lay(p[i]); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',all); else all();
  window.addEventListener('load',all);
  window.addEventListener('resize',all);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(all);
})();

/* Softmax true plot: extra logit for mat moves
   its logit bar, chance bars, percents, strip. */
(function(){
var s=document.getElementById('distGap');
var r=document.getElementById('distGapRead');
if(!s||!r)return;
var base=[70,42.5,28.5,19.1,12.8],sum=172.9;
var logits=base.map(function(h){
  return Math.log(h/sum);});
function byId(id){return document.getElementById(id);}
function render(){
  var d=parseFloat(s.value);
  var ex=logits.map(function(z,i){
    return Math.exp(z+(i===0?d:0));});
  var tot=ex.reduce(function(a,b){return a+b;},0);
  var x=20;
  ex.forEach(function(e,i){
    var p=e/tot,h=p*64,top=196-h;
    var bar=byId('dist-softmax-bar-'+i);
    var g=byId('dist-softmax-guide-'+i);
    var lab=byId('dist-chance-label-'+i);
    var seg=byId('dist-share-'+i);
    if(bar){bar.setAttribute('height',h.toFixed(1));
      bar.setAttribute('y',top.toFixed(1));}
    if(g)g.setAttribute('y2',(top-16).toFixed(1));
    if(lab){lab.textContent=(100*p).toFixed(1)+'%';
      lab.setAttribute('y',(top-5).toFixed(1));}
    if(seg){seg.setAttribute('x',x.toFixed(1));
      seg.setAttribute('width',(300*p).toFixed(1));}
    x+=300*p;});
  var lh=(1.6+d)*15;
  var lbar=byId('dist-logit-bar-0');
  var llab=byId('dist-logit-label-0');
  if(lbar){lbar.setAttribute('height',lh.toFixed(1));
    lbar.setAttribute('y',(86-lh).toFixed(1));}
  if(llab){llab.textContent='+'+(1.6+d).toFixed(1);
    llab.setAttribute('y',(81-lh).toFixed(1));}
  r.textContent='mat chance '+
    Math.round(100*ex[0]/tot)+' percent';}
s.addEventListener('input',render);render();})();
