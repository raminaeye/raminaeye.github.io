
    /* Phone (the one-column stack at 760 px and below): the eq-card already
       shows last, under the step text; it is also moved to be the demo's last
       child there, so the DOM order matches the walkthrough order. Wider
       screens keep it in the side column. */
    (function () {
        var demo = document.getElementById('pcgradStepper'), eq = document.getElementById('pcgradStepperEq');
        if (!demo || !eq || !window.matchMedia) return;
        var side = demo.querySelector('.stepper-side'), mq = window.matchMedia('(max-width: 760px)');
        function place() {
            if (mq.matches) { if (eq.parentNode !== demo) demo.appendChild(eq); }
            else if (side && eq.parentNode !== side) side.appendChild(eq);
        }
        place();
        if (mq.addEventListener) mq.addEventListener('change', place); else if (mq.addListener) mq.addListener(place);
    })();
    