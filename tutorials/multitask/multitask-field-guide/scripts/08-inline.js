/* Figure 2: each task loss gives one gradient over the shared trunk.
   Bar heights are illustrative gradient norms per task; the combined
   bar is the root sum of squares, the norm when the task gradients
   point in unrelated directions. */
(function () {
  var slider = document.getElementById('fgMeasureSlider');
  var canvas = document.getElementById('fgMeasureCanvas');
  if (!slider || !canvas) return;
  var out = document.getElementById('fgMeasureOut');
  var read = document.getElementById('fgMeasureRead');
  var live = document.getElementById('fgMeasureLive');
  var norms=[1.00,0.62,0.84,0.48,0.73,0.55];
  function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
  function draw(){
    var n=parseInt(slider.value,10);
    var dpr=window.devicePixelRatio||1,w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    var ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    var ink=cssVar('--fig-ink'),muted=cssVar('--fig-muted'),grid=cssVar('--fig-grid');
    var teal=cssVar('--fig-teal'),violet=cssVar('--fig-violet');
    ctx.clearRect(0,0,w,h);
    var left=30,right=w-18,top=30,base=h-38,ymax=1.9;
    function Y(v){return base-(base-top)*v/ymax;}
    ctx.font='12px sans-serif';
    [0,1,2].forEach(function(v){
      ctx.strokeStyle=grid;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(left,Y(v));ctx.lineTo(right,Y(v));ctx.stroke();
    });
    ctx.fillStyle=ink;ctx.font='600 13px sans-serif';ctx.textAlign='left';
    ctx.fillText('gradient norm over the trunk',left,17);
    var combined=Math.sqrt(norms.slice(0,n).reduce(function(s,v){return s+v*v;},0));
    var slots=n+1,slotW=(right-left)/slots,barW=Math.min(52,slotW*0.58);
    for(var i=0;i<n;i++){
      var cx=left+slotW*(i+0.5);
      ctx.fillStyle=teal;
      ctx.fillRect(cx-barW/2,Y(norms[i]),barW,base-Y(norms[i]));
      ctx.fillStyle=muted;ctx.font='13px sans-serif';ctx.textAlign='center';
      ctx.fillText(String(i+1),cx,base+19);
    }
    var cx2=left+slotW*(n+0.5);
    ctx.fillStyle=violet;
    ctx.fillRect(cx2-barW/2,Y(combined),barW,base-Y(combined));
    ctx.fillStyle=violet;ctx.font='600 13px sans-serif';ctx.textAlign='center';
    ctx.font='600 11px sans-serif';ctx.textAlign='right';ctx.fillText('combined',right,base+19);
    ctx.textAlign='right';ctx.fillText('heads left out',right,Math.max(Y(combined)-8,34));
    out.textContent=String(n);
    var biggest=norms.slice(0,n).indexOf(Math.max.apply(null,norms.slice(0,n)))+1;
    var msg=n+' tasks measured on the trunk: combined gradient norm '+combined.toFixed(2)+
      ' illustrative units, and task '+biggest+' pushes hardest at '+Math.max.apply(null,norms.slice(0,n)).toFixed(2)+'.';
    read.textContent=msg;live.textContent=msg;
  }
  slider.addEventListener('input',draw);
  window.addEventListener('resize',draw);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
  draw();
})();
