
    /* SIM-CORE-BEGIN: locked dueling tool model (gate-verified 2026-11-17).
       Mulberry32 RNG; same draw order as the gate: car, move, sample noise,
       copy noise (copies only). Box-Muller with cos; sin partner discarded.
       Per-mark snapshots (v0, v1, ws, wb, car, played move) are recorded for
       the tool animation; the learning math is unchanged. */
    function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    function makeRng(seed){var r=mulberry32(seed);return{next:function(){return r();},gauss:function(){var u1=r(),u2=r();return Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2);}};}
    var DUEL_NAMED=[{s:1,b:0,P:0.9},{s:-1,b:0,P:-0.9},{s:0,b:0,P:0},{s:0,b:1,P:-0.6}];
    var DUEL_COPY_PARENTS=[0,0,1,1,2,2,3,3,0,0,1,1,2,2,3,3];
    var DUEL_SEEDS=[0,7,8,15,22,24];
    var DUEL_CAR_P={quiet:0.25,'a few':0.45,busy:0.65};
    var DUEL_CV=23, DUEL_CS=3, DUEL_CAPD=0.1, DUEL_CAPS=0.05, DUEL_SIGMA=0.3, DUEL_WIN=700, DUEL_UPDATES=3000;
    function duelBuildMoves(K){
      var moves=DUEL_NAMED.map(function(m){return{s:m.s,b:m.b,P:m.P,copy:false};});
      if(K===20){DUEL_COPY_PARENTS.forEach(function(p){var q=DUEL_NAMED[p];moves.push({s:q.s,b:q.b,P:q.P,copy:true});});}
      return moves;
    }
    // Runs one full 3000-update run. Returns per-mark {errD, errS, out} (30 marks),
    // the final params, and the final update's car state (for the rest frame).
    function duelRun(seed,pCar,K){
      var rng=makeRng(seed);
      var moves=duelBuildMoves(K);
      var ms=0,mb=0; moves.forEach(function(m){ms+=m.s;mb+=m.b;}); ms/=K; mb/=K;
      var v0=0,v1=0,ws=0,wb=0;
      var qN=new Array(K).fill(0), qC=new Array(K).fill(0);
      var playsN=new Array(K).fill(0), playsC=new Array(K).fill(0);
      var carCount=0,marks=[],bufD=[],bufS=[],lastCar=0,snaps=[];
      var errDsum=0,errSsum=0;
      function betaD(n){return Math.min(DUEL_CAPD,DUEL_CV/(DUEL_CV+n));}
      function betaS(n){return Math.min(DUEL_CAPS,DUEL_CS/(DUEL_CS+n));}
      function Qstar(car,a){return (1.5+0.7*car)+(car?moves[a].P:0);}
      function Ahat(car,a){return car*(ws*moves[a].s+wb*moves[a].b);}
      function Qd(car,a){var m=0;for(var b=0;b<K;b++)m+=Ahat(car,b);m/=K;return (v0+v1*car)+Ahat(car,a)-m;}
      function Qs(car,a){return car?qC[a]:qN[a];}
      function errs(car){var eD=0,eS=0;for(var b=0;b<K;b++){eD+=Math.abs(Qd(car,b)-Qstar(car,b));eS+=Math.abs(Qs(car,b)-Qstar(car,b));}return[eD/K,eS/K];}
      /* A tie when the two errors are within 0.02: with few moves both errors
         converge to nearly the same small value, so a ratio verdict would fire
         on converged noise instead of a real lead. */
      function outcomeFrom(d,s){if(Math.abs(d-s)<0.02)return '=';if(d<0.7*s)return 'D';if(s<0.7*d)return 'S';return '=';}
      for(var step=1;step<=DUEL_UPDATES;step++){
        var car=rng.next()<pCar?1:0; if(car)carCount++;
        var a=Math.floor(rng.next()*K);
        var y=Qstar(car,a)+rng.gauss()*DUEL_SIGMA+(moves[a].copy?rng.gauss()*0.1:0);
        var d=y-Qd(car,a);
        v0+=betaD(step)*d; v1+=betaD(carCount)*d*car;
        ws+=betaD(carCount)*d*car*(moves[a].s-ms); wb+=betaD(carCount)*d*car*(moves[a].b-mb);
        if(car){ playsC[a]++; qC[a]+=betaS(playsC[a])*(y-qC[a]); }
        else { playsN[a]++; qN[a]+=betaS(playsN[a])*(y-qN[a]); }
        var e=errs(car); lastCar=car;
        bufD.push(e[0]); bufS.push(e[1]);
        if(bufD.length>DUEL_WIN){bufD.shift();bufS.shift();}
        errDsum+=e[0]; errSsum+=e[1];
        if(step%100===0){
          var td=bufD.reduce(function(s,x){return s+x;},0)/bufD.length;
          var ts=bufS.reduce(function(s,x){return s+x;},0)/bufS.length;
          marks.push({errD:errDsum/100,errS:errSsum/100,out:outcomeFrom(td,ts)});errDsum=0;errSsum=0;
          snaps.push({v0:v0,v1:v1,ws:ws,wb:wb,car:lastCar,played:a});
        }
      }
      return {marks:marks,lastCar:lastCar,v0:v0,v1:v1,ws:ws,wb:wb,qN:qN,qC:qC,snaps:snaps};
    }
    if(typeof module!=='undefined'){module.exports={duelRun:duelRun,DUEL_SEEDS:DUEL_SEEDS,DUEL_CAR_P:DUEL_CAR_P};}
    /* SIM-CORE-END */
    