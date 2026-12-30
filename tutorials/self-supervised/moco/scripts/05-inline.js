
  (function() {
    /* MoCo step-through, reusing the queue diagram (Figure 1). */
    var stages = [
      {title:'Parts on the table',
        text:'The query encoder, its slow key encoder copy, and the queue of past keys are ready before any image is&nbsp;encoded.'},
      {title:'Two views, two encoders',
        text:'View 1 goes through the query encoder and becomes the query. View 2 goes through the key encoder, which receives no gradient, and becomes the key.'},
      {title:'Score the query against its key and the queue',
        text:'Each query is scored against its own key and every queued key. The <a href="contrastive-learning.html#infonce">InfoNCE loss</a> rewards a high score for the own key and low scores for the queued keys.'},
      {title:'One gradient step on the query encoder only',
        text:'One gradient step updates the query encoder only. The key encoder does not learn from the loss.'},
      {title:'Momentum update of the key encoder',
        text:'The key encoder keeps most of its old weights and copies in a small share of the query encoder weights. At m 0.999 it keeps 99.9 percent and copies in 0.1 percent.'},
      {title:'New keys join, oldest keys leave',
        text:'The new keys join the queue and the oldest keys leave. The queue always holds the most recent 65,536 keys.'}
    ];
    var MW_HL = [
      {parts:['query-enc', 'key-enc', 'queue-strip']},
      {parts:['view1', 'view2', 'query-enc', 'key-enc', 'no-grad']},
      {parts:['query-dot', 'key-dot', 'queue-strip', 'pull-line', 'push-line']},
      {parts:['query-enc']},
      {parts:['ma-arrow', 'key-enc']},
      {parts:['queue-strip', 'newest-in', 'oldest-out']}
    ];
    var parts = Array.prototype.slice.call(document.querySelectorAll('#mocoWalk [data-moco-part]'));
    var svg = document.querySelector('#mocoWalk svg');
    var text = document.getElementById('mwStageText');
    var prevBtn = document.getElementById('mwPrev');
    var nextBtn = document.getElementById('mwNext');
    var playBtn = document.getElementById('mwPlay');
    var cur = 0, timer = null;
    function go(i){
      cur = Math.max(0, Math.min(stages.length - 1, i));
      prevBtn.disabled = (cur === 0);
      prevBtn.style.opacity = (cur === 0) ? '0.45' : '';
      nextBtn.disabled = (cur === stages.length - 1);
      nextBtn.style.opacity = (cur === stages.length - 1) ? '0.45' : '';
      if (prevBtn.disabled && document.activeElement === prevBtn) nextBtn.focus();
      if (nextBtn.disabled && document.activeElement === nextBtn) prevBtn.focus();
      var active = MW_HL[cur].parts;
      parts.forEach(function(g){
        var on = active.indexOf(g.getAttribute('data-moco-part')) >= 0;
        g.classList.toggle('mw-hl', on);
        g.classList.toggle('mw-dim', !on);
      });
      var head = 'Step ' + (cur + 1) + ' of ' + stages.length + '. ' + stages[cur].title;
      text.innerHTML = '<strong>' + head + '</strong><br>' + stages[cur].text;
      svg.setAttribute('aria-label', head + '. ' +
        stages[cur].text.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' '));
      if (window.siteMath) { siteMath.typeset(text); }
    }
    function stop(){
      if (timer){ clearInterval(timer); timer = null; }
      playBtn.textContent = 'Play';
    }
    prevBtn.addEventListener('click', function(){ stop(); go(cur - 1); });
    nextBtn.addEventListener('click', function(){ stop(); go(cur + 1); });
    playBtn.addEventListener('click', function(){
      if (timer){ stop(); return; }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        go(stages.length - 1);
        return;
      }
      if (cur >= stages.length - 1) go(0);
      playBtn.textContent = 'Pause';
      timer = setInterval(function(){
        if (cur >= stages.length - 1){ stop(); return; }
        go(cur + 1);
      }, 3000);
    });
    document.getElementById('mwReset').addEventListener('click', function(){ stop(); go(0); });
    (function(){
      var prev = playBtn.textContent, max = 0;
      ['Play', 'Pause'].forEach(function(t){
        playBtn.textContent = t;
        max = Math.max(max, playBtn.getBoundingClientRect().width);
      });
      playBtn.textContent = prev;
      playBtn.style.minWidth = Math.ceil(max) + 'px';
    })();
    go(0);
    var wtDemo = document.getElementById('mocoWalk');
    if (wtDemo) wtDemo.wtStep = function (ordinal) { stop(); go(ordinal | 0); };
  })();
  