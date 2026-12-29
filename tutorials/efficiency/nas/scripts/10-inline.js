(function(){
 var slider=document.getElementById('nasSearchSlider'),canvas=document.getElementById('nasSearchCanvas');
 if(!slider||!canvas)return;
 var out=document.getElementById('nasSearchOut'),read=document.getElementById('nasSearchRead'),live=document.getElementById('nasSearchLive');
 function V(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
 function frame(){var dpr=window.devicePixelRatio||1,w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return null;
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);var ctx=canvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  return {ctx:ctx,w:w,h:h,ink:V('--fig-ink'),muted:V('--fig-muted'),grid:V('--fig-grid'),teal:V('--fig-teal'),violet:V('--fig-violet'),amber:V('--fig-amber')||V('--fig-teal')};}
 function bars(f,vals,labels,colors,ymax,title){var ctx=f.ctx,left=34,right=f.w-16,top=34,base=f.h-40;
  ctx.font='600 13px sans-serif';ctx.fillStyle=f.ink;ctx.textAlign='left';ctx.fillText(title,left,18);
  [0,0.5,1].forEach(function(q){var y=base-(base-top)*q;ctx.strokeStyle=f.grid;ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();});
  var slot=(right-left)/vals.length,bw=Math.min(86,slot*0.58);
  vals.forEach(function(v,i){var cx=left+slot*(i+0.5),bh=Math.max(3,(base-top)*v/ymax);
   ctx.fillStyle=colors[i];ctx.fillRect(cx-bw/2,base-bh,bw,bh);
   ctx.fillStyle=f.ink;ctx.font='12px sans-serif';ctx.textAlign='center';
   labels[i].split('\n').forEach(function(s,j){ctx.fillText(s,cx,base+16+j*14);});});}
 function done(msg,o){out.textContent=o;read.textContent=msg;live.textContent=msg;}
 function draw(){var f=frame();if(!f)return;var n=parseInt(slider.value,10),ctx=f.ctx,left=44,right=f.w-20,top=34,base=f.h-40;
  function score(x){return 1-Math.exp(-x/120);}
  function X(v){return left+(right-left)*v/500;} function Y(v){return base-(base-top)*v;}
  ctx.font='600 13px sans-serif';ctx.fillStyle=f.ink;ctx.textAlign='left';ctx.fillText('best score found so far',left,18);
  ctx.textAlign='right';ctx.fillText('candidates evaluated',right,f.h-4);
  [0,0.5,1].forEach(function(q){ctx.strokeStyle=f.grid;ctx.beginPath();ctx.moveTo(left,Y(q));ctx.lineTo(right,Y(q));ctx.stroke();});
  ctx.beginPath();ctx.moveTo(X(0),Y(0));ctx.lineTo(X(n),Y(score(n)));ctx.lineTo(X(n),Y(0));ctx.closePath();
  ctx.globalAlpha=0.18;ctx.fillStyle=f.violet;ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle=f.violet;ctx.lineWidth=3;ctx.beginPath();
  for(var x=0;x<=500;x+=10){var px=X(x),py=Y(score(x));if(x===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.stroke();
  ctx.strokeStyle=f.muted;ctx.setLineDash([6,5]);ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(X(n),Y(0));ctx.lineTo(X(n),Y(score(n)));ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=f.violet;ctx.beginPath();ctx.arc(X(n),Y(score(n)),5,0,2*Math.PI);ctx.fill();
  ctx.fillStyle=f.teal;ctx.font='600 13px sans-serif';ctx.textAlign='left';
  ctx.fillText('gains flatten',left+8,top+16);
  done('After '+n+' candidates the best score found is '+score(n).toFixed(3)+' illustrative units, and the next hundred candidates add only '+(score(n+100)-score(n)).toFixed(3)+'.',n+' candidates');}
 slider.addEventListener('input',draw);window.addEventListener('resize',draw);
 new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
 draw();
})();
