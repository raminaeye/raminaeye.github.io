(function(){
var slider=document.getElementById('blockStep'),svg=document.getElementById('blockSvg'),out=document.getElementById('blockOut'),val=document.getElementById('blockStepVal');
var notes=['The stream enters at width 6,656. A norm rescales a copy for attention. The residual rail keeps the original stream untouched.',
'Attention and its gate compute a write. A second norm rescales that write before it rejoins the stream.',
'The plus adds the attention write to the residual stream. Nothing is replaced, the stream grows by the write.',
'SwiGLU reads a normalized copy and expands to width 19,968, then returns a write at stream width.',
'The second plus adds the SwiGLU write. One block is done, and the same block repeats 52 times.'];
function t(x,y,s,a){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'middle')+'" dominant-baseline="central" style="fill:var(--fig-ink);font-size:15px">'+s+'</text>';}
function box(x,y,w,h,fill,stroke,on){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="9" style="fill:'+fill+';stroke:'+stroke+';stroke-width:'+(on?3:1.6)+'px"/>';}
function pill(y,on){return box(132,y,76,26,'var(--fig-panel)',on?'var(--fig-teal)':'var(--fig-muted)',on)+t(170,y+13,'norm');}
function plus(cy,on){return '<circle cx="170" cy="'+cy+'" r="14" style="fill:var(--fig-rose-fill);stroke:var(--fig-rose);stroke-width:'+(on?3:1.6)+'px"/><path d="M163 '+cy+' L177 '+cy+' M170 '+(cy-7)+' L170 '+(cy+7)+'" style="stroke:var(--fig-rose);stroke-width:2px"/>';}
function arrow(d){return '<path d="'+d+'" marker-end="url(#blockArr)" style="fill:none;stroke:var(--fig-muted);stroke-width:1.8px"/>';}
function render(announce){
var s=Number(slider.value);
var streamW=[52,52,96,96,140][s];
svg.innerHTML='<defs><marker id="blockArr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1.5 L9 5 L1 8.5 z" style="fill:var(--fig-muted)"/></marker></defs>'
+'<path d="M92 303 L48 303 L48 192 L154 192" style="fill:none;stroke:var(--fig-blue);stroke-width:2px"/>'
+'<path d="M186 192 L292 192 L292 54 L186 54" style="fill:none;stroke:var(--fig-blue);stroke-width:2px"/>'
+arrow('M170 286 L170 280')+arrow('M170 254 L170 248')+arrow('M170 210 L170 208')
+arrow('M170 172 L170 179')+arrow('M170 102 L170 95')
+box(92,6,156,34,'var(--fig-blue-fill)','var(--fig-blue)',s===4)
+(s===4?'<rect x="100" y="30" width="140" height="5" rx="2.5" style="fill:var(--fig-blue)"/>':'')+t(170,21,'Stream out')
+plus(54,s===4)+t(216,42,'add','start')
+pill(68,s===3)
+box(84,102,172,36,'var(--fig-panel)','var(--fig-border)',s===3)+t(170,120,'SwiGLU 19,968')
+pill(146,s===1)
+plus(192,s===2)+t(216,180,'add','start')
+box(84,210,172,36,'var(--fig-violet-fill)','var(--fig-violet)',s===1)+t(170,228,'Attention + gate')
+pill(254,s===0)
+box(92,286,156,34,'var(--fig-blue-fill)','var(--fig-blue)',s===0)+'<rect x="100" y="310" width="'+streamW+'" height="5" rx="2.5" style="fill:var(--fig-blue)"/>'+t(170,299,'Stream in 6,656')
+'<text x="34" y="250" text-anchor="middle" transform="rotate(-90 34 250)" style="fill:var(--fig-muted);font-size:14px">residual</text>'
+t(326,21,'×52','end');
val.textContent=(s+1)+' of 5';
out.setAttribute('aria-live',announce===false?'off':'polite');
out.textContent=notes[s];
}
slider.addEventListener('input',function(){render(true);});
document.getElementById('fig-block-order').wtStep=function(n){slider.value=Math.max(0,Math.min(4,n|0));render(false);};
render(true);
})();