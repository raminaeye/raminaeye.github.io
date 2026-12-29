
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

(function(){
  var slider=document.getElementById('xgbHistLam'); if(!slider) return;
  var out=document.getElementById('xgbHistOut'), val=document.getElementById('xgbHistLamVal');
  var G=[18,14,6,-4,-12,-16], H=[3,5,8,9,5,2];
  var line=document.getElementById('xgb-hist-gain-line');
  var ring=document.getElementById('xgb-hist-marker2-ring');
  var m2=document.getElementById('xgb-hist-2');
  var blab=document.getElementById('xgb-hist-best-edge');
  var pts=[],i;
  for(i=1;i<=5;i++) pts.push(document.getElementById('xgb-hist-gain-pt-'+i));
  if(!out||!line||pts.indexOf(null)>=0) return;
  function draw(){
    var lam=+slider.value, gains=[],e;
    var Gt=G.reduce(function(a,b){return a+b;},0), Ht=H.reduce(function(a,b){return a+b;},0);
    for(e=0;e<5;e++){
      var GL=0,HL=0,j;
      for(j=0;j<=e;j++){GL+=G[j];HL+=H[j];}
      var GR=Gt-GL, HR=Ht-HL;
      gains.push(.5*(GL*GL/(HL+lam)+GR*GR/(HR+lam)-Gt*Gt/(Ht+lam)));
    }
    var best=gains.indexOf(Math.max.apply(null,gains));
    line.setAttribute('points',gains.map(function(g,k){return (80+60*k)+','+(150-1.1*g).toFixed(1);}).join(' '));
    gains.forEach(function(g,k){
      pts[k].setAttribute('cy',(150-1.1*g).toFixed(1));
      pts[k].setAttribute('r',k===best?'7':'5');
      pts[k].setAttribute('style','fill:var(--fig-'+(k===best?'teal':'blue')+')'+(k===best?';stroke:var(--fig-ink);stroke-width:1.5':''));
    });
    var bx=80+60*best, by=150-1.1*gains[best];
    if(ring){ring.setAttribute('cx',bx-20);ring.setAttribute('cy',by.toFixed(1));}
    if(m2){m2.setAttribute('x',bx-20);m2.setAttribute('y',(by+5.5).toFixed(1));}
    if(blab){blab.setAttribute('x',bx+10);blab.setAttribute('y',(by-12).toFixed(1));}
    if(val) val.textContent=lam;
    out.textContent='At lambda '+lam+', the best of the five bin edges is edge '+(best+1)+
      ' with gain about '+gains[best].toFixed(1)+'. Only five edges are tried, however many windows the bins hold.';
  }
  slider.addEventListener('input',draw); draw();
})();
(function(){
  var slider=document.getElementById('xgbGrowLeaves'); if(!slider) return;
  var out=document.getElementById('xgbGrowOut'), val=document.getElementById('xgbGrowLeavesVal');
  var NS='http://www.w3.org/2000/svg';
  var groups={level:document.getElementById('xgb-growth-level-tree'),
              leaf:document.getElementById('xgb-growth-leaf-tree')};
  if(!out||!groups.level||!groups.leaf) return;
  function build(leaves,mode){
    var root={d:0,l:null,r:null};
    function ls(n){return n.l?ls(n.l).concat(ls(n.r)):[n];}
    while(ls(root).length<leaves){
      var all=ls(root), pick=all[0];
      all.forEach(function(n){ if(mode==='level'?n.d<pick.d:n.d>pick.d) pick=n; });
      pick.l={d:pick.d+1,l:null,r:null}; pick.r={d:pick.d+1,l:null,r:null};
    }
    return root;
  }
  function drawTree(g,root,x0,x1){
    while(g.firstChild) g.removeChild(g.firstChild);
    var leaves=[];
    (function collect(n){ if(n.l){collect(n.l);collect(n.r);} else leaves.push(n); })(root);
    var maxd=Math.max.apply(null,leaves.map(function(n){return n.d;}));
    var dy=maxd>4?150/maxd:34;
    leaves.forEach(function(n,i){ n.x=x0+(x1-x0)*(i+.5)/leaves.length; n.y=40+n.d*dy; });
    (function place(n){ if(n.l){place(n.l);place(n.r); n.x=(n.l.x+n.r.x)/2; n.y=40+n.d*dy;} })(root);
    var lines=document.createElementNS(NS,'g');
    lines.setAttribute('style','stroke:var(--fig-muted);stroke-width:2.5');
    g.appendChild(lines);
    (function walk(n){
      var c=document.createElementNS(NS,'circle');
      c.setAttribute('cx',n.x.toFixed(1)); c.setAttribute('cy',n.y.toFixed(1));
      if(n.l){
        [n.l,n.r].forEach(function(k){
          var ln=document.createElementNS(NS,'line');
          ln.setAttribute('x1',n.x.toFixed(1)); ln.setAttribute('x2',k.x.toFixed(1));
          ln.setAttribute('y1',n.y.toFixed(1)); ln.setAttribute('y2',k.y.toFixed(1));
          lines.appendChild(ln);
        });
        c.setAttribute('r','9');
        c.setAttribute('style','fill:var(--fig-blue-fill);stroke:var(--fig-blue);stroke-width:2');
      } else {
        c.setAttribute('r','8'); c.setAttribute('style','fill:var(--fig-teal)');
      }
      g.appendChild(c);
      if(n.l){walk(n.l);walk(n.r);}
    })(root);
    return maxd;
  }
  function draw(){
    var leaves=+slider.value;
    var dl=drawTree(groups.level,build(leaves,'level'),20,180);
    var dw=drawTree(groups.leaf,build(leaves,'leaf'),220,380);
    if(val) val.textContent=leaves;
    out.textContent='Both trees have '+leaves+' leaves. Level by level depth is '+dl+
      ', leaf-wise depth is '+dw+'. Same leaf count, deeper and more lopsided.';
  }
  slider.addEventListener('input',draw); draw();
})();
