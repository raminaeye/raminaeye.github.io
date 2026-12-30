
    (function () {
        var stageTitles = [
            "Check for a conflict (step 1 of 4)",
            "Find the conflicting parts (step 2 of 4)",
            "Subtract them (step 3 of 4)",
            "Add what is left (step 4 of 4)"
        ];
        var stageDescs = [
            "The dot product is negative, so the gradients conflict. The plain sum keeps the conflicting parts; when one gradient is much longer, a step along the sum can raise the other task's loss.",
            "Each conflicting part is the projection of one gradient onto the other. Only these parts are removed.",
            "Each projected arrow sits at a right angle to the other task's original gradient.",
            "<var>d</var> points close to the plain sum&#8217;s direction but conflicts with neither task, so a small step against it lowers both losses, whatever the gradient lengths."
        ];
        var beat = 1;
        function show(el, on) { el.classList.toggle("dim-layer", !on); }
        /* A layer whose beat has not come yet is not drawn at all, so no beat
           shows a result before the beat that computes it. */
        function hideUntil(el, b, first) { el.classList.toggle("future-layer", b < first); }
        /* Walkthrough standard: equation-card sync map (indexed by beat 1..4). */
        var EQMAP = [
            { lines: [1], terms: ['cond'] },
            { lines: [0], terms: ['sub'] },
            { lines: [0], terms: ['gi', 'sub', 'gipc'] },
            { lines: [2], terms: ['d'] }
        ];
                function syncEq(cardId, lines, terms){
              var card = document.getElementById(cardId);
              if(!card) return;
              lines = lines || []; terms = terms || [];
              var stepped = lines.length > 0;
              card.classList.toggle('eq-stepped', stepped);
              var ls = card.querySelectorAll('.eq-line');
              for(var i = 0; i < ls.length; i++)
                ls[i].classList.toggle('eq-active', !stepped || lines.indexOf(i) >= 0);
              var ws = card.querySelectorAll('.eq-why');
              for(var i = 0; i < ws.length; i++){
                var ln = parseInt(ws[i].getAttribute('data-eqline'), 10);
                ws[i].classList.toggle('eq-active', stepped && lines.indexOf(ln) >= 0);
              }
              /* Height split: only the active step's equation dropdowns
                 stand in the card, heads included. A dropdown the reader
                 or the marker opens stays visible through eq-open. */
              var drops = card.querySelectorAll('.eq-drop');
              for(var d = 0; d < drops.length; d++){
                var on = !stepped;
                var tagged = drops[d].querySelectorAll('[data-eqline]');
                for(var t = 0; t < tagged.length; t++)
                  if(lines.indexOf(parseInt(tagged[t].getAttribute('data-eqline'), 10)) >= 0) on = true;
                drops[d].classList.toggle('eq-step-on', on);
              }
              var items = card.querySelectorAll('.eq-item');
              for(var i = 0; i < items.length; i++){
                var show = !stepped;
                if(stepped){
                  var dt = items[i].getAttribute('data-terms');
                  var dl = items[i].getAttribute('data-lines');
                  if(dt){
                    var itemTerms = dt.split(',');
                    show = terms.some(function(t){ return itemTerms.indexOf(t) >= 0; });
                  } else if(dl){
                    var itemLines = dl.split(',').map(function(x){ return parseInt(x, 10); });
                    show = lines.some(function(l){ return itemLines.indexOf(l) >= 0; });
                  } else { show = true; }
                }
                items[i].classList.toggle('eq-active', show);
              }
              var ts = card.querySelectorAll('.eqt');
              for(var j = 0; j < ts.length; j++)
                ts[j].classList.toggle('eqt-active',
                  terms.indexOf(ts[j].getAttribute('data-k')) >= 0);
            }
        function setBeat(b) {
            beat = b;
            show(document.getElementById("sum0G"), b === 1);
            show(document.getElementById("conflictG"), b === 1);
            show(document.getElementById("shadowG"), b >= 2);
            show(document.getElementById("cutG"), b >= 3);
            show(document.getElementById("dG"), b === 4);
            /* One focal cue per beat: the newly introduced layer glows,
               so the eye lands on exactly what changed. */
            document.getElementById("sum0G").classList.toggle("fresh", b === 1);
            document.getElementById("shadowG").classList.toggle("fresh", b === 2);
            document.getElementById("cutG").classList.toggle("fresh", b === 3);
            document.getElementById("dG").classList.toggle("fresh", b === 4);
            show(document.getElementById("lbl-g1"), b <= 2);
            show(document.getElementById("lbl-g2"), b <= 2);
            show(document.getElementById("lbl-g1c"), b >= 3);
            show(document.getElementById("lbl-g2c"), b >= 3);
            show(document.getElementById("lbl-sum"), b === 1);
            show(document.getElementById("lbl-d"), b === 4);
            show(document.getElementById("lbl-f1"), b === 2);
            show(document.getElementById("lbl-f2"), b === 2);
            document.getElementById("lbl-f1").classList.toggle("future-layer", b !== 2);
            document.getElementById("lbl-f2").classList.toggle("future-layer", b !== 2);
            hideUntil(document.getElementById("shadowG"), b, 2);
            hideUntil(document.getElementById("cutG"), b, 3);
            hideUntil(document.getElementById("dG"), b, 4);
            hideUntil(document.getElementById("lbl-g1c"), b, 3);
            hideUntil(document.getElementById("lbl-g2c"), b, 3);
            hideUntil(document.getElementById("lbl-d"), b, 4);
            var g1 = document.getElementById("arrG1"), g2 = document.getElementById("arrG2");
            g1.classList.toggle("orig-faded", b >= 3);
            g2.classList.toggle("orig-faded", b >= 3);
            /* At step 4 the faded naive sum is only a reference line, and its
               head would sit under the gold d, so the head is dropped. */
            document.querySelector("#sum0G line").setAttribute("marker-end", b === 4 ? "none" : "url(#ah-s)");
            document.getElementById("stageTitle").textContent = stageTitles[b - 1];
            document.getElementById("stageDesc").innerHTML = stageDescs[b - 1];
            var btns = document.querySelectorAll("#pcgradStepper .step-btn[data-beat]");
            for (var i = 0; i < btns.length; i++) {
                btns[i].classList.toggle("active", parseInt(btns[i].getAttribute("data-beat"), 10) === b);
            }
            syncEq("pcgradStepperEq", EQMAP[b - 1].lines, EQMAP[b - 1].terms);
            var pv = document.getElementById("beatPrev");
            pv.disabled = (b === 1);
            pv.style.opacity = (b === 1) ? "0.35" : "";
            var nx = document.getElementById("beatNext");
            nx.disabled = (b === 4);
            nx.style.opacity = (b === 4) ? "0.35" : "";
        }
        var btns = document.querySelectorAll("#pcgradStepper .step-btn[data-beat]");
        for (var i = 0; i < btns.length; i++) {
            btns[i].addEventListener("click", function () {
                setBeat(parseInt(this.getAttribute("data-beat"), 10));
            });
        }
        document.getElementById("beatNext").addEventListener("click", function () {
            if (beat < 4) setBeat(beat + 1);
        });
        document.getElementById("beatPrev").addEventListener("click", function () {
            if (beat > 1) setBeat(beat - 1);
        });
        document.getElementById("beatReset").addEventListener("click", function () {
            setBeat(1);
        });
        /* Reserve the tallest beat's title and text height at the current width,
           so the equation card never moves when the beat changes (R7-10). */
        function reserveStage() {
            var st = document.querySelector("#pcgradStepper .step-stage");
            var t = document.getElementById("stageTitle"), d = document.getElementById("stageDesc");
            var keepT = t.textContent, keepD = d.innerHTML, mx = 0;
            st.style.minHeight = "";
            for (var k = 0; k < 4; k++) {
                t.textContent = stageTitles[k]; d.innerHTML = stageDescs[k];
                mx = Math.max(mx, st.offsetHeight);
            }
            t.textContent = keepT; d.innerHTML = keepD;
            st.style.minHeight = mx + "px";
        }
        setBeat(1);
        var wtDemo = document.getElementById("pcgradStepper");
        if (wtDemo) wtDemo.wtStep = function (ordinal) {
            setBeat(Math.max(1, Math.min(4, (ordinal | 0) + 1)));
        };
        document.addEventListener("DOMContentLoaded", function () { setBeat(beat); reserveStage(); });
        reserveStage();
        window.addEventListener("resize", reserveStage);
    })();
    