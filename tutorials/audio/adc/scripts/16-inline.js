
/* P80 code sections (CODE-SECTIONS.md) */
(function(){
  var C=['121,184,255','255,171,112','133,232,157','210,168,255','255,161,152','118,227,234'];
  function lay(pre){
    var code=pre.querySelector('code'); if(!code) return;
    var lh=parseFloat(getComputedStyle(code).lineHeight);
    var pt=parseFloat(getComputedStyle(pre).paddingTop);
    var old=pre.querySelectorAll('.cs-g'); for(var j=0;j<old.length;j++) pre.removeChild(old[j]);
    var imgs=[],sizes=[],pos=[];
    var lines=code.textContent.split('\n'),last=lines.length;
    while(last>0&&!lines[last-1].trim()) last--;
    var ranges=[];
    (pre.getAttribute('data-cs')||'').split(',').forEach(function(r){
      var m=r.trim().match(/^(\d+)(?:-(\d+))?$/); if(m) ranges.push([+m[1],+(m[2]||m[1])]);
    });
    ranges.forEach(function(rg,i){
      while(rg[0]<=rg[1]&&!(lines[rg[0]-1]||'').trim()) rg[0]++;
      if(rg[1]<rg[0]) rg[1]=rg[0];
      if(i+1<ranges.length&&ranges[i+1][0]>rg[1]+1) rg[1]=ranges[i+1][0]-1;
      if(i===ranges.length-1&&last>rg[1]) rg[1]=last;
    });
    ranges.forEach(function(rg,i){
      var a=rg[0],b=rg[1],c=C[i%C.length],top=pt+(a-1)*lh,h=(b-a+1)*lh;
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
