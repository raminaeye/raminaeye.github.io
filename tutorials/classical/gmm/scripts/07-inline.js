(function () {
  var demo = document.getElementById('weightToy');
  if (!demo) return;
  var slider = document.getElementById('orangeWeight');
  var readout = document.getElementById('weightReadout');
  var blue = document.getElementById('blueCurve');
  var orange = document.getElementById('orangeCurve');
  var total = document.getElementById('totalCurve');
  var blueShare = document.getElementById('blueShare');
  var orangeShare = document.getElementById('orangeShare');
  if (!slider || !readout || !blue || !orange || !total || !blueShare || !orangeShare) return;
  var SD = 0.8, POINT = 0.4;
  function gauss(x, mu) {
    var z = (x - mu) / SD;
    return Math.exp(-z * z / 2) / (SD * Math.sqrt(2 * Math.PI));
  }
  function curve(w, mu) {
    var d = '';
    for (var i = 0; i <= 80; i++) {
      var x = -3.4 + 6.8 * i / 80;
      var px = 52 + (x + 3.4) / 6.8 * 296;
      var py = 196 - w * gauss(x, mu) * 300;
      d += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1);
    }
    return d;
  }
  function draw() {
    var w = Number(slider.value) / 100;
    blue.setAttribute('d', curve(1 - w, -1.2));
    orange.setAttribute('d', curve(w, 1.2));
    var d = '';
    for (var i = 0; i <= 80; i++) {
      var x = -3.4 + 6.8 * i / 80;
      var px = 52 + (x + 3.4) / 6.8 * 296;
      var py = 196 - ((1 - w) * gauss(x, -1.2) + w * gauss(x, 1.2)) * 300;
      d += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1);
    }
    total.setAttribute('d', d);
    var aBlue = (1 - w) * gauss(POINT, -1.2);
    var aOrange = w * gauss(POINT, 1.2);
    var rOrange = aOrange / (aBlue + aOrange);
    var bw = 296 * (1 - rOrange);
    blueShare.setAttribute('width', bw.toFixed(1));
    orangeShare.setAttribute('x', (52 + bw).toFixed(1));
    orangeShare.setAttribute('width', (296 - bw).toFixed(1));
    readout.textContent = 'Orange weight ' + slider.value + ' percent. The marked point is ' +
      Math.round(100 * rOrange) + ' percent orange and ' + Math.round(100 * (1 - rOrange)) +
      ' percent blue, even though the point itself never moved.';
  }
  slider.addEventListener('input', draw);
  demo.wtStep = function (ordinal) {
    slider.value = [10, 50, 90][Math.max(0, Math.min(2, ordinal | 0))];
    draw();
  };
  draw();
})();

(function(){
  var slider=document.getElementById('gmmBicN'); if(!slider) return;
  var out=document.getElementById('gmmBicOut'), val=document.getElementById('gmmBicNVal');
  var avg=[-1.91,-331/272,-1.165,-1.142,-1.126,-1.114];
  var bars=[],i;
  for(i=1;i<=6;i++){ var g=document.getElementById('fig7-bar-'+i+'-components'); bars.push(g?g.querySelector('rect'):null); }
  var marker=document.getElementById('fig7-lowest-marker');
  var mtext=marker?marker.querySelector('text'):null;
  if(!out||bars.indexOf(null)>=0||!mtext) return;
  function draw(){
    var N=+slider.value;
    var bic=avg.map(function(l,k){return -2*N*l+(6*(k+1)-1)*Math.log(N);});
    var lo=Math.min.apply(null,bic), best=bic.indexOf(lo), base=lo-60;
    var scale=108/Math.max.apply(null,bic.slice(1).map(function(v){return v-base;}));
    bic.forEach(function(v,k){
      var h=(v-base)*scale; if(k===0) h=Math.min(h,118);
      bars[k].setAttribute('height',h.toFixed(1));
      bars[k].setAttribute('y',(140-h).toFixed(1));
      bars[k].setAttribute('style','fill:var(--fig-'+(k===best?'teal':'muted')+');opacity:'+(k===best?'1':'0.55'));
    });
    mtext.setAttribute('x',47+47*best);
    mtext.setAttribute('y',(140-(bic[best]-base)*scale-8).toFixed(1));
    if(val) val.textContent=N;
    out.textContent='With '+N+' points, BIC is lowest at '+(best+1)+' components, about '+Math.round(lo)+'. '+
      'Two components give about '+Math.round(bic[1])+' and six give about '+Math.round(bic[5])+'.';
  }
  slider.addEventListener('input',draw); draw();
})();
