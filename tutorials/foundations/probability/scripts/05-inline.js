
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

/* Chance list true plot: temperature reshapes every bar, chances still add to one. */
(function(){var s=document.getElementById('probTemp'),r=document.getElementById('probTempRead');if(!s||!r)return;
var w=[190,85.4,57.2,42.4,28.4,19,9.5,4.3,2.8,1.9],tot=440.9;
function render(){var T=parseInt(s.value,10)/100,ex=w.map(function(v){return Math.pow(v/tot,1/T);}),sum=ex.reduce(function(a,b){return a+b;},0);
ex.forEach(function(e,i){var bar=document.getElementById('prob-temp-bar-'+i);
if(bar)bar.setAttribute('width',Math.max(1,190*(e/sum)/(ex[0]/sum)).toFixed(1));});
r.textContent='temperature '+T.toFixed(2)+', mat chance '+Math.round(100*ex[0]/sum)+' percent';}
s.addEventListener('input',render);render();})();
