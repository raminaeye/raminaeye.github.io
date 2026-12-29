(function(){
var slider=document.getElementById('gateSlider'),svg=document.getElementById('gateSvg'),out=document.getElementById('gateOut'),val=document.getElementById('gateVal');
function t(x,y,s,a){return '<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'middle')+'" dominant-baseline="central" style="fill:var(--fig-ink);font-size:15px">'+s+'</text>';}
function box(x,y,w,h,fill,stroke){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="9" style="fill:'+fill+';stroke:'+stroke+';stroke-width:1.6px"/>';}
function arrow(d){return '<path d="'+d+'" marker-end="url(#gateArr)" style="fill:none;stroke:var(--fig-muted);stroke-width:1.8px"/>';}
function render(announce){
var g=Number(slider.value)/100, gw=Math.round(92*g), ow=Math.round(150*g), ticks='';
for(var i=0;i<8;i++){var x=34+i*16;ticks+='<line x1="'+x+'" y1="216" x2="'+x+'" y2="230" style="stroke:var(--fig-blue);stroke-width:4px"/>';}
svg.innerHTML='<defs><marker id="gateArr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1.5 L9 5 L1 8.5 z" style="fill:var(--fig-muted)"/></marker></defs>'
+arrow('M150 272 L150 244 L86 244 L86 240')+arrow('M190 272 L190 244 L254 244 L254 240')
+arrow('M86 188 L86 162')+arrow('M254 188 L254 176 L150 176 L150 162')
+arrow('M110 112 L110 70 L154 70')+arrow('M270 112 L270 70 L186 70')
+arrow('M170 56 L170 48')
+box(95,10,150,36,'var(--fig-amber-fill)','var(--fig-amber)')
+'<rect x="103" y="34" width="'+ow+'" height="6" rx="3" style="fill:var(--fig-amber)"/>'+t(170,26,'Output write')
+'<circle cx="170" cy="70" r="15" style="fill:var(--fig-rose-fill);stroke:var(--fig-rose);stroke-width:1.6px"/>'+t(170,70,'×')
+box(28,112,164,48,'var(--fig-violet-fill)','var(--fig-violet)')+t(110,136,'Attention')
+box(214,112,112,48,'var(--fig-rose-fill)','var(--fig-rose)')+t(270,128,'sigmoid gate')
+'<rect x="224" y="144" width="92" height="8" rx="4" style="fill:var(--fig-panel);stroke:var(--fig-rose)"/>'
+'<rect x="224" y="144" width="'+gw+'" height="8" rx="4" style="fill:var(--fig-rose)"/>'
+box(14,188,148,52,'var(--fig-blue-fill)','var(--fig-blue)')+t(88,204,'many query heads')+ticks
+box(178,188,148,52,'var(--fig-violet-fill)','var(--fig-violet)')+t(252,204,'few KV heads')
+'<rect x="202" y="216" width="42" height="14" rx="4" style="fill:var(--fig-violet)"/><rect x="260" y="216" width="42" height="14" rx="4" style="fill:var(--fig-violet)"/>'
+box(100,272,140,36,'var(--fig-panel)','var(--fig-border)')+t(170,290,'Input');
val.textContent=g.toFixed(2);
out.setAttribute('aria-live',announce===false?'off':'polite');
out.textContent='Gate '+g.toFixed(2)+' lets '+Math.round(g*100)+' percent of the attention write through. Many query heads share each KV head, so the cache stores only the few shared heads.';
}
slider.addEventListener('input',function(){render(true);});
document.getElementById('fig-attention-gate').wtStep=function(n){slider.value=[0,35,70,100][Math.max(0,Math.min(3,n|0))];render(false);};
render(true);
})();