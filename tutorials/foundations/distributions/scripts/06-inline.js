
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

/* Softmax true plot: extra logit for mat recomputes every chance bar. */
(function(){var s=document.getElementById('distGap'),r=document.getElementById('distGapRead');if(!s||!r)return;
var base=[70,42.5,28.5,19.1,12.8],sum=172.9,logits=base.map(function(h){return Math.log(h/sum);});
function render(){var d=parseFloat(s.value),ex=logits.map(function(z,i){return Math.exp(z+(i===0?d:0));}),tot=ex.reduce(function(a,b){return a+b;},0);
ex.forEach(function(e,i){var h=sum*e/tot,bar=document.getElementById('dist-softmax-bar-'+i),g=document.getElementById('dist-softmax-guide-'+i);
if(bar){bar.setAttribute('height',h.toFixed(1));bar.setAttribute('y',(220-h).toFixed(1));}
if(g)g.setAttribute('y2',(216-h).toFixed(1));});
r.textContent='mat chance '+Math.round(100*ex[0]/tot)+' percent';}
s.addEventListener('input',render);render();})();
