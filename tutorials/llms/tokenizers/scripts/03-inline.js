 block. Every figure uses these helpers;
     no figure hand-rolls its own reveal, packet, controller, or plotter. No animateMotion
     anywhere. No indefinite animation. -->
<script>
(function () {
  'use strict';
  var DC = window.DC || (window.DC = {});

  /* Reduced motion (F-474): all motion off, settled frame shown. */
  DC.reducedMotion = function () {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  DC.onReducedMotionChange = function (cb) {
    var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.addEventListener) mq.addEventListener('change', cb);
    else if (mq.addListener) mq.addListener(cb);
  };

  /* Registry of live loops and timers per figure root, for the off-screen pause (F-491). */
  var registry = new Map();
  function entryFor(root) {
    if (!registry.has(root)) registry.set(root, { rafIds: new Set(), timers: new Set() });
    return registry.get(root);
  }
  DC.registerRaf = function (root, id) { entryFor(root).rafIds.add(id); };
  DC.unregisterRaf = function (root, id) { entryFor(root).rafIds.delete(id); };
  DC.registerTimer = function (root, id) { entryFor(root).timers.add(id); };
  DC.unregisterTimer = function (root, id) { entryFor(root).timers.delete(id); };
  DC.pauseFigure = function (root) {
    var e = registry.get(root);
    if (!e) return;
    e.rafIds.forEach(function (id) { cancelAnimationFrame(id); });
    e.rafIds.clear();
    e.timers.forEach(function (id) { clearTimeout(id); });
    e.timers.clear();
  };

  /* Reveal (F-464, F-490): observer at 0.15 visibility toggles is-visible on .dc-fig.
     It never disconnects after the first reveal: leaving the viewport removes the class
     and pauses rAF loops and playback timers (F-491); returning restores it.
     onChange(visible) is called on every toggle. When motion is allowed, the figure is
     armed (.dc-arm) before its first reveal so nodes enter with the stagger (F-465);
     under reduced motion the figure is never armed and the settled frame shows. */
  DC.reveal = function (root, onChange) {
    if (DC.reducedMotion()) {
      root.classList.add('is-visible');
      if (onChange) onChange(true);
      return null;
    }
    root.classList.add('dc-arm');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        root.classList.toggle('is-visible', entry.isIntersecting);
        if (!entry.isIntersecting) DC.pauseFigure(root);
        if (onChange) onChange(entry.isIntersecting);
      });
    }, { threshold: 0.15 });
    io.observe(root);
    return io;
  };

  /* Stagger helper (F-465): nodes enter one after another, about 120ms apart over
     about 480ms each. Call after the figure is revealed; the CSS transition does the work.
     Entrance never stands in for a step hold. */
  DC.stagger = function (nodes, stepMs) {
    var gap = (typeof stepMs === 'number') ? stepMs : 120;
    nodes.forEach(function (n, i) { n.style.transitionDelay = (i * gap) + 'ms'; });
  };

  /* Smoothstep easing (F-486). */
  DC.smoothstep = function (t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };

  /* Packet (F-505, F-486): a plain circle with a fixed start position, moved by
     getPointAtLength with smoothstep easing over about 1400ms per run, pausing
     off-screen (F-491). Reduced motion means no motion: the packet sits at its fixed
     start (F-474). No animateMotion. Returns a handle with cancel().
     packet: the <circle> element. path: the <path> element to travel.
     opts: { duration (default 1400), from (0 to 1, default 0), to (0 to 1, default 1),
             root (figure root for off-screen pause), onDone }. */
  DC.animatePacket = function (packet, path, opts) {
    opts = opts || {};
    var duration = opts.duration || 1400;
    var from = (typeof opts.from === 'number') ? opts.from : 0;
    var to = (typeof opts.to === 'number') ? opts.to : 1;
    var root = opts.root || packet.ownerSVGElement;
    var total = path.getTotalLength();
    var startLen = from * total;
    var endLen = to * total;
    function place(len) {
      var pt = path.getPointAtLength(len);
      packet.setAttribute('cx', pt.x);
      packet.setAttribute('cy', pt.y);
    }
    place(startLen);
    if (DC.reducedMotion()) return { cancel: function () {} };
    var start = null;
    var rafId = null;
    var cancelled = false;
    function frame(ts) {
      if (cancelled) return;
      if (start === null) start = ts;
      var t = DC.smoothstep((ts - start) / duration);
      place(startLen + (endLen - startLen) * t);
      if (t < 1) {
        rafId = requestAnimationFrame(frame);
        DC.registerRaf(root, rafId);
      } else if (opts.onDone) {
        opts.onDone();
      }
    }
    rafId = requestAnimationFrame(frame);
    DC.registerRaf(root, rafId);
    return {
      cancel: function () {
        cancelled = true;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          DC.unregisterRaf(root, rafId);
        }
      }
    };
  };

  /* Remaining-dwell timer (F-479): resuming a pause continues from the exact
     millisecond paused, with the 120ms minimum remaining floor kept. */
  DC.DwellTimer = function () {
    this.remaining = 0;
    this.timerId = null;
    this.startedAt = 0;
    this.callback = null;
    this.root = null;
  };
  DC.DwellTimer.prototype.start = function (dwellMs, callback, root) {
    this.clear();
    this.remaining = dwellMs;
    this.callback = callback;
    this.root = root || null;
    this.startedAt = Date.now();
    var self = this;
    this.timerId = setTimeout(function () { self.timerId = null; self.remaining = 0; callback(); }, dwellMs);
    if (this.root) DC.registerTimer(this.root, this.timerId);
  };
  DC.DwellTimer.prototype.pause = function () {
    if (this.timerId === null) return this.remaining;
    clearTimeout(this.timerId);
    if (this.root) DC.unregisterTimer(this.root, this.timerId);
    this.timerId = null;
    this.remaining = Math.max(120, this.remaining - (Date.now() - this.startedAt));
    return this.remaining;
  };
  DC.DwellTimer.prototype.resume = function () {
    if (this.timerId !== null || this.remaining <= 0 || !this.callback) return;
    var self = this;
    this.startedAt = Date.now();
    this.timerId = setTimeout(function () { self.timerId = null; self.remaining = 0; self.callback(); }, this.remaining);
    if (this.root) DC.registerTimer(this.root, this.timerId);
  };
  DC.DwellTimer.prototype.clear = function () {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      if (this.root) DC.unregisterTimer(this.root, this.timerId);
      this.timerId = null;
    }
    this.remaining = 0;
  };

  /* Controller (F-469, F-490, F-479): one controller per stepped figure, binding both
     paired SVGs. Prev/Next stop at the ends and disable there. Play/Pause uses the live class dwell (3000ms).
     The Play button label flips Play/Pause in sync with aria-pressed (R1-I2). One
     synced explanation panel per step. Active node stroke #1f6aa5 width 3.
     aria-pressed kept in sync. Rest step is step 1.
     Off-screen (F-491, R1-I3/I4): suspend() pauses the dwell timer from the exact
     millisecond (F-479) without clearing the Play state; resume() continues from
     that millisecond. The figure wires suspend/resume to DC.reveal's onChange.
     root: the figure widget element. It must contain:
       .dc-prev, .dc-next, .dc-play buttons; .dc-step-panel elements (one per step,
       in order); nodes with [data-dc-step] (one per step, in either SVG).
     opts: { steps (number of steps), dwellMs (default 3000), onStep (fn(i)) }.
     Steps are 0-based inside; the rest step is 0. Returns { goTo, play, pause,
     suspend, resume, isSuspended, step }. */
  DC.controller = function (root, opts) {
    opts = opts || {};
    var steps = opts.steps;
    var dwellMs = opts.dwellMs || 3000;
    var panels = Array.prototype.slice.call(root.querySelectorAll('.dc-step-panel'));
    var nodes = Array.prototype.slice.call(root.querySelectorAll('[data-dc-step]'));
    var reveals = Array.prototype.slice.call(root.querySelectorAll('[data-dc-reveal]'));
    var prevBtn = root.querySelector('.dc-prev');
    var nextBtn = root.querySelector('.dc-next');
    var playBtn = root.querySelector('.dc-play');
    var timer = new DC.DwellTimer();
    var current = 0;
    var playing = false;
    var suspended = false;

    function setPlayLabel(label, pressed) {
      if (!playBtn) return;
      playBtn.textContent = label;
      playBtn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    }

    function showStep(i) {
      current = Math.max(0, Math.min(steps - 1, i));
      /* Round 6: at the final step the button says Replay, like Figure 7,
         and clicking it replays from step 1. Stepping back restores Play. */
      if (!playing) setPlayLabel(steps > 1 && current >= steps - 1 ? 'Replay' : 'Play', false);
      if (prevBtn) prevBtn.disabled = current === 0;
      if (nextBtn) nextBtn.disabled = current === steps - 1;
      panels.forEach(function (p, j) { p.classList.toggle('dc-panel-visible', j === current); });
      nodes.forEach(function (n) {
        var step = parseInt(n.getAttribute('data-dc-step'), 10);
        var active = step === current;
        n.classList.toggle('dc-node-active', active);
        /* Fixwave 3: not-yet-reached stages keep a readable title over
           ghost contents at every width, so the stepper reveals them.
           The entrance stagger delay is cleared so a step reveal starts
           at once instead of waiting out the entrance queue. */
        n.style.transitionDelay = '0ms';
        n.classList.toggle('dc-node-dim', step > current);
        if (n.getAttribute('role') === 'button') n.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      reveals.forEach(function (n) {
        n.classList.toggle('dc-node-dim', parseInt(n.getAttribute('data-dc-reveal'), 10) > current);
      });
      if (opts.onStep) opts.onStep(current);
    }
    function schedule() {
      timer.start(dwellMs, function () {
        if (current >= steps - 1) { playing = false; setPlayLabel('Replay', false); return; }
        showStep(current + 1);
        if (current >= steps - 1) { playing = false; setPlayLabel('Replay', false); return; }
        if (playing) schedule();
      }, root);
    }
    function resumeTimer() {
      playing = true;
      setPlayLabel('Pause', true);
      timer.resume();
      if (timer.remaining <= 0) schedule();
    }
    function play() {
      if (playing) return;
      /* Replay: from the final step, start again at step 1 and play through.
         Any paused dwell left over from stepping to the end is discarded. */
      var replaying = steps > 1 && current >= steps - 1;
      if (replaying) { timer.clear(); showStep(0); }
      playing = true;
      suspended = false;
      setPlayLabel('Pause', true);
      if (DC.reducedMotion()) { if (!replaying && current < steps - 1) showStep(current + 1); playing = false; setPlayLabel(steps > 1 && current >= steps - 1 ? 'Replay' : 'Play', false); return; }
      schedule();
    }
    function pause() {
      if (!playing) return;
      playing = false;
      suspended = false;
      timer.pause();
      setPlayLabel(steps > 1 && current >= steps - 1 ? 'Replay' : 'Play', false);
    }
    function suspend() {
      if (!playing || suspended) return;
      suspended = true;
      timer.pause();
    }
    function resume() {
      if (!playing || !suspended) return;
      suspended = false;
      setPlayLabel('Pause', true);
      timer.resume();
      if (timer.remaining <= 0) schedule();
    }
    if (prevBtn) prevBtn.addEventListener('click', function () { pause(); showStep(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { pause(); showStep(current + 1); });
    if (playBtn) playBtn.addEventListener('click', function () {
      if (playing) pause();
      else if (steps > 1 && current >= steps - 1) play();
      else if (suspended) resume();
      else if (timer.remaining > 0) resumeTimer();
      else play();
    });
    nodes.forEach(function (n) {
      n.addEventListener('click', function () {
        pause();
        showStep(parseInt(n.getAttribute('data-dc-step'), 10));
      });
    });
    showStep(0);
    return {
      goTo: function (i) { pause(); showStep(i); },
      play: play,
      pause: pause,
      suspend: suspend,
      resume: resume,
      isSuspended: function () { return suspended; },
      step: function () { return current; }
    };
  };

  /* Plotter (F-481, F-486): deterministic mapX/mapY. Given an axis config (log or
     linear, min/max, pixel range) return mapping functions. Values are clamped to
     the axis range, never hardcoded pixel guesses.
     cfg: { x: { type: 'log'|'linear', min, max, px0, px1 },
            y: { type: 'log'|'linear', min, max, px0, px1 } }.
     Returns { mapX(v), mapY(v), clamp(v, lo, hi) }. */
  DC.plotter = function (cfg) {
    function makeMapper(axis) {
      var span = axis.px1 - axis.px0;
      var logMin = Math.log(axis.min);
      var logMax = Math.log(axis.max);
      return function (v) {
        var c = Math.max(axis.min, Math.min(axis.max, v));
        if (axis.type === 'log') {
          return axis.px0 + ((Math.log(c) - logMin) / (logMax - logMin)) * span;
        }
        return axis.px0 + ((c - axis.min) / (axis.max - axis.min)) * span;
      };
    }
    return {
      mapX: makeMapper(cfg.x),
      mapY: makeMapper(cfg.y),
      clamp: function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    };
  };

  /* Keyboard activation (F-474): Enter/Space on nodes with role=button and tabindex=0.
     Dispatches a click event: SVG elements have no .click() method (typeof g.click
     is "undefined" in Chromium), so calling .click() throws and does nothing (R1-I1).
     A dispatched click event runs the node's own click listener, on SVG and HTML
     elements alike.
     Arrow keys, Home, and End on sliders move one snap point at a time (or jump to the
     first/last snap point). Call once per figure root.
     DC.bindKeys(root): Enter/Space activation for [role=button][tabindex="0"].
     DC.bindSliderKeyboard(slider, snapValues): Left/Right move one snap point, Home/End
     jump to the first/last snap point. snapValues is the ordered list of slider values. */
  DC.bindKeys = function (root) {
    root.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || t.getAttribute('role') !== 'button') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      }
    });
  };
  DC.bindSliderKeyboard = function (slider, snapValues) {
    slider.addEventListener('keydown', function (e) {
      var cur = parseFloat(slider.value);
      var idx = snapValues.indexOf(cur);
      if (idx === -1) {
        idx = 0;
        for (var i = 0; i < snapValues.length; i++) {
          if (snapValues[i] <= cur) idx = i; else break;
        }
      }
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = snapValues[Math.min(idx + 1, snapValues.length - 1)];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = snapValues[Math.max(idx - 1, 0)];
      else if (e.key === 'Home') next = snapValues[0];
      else if (e.key === 'End') next = snapValues[snapValues.length - 1];
      else return;
      e.preventDefault();
      slider.value = String(next);
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      slider.dispatchEvent(new Event('change', { bubbles: true }));
    });
  };
})();
