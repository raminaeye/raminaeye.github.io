/* Figure 5: one preference pair split by its margin. The chosen and
   rejected implicit rewards sit half the margin either side of zero,
   and the gradient push weight is the sigmoid of minus the margin. */
(function () {
  var slider = document.getElementById('dpoFig5PlotSlider');
  var canvas = document.getElementById('dpoFig5PlotCanvas');
  if (!slider || !canvas) return;
  var out = document.getElementById('dpoFig5PlotOut');
  var read = document.getElementById('dpoFig5PlotRead');
  var live = document.getElementById('dpoFig5PlotLive');
  function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
  function draw(){
    var m=parseFloat(slider.value);
    var dpr=window.devicePixelRatio||1,w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    var ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    var ink=cssVar('--fig-ink'),muted=cssVar('--fig-muted'),grid=cssVar('--fig-grid');
    var teal=cssVar('--fig-teal'),violet=cssVar('--fig-violet');
    ctx.clearRect(0,0,w,h);
    var left=44,right=w-24,top=34,base=h-40,ymax=1.05;
    function Y(v){return base-(base-top)*(v+ymax)/(2*ymax);}
    ctx.font='12px sans-serif';
    [-1,0,1].forEach(function(v){
      ctx.strokeStyle=v===0?muted:grid;ctx.lineWidth=v===0?1.5:1;
      ctx.beginPath();ctx.moveTo(left,Y(v));ctx.lineTo(right,Y(v));ctx.stroke();
    });
    ctx.fillStyle=ink;ctx.font='600 13px sans-serif';ctx.textAlign='left';
    ctx.fillText('implicit reward',left,17);
    var chosen=m/2,rejected=-m/2,push=1/(1+Math.exp(m));
    var bars=[[chosen,teal,'chosen'],[rejected,violet,'rejected']];
    var slotW=(right-left)/2,barW=Math.min(110,slotW*0.42);
    bars.forEach(function(b,i){
      var cx=left+slotW*(i+0.5),y0=Y(0),y1=Y(b[0]);
      ctx.fillStyle=b[1];
      ctx.fillRect(cx-barW/2,Math.min(y0,y1),barW,Math.max(3,Math.abs(y1-y0)));
      ctx.font='600 13px sans-serif';ctx.textAlign='center';
      ctx.fillText(b[2],cx,base+20);
      ctx.fillStyle=muted;ctx.font='13px sans-serif';
      ctx.fillText(b[0]>=0?'pushed up':'pushed down',cx,b[0]>=0?y1-8:y1+18);
    });
    /* Straight double headed span between bar tops, aligned centres. */
    var x1=left+slotW*0.5,x2=left+slotW*1.5;
    ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.setLineDash([5,4]);
    ctx.beginPath();ctx.moveTo(x1,Y(chosen));ctx.lineTo(x2,Y(rejected));ctx.stroke();ctx.setLineDash([]);
    out.textContent=m.toFixed(2);
    var msg='Margin '+m.toFixed(2)+': chosen implicit reward '+chosen.toFixed(2)+
      ', rejected '+rejected.toFixed(2)+', gradient push weight '+push.toFixed(2)+'.';
    msg+=m>0.05?' The pair already ranks right, so the push eases off.'
      :(m<-0.05?' The pair ranks backwards, so the push is strong.':' The pair is tied, so the push is half strength.');
    read.textContent=msg;live.textContent=msg;
  }
  slider.addEventListener('input',draw);
  window.addEventListener('resize',draw);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
  draw();
})();
