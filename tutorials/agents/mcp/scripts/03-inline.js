
    /* Handshake stepper (Figure 3): step initialize, list tools, approve the
       exact call, call a tool, read the result. Next does not consent: at the
       consent step Next is disabled and only Approve and call sends the call.
       Only the current stage's messages show, so the log never
       accumulates past one screen. No numbers shown in the counter. */
    (function () {
      var WORDS = ['one', 'two', 'three', 'four', 'five'];
      var STEPS = [
        {out: 'The client opens with initialize, and the server answers with its version and capabilities. The initialized notification closes the handshake.', upto: 1},
        {out: 'The client asks what tools the server offers, and the server answers with its list. The host now knows the three tools on this server.', upto: 2},
        {out: 'Approval covers this exact call only. A different tool, or a different city, needs its own approval.', upto: 3},
        {out: 'Approved, so the client sends tools/call with the tool name and its arguments.', upto: 4},
        {out: 'The result travels back to the model, which writes the answer.', upto: 5}
      ];
      var cur = 0;
      var prev = document.getElementById('mcPrev');
      var next = document.getElementById('mcNext');
      var approve = document.getElementById('mcApprove');
      var count = document.getElementById('mcCount');
      var out = document.getElementById('mcOut');
      var msgs = Array.prototype.slice.call(document.querySelectorAll('#mcLog .mc-msg'));
      function show(i) {
        cur = Math.max(0, Math.min(STEPS.length - 1, i));
        var s = STEPS[cur];
        msgs.forEach(function (m) {
          var step = parseInt(m.getAttribute('data-step'), 10);
          m.hidden = step !== s.upto;
          m.classList.toggle('mc-cur', step === s.upto);
        });
        out.textContent = s.out;
        count.textContent = 'Step ' + WORDS[cur] + ' of five';
        prev.disabled = cur === 0;
        next.disabled = cur === STEPS.length - 1 || cur === 2;
        approve.hidden = cur !== 2;
        approve.disabled = cur !== 2;
        if (approve.disabled && document.activeElement === approve) next.focus();
        else if (next.disabled && document.activeElement === next) (cur === 2 ? approve : prev).focus();
        else if (prev.disabled && document.activeElement === prev) next.focus();
      }
      prev.addEventListener('click', function () { show(cur - 1); });
      next.addEventListener('click', function () { show(cur + 1); });
      approve.addEventListener('click', function () { show(cur + 1); });
      show(0);
      var WT = [0, 1, 2, 2, 2, 2, 2, 3, 4];
      document.getElementById('mcWalk').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        show(WT[n]);
      };
    })();
    