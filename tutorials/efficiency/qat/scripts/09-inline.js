(function(){
 var slider=document.getElementById('qatBitsSlider'),canvas=document.getElementById('qatBitsCanvas');
 if(!slider||!canvas)return;
 var out=document.getElementById('qatBitsOut'),read=document.getElementById('qatBitsRead'),live=document.getElementById('qatBitsLive');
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
 function draw(){var f=frame();if(!f)return;var b=parseInt(slider.value,10),step=Math.pow(2,8-b);
  bars(f,[step*0.55,step*0.8,step],['QAT, rounds\nevery step','dynamic PTQ,\nper input','static PTQ,\nmeasured once'],[f.violet,f.teal,f.muted],64,'rounding step each method must live with');
  done('At '+b+' bits the rounding step is '+step+' illustrative units for static PTQ, and QAT trains with that rounding on so it absorbs more of it before deploy.',b+' bits');}
 slider.addEventListener('input',draw);window.addEventListener('resize',draw);
 new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
 draw();
})();
