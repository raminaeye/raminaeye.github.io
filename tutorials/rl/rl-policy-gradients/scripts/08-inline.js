
/* Settings plot (eq-sections plan section 21): the clip band.
   The objective rises with the ratio, then stays flat past the band
   edge. Epsilon sets how wide the band is. */
(function () {
    var svg = document.getElementById('ppcSvg'), out = document.getElementById('ppcOut');
    var eIn = document.getElementById('ppcEps');
    var eV = document.getElementById('ppcEpsV');
    var playBtn = document.getElementById('ppcPlay');
    if (!svg || !eIn) return;
    var NS='http://www.w3.org/2000/svg';
    var X0=40, X1=330, Y0=180, Y1=40;
    function el(n,a,txt,parent){var e=document.createElementNS(NS,n);for(var q in a)e.setAttribute(q,a[q]);if(txt!=null)e.textContent=txt;(parent||svg).appendChild(e);return e;}
    function px(r){return X0+(X1-X0)*r/2;}
    function py(v){return Y0-(Y0-Y1)*v/2;}
    var timer=null, eps=0.2;
    function draw(e){
        while(svg.firstChild) svg.removeChild(svg.firstChild);
        var lo=1-e, hi=1+e;
        /* The band, from 1-epsilon to 1+epsilon. */
        if(e>0) el('rect',{id:'ppcClip-band',x:px(lo),y:Y1,width:px(hi)-px(lo),height:Y0-Y1,'class':'ppc-band'});
        /* Axes. */
        el('line',{x1:X0,y1:Y0,x2:X1,y2:Y0,'class':'ppc-axis'});
        el('line',{x1:X0,y1:Y1,x2:X0,y2:Y0,'class':'ppc-axis'});
        el('text',{x:X0-6,y:Y1+4,'text-anchor':'end'},'2',svg);
        el('text',{x:X0-6,y:py(1)+4,'text-anchor':'end'},'1',svg);
        el('text',{x:X0-6,y:Y0+4,'text-anchor':'end'},'0',svg);
        el('text',{x:px(0),y:Y0+16,'text-anchor':'middle'},'0',svg);
        el('text',{x:px(1),y:Y0+16,'text-anchor':'middle'},'1',svg);
        el('text',{x:px(2),y:Y0+16,'text-anchor':'middle'},'2',svg);
        el('text',{x:(X0+X1)/2,y:Y0+32,'text-anchor':'middle','class':'ppc-ax'},'ratio r',svg);
        el('text',{x:10,y:(Y0+Y1)/2,'text-anchor':'middle',transform:'rotate(-90 10 '+((Y0+Y1)/2)+')','class':'ppc-ax'},'objective',svg);
        /* Band edge labels, smaller than the tick labels. At epsilon
           of 0 the band collapses to one line, so one label, 1. */
        if(e>0){
            el('text',{x:px(lo),y:Y1-6,'text-anchor':'middle','class':'ppc-leg'},'1-\u03b5',svg);
            el('text',{x:px(hi),y:Y1-6,'text-anchor':'middle','class':'ppc-leg'},'1+\u03b5',svg);
        } else {
            el('text',{x:px(1),y:Y1-6,'text-anchor':'middle','class':'ppc-leg'},'1',svg);
        }
        /* The objective: rises with the ratio, flat past the edge. */
        var d='M'+px(0).toFixed(1)+','+py(0).toFixed(1)+' L'+px(hi).toFixed(1)+','+py(hi).toFixed(1)+' L'+px(2).toFixed(1)+','+py(hi).toFixed(1);
        el('path',{id:'ppcClip-curve',d:d,fill:'none',stroke:'var(--fig-blue)','stroke-width':2.5});
        /* Paris, past the edge, counted at the edge: a hollow ring,
           so the line shows through. */
        var pr=1.6;
        el('circle',{id:'ppcClip-paris-ring',cx:px(pr),cy:py(hi),r:5,fill:'none',stroke:'var(--fig-ink)','stroke-width':2});
        el('text',{x:px(pr),y:py(hi)-12,'text-anchor':'middle','class':'ppc-leg'},'Paris',svg);
        if(e===0) out.textContent='With \u03b5 of 0, the band collapses to 1, so any move past 1 counts at 1.';
        else out.textContent='With \u03b5 of '+e.toFixed(2)+', the band runs '+lo.toFixed(2)+' to '+hi.toFixed(2)+', and Paris past '+hi.toFixed(2)+' counts at '+hi.toFixed(2)+'.';
    }
    function redraw(){ if(timer){clearInterval(timer);timer=null;playBtn.textContent='Play';} draw(eps); }
    eIn.addEventListener('input',function(){ eps=parseFloat(eIn.value); eV.textContent=eps.toFixed(2); redraw(); });
    playBtn.addEventListener('click',function(){
        if(timer){clearInterval(timer);timer=null;playBtn.textContent='Play';return;}
        eps=0; eIn.value='0'; eV.textContent='0.00'; draw(eps); playBtn.textContent='Pause';
        /* Play widens epsilon from 0 to 0.5 on its own, one step every 3 seconds, so the readout holds long enough to read. This plot only. */
        timer=setInterval(function(){
            eps+=0.1; eps=Math.round(eps*10)/10; if(eps>=0.5){eps=0.5;clearInterval(timer);timer=null;playBtn.textContent='Play';}
            eIn.value=String(eps); eV.textContent=eps.toFixed(2); draw(eps);
        },3000);
    });
    /* One step for the walkthrough player (plan section 40):
       advance by one Play tick, exactly as one Play tick does,
       without starting the interval. At the end (epsilon at 0.5)
       restart from 0, so the narration starts the tool from
       the beginning. */
    var demoEl = document.getElementById('ppoClipSet');
    if (demoEl) demoEl.wtStep = function () {
        if (timer) { clearInterval(timer); timer = null; playBtn.textContent = 'Play'; }
        if (eps >= 0.5) { eps = -0.1; }
        eps += 0.1; eps=Math.round(eps*10)/10;
        eIn.value=String(eps); eV.textContent=eps.toFixed(2); draw(eps);
    };
    draw(eps);
})();
