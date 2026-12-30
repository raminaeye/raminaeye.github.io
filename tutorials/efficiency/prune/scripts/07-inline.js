(function(){
 var slider=document.getElementById('pruneStagesSlider'),canvas=document.getElementById('pruneStagesCanvas');
 if(!slider||!canvas)return;
 var out=document.getElementById('pruneStagesOut'),read=document.getElementById('pruneStagesRead'),live=document.getElementById('pruneStagesLive');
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
 function draw(){var f=frame();if(!f)return;var k=parseFloat(slider.value);
  var afterPrune=k,afterQuant=k*5/32,afterHuff=afterQuant*0.8;
  bars(f,[100,afterPrune,afterQuant,afterHuff],['trained','prune,\nretrain','quantize,\nretrain','Huffman\ncoding'],[f.muted,f.teal,f.violet,f.amber],100,'stored size, share of the trained network');
  done('Keeping '+k+' percent of connections leaves '+afterHuff.toFixed(2)+' percent of the trained size after all three stages, about '+(100/afterHuff).toFixed(0)+' times smaller, in illustrative units.',k+' percent');}
 slider.addEventListener('input',draw);window.addEventListener('resize',draw);
 new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
 draw();
 var wtDemo=document.getElementById('fig-6');
 if(wtDemo&&slider)wtDemo.wtStep=function(ordinal){var lo=+slider.min||5,hi=+slider.max||lo,stepN=+slider.step||1;slider.value=String(Math.min(hi,lo+Math.max(0,ordinal|0)*stepN));draw();};
})();
