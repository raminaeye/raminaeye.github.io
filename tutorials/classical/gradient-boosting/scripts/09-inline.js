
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

/* Residual true plot: first guess moves the flat line and every stick recomputes. */
(function(){var s=document.getElementById('gbGuess'),r=document.getElementById('gbGuessRead');if(!s||!r)return;
function render(){var g=parseInt(s.value,10)/100,y=200-160*g,line=document.getElementById('gb-resid-guess');
if(line){line.setAttribute('y1',y.toFixed(1));line.setAttribute('y2',y.toFixed(1));}
var mse=0;for(var i=0;i<16;i++){var st=document.getElementById('gb-resid-stem-'+i);if(!st)continue;
var truth=parseFloat(st.getAttribute('y2'))<100?1:0;st.setAttribute('y1',y.toFixed(1));mse+=(truth-g)*(truth-g);}
r.textContent='guess '+g.toFixed(2)+', mean squared residual '+(mse/16).toFixed(2);}
s.addEventListener('input',render);render();})();
