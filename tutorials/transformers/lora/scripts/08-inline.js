/* Figure 2: training touches only the two small slabs. For one square
   layer of width 100 illustrative units, full fine tuning trains
   100 x 100 weights and rank r trains r x (100 + 100), so the
   trainable share is 2r / 100. Serving folds the update in. */
(function () {
  var slider = document.getElementById('loraRankSlider');
  var canvas = document.getElementById('loraRankCanvas');
  if (!slider || !canvas) return;
  var out = document.getElementById('loraRankOut');
  var read = document.getElementById('loraRankRead');
  var live = document.getElementById('loraRankLive');
  function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
  function draw(){
    var r=parseInt(slider.value,10);
    var dpr=window.devicePixelRatio||1,w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    var ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    var ink=cssVar('--fig-ink'),muted=cssVar('--fig-muted'),grid=cssVar('--fig-grid');
    var teal=cssVar('--fig-teal'),violet=cssVar('--fig-violet');
    ctx.clearRect(0,0,w,h);
    var left=44,right=w-20,top=30,base=h-38,rmax=32,ymax=70;
    function X(v){return left+(right-left)*v/rmax;}
    function Y(v){return base-(base-top)*v/ymax;}
    ctx.font='12px sans-serif';
    [0,35,70].forEach(function(v){
      ctx.strokeStyle=grid;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(left,Y(v));ctx.lineTo(right,Y(v));ctx.stroke();
    });
    ctx.fillStyle=ink;ctx.font='600 13px sans-serif';ctx.textAlign='left';
    ctx.fillText('trainable share of the layer',left,17);
    ctx.textAlign='right';ctx.fillText('rank',right,h-4);
    /* Area under the share line up to the chosen rank. */
    ctx.beginPath();ctx.moveTo(X(0),Y(0));ctx.lineTo(X(r),Y(2*r));ctx.lineTo(X(r),Y(0));ctx.closePath();
    ctx.globalAlpha=0.18;ctx.fillStyle=violet;ctx.fill();ctx.globalAlpha=1;
    ctx.strokeStyle=violet;ctx.lineWidth=3;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(X(0),Y(0));ctx.lineTo(X(rmax),Y(2*rmax));ctx.stroke();
    ctx.strokeStyle=muted;ctx.setLineDash([6,5]);ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(X(r),Y(0));ctx.lineTo(X(r),Y(2*r));ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=violet;ctx.beginPath();ctx.arc(X(r),Y(2*r),5,0,2*Math.PI);ctx.fill();
    ctx.font='600 13px sans-serif';ctx.textAlign='right';
    ctx.fillText('the two slabs learn',right,Math.max(Y(2*rmax)-16,34));
    ctx.fillStyle=teal;ctx.textAlign='left';
    ctx.fillText('frozen backbone',left+6,top+30);
    out.textContent=String(r);
    var share=2*r,params=r*200,full=10000;
    var msg='Rank '+r+': '+params.toLocaleString('en-US')+' trainable weights of '+full.toLocaleString('en-US')+
      ' illustrative units, a '+share+' percent share, and serving folds the update in with nothing extra to run.';
    read.textContent=msg;live.textContent=msg;
  }
  slider.addEventListener('input',draw);
  window.addEventListener('resize',draw);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
  draw();
})();
