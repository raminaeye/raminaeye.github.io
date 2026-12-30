
  (function(){
/* qd-model-begin: toy model for Figure 7 (quantization-debugging.html). Pasted verbatim into the page.
   Mirrors plans/quantization-debugging/qd_tool_sim.py; check_js_vs_sim.js checks it against qd_tool_sim.json. */
function qdModel(seed){
  var WIDTH=[16,16,16,16,16,10], RELU=[true,true,true,true,false], N=256;
  var a=seed>>>0;
  function rnd(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1)>>>0;t=(t^((t+(Math.imul(t^(t>>>7),t|61)>>>0))>>>0))>>>0;return ((t^(t>>>14))>>>0)/4294967296;}
  function g(){var u=rnd(),v=rnd();if(u<1e-12)u=1e-12;return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
  var W=[],l,i,j,r;
  for(l=0;l<5;l++){var fin=WIDTH[l],fout=WIDTH[l+1],sd=Math.sqrt(2/fin),M=[];
    for(i=0;i<fout;i++){r=[];for(j=0;j<fin;j++)r.push(g()*sd);M.push(r);}W.push(M);}
  var X=[];for(i=0;i<N;i++){r=[];for(j=0;j<WIDTH[0];j++)r.push(g());X.push(r);}
  function rd(v){return Math.floor(v+0.5);}
  function layer(Wl,H,relu){var out=[],n,o,k,acc,row,x,wr;
    for(n=0;n<H.length;n++){x=H[n];row=[];
      for(o=0;o<Wl.length;o++){wr=Wl[o];acc=0;for(k=0;k<x.length;k++)acc+=wr[k]*x[k];row.push((!relu||acc>0)?acc:0);}
      out.push(row);}return out;}
  function quantW(Wl){return Wl.map(function(wr){var m=0;wr.forEach(function(v){if(Math.abs(v)>m)m=Math.abs(v);});var s=m/127;
    return wr.map(function(v){return Math.max(-127,Math.min(127,rd(v/s)))*s;});});}
  function qp(lo,hi){lo=Math.min(lo,0);hi=Math.max(hi,0);var s=(hi-lo)/255;var z=Math.max(0,Math.min(255,rd(-lo/s)));return [s,z];}
  function fq(H,s,z){return H.map(function(row){return row.map(function(v){return (Math.max(0,Math.min(255,rd(v/s)+z))-z)*s;});});}
  function mm(H){var lo=Infinity,hi=-Infinity;H.forEach(function(row){row.forEach(function(v){if(v<lo)lo=v;if(v>hi)hi=v;});});return [lo,hi];}
  function sq(A,B){var num=0,den=0,n,k,u,v;for(n=0;n<A.length;n++)for(k=0;k<A[n].length;k++){u=A[n][k];v=B[n][k];num+=u*u;den+=(u-v)*(u-v);}
    return den===0?Infinity:10*Math.log10(num/den);}
  var Wq=W.map(quantW), ranges=[mm(X)], fl=[], h=X;
  for(l=0;l<5;l++){h=layer(W[l],h,RELU[l]);fl.push(h);ranges.push(mm(h));}
  var q0=qp(ranges[0][0],ranges[0][1]), Xq=fq(X,q0[0],q0[1]);
  /* run(k, keep): keep = -1 for none, else the layer index left in float.
     Returns {sqnr:[5 dB values], first:index or -1, dataFrac: share of conv3's range its data spans} */
  function run(k,keep){var hh=Xq,out=[],L,p,lo,hi;
    for(L=0;L<5;L++){
      if(keep===L){hh=layer(W[L],hh,RELU[L]);}
      else{hh=layer(Wq[L],hh,RELU[L]);lo=ranges[L+1][0];hi=ranges[L+1][1];if(L===2)hi=hi*k;p=qp(lo,hi);hh=fq(hh,p[0],p[1]);}
      out.push(sq(fl[L],hh));}
    var first=-1;for(L=1;L<5;L++){if(out[L]<=out[L-1]-6){first=L;break;}}
    return {sqnr:out,first:first,dataFrac:1/k};}
  return {run:run, ranges:ranges};
}
/* qdText(r, ki, keep): every visible and aria string for one state (rev 2). r = run() result,
   ki = slider index 0..20 (k = 2^(ki/4)), keep = -1 or the floated layer index.
   readout is one line, no label-and-colon, and names whichever layer is marked (or says none is). */
function qdText(r,ki,keep){
  var N=['conv1','conv2','conv3','fc1','fc2'], k=Math.pow(2,ki/4);
  var kt=k<10?String(Math.round(k*10)/10):String(Math.round(k)), f=r.first, tail, name='';
  if(f>=0){name=N[f];tail=' falls first, '+Math.round(r.sqnr[f-1]-r.sqnr[f])+' dB below '+N[f-1];}
  else{tail='No layer falls 6 dB or more';}
  var fl=keep<0?'nothing in float':(keep===2?'conv3 in float, grid not used':N[keep]+' in float');
  var fall=(f>=0?(', '+name+' falls first, by at least 6 dB below '+N[f-1]):', no layer falls 6 dB or more');
  var rangeText=(k===1?'at its data':kt+' times its data');
  return {label:'conv3 observer range, ', rangeText:rangeText,
          valuetext:'conv3 observer range, '+rangeText+fall,
          readoutName:name, readoutTail:tail, readout:name+tail,
          aria:'conv3 observer range, '+rangeText+fall+', '+fl};
}
/* qd-model-end */
    var M=qdModel(11);
    var tool=document.getElementById('qdLayerTool'); if(!tool) return;
    var svg=document.getElementById('qdLayerSvg'), out=document.getElementById('qdLayerOut');
    var slider=document.getElementById('qdRange'), lab=document.getElementById('qdRangeLab'), val=document.getElementById('qdRangeVal'), live=document.getElementById('qdLive'), liveTimer=null;
    var btns=tool.querySelectorAll('.qd-btns button');
    var NS='http://www.w3.org/2000/svg', NAMES=['conv1','conv2','conv3','fc1','fc2'];
    var ki=+slider.value, keep=-1, cache={}, lastOut=null;
    function el(t,a,txt){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;svg.appendChild(e);return e;}
    function Y(db){return 246-db*2.2;}
    function get(){var key=ki+'|'+keep;if(!cache[key])cache[key]=M.run(Math.pow(2,ki/4),keep);return cache[key];}
    function draw(){
      var k=Math.pow(2,ki/4), r=get(), t=qdText(r,ki,keep), fl3=(keep===2), i, j, x, sq=r.sqnr;
      lab.firstChild.textContent=t.label; val.textContent=t.rangeText; slider.setAttribute('aria-valuetext',t.valuetext); svg.setAttribute('aria-label',t.aria);
      var msg=t.valuetext+'. '+(keep<0?'Nothing kept in float.':NAMES[keep]+' kept in float.');
      if(liveTimer) clearTimeout(liveTimer);
      liveTimer=setTimeout(function(){liveTimer=null; if(live.textContent!==msg) live.textContent=msg;},700);
      while(svg.firstChild) svg.removeChild(svg.firstChild);
      /* panel A, conv3's grid */
      el('text',{'class':'mtd-t1',x:16,y:14,'text-anchor':'start',style:'font-size:14px;font-weight:400'},'conv3 data');
      el('rect',{x:16,y:20,width:(268/k).toFixed(2),height:22,style:'fill:var(--fig-blue);opacity:.35'});
      for(j=0;j<32;j++){x=(16+268*(8*j/255)).toFixed(2);
        el('line',{x1:x,y1:22,x2:x,y2:40,style:'stroke:'+((!fl3&&8*j<=255/k)?'var(--fig-blue)':'var(--fig-border)')+';stroke-width:3px'});}
      el('text',{'class':'mtd-sub',x:16,y:58,'text-anchor':'start',style:'font-size:14px'},'every 8th of 256 levels; blue holds data');
      var bc=fl3?'var(--fig-border)':'var(--fig-amber)';
      el('line',{x1:16,y1:68,x2:284,y2:68,style:'stroke:'+bc+';stroke-width:2.5px'});
      el('line',{x1:16,y1:62,x2:16,y2:74,style:'stroke:'+bc+';stroke-width:2.5px'});
      el('line',{x1:284,y1:62,x2:284,y2:74,style:'stroke:'+bc+';stroke-width:2.5px'});
      el('text',{x:150,y:90,'text-anchor':'middle',style:'font-size:14px;font-weight:400;fill:'+(fl3?'var(--fig-muted)':'var(--fig-amber)')},fl3?'conv3 in float, grid not used':'observer range');
      /* panel B, SQNR per layer */
      el('text',{'class':'mtd-sub',x:4,y:120,'text-anchor':'start',style:'font-size:14px'},'SQNR (dB)');
      el('line',{x1:86,y1:116,x2:104,y2:116,style:'stroke:var(--fig-bg);stroke-width:4px;stroke-linecap:butt'});
      el('line',{x1:86,y1:116,x2:104,y2:116,style:'stroke:var(--fig-ink);stroke-width:2px;stroke-dasharray:4 3;stroke-linecap:butt'});
      el('text',{'class':'mtd-sub',x:108,y:120,'text-anchor':'start',style:'font-size:13.4px'},'6 dB below the bar before');
      [20,40].forEach(function(v){el('line',{x1:38,y1:Y(v),x2:282,y2:Y(v),style:'stroke:var(--fig-grid);stroke-width:1px'});});
      [0,20,40].forEach(function(v){el('text',{'class':'mtd-sub',x:34,y:(Y(v)+5).toFixed(1),'text-anchor':'end',style:'font-size:13.4px'},String(v));});
      for(i=0;i<5;i++){x=40+i*49;var top=Y(sq[i]);
        if(keep===i){
          el('rect',{x:x,y:top.toFixed(2),width:40,height:(246-top).toFixed(2),style:'fill:var(--fig-blue-fill);stroke:var(--fig-blue);stroke-width:1.6px;stroke-dasharray:4 3'});
          el('text',{x:x+20,y:(top-5).toFixed(2),'text-anchor':'middle',style:'font-size:14px;font-weight:400;fill:var(--fig-blue)'},'float');
        } else {
          el('rect',{x:x,y:top.toFixed(2),width:40,height:(246-top).toFixed(2),style:'fill:'+(i===r.first?'var(--fig-rose)':'var(--fig-blue)')});
        }
        el('text',{'class':'mtd-sub',x:x+20,y:264,'text-anchor':'middle',style:'font-size:14px'},NAMES[i]);
      }
      el('line',{x1:38,y1:246,x2:282,y2:246,style:'stroke:var(--fig-muted);stroke-width:1.5px'});
      /* 6 dB guides: inside a bar, light dashed across the bar only (no halo, so the bar stays whole);
         above the bar top, dark dashed on a white halo */
      for(i=1;i<5;i++){if(keep===i)continue;x=40+i*49;var gn=Y(sq[i-1]-6),gy=gn.toFixed(2),inb=(gn>=Y(sq[i])+1.5);
        if(inb){el('line',{'class':'qd-guide',x1:x,y1:gy,x2:x+40,y2:gy,style:'stroke:var(--fig-bg);stroke-width:2px;stroke-dasharray:4 3;stroke-linecap:butt'});}
        else{el('line',{'class':'qd-guide-halo',x1:x-4,y1:gy,x2:x+44,y2:gy,style:'stroke:var(--fig-bg);stroke-width:4px;stroke-linecap:butt'});
          el('line',{'class':'qd-guide',x1:x-4,y1:gy,x2:x+44,y2:gy,style:'stroke:var(--fig-ink);stroke-width:2px;stroke-dasharray:4 3;stroke-linecap:butt'});}}
      if(r.first>=0) el('text',{x:40+r.first*49+20,y:280,'text-anchor':'middle',style:'font-size:14px;font-weight:400;fill:var(--fig-rose)'},'first drop');
      if(t.readout!==lastOut){lastOut=t.readout;
        while(out.firstChild) out.removeChild(out.firstChild);
        if(t.readoutName){var s=document.createElement('span');s.className='qd-cul';s.textContent=t.readoutName;out.appendChild(s);}
        out.appendChild(document.createTextNode(t.readoutTail));}
    }
    slider.addEventListener('input',function(){ki=+slider.value;draw();});
    /* a vertical swipe that starts on the slider scrolls (pan-y) and fires pointercancel: put the value back */
    var downVal=null;
    slider.addEventListener('pointerdown',function(){downVal=slider.value;});
    slider.addEventListener('pointerup',function(){downVal=null;});
    slider.addEventListener('pointercancel',function(){if(downVal!==null&&slider.value!==downVal){slider.value=downVal;ki=+downVal;draw();}downVal=null;});
    btns.forEach(function(b){b.addEventListener('click',function(){var l=+b.dataset.l;keep=(keep===l)?-1:l;
      btns.forEach(function(c){c.setAttribute('aria-pressed',(+c.dataset.l===keep)?'true':'false');});draw();});});
    draw();
  
  var wtDemo = document.getElementById('qdLayerTool');
  if (wtDemo && slider) wtDemo.wtStep = function (ordinal) {
    var lo = +slider.min || 0, hi = +slider.max || lo, step = +slider.step || 1;
    slider.value = String(Math.min(hi, lo + Math.max(0, ordinal | 0) * step));
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    draw();
  };
})();
  