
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
    pre.style.backgroundImage=imgs.join(','); pre.style.backgroundSize=sizes.join(','); pre.style.backgroundPosition=pos.join(','); pre.style.backgroundRepeat='no-repeat';
  }
  function all(){ var p=document.querySelectorAll('pre.cs'); for(var i=0;i<p.length;i++) lay(p[i]); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',all); else all();
  window.addEventListener('load',all);
  window.addEventListener('resize',all);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(all);
})();

(function(){var s=document.getElementById('rtRatio');if(!s)return;
function X(r){return 56+(r-0.5)*320;} function Y(t){return 112-55*t;}
function show(){var r=+s.value;
document.getElementById('rtRatioVal').textContent=r.toFixed(2);
s.setAttribute('aria-valuetext','ratio '+r.toFixed(2));
var g=document.getElementById('rtClipGuide');g.setAttribute('x1',X(r));g.setAttribute('x2',X(r));
var a=document.getElementById('rtClipPosDot');a.setAttribute('cx',X(r));a.setAttribute('cy',Y(Math.min(r,1.2)));
var b=document.getElementById('rtClipNegDot');b.setAttribute('cx',X(r));b.setAttribute('cy',Y(-Math.max(r,0.8)));
var out;
if(r<0.8){out='Ratio '+r.toFixed(2)+', past the left clip edge. Helpful step term '+r.toFixed(2)+' and rising, harmful step term held flat.';}
else if(r>1.2){out='Ratio '+r.toFixed(2)+', past the right clip edge. Helpful step term held flat, harmful step term -'+r.toFixed(2)+' and still falling.';}
else{out='Ratio '+r.toFixed(2)+', inside the clip band. Helpful step term '+r.toFixed(2)+' and rising, harmful step term -'+r.toFixed(2)+' and falling.';}
document.getElementById('rtPlotOut').textContent=out;}
s.addEventListener('input',show);show();})();
