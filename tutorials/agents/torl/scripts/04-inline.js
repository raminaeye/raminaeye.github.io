
    /* Tool call cap slider (Figure 2): drag C between 0 and 2. */
    (function () {
      var STATES = [
        {used: 0, verdict: 'With no checking allowed, the model reasons in words only, and a slip goes uncaught.', bad: true, rows: [
          {cls: '', text: 'Hand reasoning works through the intersections and lands on -9.'},
          {cls: 'tl-off', text: 'No code call is allowed, so nothing checks the hand answer.'},
          {cls: '', text: 'The answer follows the hand reasoning and lands on -9.'}
        ]},
        {used: 1, verdict: 'With one check allowed, the code returns 16, the hand answer is caught, and the model finishes in text with the checked answer.', bad: false, rows: [
          {cls: '', text: 'Hand reasoning works through the intersections and lands on -9.'},
          {cls: 'tl-code', code: 'values = [7, 9]  # intersection values\nsum(values)      # -> 16'},
          {cls: 'tl-out', text: 'Sandbox returns 16 and disagrees, so the hand answer is wrong.'},
          {cls: '', text: 'The cap is spent, so the model finishes in pure text and gives 16.'}
        ]},
        {used: 2, verdict: 'With a check and a recheck allowed, the second code run verifies 7, 9 and 16, and the answer lands right.', bad: false, rows: [
          {cls: '', text: 'Hand reasoning works through the intersections and lands on -9.'},
          {cls: 'tl-code', code: 'values = [7, 9]  # intersection values\nsum(values)      # -> 16'},
          {cls: 'tl-out', text: 'Sandbox returns 16 and disagrees with the hand answer.'},
          {cls: 'tl-code', code: 'first, second = 7, 9  # recheck\nfirst + second        # -> 16'},
          {cls: 'tl-out', text: 'Sandbox confirms 7 + 9 = 16, matching the first code run.'},
          {cls: '', text: 'The answer follows the checked code and gives 16.'}
        ]}
      ];
      var slider = document.getElementById('tlCap');
      var val = document.getElementById('tlCapVal');
      var meter = document.getElementById('tlCapMeter');
      var trace = document.getElementById('tlTraceMini');
      var out = document.getElementById('tlToolOut');
      function renderMeter(used, cap) {
        if (!meter) return;
        if (cap === 0) {
          meter.innerHTML = '<span class="tl-meter-label">0 / 0 sandbox calls allowed</span>';
          return;
        }
        var slots = '';
        for (var k = 0; k < cap; k++) {
          slots += '<span class="tl-slot' + (k < used ? ' used' : '') + '" aria-hidden="true"></span>';
        }
        meter.innerHTML = slots + '<span class="tl-meter-label">' + used + ' / ' + cap + ' sandbox calls used</span>';
      }
      function show(i) {
        var s = STATES[i];
        val.textContent = 'C = ' + i;
        slider.setAttribute('aria-valuetext', 'C = ' + i + (i === 1 ? ', one tool call allowed' : ', ' + i + ' tool calls allowed'));
        renderMeter(s.used, i);
        trace.innerHTML = '';
        s.rows.forEach(function (r) {
          if (r.code) {
            var pre = document.createElement('pre');
            pre.className = 'tl-mini-pre';
            pre.setAttribute('role', 'region');
            pre.setAttribute('aria-label', 'Code listing: sandbox check in the trace');
            var codeEl = document.createElement('code');
            codeEl.className = 'language-python';
            codeEl.textContent = r.code;
            pre.appendChild(codeEl);
            trace.appendChild(pre);
            if (window.hljs && window.hljs.highlightElement) {
              try { window.hljs.highlightElement(codeEl); } catch (e) {}
            }
          } else {
            var d = document.createElement('div');
            d.className = 'tl-mini' + (r.cls ? ' ' + r.cls : '');
            d.textContent = r.text;
            trace.appendChild(d);
          }
        });
        out.textContent = s.verdict;
        out.className = 'tl-verdict' + (s.bad ? ' tl-bad' : ' tl-good');
      }
      slider.addEventListener('input', function () { show(parseInt(slider.value, 10)); });
      slider.addEventListener('change', function () { show(parseInt(slider.value, 10)); });
      show(1);
      var WT = [0, 1, 1, 1, 2];
      document.getElementById('tlTool').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        slider.value = String(WT[n]);
        show(WT[n]);
      };
    })();
    
    /* Cap plot: bar heights are sandbox waits used at each cap in this trace. */
    (function(){var s=document.getElementById('tlCap');if(!s)return;var bars=[0,1,2].map(function(i){return document.getElementById('tlBar'+i);}),dot=document.getElementById('tlCapDot'),wv=document.getElementById('tlWaitVal'),o=document.getElementById('tlPlotOut'),used=[0,1,2],cx=[116,201,286];
    function render(){var c=+s.value;bars.forEach(function(b,i){var h=Math.max(1,used[i]*48);b.setAttribute('y',140-h);b.setAttribute('height',h);b.style.opacity=(i===c?'1':'0.35');});dot.setAttribute('cx',cx[c]);dot.setAttribute('cy',140-used[c]*48-8);wv.setAttribute('x',cx[c]);wv.setAttribute('y',140-used[c]*48-20);wv.textContent=used[c]+(used[c]===1?' wait':' waits');o.textContent='Cap '+c+' uses '+used[c]+' sandbox '+(used[c]===1?'wait':'waits')+' on this problem. The ceiling only costs a wait when a call is made.';}
    s.addEventListener('input',render);s.addEventListener('change',render);render();})();
