
    /* MRKL stepper (Figure 3): step one request through router, expert, fallback. */
    (function () {
      var STEPS = [
        {out: 'A request arrives in words. Nothing has been routed yet.',
         req: 'How much is three minus 1', router: 'reads the request',
         expert: 'waits for its inputs', answer: 'no answer yet',
         fallback: 'for requests no expert fits'},
        {out: 'The router reads the request and picks the calculator. A sum is exact work, not a guess.',
         req: 'How much is three minus 1', router: 'picks the calculator',
         expert: 'waits for its inputs', answer: 'no answer yet',
         fallback: 'for requests no expert fits'},
        {out: 'The router hands over the operation and the two numbers, minus, 3 and 1. The calculator never sees the words.',
         req: 'How much is three minus 1', router: 'picked the calculator',
         expert: 'gets minus, 3 and 1', answer: 'no answer yet',
         fallback: 'for requests no expert fits'},
        {out: 'The calculator returns its answer, and the system gives it back as the reply.',
         req: 'How much is three minus 1', router: 'picked the calculator',
         expert: 'got minus, 3 and 1', answer: '2',
         fallback: 'for requests no expert fits'},
        {out: 'A different request needs a live fact, so the router picks the database expert instead. The choice between experts is the routing decision.',
         req: 'What is the train fare to Boston today', router: 'picks the database',
         expertName: 'Database', expert: 'gets the route and the date', answer: 'the fare for today',
         fallback: 'for requests no expert fits'},
        {out: 'A last request has no matching expert, so the router falls back to the general model, which answers from what it learned.',
         req: 'Write a poem about the sea', router: 'no expert fits',
         expertName: 'Calculator', expert: 'not used this time', answer: 'the poem, from the general model',
         fallback: 'the general model answers'}
      ];
      var cur = 0;
      var prev = document.getElementById('mkPrev');
      var next = document.getElementById('mkNext');
      var count = document.getElementById('mkCount');
      var out = document.getElementById('mkOut');
      var stages = [0, 1, 2, 3, 4, 5].map(function (n) { return document.getElementById('mkStage' + n); });
      var boxes = {
        req: document.getElementById('mkReq'),
        router: document.getElementById('mkRouter'),
        expert: document.getElementById('mkExpert'),
        answer: document.getElementById('mkAnswer'),
        fallback: document.getElementById('mkFallback')
      };
      var texts = {
        req: document.getElementById('mkReqText'),
        router: document.getElementById('mkRouterText'),
        expert: document.getElementById('mkExpertText'),
        answer: document.getElementById('mkAnswerText'),
        fallback: document.getElementById('mkFallbackText')
      };
      var highlight = [['req'], ['router'], ['expert'], ['answer'], ['expert'], ['fallback']];
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var s = STEPS[cur];
        stages.forEach(function (el, k) {
          el.classList.toggle('mk-cur', k === cur);
          el.classList.toggle('eq-dim', k !== cur);
        });
        Object.keys(boxes).forEach(function (key) {
          var on = highlight[cur].indexOf(key) >= 0;
          boxes[key].classList.toggle('mk-cur', on);
          boxes[key].classList.toggle('eq-dim', !on);
        });
        document.getElementById('mkExpertName').textContent = s.expertName || 'Calculator';
        texts.req.textContent = s.req;
        texts.router.textContent = s.router;
        texts.expert.textContent = s.expert;
        texts.answer.textContent = s.answer;
        texts.fallback.textContent = s.fallback;
        out.textContent = s.out;
        count.textContent = 'Step ' + (cur + 1) + ' of ' + STEPS.length;
        prev.disabled = cur === 0;
        next.disabled = cur === STEPS.length - 1;
        if (prev.disabled && document.activeElement === prev) next.focus();
        else if (next.disabled && document.activeElement === next) prev.focus();
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      show(0);
      document.getElementById('mkWalk').wtStep = function (n) { if (typeof n === 'number') show(n); };
    })();
    