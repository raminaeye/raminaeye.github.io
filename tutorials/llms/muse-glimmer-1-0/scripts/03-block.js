(function(){
var slider=document.getElementById('blockStep'),svg=document.getElementById('blockSvg'),out=document.getElementById('blockOut'),val=document.getElementById('blockStepVal');
var notes=['The stream enters the block. A norm rescales a copy for attention. The residual rail keeps the original stream untouched.',
'Attention and its gate compute a write. A second norm rescales that write before it rejoins the stream.',
'The plus adds the attention write to the residual stream. Nothing is replaced, the stream grows by the write.',
'SwiGLU reads a normalized copy, expands wider, then returns a write at stream width.',
'The second plus adds the SwiGLU write. One block is done, and the same block repeats through the stack.'];
function t(x,y,s,a,fill,size){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'middle')+'" dominant-baseline="central" style="fill:'+(fill||'var(--fig-ink)')+';font-size:'+(size||13.5)+'px;font-weight:400">'+s+'</text>';}
function box(x,y,w,h,fill,stroke,on,rx){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx||9)+'" style="fill:'+fill+';stroke:'+stroke+';stroke-width:'+(on?3:1.6)+'px"/>';}
function pill(y,on){return box(112,y,96,24,'var(--fig-panel)',on?'var(--fig-teal)':'var(--fig-muted)',on,12)+t(160,y+12,'norm');}
function plus(cy,on){return '<circle cx="160" cy="'+cy+'" r="11" style="fill:var(--fig-rose-fill);stroke:var(--fig-rose);stroke-width:'+(on?3:1.6)+'px"/><path d="M153 '+cy+' L167 '+cy+' M160 '+(cy-7)+' L160 '+(cy+7)+'" style="fill:none;stroke:var(--fig-rose);stroke-width:2px;stroke-linecap:round"/>';}
function arrow(d){return '<path d="'+d+'" marker-end="url(#blockArr)" style="fill:none;stroke:var(--fig-muted);stroke-width:1.8px"/>';}
function rail(d){return '<path d="'+d+'" marker-end="url(#blockArr)" style="fill:none;stroke:var(--fig-blue);stroke-width:2px"/>';}
function render(announce){
var s=Number(slider.value);
var streamW=[52,52,96,96,140][s];
svg.innerHTML='<defs><marker id="blockArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1.5 L9 5 L1 8.5 z" style="fill:var(--fig-muted);stroke:none"/></marker></defs>'
+arrow('M160 508 L160 480')+arrow('M160 456 L160 428')+arrow('M160 394 L160 366')+arrow('M160 342 L160 314')
+arrow('M160 292 L160 264')+arrow('M160 240 L160 212')+arrow('M160 178 L160 150')+arrow('M160 126 L160 98')+arrow('M160 76 L160 48')
+rail('M72 524 L40 524 L40 303 L149 303')
+rail('M171 303 L280 303 L280 87 L171 87')
+'<path d="M286 32 L296 32 L296 524 L286 524" style="fill:none;stroke:var(--fig-muted);stroke-width:1.6px"/>'
+box(72,16,176,32,'var(--fig-blue-fill)','var(--fig-blue)',s===4)
+(s===4?'<rect x="80" y="39" width="140" height="5" rx="2.5" style="fill:var(--fig-blue)"/>':'')+t(160,32,'Stream out')
+plus(87,s===4)+t(178,75,'add','start','var(--fig-muted)',12)
+pill(126,s===3)
+box(72,178,176,34,'var(--fig-panel)','var(--fig-border)',s===3)+t(160,195,'SwiGLU expands')
+pill(240,false)
+plus(303,s===2)+t(178,291,'add','start','var(--fig-muted)',12)
+pill(342,s===1)
+box(72,394,176,34,'var(--fig-violet-fill)','var(--fig-violet)',s===1)+t(160,411,'Attention + gate')
+pill(456,s===0)
+box(72,508,176,32,'var(--fig-blue-fill)','var(--fig-blue)',s===0)+'<rect x="80" y="531" width="'+streamW+'" height="5" rx="2.5" style="fill:var(--fig-blue)"/>'+t(160,524,'Stream in')
+t(40,550,'residual','middle','var(--fig-muted)',12)
+t(296,18,'repeat','middle','var(--fig-muted)',12);
val.textContent=(s+1)+' of 5';
out.setAttribute('aria-live',announce===false?'off':'polite');
out.textContent=notes[s];
}
slider.addEventListener('input',function(){render(true);});
document.getElementById('fig-block-order').wtStep=function(n){slider.value=Math.max(0,Math.min(4,n|0));render(false);};
render(true);
})();
