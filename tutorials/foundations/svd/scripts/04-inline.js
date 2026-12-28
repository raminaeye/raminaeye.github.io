
/* Tool 1: rebuild a synthesized spectrogram from k SVD blocks.
   Synthesis and STFT match the G5 check exactly: SR 8000, 1.5 s; two piano
   keys 220 Hz and 277.18 Hz, harmonics 1-5, 1/h, decay exp(-t/0.35), onsets
   0 s, 0.5 s, both re-struck at 1.0 s; glide 200 to 600 Hz, harmonics 1-3,
   envelope exp(-t/3); STFT frame 256, hop 128, Hann, magnitude, 129x92.
   SVD by Jacobi eigendecomposition of M^T M (92x92), as in the base svdDemo. */
(function(){
  var SR=8000, DUR=1.5, NSAMP=12000, FRAME=256, HOP=128, NBIN=129, NFR=92, NBAR=32, NTILE=6, DBIN=64;
  /* Canvas colours come from the --fig-* theme tokens so the spectrograms
     are dark native; rgb fallbacks only cover a missing token. */
  function tokenRgb(name, fallback){
    var v=getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    var m=v.match(/^#([0-9a-f]{6})$/i);
    if(m){ var n=parseInt(m[1],16); return [(n>>16)&255,(n>>8)&255,n&255]; }
    m=v.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if(m) return [+m[1],+m[2],+m[3]];
    return fallback;
  }
  function themeColors(){
    return { bg:tokenRgb('--fig-bg',[248,250,252]),
             teal:tokenRgb('--fig-teal',[15,118,110]),
             amber:tokenRgb('--fig-amber',[180,83,9]) };
  }
  var origCv=document.getElementById('t2Orig'), rebCv=document.getElementById('t2Reb');
  if(!origCv) return;
  function synth(sound){
    var x=new Float64Array(NSAMP), n, h, f, t;
    function note(freq, onset){
      for(h=1; h<=5; h++){
        var amp=1/h;
        for(n=Math.floor(onset*SR); n<NSAMP; n++){
          t=n/SR-onset;
          x[n]+=amp*Math.sin(2*Math.PI*freq*h*t)*Math.exp(-t/0.35);
        }
      }
    }
    if(sound==='keys'){
      note(220, 0); note(277.18, 0.5); note(220, 1.0); note(277.18, 1.0);
    } else {
      for(h=1; h<=3; h++){
        var amp2=1/h;
        for(n=0; n<NSAMP; n++){
          t=n/SR;
          var ph=2*Math.PI*(200*t+133.333333*t*t);
          x[n]+=amp2*Math.sin(h*ph)*Math.exp(-t/3);
        }
      }
    }
    return x;
  }
  function fft(re, im){
    var n=re.length, i, j, bit, t;
    for(i=1, j=0; i<n; i++){
      bit=n>>1;
      for(; j&bit; bit>>=1) j^=bit;
      j^=bit;
      if(i<j){ t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; }
    }
    for(var len=2; len<=n; len<<=1){
      var ang=-2*Math.PI/len, wr=Math.cos(ang), wi=Math.sin(ang);
      for(var i2=0; i2<n; i2+=len){
        var cwr=1, cwi=0;
        for(var k2=0; k2<len/2; k2++){
          var ur=re[i2+k2], ui=im[i2+k2];
          var vr=re[i2+k2+len/2]*cwr-im[i2+k2+len/2]*cwi;
          var vi=re[i2+k2+len/2]*cwi+im[i2+k2+len/2]*cwr;
          re[i2+k2]=ur+vr; im[i2+k2]=ui+vi;
          re[i2+k2+len/2]=ur-vr; im[i2+k2+len/2]=ui-vi;
          var nwr=cwr*wr-cwi*wi; cwi=cwr*wi+cwi*wr; cwr=nwr;
        }
      }
    }
  }
  function stft(x){
    var M=new Float64Array(NBIN*NFR), win=new Float64Array(FRAME), f, n, b;
    for(n=0; n<FRAME; n++) win[n]=0.5*(1-Math.cos(2*Math.PI*n/(FRAME-1)));
    var re=new Float64Array(FRAME), im=new Float64Array(FRAME);
    for(f=0; f<NFR; f++){
      for(n=0; n<FRAME; n++){ re[n]=x[f*HOP+n]*win[n]; im[n]=0; }
      fft(re, im);
      for(b=0; b<NBIN; b++) M[b*NFR+f]=Math.sqrt(re[b]*re[b]+im[b]*im[b]);
    }
    return M;
  }
  function jacobi(A, n){
    var V=new Float64Array(n*n), i, k, p, q, frob=0;
    for(i=0; i<n*n; i++) frob+=A[i]*A[i];
    for(i=0; i<n; i++) V[i*n+i]=1;
    for(var sweep=0; sweep<40; sweep++){
      var off=0;
      for(p=0; p<n; p++) for(q=p+1; q<n; q++) off+=A[p*n+q]*A[p*n+q];
      if(off<1e-12*frob) break;
      for(p=0; p<n; p++) for(q=p+1; q<n; q++){
        var apq=A[p*n+q]; if(Math.abs(apq)<1e-300) continue;
        var th=(A[q*n+q]-A[p*n+p])/(2*apq);
        var tt=(th>=0?1:-1)/(Math.abs(th)+Math.sqrt(th*th+1));
        var c=1/Math.sqrt(tt*tt+1), s=tt*c, xx, yy;
        for(k=0; k<n; k++){ xx=A[k*n+p]; yy=A[k*n+q]; A[k*n+p]=c*xx-s*yy; A[k*n+q]=s*xx+c*yy; }
        for(k=0; k<n; k++){ xx=A[p*n+k]; yy=A[q*n+k]; A[p*n+k]=c*xx-s*yy; A[q*n+k]=s*xx+c*yy; }
        for(k=0; k<n; k++){ xx=V[k*n+p]; yy=V[k*n+q]; V[k*n+p]=c*xx-s*yy; V[k*n+q]=s*xx+c*yy; }
      }
    }
    var w=[]; for(i=0; i<n; i++) w.push(A[i*n+i]);
    return {w:w, V:V};
  }
  function svdMag(M){
    var n=NFR, G=new Float64Array(n*n), i, j, b;
    for(i=0; i<n; i++) for(j=i; j<n; j++){
      var a=0;
      for(b=0; b<NBIN; b++) a+=M[b*n+i]*M[b*n+j];
      G[i*n+j]=a; G[j*n+i]=a;
    }
    var e=jacobi(G, n), order=[];
    for(i=0; i<n; i++) order.push(i);
    order.sort(function(a, b){ return e.w[b]-e.w[a]; });
    var s=new Float64Array(n), U=new Float64Array(NBIN*n), V=new Float64Array(n*n);
    for(i=0; i<n; i++){
      var o=order[i];
      s[i]=Math.sqrt(Math.max(e.w[o], 0));
      for(j=0; j<n; j++) V[j*n+i]=e.V[j*n+o];
      if(s[i]>1e-12){
        for(b=0; b<NBIN; b++){
          var acc=0;
          for(j=0; j<n; j++) acc+=M[b*n+j]*V[j*n+i];
          U[b*n+i]=acc/s[i];
        }
      }
    }
    return {s:s, U:U, V:V, M:M};
  }
  var cache={};
  function getSvd(sound){
    if(!cache[sound]) cache[sound]=svdMag(stft(synth(sound)));
    return cache[sound];
  }
  function mixBg(base, rgb, t){
    return [Math.round(base[0]+(rgb[0]-base[0])*t), Math.round(base[1]+(rgb[1]-base[1])*t), Math.round(base[2]+(rgb[2]-base[2])*t)];
  }
  function paint(canvas, vals, signed, norm){
    /* Display shows bins 0..DBIN-1 (0-2000 Hz); both sounds put all their
       energy below 2000 Hz, so the empty top bins are not drawn. The SVD
       still runs on the full 129-bin spectrogram. */
    var ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
    var im=ctx.createImageData(w, h), d=im.data, x, y, v, c, TC=themeColors();
    for(y=0; y<h; y++){
      var bin=DBIN-1-y;
      for(x=0; x<w; x++){
        v=vals[bin*NFR+x]/norm;
        if(signed){ c=v>=0?mixBg(TC.bg, TC.teal, v):mixBg(TC.bg, TC.amber, -v); }
        else c=mixBg(TC.bg, TC.teal, Math.max(0, Math.min(1, v)));
        var idx=4*(y*w+x);
        d[idx]=c[0]; d[idx+1]=c[1]; d[idx+2]=c[2]; d[idx+3]=255;
      }
    }
    ctx.putImageData(im, 0, 0);
  }
  function amax(a){ var m=1e-12; for(var i=0;i<a.length;i++) m=Math.max(m, Math.abs(a[i])); return m; }
  var barsSvg=document.getElementById('t2Bars'), fill=document.getElementById('t2Fill'),
      tilesEl=document.getElementById('t2Tiles');
  var NS='http://www.w3.org/2000/svg';
  var bars=[];
  (function(){
    var X0=36, BW=312/NBAR, host=document.getElementById('f5-bars')||barsSvg;
    for(var i=0;i<NBAR;i++){
      var r=document.createElementNS(NS, 'rect');
      r.setAttribute('x', (X0+i*BW+BW*0.15).toFixed(1));
      r.setAttribute('width', (BW*0.7).toFixed(1));
      host.appendChild(r);
      bars.push(r);
    }
  })();
  var tileCvs=[];
  for(var ti=0; ti<NTILE; ti++){
    var cv=document.createElement('canvas');
    cv.width=NFR; cv.height=DBIN;
    cv.setAttribute('data-theme-canvas','adaptive');
    tilesEl.appendChild(cv);
    tileCvs.push(cv);
  }
  var sound='keys', k=2;
  function draw(){
    var S=getSvd(sound), s=S.s, U=S.U, V=S.V, M=S.M, b, f, i;
    var tot=0; for(i=0;i<NFR;i++) tot+=s[i]*s[i];
    var kept=0; for(i=0;i<k;i++) kept+=s[i]*s[i];
    var rec=new Float64Array(NBIN*NFR);
    for(i=0;i<k;i++){
      var si=s[i];
      for(b=0;b<NBIN;b++){ var ub=U[b*NFR+i]*si; for(f=0;f<NFR;f++) rec[b*NFR+f]+=ub*V[f*NFR+i]; }
    }
    paint(origCv, M, false, amax(M));
    paint(rebCv, rec, true, amax(rec));
    for(var t2=0;t2<NTILE;t2++){
      var blk=new Float64Array(NBIN*NFR), si2=s[t2];
      for(b=0;b<NBIN;b++){ var ub2=U[b*NFR+t2]*si2; for(f=0;f<NFR;f++) blk[b*NFR+f]=ub2*V[f*NFR+t2]; }
      paint(tileCvs[t2], blk, true, amax(blk));
      tileCvs[t2].style.opacity=(t2<k)?'1':'0.55';
      tileCvs[t2].style.outline=(t2<k)?'':'1px solid var(--fig-border)';
      tileCvs[t2].classList.toggle('t2-kept', t2<k);
      tileCvs[t2].classList.toggle('t2-cur', k<=NTILE && t2===k-1);
    }
    for(i=0;i<NBAR;i++){
      var hgt=(s[i]/s[0])*48;
      bars[i].setAttribute('y', (58-hgt).toFixed(1));
      bars[i].setAttribute('height', Math.max(0.5, hgt).toFixed(1));
      bars[i].setAttribute('style', 'fill:'+(i===k-1?'var(--fig-blue)':(i<k?'var(--fig-teal)':'var(--fig-muted);opacity:.45')));
    }
    var share=100*kept/tot;
    fill.style.width=share.toFixed(1)+'%';
    document.getElementById('t2Lab').textContent='kept share '+share.toFixed(1)+' percent (rounded)';
    var svals=[]; for(i=0;i<6;i++) svals.push(Math.round(s[i]));
    document.getElementById('t2Sums').textContent='s1 to s6 (rounded to whole numbers, sums use unrounded values): '+svals.join(', ')+'. Squared sums (thousands) first '+k+': '+(kept/1000).toFixed(1)+', all 92: '+(tot/1000).toFixed(1)+'. Ratio is the share. Max k is 32, so rounded 100.0 can drop blocks.';
    document.getElementById('t2Read').textContent='k = '+k+(k===1?' block':' blocks')+' kept, kept share '+share.toFixed(1)+' percent.';
    document.getElementById('t2KVal').textContent='k = '+k;
    var kIn=document.getElementById('t2K');
    if(+kIn.value!==k) kIn.value=k;
    kIn.setAttribute('aria-valuetext', 'k equals '+k+(k===1?' block':' blocks')+' kept, kept share '+share.toFixed(1)+' percent');
    barsSvg.setAttribute('aria-valuenow', k);
    barsSvg.setAttribute('aria-valuetext', 'k equals '+k+(k===1?' block':' blocks')+' kept, kept share '+share.toFixed(1)+' percent');
  }
  var soundBtns=document.querySelectorAll('#t2Sound button');
  for(var q=0;q<soundBtns.length;q++) soundBtns[q].addEventListener('click', function(){
    sound=this.getAttribute('data-sound');
    for(var z=0;z<soundBtns.length;z++){ var on=soundBtns[z]===this; soundBtns[z].classList.toggle('on', on); soundBtns[z].setAttribute('aria-pressed', on?'true':'false'); }
    draw();
  });
  var dragging=false;
  function kFromEvent(ev){
    var m=barsSvg.getScreenCTM(); if(!m) return null;
    var pt=barsSvg.createSVGPoint(); pt.x=ev.clientX; pt.y=ev.clientY;
    var p=pt.matrixTransform(m.inverse());
    return Math.max(1, Math.min(NBAR, Math.floor((((p.x-20)*360/600)-36)/(312/NBAR))+1));
  }
  barsSvg.addEventListener('pointerdown', function(ev){
    var kk=kFromEvent(ev); if(kk===null) return;
    dragging=true;
    try{ barsSvg.setPointerCapture(ev.pointerId); }catch(e){}
    if(k!==kk){ k=kk; draw(); }
    ev.preventDefault();
  });
  barsSvg.addEventListener('pointermove', function(ev){
    if(!dragging) return;
    var kk=kFromEvent(ev); if(kk!==null && kk!==k){ k=kk; draw(); }
  });
  ['pointerup','pointercancel'].forEach(function(n){ barsSvg.addEventListener(n, function(){ dragging=false; }); });
  document.getElementById('t2K').addEventListener('input', function(){
    k=+this.value; draw();
  });
  barsSvg.addEventListener('keydown', function(ev){
    var used=true;
    if(ev.key==='ArrowRight'||ev.key==='ArrowUp') k=Math.min(NBAR, k+1);
    else if(ev.key==='ArrowLeft'||ev.key==='ArrowDown') k=Math.max(1, k-1);
    else if(ev.key==='PageUp') k=Math.min(NBAR, k+5);
    else if(ev.key==='PageDown') k=Math.max(1, k-5);
    else if(ev.key==='Home') k=1;
    else if(ev.key==='End') k=NBAR;
    else used=false;
    if(used){ draw(); ev.preventDefault(); }
  });
  var playBtn=document.getElementById('t2Play'), audioCtx=null;
  if(playBtn) playBtn.addEventListener('click', function(){
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC){ playBtn.textContent='Audio is not available in this browser'; return; }
    if(!audioCtx) audioCtx=new AC();
    if(audioCtx.state==='suspended') audioCtx.resume();
    var x=synth(sound), peak=0, n;
    for(n=0;n<x.length;n++) peak=Math.max(peak,Math.abs(x[n]));
    var buf=audioCtx.createBuffer(1,x.length,SR), ch=buf.getChannelData(0);
    for(n=0;n<x.length;n++) ch[n]=0.8*x[n]/(peak||1);
    var src=audioCtx.createBufferSource(); src.buffer=buf; src.connect(audioCtx.destination);
    playBtn.disabled=true; playBtn.textContent='Playing';
    src.onended=function(){ playBtn.disabled=false; playBtn.textContent='Play original'; };
    src.start();
  });
  var demo=document.getElementById('specTool');
  if(demo) demo.wtStep=function(ordinal){
    var states=[
      {sound:'keys', k:2},   /* rest */
      {sound:'keys', k:1},   /* one block */
      {sound:'keys', k:8},   /* steady keys rebuilt */
      {sound:'glide', k:8},  /* glide at the same count */
      {sound:'glide', k:32}  /* every block kept */
    ];
    var st=states[Math.max(0,Math.min(states.length-1,ordinal))];
    sound=st.sound; k=st.k;
    for(var z=0;z<soundBtns.length;z++){
      var on=soundBtns[z].getAttribute('data-sound')===sound;
      soundBtns[z].classList.toggle('on', on);
      soundBtns[z].setAttribute('aria-pressed', on?'true':'false');
    }
    draw();
  };
  draw();
  /* Repaint canvas pixels from the new tokens when the theme flips. */
  if(window.MutationObserver){
    new MutationObserver(function(){ draw(); }).observe(document.documentElement,
      {attributes:true, attributeFilter:['data-theme']});
  }
})();
