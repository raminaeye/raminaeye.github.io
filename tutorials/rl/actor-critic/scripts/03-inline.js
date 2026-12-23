
(function(){
  'use strict';
  /* core start: ported unchanged from the L1a tool cores (rev 13), s3Stretch also returns r, V, Vh */
  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var S3_T=24, S3_P=[11,23], S3_M=[3,8,15,20], S3_MP=[0,0,1,1], S3_ERR=0.4, S3_NOISE=0.1;
function s3Stretch(rnd){
  var take=[],r=new Array(S3_T).fill(0),i,t;
  for(i=0;i<4;i++) take.push(rnd()<0.5?1:0);
  for(var j=0;j<2;j++){
    var q=0.5+0.25*(take[2*j]+take[2*j+1])/2;
    r[S3_P[j]]=(rnd()<q)?1:-1;
  }
  for(t=0;t<S3_T;t++) r[t]+=S3_NOISE*(2*rnd()-1);
  // true value of each screen given what is known at that step
  var V=new Array(S3_T+1).fill(0);
  for(t=0;t<S3_T;t++){
    var tot=0;
    for(j=0;j<2;j++){
      if(S3_P[j]<t) continue;
      var e=0; for(var k=0;k<2;k++){var mi=2*j+k; e+= (S3_M[mi]<t)?take[mi]:0.5;}
      tot+=2*(0.5+0.25*e/2)-1;
    }
    V[t]=tot;
  }
  var Vh=V.slice();
  for(i=0;i<4;i++) Vh[S3_M[i]+1]-=S3_ERR*(2*take[i]-1);
  var delta=[]; for(t=0;t<S3_T;t++) delta.push(r[t]+Vh[t+1]-Vh[t]);
  return {take:take, delta:delta, r:r, V:V, Vh:Vh};
}
function s3Push(st,lam){ // signed push at each mark: + means toward the helpful move
  var out=[];
  for(var i=0;i<4;i++){
    var m=S3_M[i], A=0, w=1;
    for(var t=m;t<S3_T;t++){A+=w*st.delta[t]; w*=lam;}
    out.push((st.take[i]?1:-1)*A);
  }
  return out;
}
function s3Faint(seed,n){var rnd=mulberry32(seed),a=[];for(var s=0;s<(n||30);s++)a.push(s3Stretch(rnd));return a;}
// Exported constants for the bold arrows: D[i][k] = average of sign x delta at mark i plus k steps, over a hidden
// sample of 200,000 stretches drawn from mulberry32(42). Bold push at lambda = sum_k lambda^k D[i][k]; full return = sum_k D[i][k].

  /* core end */
  var D=[[-0.275021, 0.400018, -6e-06, 0.00011, 0.000297, 0.000124, -0.000109, 0.000137, -0.001716, 0.000172, -7.2e-05, -1.4e-05, -0.00013, -0.000386, -2.6e-05, -0.000125, -0.000142, -0.000374, 0.000141, 0.000156, 0.00052], [-0.274946, 0.39997, 0.000161, 0.004699, -0.000288, 0.000111, -4.6e-05, -0.000361, 0.000113, 2.1e-05, -4.1e-05, 6e-05, 0.000426, -0.000749, 7.1e-05, -0.000591], [-0.275022, 0.40012, -3e-05, 0.000112, 2.6e-05, 0.000833, -0.00076, 0.000133, -0.001366], [-0.274819, 0.400107, -4e-06, 0.002089]];
  function s3Bold(D,lam){return D.map(function(row){var s=0,w=1;for(var k=0;k<row.length;k++){s+=w*row[k];w*=lam;}return s;});}
  var NS='http://www.w3.org/2000/svg', svg=document.getElementById('atSvg'), slider=document.getElementById('atLam'), out=document.getElementById('atOut');
  if(!svg) return;
  svg.setAttribute('viewBox','0 0 300 376');
  function el(tag,attrs,parent,text){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;(parent||svg).appendChild(e);return e;}
  // Arrow length: square root of the push over PMAX, so the widest fan (lambda = 1, seeds 1 to 8, largest push 2.99) fits the lane
  var CX=164, HALF=128, PMAX=3.0, LANE0=218, LGAP=40;
  function LEN(p){var a=Math.min(1,Math.abs(p)/PMAX);return (p<0?-1:1)*HALF*Math.sqrt(a);}
  // top panel: one stretch; spots 1 and 3 play the helpful move, spots 2 and 4 the other move
  var V=[0.5,0.5,0.5,0.5,0.625,0.625,0.625,0.625,0.625,0.75,0.75,0.75,0.25,0.25,0.25,0.25,0.375,0.375,0.375,0.375,0.375,0.5,0.5,0.5,0];
  // spots 1 and 3 play the helpful move, so the critic dips too low; spots 2 and 4 play the other move, so it jumps too high
  var Vh=V.slice(); S3_M.forEach(function(m,i){Vh[m+1]+=(i%2===0?-S3_ERR:S3_ERR);});
  function TX(t){return 20+t*10.8;} function TY(v){return 140-(v+0.2)*90;}
  el('polyline',{points:V.map(function(v,t){return TX(t)+','+TY(v);}).join(' '),style:'fill:none;stroke:#85929e;stroke-width:2px;stroke-dasharray:5 4'});
  el('polyline',{points:Vh.map(function(v,t){return TX(t)+','+TY(v);}).join(' '),style:'fill:none;stroke:#a04000;stroke-width:2.5px'});
  el('line',{x1:8,y1:10,x2:28,y2:10,style:'stroke:#85929e;stroke-width:2px;stroke-dasharray:5 4'});
  el('text',{x:33,y:15,class:'mtd-sub',style:'font-size:14px'},null,'true value');
  el('line',{x1:122,y1:10,x2:142,y2:10,style:'stroke:#a04000;stroke-width:2.5px'});
  el('text',{x:147,y:15,class:'mtd-t2',style:'font-size:14px'},null,'critic');
  el('text',{x:TX(4)+6,y:TY(Vh[4])+18,'text-anchor':'start',class:'mtd-t2',style:'font-size:14px'},null,'critic too low');
  el('text',{x:TX(9)+10,y:TY(Vh[9])+22,'text-anchor':'start',class:'mtd-t2',style:'font-size:14px'},null,'critic too high');
  S3_M.forEach(function(m,i){el('circle',{cx:TX(m),cy:152,r:9,class:'rf-mark'});el('text',{x:TX(m),y:156.5,'text-anchor':'middle',style:'font-size:13px;font-weight:700'},null,String(i+1));el('text',{x:TX(m),y:172,'text-anchor':'middle',class:'mtd-sub',style:'font-size:12px'},null,(i%2===0?'helpful':'other'));});
  // lanes
  el('text',{x:CX-HALF,y:LANE0-22,'text-anchor':'start',class:'mtd-sub',style:'font-size:14px'},null,'\u2190 against');
  el('text',{x:292,y:LANE0-22,'text-anchor':'end',class:'mtd-sub',style:'font-size:14px'},null,'toward helpful move \u2192');
  el('line',{x1:CX,y1:LANE0-14,x2:CX,y2:LANE0+3*LGAP+14,class:'rf-grey-s',style:'stroke-width:1px'});
  var tru=s3Bold(D,1), i;
  for(i=0;i<4;i++){var y=LANE0+i*LGAP;el('line',{x1:CX-HALF,y1:y,x2:CX+HALF,y2:y,class:'rf-grey-s',style:'stroke-width:1px;stroke-dasharray:2 4'});el('circle',{cx:16,cy:y,r:9,class:'rf-mark'});el('text',{x:16,y:y+4.5,'text-anchor':'middle',style:'font-size:13px;font-weight:700'},null,String(i+1));}
  var gFaint=el('g',{}), gTrue=el('g',{}), gBold=el('g',{});
  for(i=0;i<4;i++){var yt=LANE0+i*LGAP, xt=CX+LEN(tru[i]);el('line',{x1:xt,y1:yt-15,x2:xt,y2:yt+15,style:'stroke:#2c3e50;stroke-width:2.5px'},gTrue);}
  el('text',{x:CX+LEN(tru[3]),y:LANE0+3*LGAP+34,'text-anchor':'middle',style:'font-size:14px;font-weight:600'},gTrue,'true push');
  var seed=1;
  function arrow(g,y,push,bold){
    var len=LEN(push);
    if(bold&&Math.abs(len)<10) len=len<0?-10:10;
    var c=bold?(push>=0?'#196f3d':'#b03a2e'):'#85929e', x2=CX+len, d=len>=0?1:-1;
    el('line',{x1:CX,y1:y,x2:bold?x2-d*6:x2,y2:y,style:'stroke:'+c+';stroke-width:'+(bold?4:1.2)+'px;opacity:'+(bold?1:.5)},g);
    if(bold) el('polygon',{points:(x2-d*9)+','+(y-6)+' '+x2+','+y+' '+(x2-d*9)+','+(y+6),style:'fill:'+c},g);
  }
  // Readout bands follow the sim (BUILD-NOTES, fix wave 1): ratio = average bold push / true push
  var truM=(tru[0]+tru[1]+tru[2]+tru[3])/4;
  function read(lam){
    var b=s3Bold(D,lam), r=(b[0]+b[1]+b[2]+b[3])/4/truM;
    if(lam>=1) return 'No bias from the critic: the bold arrows reach the true push, but the faint arrows spread widest.';
    if(r<=-0.8) return 'Strong bias from the critic: the bold arrows point against the helpful move, and the faint arrows stay bunched.';
    if(r<0) return 'Less bias: the bold arrows still point against the helpful move, but by less than before, and the faint arrows begin to spread.';
    if(r<0.5) return 'The bold arrows turn toward the helpful move but stop well short of the true push; the faint arrows spread wider.';
    return 'Little bias left: the bold arrows nearly reach the true push, but the faint arrows spread wide.';
  }
  function draw(){
    var lam=+slider.value; slider.setAttribute('aria-valuetext',lam<=0?'one step':(lam>=1?'full return':'in between'));
    var lv=document.getElementById('atLamVal'); if(lv) lv.textContent=slider.value;
    while(gFaint.firstChild) gFaint.removeChild(gFaint.firstChild); while(gBold.firstChild) gBold.removeChild(gBold.firstChild);
    var runs=s3Faint(seed,30);
    runs.forEach(function(st,r){var p=s3Push(st,lam);for(var k=0;k<4;k++) arrow(gFaint,LANE0+k*LGAP-12+r*(24/29),p[k],false);});
    var b=s3Bold(D,lam); for(var k=0;k<4;k++) arrow(gBold,LANE0+k*LGAP,b[k],true);
    out.textContent=read(lam);
  }
  slider.addEventListener('input',draw);
  document.getElementById('atResample').addEventListener('click',function(){seed=seed%8+1;draw();});
  document.getElementById('atReset').addEventListener('click',function(){seed=1;slider.value='0.9';draw();});
  /* Walkthrough stage hook. Ordinal 0 is the resting lambda 0.9, 1 is lambda 0, 2 is lambda 1. */
  var acToolEl=document.getElementById('acTool');
  if(acToolEl) acToolEl.wtStep=function(ordinal){var presets=['0.9','0','1'];var n=Math.round(Number(ordinal));if(!isFinite(n))n=0;n=Math.max(0,Math.min(presets.length-1,n));seed=1;slider.value=presets[n];draw();};
  draw();
})();
