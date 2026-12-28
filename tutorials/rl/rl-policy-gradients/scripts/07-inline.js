
/* Settings plot (eq-sections plan section 21): the n-step return split.
   One return is ten steps: the first n are real rewards, then the
   critic's guess takes over. n sets where the split falls. */
(function () {
    var svg = document.getElementById('acNSvg'), out = document.getElementById('acNOut');
    var nIn = document.getElementById('acNIn');
    var nV = document.getElementById('acNV');
    var playBtn = document.getElementById('acNPlay');
    if (!svg || !nIn) return;
    var NS='http://www.w3.org/2000/svg';
    var STEPS=10;
    function el(n,a,txt,parent){var e=document.createElementNS(NS,n);for(var q in a)e.setAttribute(q,a[q]);if(txt!=null)e.textContent=txt;(parent||svg).appendChild(e);return e;}
    var timer=null, n=5;
    function draw(nn){
        while(svg.firstChild) svg.removeChild(svg.firstChild);
        var X0=30, BW=24, GAP=3, Y=52, BH=34;
        var i, x;
        var blueG=el('g',{id:'acN-real-rewards'}), whiteG=el('g',{id:'acN-covered-steps'});
        for(i=0;i<STEPS;i++){
            x=X0+i*(BW+GAP);
            if(i<nn) el('rect',{x:x,y:Y,width:BW,height:BH,fill:'var(--fig-blue)'},null,blueG);
            else el('rect',{x:x,y:Y,width:BW,height:BH,fill:'none',stroke:'var(--fig-muted)','stroke-width':1.5},null,whiteG);
        }
        /* The critic's guess, one box after the steps. It counts only
           while n is below the whole return; at n of 10 the full
           return needs no guess, so the box stays empty. */
        var gx=X0+STEPS*(BW+GAP)+8;
        var guessG=el('g',{id:'acN-critics-guess'});
        if(nn<STEPS) el('rect',{x:gx,y:Y,width:BW,height:BH,fill:'var(--fig-violet)'},null,guessG);
        else el('rect',{x:gx,y:Y,width:BW,height:BH,fill:'none',stroke:'var(--fig-muted)','stroke-width':1.5},null,guessG);
        /* The split marker: a line at the boundary with the n label. */
        var bx=X0+nn*(BW+GAP)-GAP/2;
        el('line',{id:'acN-split',x1:bx,y1:Y-8,x2:bx,y2:Y+BH+8,stroke:'var(--fig-ink)','stroke-width':2});
        el('text',{x:bx,y:Y-14,'text-anchor':'middle','class':'acn-leg'},'n = '+nn,svg);
        /* Legend: what each colour is. */
        el('rect',{x:X0,y:Y+BH+22,width:14,height:14,fill:'var(--fig-blue)'});
        el('text',{x:X0+20,y:Y+BH+34,'class':'acn-leg'},'real rewards',svg);
        el('rect',{x:X0+140,y:Y+BH+22,width:14,height:14,fill:'var(--fig-violet)'});
        el('text',{x:X0+160,y:Y+BH+34,'class':'acn-leg'},'critic\u2019s guess',svg);
        el('rect',{x:X0,y:Y+BH+44,width:14,height:14,fill:'none',stroke:'var(--fig-muted)','stroke-width':1.5});
        el('text',{x:X0+20,y:Y+BH+56,'class':'acn-leg'},'steps the guess covers',svg);
        if(nn>=STEPS) out.textContent='With n of '+nn+', all ten real rewards count and the critic\u2019s guess never takes over: the full return.';
        else if(nn===1) out.textContent='With n of 1, one real reward counts, then the critic\u2019s guess takes over: the one-step return.';
        else out.textContent='With n of '+nn+', '+nn+' real rewards count, then the critic\u2019s guess takes over.';
    }
    function redraw(){ if(timer){clearInterval(timer);timer=null;playBtn.textContent='Play';} draw(n); }
    nIn.addEventListener('input',function(){ n=parseInt(nIn.value,10); nV.textContent=String(n); redraw(); });
    playBtn.addEventListener('click',function(){
        if(timer){clearInterval(timer);timer=null;playBtn.textContent='Play';return;}
        n=1; nIn.value='1'; nV.textContent='1'; draw(n); playBtn.textContent='Pause';
        /* Play moves n from 1 to 10 on its own, one step every 3 seconds, so the readout holds long enough to read. This plot only. */
        timer=setInterval(function(){
            n+=1; if(n>=STEPS){n=STEPS;clearInterval(timer);timer=null;playBtn.textContent='Play';}
            nIn.value=String(n); nV.textContent=String(n); draw(n);
        },3000);
    });
    /* One step for the walkthrough player (plan section 40):
       advance by one n, exactly as one Play tick does,
       without starting the interval. At the end (n at 10, the
       rest state is n of 5) restart from n of 1, so the narration
       starts the tool from the beginning. */
    var demoEl = document.getElementById('acNSplit');
    if (demoEl) demoEl.wtStep = function () {
        if (timer) { clearInterval(timer); timer = null; playBtn.textContent = 'Play'; }
        if (n >= STEPS) { n = 0; }
        n += 1;
        nIn.value=String(n); nV.textContent=String(n); draw(n);
    };
    draw(n);
})();
