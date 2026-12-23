
/* Tool 1: drag v around the unit circle; the matrix is the correlation
   table R = [[1, rho],[rho, 1]], so the eigenvalues are 1 + rho and
   1 - rho and the eigen-directions are the diagonals. At rho 0 the table
   is the identity: the directions are the pixel axes and nothing
   stretches. Slider rho 0 to 0.9. Event-driven draw. */
(function(){
  var svg=document.getElementById('covToolSvg'); if(!svg) return;
  var OX=118, OY=122, SC=52;
  var rhoIn=document.getElementById('covRho'), out=document.getElementById('covOut');
  function E(id){ return document.getElementById(id); }
  var e1=E('covE1'), e2=E('covE2'), sh=E('covShadow'), ol=E('covOutL'),
      il=E('covInL'), hd=E('covHandle'), hit=E('covHit');
  var phi=60*Math.PI/180, dragging=false, DEG=Math.PI/180;
  function eig(rho){
    return {th:(rho>0?Math.PI/4:0), l1:1+rho, l2:1-rho};
  }
  function pt(ang, len){ return [OX+len*Math.cos(ang), OY-len*Math.sin(ang)]; }
  function setLine(el, ang, len){
    var p=pt(ang, len);
    el.setAttribute('x1', OX); el.setAttribute('y1', OY);
    el.setAttribute('x2', p[0].toFixed(1)); el.setAttribute('y2', p[1].toFixed(1));
  }
  function setArrow(line, ang, len){
    /* marker-end in the SVG draws the head, tip at the line end */
    setLine(line, ang, len+9);
  }
  function lineDist(a, b){
    var d=Math.abs(a-b)%Math.PI;
    return d>Math.PI/2 ? Math.PI-d : d;
  }
  function draw(snap){
    var rho=+rhoIn.value, g=eig(rho), th=g.th;
    var which=null;
    /* Dragging snaps onto an axis within 12 degrees. The verdict itself
       is exact: only a direction on the axis counts as only stretching,
       so one keyboard step off the axis reads as turning. */
    if(rho>0 && snap!==false && lineDist(phi, th)<12*DEG){ phi=th+Math.round((phi-th)/Math.PI)*Math.PI; }
    else if(rho>0 && snap!==false && lineDist(phi, th+Math.PI/2)<12*DEG){ phi=th+Math.PI/2+Math.round((phi-th-Math.PI/2)/Math.PI)*Math.PI; }
    if(rho>0 && lineDist(phi, th)<1e-9) which='first';
    else if(rho>0 && lineDist(phi, th+Math.PI/2)<1e-9) which='second';
    var c=Math.cos(phi), s=Math.sin(phi);
    var cvx=c+rho*s, cvy=rho*c+s;
    var cvLen=Math.sqrt(cvx*cvx+cvy*cvy), cvAng=Math.atan2(cvy, cvx);
    var spread=Math.sqrt(Math.max(0, c*cvx+s*cvy));
    setLine(e1, th, SC); e1.setAttribute('x1', pt(th+Math.PI, SC)[0]); e1.setAttribute('y1', pt(th+Math.PI, SC)[1]);
    setLine(e2, th+Math.PI/2, SC); e2.setAttribute('x1', pt(th+Math.PI/2+Math.PI, SC)[0]); e2.setAttribute('y1', pt(th+Math.PI/2+Math.PI, SC)[1]);
    e1.style.opacity=(which==='first')?'1':'0.35'; e1.style.strokeWidth=(which==='first')?'4':'2';
    e2.style.opacity=(which==='second')?'1':'0.35'; e2.style.strokeWidth=(which==='second')?'4':'2';
    var sp=pt(phi, spread*SC), sm=pt(phi+Math.PI, spread*SC);
    sh.setAttribute('x1', sm[0].toFixed(1)); sh.setAttribute('y1', sm[1].toFixed(1));
    sh.setAttribute('x2', sp[0].toFixed(1)); sh.setAttribute('y2', sp[1].toFixed(1));
    setArrow(ol, cvAng, cvLen*SC);
    setArrow(il, phi, SC);
    var tip=pt(phi, SC);
    hd.setAttribute('cx', tip[0].toFixed(1)); hd.setAttribute('cy', tip[1].toFixed(1));
    var hdot=E('covHandleDot'); if(hdot){ hdot.setAttribute('cx', tip[0].toFixed(1)); hdot.setAttribute('cy', tip[1].toFixed(1)); }
    hit.setAttribute('cx', tip[0].toFixed(1)); hit.setAttribute('cy', tip[1].toFixed(1));
    out.textContent=(rho===0)?'Nothing stretches: every direction stays on its line with stretch one, and the eigen-directions are the pixel axes.'
      :(which==='first')?'This direction only stretches: it is the direction the data spreads most.'
      :(which==='second')?'This direction only stretches: it is the direction the data spreads least.'
      :'This direction also turns: it is not a direction the covariance only stretches.';
    var ell=E('covEll');
    ell.setAttribute('rx', (Math.sqrt(g.l1)*SC).toFixed(1));
    ell.setAttribute('ry', (Math.sqrt(g.l2)*SC).toFixed(1));
    ell.setAttribute('transform', 'rotate('+(-th/DEG)+' '+OX+' '+OY+')');
    var p1=pt(th, SC), p2=pt(th+Math.PI/2, SC);
    var lead1=E('covLead1'), lead2=E('covLead2');
    lead1.setAttribute('x1', p1[0].toFixed(1)); lead1.setAttribute('y1', p1[1].toFixed(1));
    lead2.setAttribute('x1', p2[0].toFixed(1)); lead2.setAttribute('y1', p2[1].toFixed(1));
    E('covLab1a').textContent=(rho===0)?'pixel axes':'both pixels up';
    E('covLab1b').textContent=(rho===0)?'nothing stretches':'long axis, stretched';
    E('covLabMa').textContent='input arrow, blue';
    E('covLabMb').textContent=(rho===0||which)?'output, same line':'output arrow, turned';
    E('covLabMc').textContent='pale band, spread';
    E('covLab2a').textContent=(rho===0)?'both stretches':'one up, one down';
    E('covLab2b').textContent=(rho===0)?'are one':'short axis, shrunk';
    E('covRead').textContent='correlation rho = '+rho.toFixed(2)+', eigenvalues 1 + rho = '+g.l1.toFixed(2)+' and 1 - rho = '+g.l2.toFixed(2);
    rhoIn.setAttribute('aria-valuetext', 'correlation rho '+rho.toFixed(2)+', eigenvalues '+g.l1.toFixed(2)+' and '+g.l2.toFixed(2));
    var deg=Math.round(((phi/DEG)%360+540)%360-180);
    hd.setAttribute('aria-valuenow', deg);
    hd.setAttribute('aria-valuetext', 'input direction '+deg+' degrees. '+out.textContent);
  }
  function angleFromEvent(ev){
    var m=svg.getScreenCTM(); if(!m) return null;
    var pt2=svg.createSVGPoint(); pt2.x=ev.clientX; pt2.y=ev.clientY;
    var p=pt2.matrixTransform(m.inverse());
    return Math.atan2(OY-(p.y-20)/1.5, (p.x-20)/1.5-OX);
  }
  svg.addEventListener('pointerdown', function(ev){
    var a=angleFromEvent(ev); if(a===null) return;
    phi=a; dragging=true;
    try{ svg.setPointerCapture(ev.pointerId); }catch(e){}
    draw(); ev.preventDefault();
  });
  svg.addEventListener('pointermove', function(ev){
    if(!dragging) return;
    var a=angleFromEvent(ev); if(a===null) return;
    phi=a; draw();
  });
  ['pointerup','pointercancel'].forEach(function(n){ svg.addEventListener(n, function(){ dragging=false; }); });
  rhoIn.addEventListener('input', draw);
  hd.addEventListener('keydown', function(ev){
    var step=(ev.shiftKey?1:5)*DEG, used=true;
    if(ev.key==='ArrowRight'||ev.key==='ArrowUp') phi+=step;
    else if(ev.key==='ArrowLeft'||ev.key==='ArrowDown') phi-=step;
    else if(ev.key==='Home') phi=Math.PI/4;
    else if(ev.key==='End') phi=3*Math.PI/4;
    else used=false;
    if(used){ draw(false); ev.preventDefault(); }
  });
  var demo=document.getElementById('covTool');
  if(demo) demo.wtStep=function(ordinal){
    var states=[
      {rho:0.45, phi:60*DEG},   /* rest, off axis */
      {rho:0, phi:60*DEG},      /* round cloud, nothing stretches */
      {rho:0.45, phi:Math.PI/4},/* long eigen-direction */
      {rho:0.45, phi:3*Math.PI/4},/* short eigen-direction */
      {rho:0.9, phi:60*DEG}     /* together, thin cloud */
    ];
    var st=states[Math.max(0,Math.min(states.length-1,ordinal))];
    rhoIn.value=st.rho; phi=st.phi; draw(false);
  };
  if (window.MutationObserver) new MutationObserver(function(){ draw(false); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

  draw();
})();
