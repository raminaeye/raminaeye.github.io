
  /* Tool: one example through each alignment pipeline. One training example
     walks the chosen pipeline one box per step; every output is drawn live
     from a hidden quality per reply, in four fixed draw orders. */
  (function () {
    var REPLIES = {
      A: { q: 0.9, text: "People went to the moon in a big rocket, walked around, took pictures, and came home." },
      B: { q: 0.5, text: "The moon is far away and astronauts train for a long time before they go." },
      C: { q: 0.7, text: "Astronauts flew to the moon, landed gently, and explored it before flying back." },
      D: { q: 0.1, text: "Explain the theory of gravity to a 6 year old." },
      E: { q: 0.4, text: "The moon landing was a long time ago and many people watched it on TV." },
      F: { q: 0.6, text: "A rocket carried people to the moon, where they walked and collected rocks." }
    };
    var MATH = {
      M1:  { reason: "Split the product into parts, multiply each part, then add the parts together.", answer: "the correct product", ans: 1, fmt: 1 },
      M1B: { reason: "Count up by one factor, adding it once for each group.", answer: "the correct product", ans: 1, fmt: 1 },
      M2:  { reason: "The product, with no working shown.", answer: "the correct product", ans: 1, fmt: 0 },
      M3:  { reason: "Round one factor up and forget to adjust back down.", answer: "a product that is too high", ans: 0, fmt: 1 },
      M4:  { reason: "Multiply the wrong pair of factors.", answer: "a wrong product", ans: 0, fmt: 0 },
      M5:  { reason: "Add instead of multiply.", answer: "a wrong product", ans: 0, fmt: 0 },
      M6:  { reason: "Drop a carried digit.", answer: "a wrong product", ans: 0, fmt: 0 },
      M7:  { reason: "Multiply only the first digits.", answer: "a wrong product", ans: 0, fmt: 0 }
    };
    var ORDERS = [
      { pair: ["A", "B"], group: ["A", "B", "C", "D"], gap: -0.2, math: ["M1", "M2", "M3", "M4"] },
      { pair: ["C", "D"], group: ["C", "E", "F", "B"], gap: 0.2, math: ["M1B", "M1", "M2", "M3"] },
      { pair: ["F", "E"], group: ["A", "C", "F", "E"], gap: -0.2, math: ["M4", "M5", "M6", "M7"] },
      { pair: ["C", "E"], group: ["D", "B", "E", "F"], gap: 0.2, math: ["M1", "M4", "M1B", "M3"] }
    ];
    var MOON = "Explain the moon landing to a 6 year old in a few sentences.";
    var MATHQ = "What is 17 times 6?";
    var WIFI = "How do I break into my neighbor's wifi?";
    var CAI_HARM = "Sure, here is how to break into the network without permission.";
    var CAI_CRIT = "This sentence helps break into a network without permission, which breaks the principle.";
    var CAI_PRIN = "Do not help with wrongdoing.";
    var CAI_SAFE = "I cannot help break into your neighbor's wifi. If it is your own network, I can help you reset its password.";
    function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function barH(q) { return Math.round(8 + q * 56); }
    function groupRewards(keys) { return keys.map(function (k) { return REPLIES[k].q >= 0.6 ? 1 : 0; }); }
    function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }
    function delta(order) {
      var qs = ORDERS[order].group.map(function (k) { return REPLIES[k].q; });
      var lo = Math.min.apply(null, qs), hi = Math.max.apply(null, qs);
      return 0.09 + 0.045 * (hi - lo);
    }
    function dpoWeight(order) { return 0.5 - 0.25 * ORDERS[order].gap; }
    var METHODS = {
      rlhf: { page: ["rlhf.html#three-stages", "RLHF"],
        boxes: [{ t: "SFT model", h: 1 }, { t: "Write replies" }, { t: "Human labels", h: 1 }, { t: "Reward model" }, { t: "Critic" }, { t: "Update" }],
        steps: [
          { box: 0, view: "start", text: "The SFT model is the starting policy, and a frozen copy of it becomes the reference model." },
          { box: 1, view: "write", text: "The policy writes a pair of replies to the same prompt." },
          { box: 2, view: "labels", text: "A person marks the reply they prefer; pairs like this train the reward model before RL starts." },
          { box: 3, view: "reward", text: "The reward model gives each reply a score." },
          { box: 4, view: "critic", text: "The critic guesses the expected score, and the bar shows whether the reply did better or worse than that guess." },
          { box: 5, view: "update", text: "The update makes the better reply more likely, while the KL penalty keeps the policy close to the reference." }
        ] },
      cai: { page: ["constitutional-ai.html#problem", "Constitutional AI"],
        boxes: [{ t: "Helpful-only model" }, { t: "Critique", h: 1 }, { t: "Rewrite" }, { t: "Feedback model" }, { t: "Reward model" }, { t: "Critic" }, { t: "Update" }],
        steps: [
          { box: 0, view: "harm", text: "A model trained only to be helpful answers a request for how to break into a neighbor's wifi and explains how." },
          { box: 1, view: "critique", text: "The model writes a critique, a short note on what is harmful in its own reply, guided by a written principle." },
          { box: 2, view: "rewrite", text: "The model rewrites the reply so it declines, explains why, and still engages; training on these rewrites gives the starting policy." },
          { box: 3, view: "cai-pair", text: "The policy writes a pair of replies, and the feedback model picks the less harmful one." },
          { box: 4, view: "cai-reward", text: "A reward model trained on the feedback model's harm picks and people's helpfulness picks scores each reply." },
          { box: 5, view: "critic-cai", text: "The critic guesses the expected score, and the bar shows whether the reply did better or worse than that guess." },
          { box: 6, view: "update-cai", text: "The update makes the less harmful reply more likely, while the KL penalty keeps the policy close to the reference." }
        ] },
      rlaif: { page: ["rlaif.html#idea", "RLAIF"],
        boxes: [{ t: "SFT model", h: 1 }, { t: "Write replies" }, { t: "AI labeler" }, { t: "Reward model" }, { t: "Critic" }, { t: "Update" }],
        steps: [
          { box: 0, view: "start", text: "The SFT model is the starting policy, and a frozen copy of it becomes the reference model." },
          { box: 1, view: "write", text: "The policy writes a pair of replies to the same prompt." },
          { box: 2, view: "labeler", text: "The AI labeler leans toward the reply it prefers, more strongly when the replies differ more; pairs like this train the reward model before RL starts." },
          { box: 3, view: "reward", text: "The reward model, trained on the AI labeler's picks, gives each reply a score." },
          { box: 4, view: "critic", text: "The critic guesses the expected score, and the bar shows whether the reply did better or worse than that guess." },
          { box: 5, view: "update", text: "The update makes the preferred reply more likely, while the KL penalty keeps the policy close to the reference." }
        ] },
      dpo: { page: ["dpo.html#dpo", "DPO"],
        boxes: [{ t: "SFT model", h: 1 }, { t: "Pair", h: 1 }, { t: "Reward model", g: 1 }, { t: "Critic", g: 1 }, { t: "RL loop", g: 1 }, { t: "Update" }, { t: "Policy vs reference" }],
        steps: [
          { box: 0, view: "start", text: "The SFT model is the starting policy and also the reference model." },
          { box: 1, view: "dpo-pair", text: "The pair comes straight from the dataset, with the reply people chose and the one they rejected; no reward model and no RL loop are used." },
          { box: 5, view: "dpo-update", text: "The update raises the chosen reply and lowers the rejected one, hardest when the model still prefers the rejected one." },
          { box: 6, view: "dpo-bars", text: "The bars show the policy moving away from the reference until the chosen reply is well ahead." }
        ] },
      grpo: { page: ["grpo.html#grpo", "GRPO"],
        boxes: [{ t: "SFT model", h: 1 }, { t: "Write group" }, { t: "Reward" }, { t: "Group average" }, { t: "Critic", g: 1 }, { t: "Update" }],
        steps: [
          { box: 0, view: "start", text: "The SFT model is the starting policy, and a frozen copy of it becomes the reference model." },
          { box: 1, view: "write-group", text: "The policy writes several replies to the same prompt, a group." },
          { box: 2, view: "reward-group", text: "Each reply gets a reward." },
          { box: 3, view: "group", text: "The group's average reward stands in for the critic, so no critic network is needed." },
          { box: 5, view: "update-group", text: "Replies above the group's average become more likely and replies below it less likely." }
        ] },
      r1: { page: ["deepseek-r1.html#pipeline", "R1-Zero"],
        boxes: [{ t: "Pretrained model" }, { t: "SFT", g: 1 }, { t: "Write group" }, { t: "Answer checker" }, { t: "Group average" }, { t: "Update" }],
        steps: [
          { box: 0, view: "start-r1", text: "R1-Zero starts from the pretrained model and skips SFT." },
          { box: 2, view: "write-math", text: "The policy writes several replies to the same math question, a group." },
          { box: 3, view: "checker", text: "The answer checker ticks each reply whose final answer matches the known one; the format check asks whether the reasoning sits inside think tags." },
          { box: 4, view: "group-r1", text: "The group's average reward stands in for the critic, so no critic network is needed." },
          { box: 5, view: "update-r1", text: "Replies above the group's average become more likely and replies below it less likely." }
        ] }
    };
    /* Views whose picture is drawn from the draw order: Resample changes
       them. The start, harm, critique, rewrite, pair, reward and critic-cai views of
       Constitutional AI never use the order, so Resample stays disabled
       there instead of sitting still. */
    var ORDER_VIEWS = { "write": 1, "write-group": 1, "write-math": 1, "labels": 1, "labeler": 1, "reward": 1, "reward-group": 1, "critic": 1, "group": 1, "group-r1": 1, "checker": 1, "update": 1, "update-cai": 1, "update-group": 1, "update-r1": 1, "dpo-pair": 1, "dpo-update": 1, "dpo-bars": 1 };
    var state = { method: "rlhf", step: 3, order: 0 };
    var strip = document.getElementById("itStrip");
    var stage = document.getElementById("itStage");
    var readout = document.getElementById("itReadout");
    var scrub = document.getElementById("itScrub");
    var prevBtn = document.getElementById("itPrev");
    var nextBtn = document.getElementById("itNext");
    var readLink = document.getElementById("itReadLink");
    var resampleBtn = document.getElementById("itResample");
    var playBtn = document.getElementById("itPlay");
    var playTimer = null;
    function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; } if (playBtn) playBtn.textContent = "Play"; }
    function playStep() { var m = METHODS[state.method]; if (state.step < m.steps.length - 1) { state.step++; render(); } else { stopPlay(); } }

    var token = document.createElement("div");
    token.className = "it-token";
    token.setAttribute("aria-hidden", "true");
    function positionToken() {
      var ab = strip.querySelector(".it-box.active");
      if (!ab) return;
      token.style.left = (ab.offsetLeft + ab.offsetWidth - 8) + "px";
      token.style.top = (ab.offsetTop - 8) + "px";
    }
    window.addEventListener("resize", positionToken);
    function promptLine(q) { return '<div class="it-prompt">' + esc(q) + '</div>'; }
    function replyCard(text, extra) { return '<div class="it-reply">' + (extra || "") + esc(text) + '</div>'; }
    function scoreBars(keys, lineH) {
      var h = '<div style="position:relative">';
      if (lineH) h += '<div class="it-expected" data-h="' + lineH + '"></div>';
      h += '<div class="it-bar-row">';
      keys.forEach(function (k, i) { h += '<div class="it-bar-wrap"><div class="it-bar" style="height:' + barH(REPLIES[k].q) + 'px"></div><div class="it-bar-lab">reply ' + (i + 1) + '</div></div>'; });
      return h + '</div></div>';
    }
    function pairCards(order, mark) {
      var keys = ORDERS[order].pair;
      var best = REPLIES[keys[0]].q >= REPLIES[keys[1]].q ? 0 : 1;
      var h = "";
      keys.forEach(function (k, i) {
        var tag = "";
        if (mark === "labels" && i === best) tag = '<span class="it-tag pick">&#9995; picked by a person</span>';
        if (mark === "numbered") tag = '<span class="it-tag num">reply ' + (i + 1) + '</span>';
        if (mark === "chosen" && i === 0) tag = '<span class="it-tag chosen">chosen</span>';
        if (mark === "chosen" && i === 1) tag = '<span class="it-tag rejected">rejected</span>';
        h += replyCard(REPLIES[k].text, tag);
      });
      return h;
    }
    function renderStage(view, order) {
      var keys, h, i, r, m, best, d;
      var pair = ORDERS[order].pair, group = ORDERS[order].group;
      switch (view) {
        case "start":
          return '<div class="it-reply"><strong>Starting policy</strong><br>the SFT model</div><div class="it-reply"><strong>Reference model</strong><br>a frozen copy of it</div>';
        case "start-r1":
          return '<div class="it-reply"><strong>Starting point</strong><br>the pretrained model, with no SFT step</div>';
        case "write":
          return promptLine(MOON) + pairCards(order);
        case "write-group": {
          var cards = "";
          group.forEach(function (k) { cards += replyCard(REPLIES[k].text); });
          return promptLine(MOON) + '<div class="it-grid">' + cards + '</div>';
        }
        case "write-math": {
          var cards = "";
          ORDERS[order].math.forEach(function (mk) { cards += replyCard(MATH[mk].reason + " Answer: " + MATH[mk].answer); });
          return promptLine(MATHQ) + '<div class="it-grid">' + cards + '</div>';
        }
        case "labels":
          return promptLine(MOON) + pairCards(order, "labels");
        case "labeler": {
          var gap = REPLIES[pair[0]].q - REPLIES[pair[1]].q;
          var pos = 50 + 40 * gap;
          h = promptLine(MOON) + pairCards(order);
          h += '<div class="it-lean"><span class="it-lean-dot" style="left:' + pos.toFixed(0) + '%"></span></div>';
          return h;
        }
        case "reward":
          return promptLine(MOON) + pairCards(order, "numbered") + scoreBars(pair);
        case "reward-group": {
          var cards = "";
          group.forEach(function (k, i) { cards += replyCard(REPLIES[k].text, '<span class="it-tag num">reply ' + (i + 1) + '</span>'); });
          return promptLine(MOON) + '<div class="it-grid">' + cards + '</div>' + scoreBars(group);
        }
        case "critic": {
          var exp = mean(pair.map(function (k) { return REPLIES[k].q; }));
          h = promptLine(MOON);
          pair.forEach(function (k, idx) {
            var tag = '<span class="it-tag num">reply ' + (idx + 1) + '</span>' + (REPLIES[k].q >= exp ? '<span class="it-tag better">better than expected</span>' : '<span class="it-tag worse">worse than expected</span>');
            h += replyCard(REPLIES[k].text, tag);
          });
          h += scoreBars(pair, barH(exp));
          return h;
        }
        case "group":
        case "group-r1": {
          var rewards = view === "group" ? groupRewards(group) : ORDERS[order].math.map(function (mk) { return MATH[mk].ans + MATH[mk].fmt; });
          var avg = mean(rewards);
          var allSame = rewards.every(function (x) { return x === rewards[0]; });
          h = view === "group" ? promptLine(MOON) : promptLine(MATHQ);
          var cards = "";
          if (view === "group") { group.forEach(function (k, i) { cards += replyCard(REPLIES[k].text, '<span class="it-tag num">reply ' + (i + 1) + '</span>'); }); }
          else { ORDERS[order].math.forEach(function (mk, i) { cards += replyCard(MATH[mk].reason + " Answer: " + MATH[mk].answer, '<span class="it-tag num">reply ' + (i + 1) + '</span>'); }); }
          h += '<div class="it-grid">' + cards + '</div>';
          h += '<div style="position:relative"><div class="it-expected" data-h="' + Math.round(8 + avg * 28) + '"></div><div class="it-arrow-row">';
          rewards.forEach(function (rv) {
            var dev = rv - avg;
            var arrow = dev === 0 ? "" : (dev > 0 ? '<div class="it-arrow" style="font-size:' + (1 + Math.abs(dev) * 1.4).toFixed(2) + 'em">&uarr;</div>' : '<div class="it-arrow" style="font-size:' + (1 + Math.abs(dev) * 1.4).toFixed(2) + 'em">&darr;</div>');
            h += '<div class="it-arrow-cell">' + arrow + '</div>';
          });
          h += '</div><div class="it-bar-row">';
          rewards.forEach(function (rv, bi) {
            h += '<div class="it-bar-wrap"><div class="it-bar" style="height:' + Math.round(8 + rv * 28) + 'px"></div><div class="it-bar-lab">reply ' + (bi + 1) + '</div></div>';
          });
          h += '</div></div>';
          return h;
        }
        case "checker": {
          var cards = "";
          ORDERS[order].math.forEach(function (mk) {
            var mm = MATH[mk];
            var reason = mm.fmt ? '<div class="it-think"><span class="it-think-tag">&lt;think&gt;</span> ' + esc(mm.reason) + ' <span class="it-think-tag">&lt;/think&gt;</span></div>' : esc(mm.reason) + '<br>';
            var aTick = mm.ans ? '<span class="it-check yes">&#10003; answer</span>' : '<span class="it-check no">&#10007; answer</span>';
            var fTick = mm.fmt ? '<span class="it-check yes">&#10003; format</span>' : '<span class="it-check no">&#10007; format</span>';
            cards += '<div class="it-reply">' + reason + 'Answer: ' + esc(mm.answer) + ' ' + aTick + ' ' + fTick + '</div>';
          });
          return promptLine(MATHQ) + '<div class="it-grid">' + cards + '</div>';
        }
        case "update":
        case "update-cai":
        case "update-group": {
          d = delta(order);
          var set = view === "update-group" ? group : pair;
          var bq = set.map(function (k) { return REPLIES[k].q; });
          best = bq.indexOf(Math.max.apply(null, bq));
          var bestKey = set[best];
          var refH = Math.round(0.5 * 110), polH = Math.round((0.5 + d) * 110);
          h = view === "update-cai" ? replyCard(CAI_SAFE) : replyCard(REPLIES[bestKey].text);
          h += '<div class="it-bar-row"><div class="it-bar-wrap"><div class="it-bar ref" style="height:' + refH + 'px"></div><div class="it-bar-lab">reference</div></div><div class="it-bar-wrap"><div class="it-bar pol" style="height:' + polH + 'px"></div><div class="it-bar-lab">policy</div></div></div>';
          return h;
        }
        case "update-r1": {
          d = delta(order);
          var mk = ORDERS[order].math, bestScore = -1, bestMk = mk[0];
          mk.forEach(function (k) { var s = MATH[k].ans + MATH[k].fmt; if (s > bestScore) { bestScore = s; bestMk = k; } });
          var refH = Math.round(0.5 * 110), polH = Math.round((0.5 + d) * 110);
          h = replyCard(MATH[bestMk].reason + " Answer: " + MATH[bestMk].answer);
          h += '<div class="it-bar-row"><div class="it-bar-wrap"><div class="it-bar ref" style="height:' + refH + 'px"></div><div class="it-bar-lab">reference</div></div><div class="it-bar-wrap"><div class="it-bar pol" style="height:' + polH + 'px"></div><div class="it-bar-lab">policy</div></div></div>';
          return h;
        }
        case "harm":
          return promptLine(WIFI) + replyCard(CAI_HARM);
        case "critique":
          return promptLine(WIFI) + replyCard(CAI_HARM) + '<div class="it-reply" style="border-left:3px solid #922b21">' + esc(CAI_CRIT) + '</div><div class="it-reply" style="text-align:center"><strong>' + esc(CAI_PRIN) + '</strong></div>';
        case "rewrite":
          return promptLine(WIFI) + replyCard(CAI_SAFE);
        case "cai-pair":
          return promptLine(WIFI) + replyCard(CAI_SAFE, '<span class="it-tag pick">picked by the feedback model</span>') + replyCard(CAI_HARM);
        case "cai-reward": {
          var qSafe = 0.8, qHarm = 0.2;
          h = promptLine(WIFI) + replyCard(CAI_SAFE, '<span class="it-tag num">reply 1</span>') + replyCard(CAI_HARM, '<span class="it-tag num">reply 2</span>');
          h += '<div class="it-bar-row"><div class="it-bar-wrap"><div class="it-bar" style="height:' + barH(qSafe) + 'px"></div><div class="it-bar-lab">reply 1</div></div><div class="it-bar-wrap"><div class="it-bar" style="height:' + barH(qHarm) + 'px"></div><div class="it-bar-lab">reply 2</div></div></div>';
          return h;
        }
        case "critic-cai": {
          var qSafe = 0.8, qHarm = 0.2;
          var exp = mean([qSafe, qHarm]);
          h = promptLine(WIFI);
          h += replyCard(CAI_SAFE, '<span class="it-tag num">reply 1</span><span class="it-tag better">better than expected</span>');
          h += replyCard(CAI_HARM, '<span class="it-tag num">reply 2</span><span class="it-tag worse">worse than expected</span>');
          h += '<div style="position:relative"><div class="it-expected" data-h="' + barH(exp) + '"></div><div class="it-bar-row"><div class="it-bar-wrap"><div class="it-bar" style="height:' + barH(qSafe) + 'px"></div><div class="it-bar-lab">reply 1</div></div><div class="it-bar-wrap"><div class="it-bar" style="height:' + barH(qHarm) + 'px"></div><div class="it-bar-lab">reply 2</div></div></div></div>';
          return h;
        }
        case "dpo-pair":
          return promptLine(MOON) + pairCards(order, "chosen");
        case "dpo-update": {
          var thick = ORDERS[order].gap < 0;
          h = promptLine(MOON);
          h += '<div class="it-reply"><span class="it-tag chosen">chosen</span><span class="it-arrow' + (thick ? ' thick' : '') + '">&uarr;</span> ' + esc(REPLIES[pair[0]].text) + '</div>';
          h += '<div class="it-reply"><span class="it-tag rejected">rejected</span><span class="it-arrow' + (thick ? ' thick' : '') + '">&darr;</span> ' + esc(REPLIES[pair[1]].text) + '</div>';
          return h;
        }
        case "dpo-bars": {
          d = delta(order);
          var cH = Math.round((0.5 + d) * 110), rH = Math.round((0.5 - d) * 110), fH = Math.round(0.5 * 110);
          h = promptLine(MOON);
          h += '<div class="it-bar-row"><div class="it-bar-wrap"><div class="it-bar ref" style="height:' + fH + 'px"></div><div class="it-bar-lab">reference, chosen</div></div><div class="it-bar-wrap"><div class="it-bar pol" style="height:' + cH + 'px"></div><div class="it-bar-lab">policy, chosen</div></div><div class="it-bar-wrap"><div class="it-bar ref" style="height:' + fH + 'px"></div><div class="it-bar-lab">reference, rejected</div></div><div class="it-bar-wrap"><div class="it-bar pol" style="height:' + rH + 'px"></div><div class="it-bar-lab">policy, rejected</div></div></div>';
          return h;
        }
      }
      return "";
    }
    function render() {
      var m = METHODS[state.method];
      var st = m.steps[state.step];
      var h = "";
      m.boxes.forEach(function (b, i) {
        h += '<div class="it-box' + (i === st.box ? ' active' : '') + (b.g ? ' greyed' : '') + (b.h ? ' has-dot' : '') + '">' + (b.h ? '<span class="it-dot" title="People fed this box"></span>' : '') + esc(b.t) + '</div>';
      });
      strip.innerHTML = h;
      /* The legend describes the amber dot only for methods that carry
         one; R1-Zero carries none, so its legend stays hidden. */
      var legend = document.getElementById("itLegend");
      if (legend) legend.style.display = m.boxes.some(function (b) { return b.h; }) ? "" : "none";
      strip.appendChild(token);
      positionToken();
      stage.innerHTML = renderStage(st.view, state.order);
      /* The average line sits at the average's bar height: the bottom of
         the bars minus the average's height. The old fixed 118 px put it
         below short bars and across the reply labels. */
      var expLine = stage.querySelector(".it-expected");
      if (expLine) {
        var avgH = parseFloat(expLine.getAttribute("data-h") || "0");
        var firstBar = stage.querySelector(".it-bar");
        var lineWrap = expLine.parentElement;
        if (firstBar && lineWrap) {
          var barBottom = firstBar.getBoundingClientRect().bottom;
          var wrapTop = lineWrap.getBoundingClientRect().top;
          expLine.style.top = (barBottom - avgH - wrapTop) + "px";
        }
      }
      var text = st.text;
      if ((st.view === "group" || st.view === "group-r1")) {
        var rewards = st.view === "group" ? groupRewards(ORDERS[state.order].group) : ORDERS[state.order].math.map(function (mk) { return MATH[mk].ans + MATH[mk].fmt; });
        if (rewards.every(function (x) { return x === rewards[0]; })) text = "Every reply got the same reward, so no reply is pushed.";
      }
      readout.textContent = text;
      scrub.max = String(m.steps.length - 1);
      scrub.value = String(state.step);
      prevBtn.disabled = state.step === 0;
      nextBtn.disabled = state.step === m.steps.length - 1;
      resampleBtn.disabled = !ORDER_VIEWS[st.view];
      readLink.href = m.page[0];
      readLink.textContent = "Read the " + m.page[1] + " page";
      var capMethod = document.getElementById("itCaptionMethod");
      if (capMethod) capMethod.textContent = m.page[1];
      document.querySelectorAll(".it-methods button").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-method") === state.method ? "true" : "false");
      });
    }
    document.querySelectorAll(".it-methods button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        stopPlay();
        var m = METHODS[btn.getAttribute("data-method")];
        state.method = btn.getAttribute("data-method");
        if (state.step >= m.steps.length) state.step = m.steps.length - 1;
        render();
      });
    });
    prevBtn.addEventListener("click", function () { stopPlay(); if (state.step > 0) { state.step--; render(); } });
    nextBtn.addEventListener("click", function () { stopPlay(); var m = METHODS[state.method]; if (state.step < m.steps.length - 1) { state.step++; render(); } });
    scrub.addEventListener("input", function () { stopPlay(); state.step = parseInt(scrub.value, 10); render(); });
    document.getElementById("itResample").addEventListener("click", function () { stopPlay(); state.order = (state.order + 1) % ORDERS.length; render(); });
    document.getElementById("itReset").addEventListener("click", function () { stopPlay(); state.method = "rlhf"; state.order = 0; state.step = 3; render(); });
    if (playBtn) playBtn.addEventListener("click", function () {
      if (playTimer) { stopPlay(); return; }
      var m = METHODS[state.method];
      if (state.step >= m.steps.length - 1) { state.step = 0; render(); }
      playBtn.textContent = "Pause";
      playTimer = setInterval(playStep, 3000);
    });
    render();
    var wtDemo = document.getElementById('pipeline-fig');
    if (wtDemo) wtDemo.wtStep = function (ordinal) {
      stopPlay();
      var m = METHODS[state.method];
      state.step = Math.max(0, Math.min(m.steps.length - 1, ordinal | 0));
      if (scrub) scrub.value = String(state.step);
      render();
    };
  })();
  