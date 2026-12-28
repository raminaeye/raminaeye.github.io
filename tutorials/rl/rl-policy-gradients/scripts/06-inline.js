
/* Settings plot (eq-sections plan section 21): the three tokens' chances over training steps,
   from the running example (Q 5, 4, 3; starting chances 0.5, 0.3, 0.2). One reply is three
   tokens; returns run backward with gamma; the baseline is J; beta adds the entropy bonus. */
(function () {
    var svg = document.getElementById('rpsSvg'), out = document.getElementById('rpsOut');
    var gIn = document.getElementById('rpsGamma'), bIn = document.getElementById('rpsBeta');
    var gV = document.getElementById('rpsGammaV'), bV = document.getElementById('rpsBetaV');
    var playBtn = document.getElementById('rpsPlay');
    if (!svg || !gIn || !bIn) return;
    function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    function softmax(th){var m=Math.max.apply(null,th),e=th.map(function(x){return Math.exp(x-m);}),s=e.reduce(function(a,b){return a+b;},0);return e.map(function(x){return x/s;});}
    var Q=[5,4,3], Z0=[0,-0.51,-0.92], STEPS=60, RUNS=20, NAMES=['Paris','The','London'];
    var COLORS=['var(--fig-blue)','var(--fig-amber)','var(--fig-muted)'];
    function run(seed, lr, gamma, beta){
        var rnd=mulberry32(seed), z=Z0.slice(), hist=[softmax(z)];
        for(var e=0;e<STEPS;e++){
            var p=softmax(z), toks=[], rs=[];
            for(var t=0;t<3;t++){
                var u=rnd(), a=0, c=p[0];
                while(u>c&&a<2){a++;c+=p[a];}
                toks.push(a);
                var n; do{var u1=rnd()||1e-12,u2=rnd();n=Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2);}while(Math.abs(n)>3);
                rs.push(Q[a]+n);
            }
            var G=[0,0,0];
            G[2]=rs[2]; G[1]=rs[1]+gamma*G[2]; G[0]=rs[0]+gamma*G[1];
            var J=p[0]*Q[0]+p[1]*Q[1]+p[2]*Q[2];
            var H=-(p[0]*Math.log(p[0])+p[1]*Math.log(p[1])+p[2]*Math.log(p[2]));
            for(var t2=0;t2<3;t2++){
                var A=G[t2]-J;
                for(var i=0;i<3;i++) z[i]+=lr*A*((toks[t2]===i?1:0)-p[i]);
                for(var j=0;j<3;j++) z[j]+=lr*beta*(-p[j]*(Math.log(p[j])+H));
            }
            hist.push(softmax(z));
        }
        return hist;
    }
    function simulate(lr, gamma, beta){
        var acc=[]; for(var k=0;k<=STEPS;k++) acc.push([0,0,0]);
        for(var s=1;s<=RUNS;s++){
            var hh=run(s, lr, gamma, beta);
            for(var k2=0;k2<=STEPS;k2++) for(var i2=0;i2<3;i2++) acc[k2][i2]+=hh[k2][i2]/RUNS;
        }
        return acc;
    }
    var NS='http://www.w3.org/2000/svg';
    var X0=40, X1=330, Y0=180, Y1=40;
    function el(n,a,txt,parent){var e=document.createElementNS(NS,n);for(var q in a)e.setAttribute(q,a[q]);if(txt!=null)e.textContent=txt;(parent||svg).appendChild(e);return e;}
    function px(k){return X0+(X1-X0)*k/STEPS;}
    function py(p){return Y0-(Y0-Y1)*p;}
    var timer=null, k=0;
    function draw(upto){
        while(svg.firstChild) svg.removeChild(svg.firstChild);
        /* The step size is fixed at 0.01, the removed slider's default, so the tool keeps its rest state. */
        var lr=0.01, gamma=parseFloat(gIn.value), beta=parseFloat(bIn.value);
        var data=simulate(lr,gamma,beta);
        el('line',{x1:X0,y1:Y0,x2:X1,y2:Y0,class:'rps-axis'});
        el('line',{x1:X0,y1:Y1,x2:X0,y2:Y0,class:'rps-axis'});
        el('text',{x:X0-6,y:Y1+4,'text-anchor':'end','class':'rps-tick'},'1',svg);
        el('text',{x:X0-6,y:Y0+4,'text-anchor':'end','class':'rps-tick'},'0',svg);
        el('text',{x:X0,y:Y0+16,'text-anchor':'middle','class':'rps-tick'},'0',svg);
        el('text',{x:X1,y:Y0+16,'text-anchor':'middle','class':'rps-tick'},'60',svg);
        el('text',{x:(X0+X1)/2,y:Y0+32,'text-anchor':'middle','class':'rps-ax'},'reply',svg);
        el('text',{x:10,y:(Y0+Y1)/2,'text-anchor':'middle',transform:'rotate(-90 10 '+((Y0+Y1)/2)+')','class':'rps-ax'},'chance',svg);
        for(var i=0;i<3;i++){
            var d='';
            for(var k=0;k<=upto;k++){ d+=(k===0?'M':'L')+px(k).toFixed(1)+','+py(data[k][i]).toFixed(1)+' '; }
            el('path',{id:'rpsSet-curve-'+NAMES[i].toLowerCase(),d:d,fill:'none',stroke:COLORS[i],'stroke-width':2.5});
        }
        for(var j=0;j<3;j++){
            el('line',{x1:X0+10+j*95,y1:Y1-16,x2:X0+30+j*95,y2:Y1-16,stroke:COLORS[j],'stroke-width':2.5});
            el('text',{x:X0+34+j*95,y:Y1-12,'class':'rps-leg'},NAMES[j],svg);
        }
        var last=data[upto], top=0;
        for(var m=1;m<3;m++) if(last[m]>last[top]) top=m;
        out.textContent='After '+upto+' replies, '+NAMES[top]+' holds most of the chance.';
    }
    function redraw(){ if(timer){clearInterval(timer);timer=null;playBtn.textContent='Play';} draw(STEPS); }
    gIn.addEventListener('input',function(){ gV.textContent=parseFloat(gIn.value).toFixed(2); redraw(); });
    bIn.addEventListener('input',function(){ bV.textContent=parseFloat(bIn.value).toFixed(2); redraw(); });
    playBtn.addEventListener('click',function(){
        if(timer){clearInterval(timer);timer=null;playBtn.textContent='Play';return;}
        k=0; draw(0); playBtn.textContent='Pause';
        /* Play steps the replies from 0 to 60 on its own, two replies every 3 seconds, so the readout holds long enough to read. This plot only. */
        timer=setInterval(function(){
            k+=2; if(k>=STEPS){k=STEPS;clearInterval(timer);timer=null;playBtn.textContent='Play';}
            draw(k);
        },3000);
    });
    /* One step for the walkthrough player (plan section 40):
       advance by two replies, exactly as one Play tick does,
       without starting the interval. At the end (k at 60, the rest
       state) restart from reply 0, so the narration starts the tool
       from the beginning. */
    var demoEl = document.getElementById('rpsSet');
    if (demoEl) demoEl.wtStep = function () {
        if (timer) { clearInterval(timer); timer = null; playBtn.textContent = 'Play'; }
        if (k >= STEPS) { k = 0; draw(0); }
        k += 2;
        if (k >= STEPS) { k = STEPS; }
        draw(k);
    };
    draw(STEPS);
})();
