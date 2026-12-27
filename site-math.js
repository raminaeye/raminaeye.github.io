/* site-math.js: the one math renderer for raminaeye.github.io tutorials (P88).
   Ramin 2026-11-08: "all your equations should be shown in proper latex".
   KaTeX 0.16.11 from jsDelivr (pinned, SRI hashes), loaded in the reader's browser. Renders \( \) inline
   and \[ \] display math anywhere in the page body. eq-line math is written as
   \(\displaystyle ...\) so it stays inline-mode and may wrap after top-level
   relations and operators on a phone. Colours: \htmlClass / \htmlStyle only.
   Tools that write math into the page call siteMath.typeset(el) after each update.
   One writer: the P87/P88 sweep (branch p87-math). Without JS the raw TeX shows. */
(function () {
  'use strict';
  var V = '0.16.11';
  var isLocal = (location.hostname === '127.0.0.1' || location.hostname === 'localhost');
  var LOCAL_BASE = (isLocal && window.__WT_KATEX_BASE) ? String(window.__WT_KATEX_BASE) : '';
  var BASE = LOCAL_BASE || ('https://cdn.jsdelivr.net/npm/katex@' + V + '/dist/');
  var SRI = {
    'katex.min.css': 'sha384-nB0miv6/jRmo5UMMR1wu3Gz6NLsoTkbqJghGIsx//Rlm+ZU03BU6SQNC66uf4l5+',
    'katex.min.js': 'sha384-7zkQWkzuo3B5mTepMUcHkMB5jZaolc2xDwL6VFqjFALcbeS9Ggm/Yr2r3Dy4lfFg',
    'contrib/auto-render.min.js': 'sha384-43gviWU0YVjaDtb/GhzOouOXtZMP/7XUzwPTstBeZFe/+rCMvRwr4yROQP43s0Xk'
  };
  var queue = [];
  var ready = false;

  var OPTS = {
    delimiters: [
      { left: '\\[', right: '\\]', display: true },
      { left: '\\(', right: '\\)', display: false }
    ],
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'option', 'svg'],
    ignoredClasses: ['no-math'],
    throwOnError: false,
    strict: 'ignore',
    trust: function (ctx) {
      return ctx.command === '\\htmlClass' || ctx.command === '\\htmlStyle' ||
             ctx.command === '\\htmlData';
    },
    macros: {
      '\\R': '\\mathbb{R}',
      '\\E': '\\mathbb{E}',
      '\\T': '^{\\mathsf{T}}'
    }
  };

  function render(el) {
    if (!el) return;
    try { window.renderMathInElement(el, OPTS); } catch (e) { /* leave raw TeX */ }
  }

  function typeset(el) {
    if (ready) render(el || document.body); else queue.push(el || document.body);
  }

  window.siteMath = { typeset: typeset, options: OPTS, ready: false, error: null };

  var FALLBACK_BASE = 'https://unpkg.com/katex@0.16.11/dist/';
  var FALLBACK_BASE2 = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/';

  function load(file, cb, onerr) {
    var urls = [BASE + file];
    if (!LOCAL_BASE) {
      urls.push(FALLBACK_BASE + file, FALLBACK_BASE2 + file);
    }
    var idx = 0;
    function tryNext() {
      if (idx >= urls.length) {
        window.siteMath.error = 'KaTeX failed to load: ' + file;
        document.dispatchEvent(new CustomEvent('sitemath:error', { detail: { file: file } }));
        if (onerr) onerr();
        return;
      }
      var url = urls[idx++];
      var s = document.createElement('script');
      s.src = url;
      if (!LOCAL_BASE && idx <= 2 && SRI[file]) {
        s.integrity = SRI[file];
        s.crossOrigin = 'anonymous';
      }
      s.async = false;
      s.onload = cb || null;
      s.onerror = tryNext;
      document.head.appendChild(s);
    }
    tryNext();
  }

  var cssUrls = [BASE + 'katex.min.css'];
  if (!LOCAL_BASE) cssUrls.push(FALLBACK_BASE + 'katex.min.css', FALLBACK_BASE2 + 'katex.min.css');
  (function loadCss(i) {
    if (i >= cssUrls.length) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    if (!LOCAL_BASE && i <= 1 && SRI['katex.min.css']) {
      link.crossOrigin = 'anonymous';
      link.integrity = SRI['katex.min.css'];
    }
    link.href = cssUrls[i];
    link.onerror = function () { loadCss(i + 1); };
    document.head.appendChild(link);
  })(0);

  var contain = document.createElement('style');
  contain.textContent = '.katex{position:relative}';
  document.head.appendChild(contain);

  /* Strict sequential load: NEVER run auto-render before window.katex is defined
     (prevents race where fallback CDN for katex.min.js finishes after auto-render
     and silently leaves raw LaTeX on the page). */
  function startRender() {
    function go() {
      if (typeof window.katex === 'undefined' || typeof window.renderMathInElement !== 'function') return;
      ready = true;
      window.siteMath.ready = true;
      render(document.body);
      var q = queue; queue = [];
      for (var i = 0; i < q.length; i++) if (q[i] !== document.body) render(q[i]);
      document.dispatchEvent(new Event('sitemath:ready'));
      /* Catch-up pass after DOM enhancers (e.g. moved fig-caption-note) settle. */
      setTimeout(function () { render(document.body); }, 350);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
  }
  load('katex.min.js', function () {
    load('contrib/auto-render.min.js', startRender);
  });
})();
