/* Figure 1: MGDA steps against the shortest weighted sum of the task
   gradients. With gradient lengths 1 and 0.7 and angle t between them,
   the weight w on task 1 minimises |w g1 + (1-w) g2|^2, clamped to
   the segment between the tips. */
(function () {
  var slider = document.getElementById('mgMapSlider');
  var canvas = document.getElementById('mgMapCanvas');
  if (!slider || !canvas) return;
  var out = document.getElementById('mgMapOut');
  var read = document.getElementById('mgMapRead');
  var live = document.getElementById('mgMapLive');
  function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
  function arrow(ctx,x1,y1,x2,y2,color,width){
    var a=Math.atan2(y2-y1,x2-x1),s=9;
    ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x2,y2);
    ctx.lineTo(x2-s*Math.cos(a-0.42),y2-s*Math.sin(a-0.42));
    ctx.lineTo(x2-s*Math.cos(a+0.42),y2-s*Math.sin(a+0.42));
    ctx.closePath();ctx.fill();
  }
  function draw(){
    var deg=parseFloat(slider.value), th=deg*Math.PI/180;
    var dpr=window.devicePixelRatio||1,w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    var ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    var ink=cssVar('--fig-ink'),muted=cssVar('--fig-muted'),grid=cssVar('--fig-grid');
    var teal=cssVar('--fig-teal'),violet=cssVar('--fig-violet'),amber=cssVar('--fig-amber')||violet;
    ctx.clearRect(0,0,w,h);
    var ox=w*0.46,oy=h*0.66,scale=Math.min(w*0.40,h*0.54);
    /* g1 fixed pointing up-left-ish, g2 rotates by the slider angle. */
    var a1=-Math.PI/2-0.35, a2=a1+th;
    var g1=[Math.cos(a1),Math.sin(a1)], g2=[0.7*Math.cos(a2),0.7*Math.sin(a2)];
    var dot=g1[0]*g2[0]+g1[1]*g2[1];
    var denom=1-2*dot+0.49;
    var wt=denom>1e-9?(0.49-dot)/denom:0.5;
    wt=Math.max(0,Math.min(1,wt));
    var combo=[wt*g1[0]+(1-wt)*g2[0],wt*g1[1]+(1-wt)*g2[1]];
    var clen=Math.hypot(combo[0],combo[1]);
    function P(v){return [ox+v[0]*scale,oy+v[1]*scale];}
    ctx.strokeStyle=grid;ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(24,oy);ctx.lineTo(w-24,oy);ctx.stroke();
    var p1=P(g1),p2=P(g2),pc=P(combo);
    ctx.strokeStyle=muted;ctx.setLineDash([6,5]);ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);ctx.stroke();ctx.setLineDash([]);
    arrow(ctx,ox,oy,p1[0],p1[1],teal,2.5);
    arrow(ctx,ox,oy,p2[0],p2[1],amber,2.5);
    if(clen>0.02)arrow(ctx,ox,oy,pc[0],pc[1],violet,4);
    ctx.fillStyle=ink;ctx.beginPath();ctx.arc(ox,oy,4,0,2*Math.PI);ctx.fill();
    ctx.font='600 13px sans-serif';
    ctx.fillStyle=teal;ctx.textAlign='left';ctx.fillText('task 1 gradient',8,Math.max(p1[1]+4,16));
    ctx.fillStyle=amber;ctx.textAlign=deg>95?'left':'right';
    ctx.fillText('task 2 gradient',deg>95?p2[0]+8:Math.min(p2[0]+70,w-8),deg<60?p2[1]+34:p2[1]+4);
    ctx.fillStyle=violet;ctx.textAlign='left';
    ctx.fillText('shortest weighted sum',Math.min(pc[0]+10,w-170),Math.max(pc[1]-8,16));
    ctx.fillStyle=muted;ctx.textAlign='center';ctx.fillText('shared weights',ox,oy+22);
    out.textContent=deg.toFixed(0)+' degrees';
    var msg='Angle '+deg.toFixed(0)+' degrees: solved weights '+wt.toFixed(2)+' and '+(1-wt).toFixed(2)+
      ', shortest weighted sum length '+clen.toFixed(2)+' illustrative units.';
    msg+=clen<0.05?' The gradients nearly cancel, so no step lowers both losses.'
      :' Stepping against it lowers both task losses a little.';
    read.textContent=msg;live.textContent=msg;
  }
  slider.addEventListener('input',draw);
  window.addEventListener('resize',draw);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
  draw();
})();
