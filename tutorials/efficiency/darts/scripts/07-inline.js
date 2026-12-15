
/* P80 code sections (CODE-SECTIONS.md) */
(function(){
  var C=['121,184,255','255,171,112','133,232,157','210,168,255','255,161,152','118,227,234'];
  function lay(pre){
    var code=pre.querySelector('code'); if(!code) return;
    var lh=parseFloat(getComputedStyle(code).lineHeight);
    var pt=parseFloat(getComputedStyle(pre).paddingTop);
    var old=pre.querySelectorAll('.cs-g'); for(var j=0;j<old.length;j++) pre.removeChild(old[j]);
    var imgs=[],sizes=[],pos=[];
    /* Measure each range from its rendered rows, so a line that wraps at
       phone widths still gets its band and number on the right rows. */
    var lines=code.textContent.split('\n');
    var nodes=[]; (function walk(n){ for(var k=0;k<n.childNodes.length;k++){ var c=n.childNodes[k]; if(c.nodeType===3) nodes.push(c); else walk(c); } })(code);
    var offs=[],acc=0; for(var n2=0;n2<nodes.length;n2++){ offs.push(acc); acc+=nodes[n2].nodeValue.length; }
    function nodeAt(off){ for(var q=nodes.length-1;q>=0;q--){ if(off>=offs[q]) return {node:nodes[q],at:off-offs[q]}; } return {node:nodes[0],at:0}; }
    function lineOff(i){ var o=0; for(var q=0;q<i-1;q++) o+=lines[q].length+1; return o; }
    function measure(a,b){
      var pr=pre.getBoundingClientRect();
      try{
        var s=nodeAt(lineOff(a)), e=nodeAt(lineOff(b)+lines[b-1].length);
        var r=document.createRange(); r.setStart(s.node,Math.min(s.at,s.node.nodeValue.length)); r.setEnd(e.node,Math.min(e.at,e.node.nodeValue.length));
        var rs=r.getClientRects(), t=1e9, bt=-1e9;
        for(var q=0;q<rs.length;q++){ if(rs[q].top<t) t=rs[q].top; if(rs[q].bottom>bt) bt=rs[q].bottom; }
        if(rs.length) return {top:t-pr.top, h:bt-t};
      }catch(err){}
      return {top:pt+(a-1)*lh, h:(b-a+1)*lh};
    }
    (pre.getAttribute('data-cs')||'').split(',').forEach(function(r,i){
      var m=r.trim().match(/^(\d+)(?:-(\d+))?$/); if(!m) return;
      var a=+m[1],b=+(m[2]||m[1]),c=C[i%C.length],mm=measure(a,b),top=mm.top,h=mm.h;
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
