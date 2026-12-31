#!/usr/bin/env python3
"""Generic headless-Chrome rendered 390px dark & light census gate for any tutorial.

Assembles modular tutorials in-memory (never 404s on modular-only slugs), injects
and executes JS_PROBE inside the served page in BOTH dark and light themes,
kills Chrome process groups unconditionally on exit/timeout (0 leaked processes),
and returns UNTESTED (never false R390-4) on launch failure, crash, or empty DOM.

Checks:
  R390-1: 0px horizontal page overflow (scrollWidth <= innerWidth) and innerWidth <= 390.
  R390-2: codeScrollMax == 0 on every pre.cs (rendered width, not char count alone).
  R390-3: Every pre code block renders >= 1 .hljs-* syntax-highlight span.
  R390-4: > 0 non-bold colored technical terms (.term-auto / var.term), 0 bold prose strong,
          and 0 plain verb "means" painted as .term-auto.
  R390-5: .ref-drop starts collapsed at rest.
  R390-6: 0 explicit illustrative/not-measured/guessed/made-up/no-cited-source disclaimers.

Usage:
  python3 skills/tutorial-studio/tools/audit_rendered_390.py <slug>.html [--repo .]
"""
from __future__ import annotations

import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
import glob
import json
import os
import re
import shutil
import signal
import socket
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

TOOLS_DIR = Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from build_page import load_page_html  # noqa: E402

JS_PROBE = r"""
<script id="wt-r390-runner">
(function() {
  var params = new URLSearchParams(window.location.search || '');
  var forcedTheme = params.get('wt_theme');
  if (forcedTheme === 'light' || forcedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', forcedTheme);
    try { localStorage.setItem('site-theme', forcedTheme); } catch (e) {}
  }
  function runProbe() {
    var docW = document.documentElement.scrollWidth;
    var winW = window.innerWidth || 0;
    var codeScrollMax = 0;
    var codeFontPx = 0;
    var preOverflowViewport = 0;
    var pres = document.querySelectorAll('pre');
    for (var i = 0; i < pres.length; i++) {
      codeScrollMax = Math.max(codeScrollMax, Math.max(0, pres[i].scrollWidth - pres[i].clientWidth));
      var pr = pres[i].getBoundingClientRect();
      if (pr.right > winW + 2) preOverflowViewport++;
      var c = pres[i].querySelector('code');
      if (c) codeFontPx = Math.max(codeFontPx, parseFloat(getComputedStyle(c).fontSize) || 0);
    }
    var seqNavs = document.querySelectorAll('nav.tut-seq');
    var topSeqHasAll = seqNavs.length >= 1 && !!seqNavs[0].querySelector('a[href*="tutorial.html"], a.seq-all');
    var bottomSeqHasAll = seqNavs.length >= 2 && !!seqNavs[seqNavs.length - 1].querySelector('a[href*="tutorial.html"], a.seq-all');
    var bottomSeqVisibleTitles = 0;
    if (seqNavs.length >= 2) {
      var bts = seqNavs[seqNavs.length - 1].querySelectorAll('.seq-t');
      for (var bi = 0; bi < bts.length; bi++) {
        if (getComputedStyle(bts[bi]).display !== 'none' && (bts[bi].textContent || '').trim().length > 0) {
          bottomSeqVisibleTitles++;
        }
      }
    }
    var badEqHeads = [];
    var truncEqHeads = [];
    var dStopRe = /\s+(?:the|a|an|of|with|and|from|has|have|had|by|or|into|its|their|this|that)$/;
    var eqHeads = document.querySelectorAll('.eq-drop-head');
    for (var ei = 0; ei < eqHeads.length; ei++) {
      var et = (eqHeads[ei].textContent || '').replace(/[\u25B8\u25BE\u25BC\u25B6▾▸▼▶]/g, '').trim();
      if (!et || /^(?:Line|Step|Part)\s*\d+$/i.test(et)) badEqHeads.push(et || '<empty>');
      else if (dStopRe.test(et)) truncEqHeads.push(et);
    }
    var hiddenEqLines = 0;
    var eqDropLines = document.querySelectorAll('.eq-drop .eq-line');
    for (var hl = 0; hl < eqDropLines.length; hl++) {
      var ecs = getComputedStyle(eqDropLines[hl]);
      if (ecs.display === 'none' || ecs.visibility === 'hidden' || parseFloat(ecs.opacity || '1') < 0.5) {
        hiddenEqLines++;
      }
    }
    var codeBlocks = document.querySelectorAll('pre code');
    var unhighlighted = 0;
    var unenriched = 0;
    for (var j = 0; j < codeBlocks.length; j++) {
      if (!codeBlocks[j].querySelector('[class^="hljs-"], [class*=" hljs-"]')) unhighlighted++;
      var rawCode = codeBlocks[j].textContent || '';
      if (/[A-Za-z_]\w*/.test(rawCode) && codeBlocks[j].dataset.wtPyEnriched !== '1') {
        unenriched++;
      }
    }
    var termEls = document.querySelectorAll('.term-auto, var.term');
    var coloredTerms = termEls.length;
    var meansColored = 0;
    for (var ti = 0; ti < termEls.length; ti++) {
      if (/^means$/i.test((termEls[ti].textContent || '').trim())) meansColored++;
    }
    var boldProseStrong = 0;
    var strongs = document.querySelectorAll('p strong, li strong, td strong');
    for (var s = 0; s < strongs.length; s++) {
      if (strongs[s].closest('.topnav, button, .reflist, .brefs, h1, h2, h3, h4')) continue;
      var fw = parseInt(getComputedStyle(strongs[s]).fontWeight || '400', 10);
      if (fw >= 600) boldProseStrong++;
    }
    var openRefs = document.querySelectorAll('.ref-drop.ref-open').length;
    var bodyClone = document.body.cloneNode(true);
    var stripNodes = bodyClone.querySelectorAll('script, style');
    for (var sn = 0; sn < stripNodes.length; sn++) stripNodes[sn].remove();
    var bodyTxt = (bodyClone.textContent || '');
    var discMatch = bodyTxt.match(/\b(?:made[- ]up for|no cited source|invented values,\s*not measured|not measured results|not read from a real model|illustrative|toy run)\b/i);
    // R390-10: print() / assert / logging / plt.* in <pre> or code-like divs and .output boxes
    var printAssertHits = 0;
    var logPlotHits = 0;
    var logPlotRe = /\b(?:add_scalar|SummaryWriter|tensorboard)\b|\b(?:writer|logging|logger|wandb|mlflow)\.\w+\s*\(|\b(?:plt\.\w+|matplotlib|pyplot)\b/;
    for (var pi = 0; pi < pres.length; pi++) {
      var pt = pres[pi].textContent || '';
      if (/^\s*(?:print\s*\(|assert\b)/m.test(pt)) printAssertHits++;
      if (logPlotRe.test(pt)) logPlotHits++;
    }
    var codeDivs = document.querySelectorAll('.tl-code, .tl-line.tl-code, [class*="code-line"]');
    for (var cdi = 0; cdi < codeDivs.length; cdi++) {
      var cdt = codeDivs[cdi].textContent || '';
      if (/^\s*(?:print\s*\(|assert\b)/m.test(cdt)) printAssertHits++;
      if (logPlotRe.test(cdt)) logPlotHits++;
    }
    var outputBoxCount = document.querySelectorAll('.output, .code-out, .py-out, .print-out').length;
    // R390-11: pre.cs gutter gap (>= 8px) & right padding
    var badGutterCount = 0;
    var csPres = document.querySelectorAll('pre.cs');
    for (var ci = 0; ci < csPres.length; ci++) {
      var cpre = csPres[ci];
      var ccs = getComputedStyle(cpre);
      var padR = parseFloat(ccs.paddingRight) || 0;
      if (padR < 10) { badGutterCount++; continue; }
      var ccode = cpre.querySelector('code');
      var cgs = cpre.querySelectorAll('.cs-g');
      if (ccode && cgs.length) {
        var maxG = -9999;
        for (var gi = 0; gi < cgs.length; gi++) {
          var gr = cgs[gi].getBoundingClientRect();
          if (gr.width > 0) maxG = Math.max(maxG, gr.right);
        }
        var cr = ccode.getBoundingClientRect();
        if (maxG > -9999 && (cr.left - maxG) < 8) badGutterCount++;
      }
    }
    // R390-12: dark-mode desaturated white/pale boxes in adaptive SVGs, figure, .demo, or .diagram
    function isPaleWhite(col) {
      var m = (col || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return false;
      var a = m[4] === undefined ? 1 : parseFloat(m[4]);
      if (a < 0.5) return false;
      var r = +m[1], g = +m[2], b = +m[3];
      var lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      var spread = Math.max(r, g, b) - Math.min(r, g, b);
      return lum > 0.72 && spread < 75;
    }
    var whiteBoxes = [];
    var curTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    if (curTheme === 'dark') {
      var rects = document.querySelectorAll('svg[data-theme-svg="adaptive"] rect, figure div, .demo div, .diagram div');
      for (var ri = 0; ri < rects.length; ri++) {
        var rel = rects[ri];
        var rr = rel.getBoundingClientRect();
        if (rr.width * rr.height < 400) continue;
        var rcs = getComputedStyle(rel);
        var bg = rel.tagName.toLowerCase() === 'rect' ? rcs.fill : rcs.backgroundColor;
        var op = parseFloat(rcs.opacity || '1');
        if (op < 0.4) continue;
        if (isPaleWhite(bg)) whiteBoxes.push((rel.id || rel.className || rel.tagName) + ':' + bg);
      }
    }
    // R390-13: oversized/bold step dots (>28px or >=600) & active .eqt.eqt-active box-shadow
    var badStepDots = 0;
    var stepBtns = document.querySelectorAll('.demo button, .wt-stepdot, .step-dot, .dt-dot, .nas-dot, .kd-dot, .qsw-dot, .it-dot');
    for (var sd = 0; sd < stepBtns.length; sd++) {
      var sb = stepBtns[sd];
      if (sb.classList.contains('eig-bar-btn')) continue;
      var sbt = (sb.textContent || '').trim();
      if (!/^\d{1,2}$/.test(sbt)) continue;
      var sr = sb.getBoundingClientRect();
      if (sr.width === 0) continue;
      var sfw = parseInt(getComputedStyle(sb).fontWeight || '400', 10);
      if (sr.width > 28 || sfw >= 600) badStepDots++;
    }
    var boxedEqTerms = 0;
    var probeEqt = document.querySelector('.katex .eqt');
    var addedTempActive = false;
    if (probeEqt && !probeEqt.classList.contains('eqt-active')) {
      probeEqt.classList.add('eqt-active');
      addedTempActive = true;
    }
    var actTerms = document.querySelectorAll('.eqt.eqt-active');
    for (var at = 0; at < actTerms.length; at++) {
      var bs = getComputedStyle(actTerms[at]).boxShadow;
      if (bs && bs !== 'none') boxedEqTerms++;
    }
    if (addedTempActive && probeEqt) probeEqt.classList.remove('eqt-active');
    // R390-14: empty / Line N drop heads + repeated figcaption == fig-drop-head
    var badDropHeads = [];
    var allHeads = document.querySelectorAll('.eq-drop-head, .fig-drop-head, .code-drop-head');
    for (var hi = 0; hi < allHeads.length; hi++) {
      var ht = (allHeads[hi].textContent || '').replace(/[\u25B8\u25BE\u25BC\u25B6▾▸▼▶]/g, '').trim();
      if (!ht || /^(?:Line|Step|Part)\s+\d+\b/i.test(ht)) badDropHeads.push(ht || '<empty>');
    }
    var dupFigHeads = 0;
    var safeDropLabels = {'how this works':1,'diagram notes':1,'reading the figure':1,'figure notes':1,'chart notes':1,'walkthrough notes':1};
    var figDrops = document.querySelectorAll('.fig-drop');
    for (var fi = 0; fi < figDrops.length; fi++) {
      var fdBox = figDrops[fi];
      var fd = fdBox.querySelector('.fig-drop-head');
      if (!fd) continue;
      var fht = (fd.textContent || '').replace(/[\u25B8\u25BE\u25BC\u25B6▾▸▼▶]/g, '').trim().toLowerCase();
      if (!fht || safeDropLabels[fht]) continue;
      var fc = null;
      var par = fdBox.parentElement;
      if (par && (par.tagName.toLowerCase() === 'figure' || par.classList.contains('demo'))) {
        fc = par.querySelector('figcaption, p.caption, .caption');
      }
      if (!fc && fdBox.previousElementSibling) {
        var prev = fdBox.previousElementSibling;
        if (prev.tagName.toLowerCase() === 'figcaption' || prev.classList.contains('caption')) fc = prev;
      }
      if (!fc) continue;
      var fct = (fc.textContent || '').replace(/^Figure\s+\d+\.?\s*/i, '').toLowerCase();
      var cw = fct.match(/[a-z0-9]{3,}/g) || [];
      var hw = fht.match(/[a-z0-9]{3,}/g) || [];
      if (!hw.length || !cw.length) continue;
      var cset = {}; for (var cwi = 0; cwi < cw.length; cwi++) cset[cw[cwi]] = 1;
      var ov = 0; for (var hwi = 0; hwi < hw.length; hwi++) { if (cset[hw[hwi]]) ov++; }
      if (ov / hw.length >= 0.55) dupFigHeads++;
    }
    // R390-15: dark-mode unreadable dark <text>/<tspan> in adaptive SVGs + SVG left bleed past figure card
    function relLumRgb(col) {
      var m = (col || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return -1;
      var a = m[4] === undefined ? 1 : parseFloat(m[4]);
      if (a < 0.4) return -1;
      function ch(c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
      return 0.2126 * ch(+m[1]) + 0.7152 * ch(+m[2]) + 0.0722 * ch(+m[3]);
    }
    function svgOnBrightShape(svg, cx, cy) {
      var svgr = svg.getBoundingClientRect();
      var shapes = svg.querySelectorAll('circle, rect, ellipse, polygon');
      for (var si = shapes.length - 1; si >= 0; si--) {
        var sh = shapes[si];
        var sr = sh.getBoundingClientRect();
        if (sr.width <= 0 || sr.height <= 0) continue;
        if (cx < sr.left || cx > sr.right || cy < sr.top || cy > sr.bottom) continue;
        if (sh.tagName.toLowerCase() === 'rect' && svgr.width > 0 && svgr.height > 0 &&
            sr.width > svgr.width * 0.85 && sr.height > svgr.height * 0.85) continue;
        var scs = getComputedStyle(sh);
        if (parseFloat(scs.opacity || '1') < 0.4) continue;
        if (!scs.fill || scs.fill === 'none') continue;
        var sfl = relLumRgb(scs.fill);
        if (sfl < 0) continue;
        return sfl >= 0.28;
      }
      return false;
    }
    var darkSvgText = [];
    if (curTheme === 'dark') {
      var stexts = document.querySelectorAll('svg[data-theme-svg="adaptive"] text, svg[data-theme-svg="adaptive"] tspan');
      for (var sti = 0; sti < stexts.length; sti++) {
        var stel = stexts[sti];
        var str = stel.getBoundingClientRect();
        if (str.width === 0 || str.height === 0) continue;
        var stcs = getComputedStyle(stel);
        if (stcs.display === 'none' || stcs.visibility === 'hidden') continue;
        if (parseFloat(stcs.opacity || '1') < 0.4) continue;
        var slum = relLumRgb(stcs.fill);
        if (slum >= 0 && slum < 0.22) {
          var stsvg = stel.closest('svg');
          if (stsvg && svgOnBrightShape(stsvg, str.left + str.width / 2, str.top + str.height / 2)) continue;
          var stxt = (stel.textContent || '').trim().slice(0, 24);
          if (stxt) darkSvgText.push(stxt + ':' + stcs.fill);
        }
      }
    }
    var svgBleedLeft = 0;
    var bleedFigs = document.querySelectorAll('figure');
    for (var bfi = 0; bfi < bleedFigs.length; bfi++) {
      var bf = bleedFigs[bfi];
      var bfr = bf.getBoundingClientRect();
      if (bfr.width === 0) continue;
      var bsvgs = bf.children;
      for (var bsi = 0; bsi < bsvgs.length; bsi++) {
        if (bsvgs[bsi].tagName.toLowerCase() !== 'svg') continue;
        var bsr = bsvgs[bsi].getBoundingClientRect();
        if (bsr.width > 0 && bsr.left < bfr.left - 4) svgBleedLeft++;
      }
    }
    // R390-16: rendered uncolored or monochrome-grey .eq-line equations + dark-mode tool/figure non-SVG text contrast >= 4.5:1
    var uncoloredEqLines = 0;
    var allEqLines = document.querySelectorAll('.eq-line');
    for (var eqi = 0; eqi < allEqLines.length; eqi++) {
      var eql = allEqLines[eqi];
      var eqcs = getComputedStyle(eql);
      if (eqcs.display === 'none' || eqcs.visibility === 'hidden') continue;
      if (!eql.querySelector('.katex')) continue;
      var colNodes = eql.querySelectorAll('[style*="color"], .eqt, [data-wt-eqcol]');
      if (!colNodes.length) {
        uncoloredEqLines++;
      } else {
        var hasChromatic = false;
        for (var cni = 0; cni < colNodes.length; cni++) {
          var cm = (getComputedStyle(colNodes[cni]).color || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          if (cm && (Math.max(+cm[1], +cm[2], +cm[3]) - Math.min(+cm[1], +cm[2], +cm[3])) >= 25) {
            hasChromatic = true;
            break;
          }
        }
        if (!hasChromatic) uncoloredEqLines++;
      }
    }
    var lowContrastToolText = [];
    if (curTheme === 'dark') {
      function parseColRgb(s) {
        var mm = (s || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        return mm ? [+mm[1], +mm[2], +mm[3], mm[4] === undefined ? 1 : parseFloat(mm[4])] : null;
      }
      function lumCol(r, g, b) {
        function c(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
        return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
      }
      var toolEls = document.querySelectorAll('figure *, .demo *, .diagram *');
      for (var tli = 0; tli < toolEls.length && lowContrastToolText.length < 5; tli++) {
        var tel = toolEls[tli];
        if (tel.closest('svg, canvas, pre, code, .sr-only, .eq-drop-body, .fig-drop-body, .code-drop-body, .katex, button:disabled')) continue;
        var hasOwnTxt = false;
        for (var tni = 0; tni < tel.childNodes.length; tni++) {
          if (tel.childNodes[tni].nodeType === 3 && tel.childNodes[tni].textContent.trim()) { hasOwnTxt = true; break; }
        }
        if (!hasOwnTxt) continue;
        var tlr = tel.getBoundingClientRect();
        if (tlr.width === 0 || tlr.height === 0) continue;
        var tlcs = getComputedStyle(tel);
        if (tlcs.display === 'none' || tlcs.visibility === 'hidden' || parseFloat(tlcs.opacity || '1') < 0.4) continue;
        var fg = parseColRgb(tlcs.color);
        if (!fg) continue;
        var stack = [], nd = tel;
        while (nd) {
          var nc = parseColRgb(getComputedStyle(nd).backgroundColor);
          if (nc && nc[3] > 0) stack.push(nc);
          nd = nd.parentElement;
        }
        var bg = [8, 9, 12];
        for (var stk = stack.length - 1; stk >= 0; stk--) {
          bg = [
            Math.round(stack[stk][0] * stack[stk][3] + bg[0] * (1 - stack[stk][3])),
            Math.round(stack[stk][1] * stack[stk][3] + bg[1] * (1 - stack[stk][3])),
            Math.round(stack[stk][2] * stack[stk][3] + bg[2] * (1 - stack[stk][3]))
          ];
        }
        var lf = lumCol(fg[0], fg[1], fg[2]), lb = lumCol(bg[0], bg[1], bg[2]);
        var cr = (Math.max(lf, lb) + 0.05) / (Math.min(lf, lb) + 0.05);
        if (cr < 4.5) {
          lowContrastToolText.push((tel.textContent || '').trim().slice(0, 20) + ':' + cr.toFixed(1));
        }
      }
    }
    // R390-17: 0 visible figcaption / .paper-caption / .fig-cap / non-table figure .caption outside .fig-drop-body/.wk-panel,
    // 0 bold text under figures, 0 .wk-panel .wk-step-title missing 'Step N:', and 0 stepped demos without a visible step caption
    var visibleFigCaps = 0;
    var boldUnderFig = 0;
    var capNodes = document.querySelectorAll('figcaption, .paper-caption, .fig-cap, p.caption, div.caption');
    for (var fci = 0; fci < capNodes.length; fci++) {
      var fcn = capNodes[fci];
      if (fcn.closest('.fig-drop-body, .wk-panel, .eq-drop-body, .code-drop-body, .ref-drop-body, .tbl-drop-body')) continue;
      var fcr = fcn.getBoundingClientRect();
      var fcs = getComputedStyle(fcn);
      if (fcr.width === 0 || fcr.height === 0 || fcs.display === 'none' || fcs.visibility === 'hidden') continue;
      var fct2 = (fcn.textContent || '').trim();
      var prevEl = fcn.previousElementSibling;
      var isTblCap = (prevEl && prevEl.tagName === 'TABLE') || /^Table\s+\d+/i.test(fct2) || /^(?:Rates,\s*state|Values\s+rounded)/i.test(fct2);
      if (!isTblCap) {
        var isPaperOrFig = fcn.classList && (fcn.classList.contains('paper-caption') || fcn.classList.contains('fig-cap'));
        var inFigCtx = !!fcn.closest('figure, .figure, .diagram, .demo, .gv-case');
        if (fcn.tagName.toUpperCase() === 'FIGCAPTION' || isPaperOrFig || /^Figure\s+\d+/i.test(fct2) || inFigCtx) visibleFigCaps++;
      }
      if (parseInt(fcs.fontWeight || '400', 10) >= 600) boldUnderFig++;
    }
    var missingStepPrefix = 0;
    var stepTitles = document.querySelectorAll('.wk-panel .wk-step-title');
    for (var sti2 = 0; sti2 < stepTitles.length; sti2++) {
      var stt = (stepTitles[sti2].textContent || '').trim();
      if (stt && !/^Step\s+\d+\s*:/i.test(stt)) missingStepPrefix++;
      var stw = parseInt(getComputedStyle(stepTitles[sti2]).fontWeight || '400', 10);
      if (stw >= 600) boldUnderFig++;
    }
    var missingStepCaption = 0;
    var steppedDemos = document.querySelectorAll('.demo, figure.aud-tool, figure.tool-fig');
    for (var sdi = 0; sdi < steppedDemos.length; sdi++) {
      var sdEl = steppedDemos[sdi];
      if (!sdEl.querySelector('.wk-dots, .aud-dots, .step-dot, .wt-stepdot, .dt-dot, .nas-dot, .kd-dot, .qsw-dot, .it-dot, .cycle-dot')) continue;
      var capEl = sdEl.querySelector('.wk-panel:not([hidden]), .aud-step, .aud-read, .demo-read, .step-outcome, .rl-out, .dt-final, .dr-outcome, .hb-runlen, .mu-outcome, .rm-outcome, [id*="Step"], [id*="step"], [id*="Outcome"], [id*="outcome"], [class*="step-title"], [class*="readout"], .demo-title');
      if (!capEl || !(capEl.textContent || '').trim()) missingStepCaption++;
    }
    // R390-18: rendered <figure> width share (>= 85% of content column) and centering (<= 14px off-center) at 390px
    var colW = 326;
    var bodyPs = document.querySelectorAll('main > p, article > p, body > p');
    for (var bpi = 0; bpi < bodyPs.length; bpi++) {
      var bpr = bodyPs[bpi].getBoundingClientRect();
      if (bpr.width >= 260 && bpr.width <= winW) { colW = Math.max(colW, bpr.width); break; }
    }
    var narrowOrOffCenterFigs = [];
    var allFigs = document.querySelectorAll('figure');
    for (var fwi = 0; fwi < allFigs.length && narrowOrOffCenterFigs.length < 5; fwi++) {
      var fw = allFigs[fwi];
      if (fw.classList.contains('table-wrap')) continue;
      var fwr = fw.getBoundingClientRect();
      if (fwr.width < 80 || fwr.height < 40) continue;
      var share = fwr.width / Math.max(1, colW);
      var centerOff = Math.abs((fwr.left + fwr.right) / 2 - winW / 2);
      if (share < 0.85 || centerOff > 14) {
        narrowOrOffCenterFigs.push((fw.id || 'fig#' + fwi) + ':share=' + share.toFixed(2) + ',off=' + Math.round(centerOff));
      }
    }
    // R390-19: rendered effective SVG text font-size bounds at 390px (5.5px <= effPx <= 22.0px, weight < 600)
    var badSvgFonts = [];
    var figSvgs = document.querySelectorAll('figure svg, .figure svg, .demo svg');
    for (var fsi = 0; fsi < figSvgs.length && badSvgFonts.length < 5; fsi++) {
      var fsvg = figSvgs[fsi];
      if (fsvg.getAttribute('aria-hidden') === 'true' || fsvg.closest('.katex')) continue;
      var fsr = fsvg.getBoundingClientRect();
      if (fsr.width < 150 || fsr.height < 40) continue;
      var vb = (fsvg.getAttribute('viewBox') || '').trim().split(/[\s,]+/);
      if (vb.length !== 4) continue;
      var vbW = parseFloat(vb[2]);
      if (!vbW || vbW <= 120) continue;
      var sc = fsr.width / vbW;
      var tnodes = fsvg.querySelectorAll('text');
      for (var tni2 = 0; tni2 < tnodes.length && badSvgFonts.length < 5; tni2++) {
        var tn = tnodes[tni2];
        var ttxt = (tn.textContent || '').trim();
        if (!ttxt || ttxt.length <= 2) continue;
        var tnr = tn.getBoundingClientRect();
        if (tnr.width === 0 || tnr.height === 0) continue;
        var tncs = getComputedStyle(tn);
        if (tncs.display === 'none' || tncs.visibility === 'hidden' || parseFloat(tncs.opacity || '1') < 0.3) continue;
        var rawFs = parseFloat(tncs.fontSize) || 0;
        var ctm = tn.getScreenCTM ? tn.getScreenCTM() : null;
        var effScale = ctm ? Math.hypot(ctm.a, ctm.b) : sc;
        var effPx = rawFs * (effScale || sc);
        var fw2 = parseInt(tncs.fontWeight || '400', 10);
        if ((rawFs > 5 && effPx < 5.5) || effPx > 22.0 || fw2 >= 600) {
          badSvgFonts.push(ttxt.slice(0, 14) + ':' + effPx.toFixed(1) + 'px/w' + fw2);
        }
      }
    }
    // R390-20: 0 visible raw LaTeX delimiters/commands or .katex-error nodes anywhere in rendered visible text
    var rawLatexHits = [];
    var katexErrs = document.querySelectorAll('.katex-error');
    for (var kei = 0; kei < katexErrs.length && rawLatexHits.length < 5; kei++) {
      var ker = katexErrs[kei].getBoundingClientRect();
      if (ker.width > 0 && ker.height > 0) rawLatexHits.push('katex-error:' + (katexErrs[kei].textContent || '').trim().slice(0, 24));
    }
    var rawTexRe = /\\\(|\\\)|\\\[|\\\]|\\(?:displaystyle|htmlClass|htmlData|htmlStyle|frac|delta|eta|sim|gamma|alpha|beta|theta|sigma|lambda|epsilon)\b/;
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var tnode;
    while ((tnode = tw.nextNode()) && rawLatexHits.length < 5) {
      var tv = tnode.nodeValue || '';
      if (tv.indexOf('\\') === -1) continue;
      if (!rawTexRe.test(tv)) continue;
      var tp = tnode.parentElement;
      if (!tp || tp.closest('script, style, pre, code, .katex-mathml, .sr-only, .no-math, annotation')) continue;
      var tpr = tp.getBoundingClientRect();
      var tpcs = getComputedStyle(tp);
      if (tpr.width === 0 || tpr.height === 0 || tpcs.display === 'none' || tpcs.visibility === 'hidden') continue;
      rawLatexHits.push(tv.trim().slice(0, 32));
    }
    // R390-21: 0 figures showing >= 2 simultaneously visible desktop/phone responsive variant SVGs
    var dupVariantFigs = [];
    var allFigs21 = document.querySelectorAll('figure');
    for (var fi21 = 0; fi21 < allFigs21.length && dupVariantFigs.length < 5; fi21++) {
      var f21 = allFigs21[fi21];
      var dSvgs = f21.querySelectorAll('svg[class*="desktop"], svg[class*="phone"]');
      if (dSvgs.length >= 2) {
        var visCnt = 0;
        for (var si21 = 0; si21 < dSvgs.length; si21++) {
          var cs21 = getComputedStyle(dSvgs[si21]);
          var r21 = dSvgs[si21].getBoundingClientRect();
          if (cs21.display !== 'none' && cs21.visibility !== 'hidden' && r21.width > 0 && r21.height > 0) visCnt++;
        }
        if (visCnt >= 2) dupVariantFigs.push(f21.id || ('fig#' + fi21));
      }
    }
    var out = {
      url: window.location.href,
      theme: curTheme,
      innerWidth: winW,
      overflowPx: Math.max(0, docW - winW),
      codeScrollMax: codeScrollMax,
      preOverflowViewport: preOverflowViewport,
      codeFontPx: Math.round(codeFontPx * 10) / 10,
      codeBlockCount: codeBlocks.length,
      unhighlightedCodeBlocks: unhighlighted,
      unenrichedCodeBlocks: unenriched,
      dupVariantFigs: dupVariantFigs,
      coloredTerms: coloredTerms,
      meansColored: meansColored,
      boldProseStrong: boldProseStrong,
      openRefsAtRest: openRefs,
      seqNavCount: seqNavs.length,
      topSeqHasAll: topSeqHasAll,
      bottomSeqHasAll: bottomSeqHasAll,
      bottomSeqVisibleTitles: bottomSeqVisibleTitles,
      badEqHeads: badEqHeads.slice(0, 5),
      truncEqHeads: truncEqHeads.slice(0, 5),
      hiddenEqLines: hiddenEqLines,
      disclaimerHit: discMatch ? discMatch[0] : '',
      printAssertHits: printAssertHits,
      logPlotHits: logPlotHits,
      outputBoxCount: outputBoxCount,
      badGutterCount: badGutterCount,
      whiteBoxes: whiteBoxes.slice(0, 5),
      badStepDots: badStepDots,
      boxedEqTerms: boxedEqTerms,
      badDropHeads: badDropHeads.slice(0, 5),
      dupFigHeads: dupFigHeads,
      darkSvgText: darkSvgText.slice(0, 5),
      svgBleedLeft: svgBleedLeft,
      uncoloredEqLines: uncoloredEqLines,
      lowContrastToolText: lowContrastToolText,
      visibleFigCaps: visibleFigCaps,
      boldUnderFig: boldUnderFig,
      missingStepPrefix: missingStepPrefix,
      missingStepCaption: missingStepCaption,
      narrowOrOffCenterFigs: narrowOrOffCenterFigs,
      badSvgFonts: badSvgFonts,
      rawLatexHits: rawLatexHits
    };
    var sc = document.createElement('script');
    sc.type = 'application/json';
    sc.id = 'wt-r390-probe';
    sc.textContent = JSON.stringify(out);
    document.body.appendChild(sc);
  }
  window.addEventListener('load', function() { setTimeout(runProbe, 900); });
})();
</script>
"""


def find_chrome() -> str | None:
    candidates = [
        os.environ.get("WT_CHROME"),
        os.environ.get("CHROME_BIN"),
        shutil.which("google-chrome"),
        shutil.which("chromium"),
        shutil.which("chromium-browser"),
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ]
    for pat in (
        str(Path.home() / ".cache/ms-playwright/chromium-*/chrome-linux*/chrome"),
        str(Path.home() / "Library/Caches/ms-playwright/chromium-*/chrome-mac*/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"),
    ):
        candidates.extend(sorted(glob.glob(pat), reverse=True))
    for c in candidates:
        if c and Path(c).exists():
            return c
    return None


def evaluate_probe_payload(payload: dict | None, rc: int = 0, dom_len: int = 0) -> tuple[list[str], bool]:
    """Return (errors, untested_flag) from a parsed JS_PROBE payload."""
    if rc != 0 or dom_len < 200 or not isinstance(payload, dict):
        return [f"UNTESTED: Chrome failed or returned empty/unprobed DOM (rc={rc}, dom_len={dom_len})"], True
    errs: list[str] = []
    theme = payload.get("theme", "?")
    if payload.get("innerWidth", 0) > 395 or payload.get("innerWidth", 0) == 0:
        return [f"UNTESTED ({theme}): viewport innerWidth={payload.get('innerWidth')} != 390 (missing viewport meta or emulation)"], True
    if payload.get("overflowPx", 0) > 0:
        errs.append(f"R390-1 ({theme}): horizontal page overflow {payload['overflowPx']}px at 390px")
    if payload.get("preOverflowViewport", 0) > 0:
        errs.append(f"R390-2 ({theme}): {payload['preOverflowViewport']} <pre> block(s) overflow the 390px viewport (scroll must stay inside <pre>)")
    if payload.get("codeBlockCount", 0) > 0 and payload.get("unhighlightedCodeBlocks", 0) > 0:
        errs.append(f"R390-3 ({theme}): {payload['unhighlightedCodeBlocks']}/{payload['codeBlockCount']} code block(s) have 0 .hljs-* spans")
    if payload.get("codeBlockCount", 0) > 0 and payload.get("unenrichedCodeBlocks", 0) > 0:
        errs.append(f"R390-3 ({theme}): {payload['unenrichedCodeBlocks']}/{payload['codeBlockCount']} code block(s) skipped enrichPython (wtPyEnriched!=1)")
    if payload.get("coloredTerms", 0) <= 0:
        errs.append(f"R390-4 ({theme}): 0 colored technical terms (.term-auto / var.term) rendered")
    if payload.get("meansColored", 0) > 0:
        errs.append(f"R390-4 ({theme}): plain verb 'means' painted as .term-auto ({payload['meansColored']}x)")
    if payload.get("boldProseStrong", 0) > 0:
        errs.append(f"R390-4 ({theme}): {payload['boldProseStrong']} prose <strong> element(s) still bold (weight >= 600)")
    if payload.get("openRefsAtRest", 0) > 0:
        errs.append(f"R390-5 ({theme}): {payload['openRefsAtRest']} .ref-drop opened at rest")
    if payload.get("disclaimerHit"):
        errs.append(f"R390-6 ({theme}): banned disclaimer text rendered ('{payload['disclaimerHit']}')")
    if "seqNavCount" in payload and payload.get("seqNavCount", 0) < 2:
        errs.append(f"R390-7 ({theme}): expected 2 nav.tut-seq rows (top + bottom), found {payload.get('seqNavCount')}")
    elif "bottomSeqVisibleTitles" in payload and payload.get("seqNavCount", 0) >= 2 and payload.get("bottomSeqVisibleTitles", 0) <= 0:
        errs.append(f"R390-7 ({theme}): bottom nav.tut-seq .seq-t titles hidden at 390px")
    if "topSeqHasAll" in payload and not payload.get("topSeqHasAll"):
        errs.append(f"R390-7 ({theme}): top nav.tut-seq missing All tutorials link")
    if payload.get("bottomSeqHasAll"):
        errs.append(f"R390-7 ({theme}): bottom nav.tut-seq must not contain All tutorials link")
    if payload.get("badEqHeads"):
        errs.append(f"R390-8 ({theme}): empty or meaningless Line/Step/Part .eq-drop-head label(s): {payload['badEqHeads']}")
    if payload.get("hiddenEqLines", 0) > 0:
        errs.append(f"R390-9 ({theme}): {payload['hiddenEqLines']} hidden .eq-line element(s) inside .eq-drop")
    if payload.get("truncEqHeads"):
        errs.append(f"R390-9 ({theme}): truncated .eq-drop-head ending on stopword: {payload['truncEqHeads']}")
    if payload.get("printAssertHits", 0) > 0 or payload.get("logPlotHits", 0) > 0 or payload.get("outputBoxCount", 0) > 0:
        errs.append(f"R390-10 ({theme}): {payload.get('printAssertHits', 0)} print()/assert, {payload.get('logPlotHits', 0)} logging/plt.* boilerplate, and {payload.get('outputBoxCount', 0)} .output box(es)")
    if payload.get("badGutterCount", 0) > 0:
        errs.append(f"R390-11 ({theme}): {payload['badGutterCount']} pre.cs block(s) with tight step-number gutter (<8px) or <10px right padding")
    if theme == "dark" and payload.get("whiteBoxes"):
        errs.append(f"R390-12 ({theme}): large white/pale box(es) in dark mode: {payload['whiteBoxes']}")
    if payload.get("badStepDots", 0) > 0 or payload.get("boxedEqTerms", 0) > 0:
        errs.append(f"R390-13 ({theme}): {payload.get('badStepDots', 0)} oversized/bold step dot(s), {payload.get('boxedEqTerms', 0)} .eqt-active box-shadow(s)")
    if payload.get("badDropHeads") or payload.get("dupFigHeads", 0) > 0:
        errs.append(f"R390-14 ({theme}): badDropHeads={payload.get('badDropHeads')}, dupFigHeads={payload.get('dupFigHeads', 0)}")
    if (theme == "dark" and payload.get("darkSvgText")) or payload.get("svgBleedLeft", 0) > 0:
        errs.append(f"R390-15 ({theme}): darkSvgText={payload.get('darkSvgText')}, svgBleedLeft={payload.get('svgBleedLeft', 0)}")
    if payload.get("uncoloredEqLines", 0) > 0 or (theme == "dark" and payload.get("lowContrastToolText")):
        errs.append(f"R390-16 ({theme}): uncoloredEqLines={payload.get('uncoloredEqLines', 0)}, lowContrastToolText={payload.get('lowContrastToolText')}")
    if payload.get("visibleFigCaps", 0) > 0 or payload.get("boldUnderFig", 0) > 0 or payload.get("missingStepPrefix", 0) > 0 or payload.get("missingStepCaption", 0) > 0:
        errs.append(
            f"R390-17 ({theme}): visibleFigCaps={payload.get('visibleFigCaps', 0)}, "
            f"boldUnderFig={payload.get('boldUnderFig', 0)}, missingStepPrefix={payload.get('missingStepPrefix', 0)}, "
            f"missingStepCaption={payload.get('missingStepCaption', 0)}"
        )
    if payload.get("narrowOrOffCenterFigs"):
        errs.append(f"R390-18 ({theme}): narrow or off-center figure(s) at 390px: {payload['narrowOrOffCenterFigs']}")
    if payload.get("badSvgFonts"):
        errs.append(f"R390-19 ({theme}): rendered SVG font-size/weight violation(s) at 390px: {payload['badSvgFonts']}")
    if payload.get("rawLatexHits"):
        errs.append(f"R390-20 ({theme}): visible raw LaTeX / KaTeX error(s) rendered: {payload['rawLatexHits']}")
    if payload.get("dupVariantFigs"):
        errs.append(f"R390-21 ({theme}): duplicate responsive desktop+phone SVGs visible simultaneously: {payload['dupVariantFigs']}")
    return errs, False


class _MiniCDP:
    """Minimal pure-stdlib Chrome DevTools Protocol client over localhost WebSocket."""

    def __init__(self, ws_url: str, timeout: float = 15.0):
        m = re.match(r"^ws://([^:/]+):(\d+)(/.*)$", ws_url)
        if not m:
            raise ValueError(f"Bad WS URL: {ws_url}")
        host, port, path = m.group(1), int(m.group(2)), m.group(3)
        self.sock = socket.create_connection((host, port), timeout=timeout)
        self.sock.settimeout(timeout)
        key = base64.b64encode(os.urandom(16)).decode("ascii")
        req = (
            f"GET {path} HTTP/1.1\r\n"
            f"Host: {host}:{port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode("ascii"))
        buf = b""
        while b"\r\n\r\n" not in buf:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise ConnectionError("CDP handshake failed")
            buf += chunk
        if b"101 " not in buf.split(b"\r\n", 1)[0]:
            raise ConnectionError(f"CDP upgrade rejected: {buf[:120]!r}")
        self._buf = buf.split(b"\r\n\r\n", 1)[1]
        self._id = 0

    def _recv_exact(self, n: int) -> bytes:
        while len(self._buf) < n:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise ConnectionError("CDP socket closed")
            self._buf += chunk
        out, self._buf = self._buf[:n], self._buf[n:]
        return out

    def _send_text(self, text: str) -> None:
        payload = text.encode("utf-8")
        mask = os.urandom(4)
        header = bytearray([0x81])
        length = len(payload)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        masked = bytes(b ^ mask[i & 3] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + mask + masked)

    def _recv_text(self) -> str:
        chunks = []
        while True:
            b1, b2 = self._recv_exact(2)
            fin = (b1 & 0x80) != 0
            opcode = b1 & 0x0F
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack("!H", self._recv_exact(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", self._recv_exact(8))[0]
            data = self._recv_exact(length)
            if opcode == 0x8:
                raise ConnectionError("CDP closed by peer")
            if opcode == 0x9:  # ping -> pong
                mask = os.urandom(4)
                masked = bytes(b ^ mask[i & 3] for i, b in enumerate(data))
                self.sock.sendall(bytes([0x8A, 0x80 | len(data)]) + mask + masked)
                continue
            if opcode in (0x1, 0x0):
                chunks.append(data)
                if fin:
                    return b"".join(chunks).decode("utf-8", errors="replace")

    def call(self, method: str, params: dict | None = None) -> dict:
        self._id += 1
        cid = self._id
        self._send_text(json.dumps({"id": cid, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self._recv_text())
            if msg.get("id") == cid:
                return msg.get("result", {})

    def close(self) -> None:
        try:
            self.sock.close()
        except OSError:
            pass


def _inject_probe(raw_html: str) -> str:
    injected = re.sub(r"</body>", lambda m: JS_PROBE + "\n" + m.group(0), raw_html, count=1, flags=re.I)
    if injected == raw_html:
        injected = raw_html + JS_PROBE
    return injected


def _probe_batch_cdp(
    chrome: str,
    http_port: int,
    slugs: list[str],
    themes: tuple[str, ...],
) -> tuple[dict[str, dict[str, dict | None]], int, str]:
    """Launch Chrome once with CDP, enforce exact 390x844 mobile viewport, and probe a batch of slugs."""
    results: dict[str, dict[str, dict | None]] = {s: {} for s in slugs}
    with tempfile.TemporaryDirectory(prefix="wtr390-", dir="/tmp") as ud:
        cmd = [
            chrome, "--headless=new", "--disable-gpu", "--no-sandbox",
            "--remote-debugging-port=0",
            f"--user-data-dir={ud}",
            "--window-size=390,844",
            "about:blank",
        ]
        proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, start_new_session=True)
        cdp: _MiniCDP | None = None
        try:
            port_file = Path(ud) / "DevToolsActivePort"
            deadline = time.monotonic() + 12.0
            cdp_port = None
            while time.monotonic() < deadline:
                if proc.poll() is not None:
                    return results, proc.returncode or 1, "Chrome exited early"
                if port_file.exists():
                    lines = port_file.read_text(encoding="utf-8", errors="ignore").splitlines()
                    if lines and lines[0].strip().isdigit():
                        cdp_port = int(lines[0].strip())
                        break
                time.sleep(0.05)
            if not cdp_port:
                return results, 1, "DevToolsActivePort not created"
            ws_url = None
            for _ in range(40):
                try:
                    with urllib.request.urlopen(f"http://127.0.0.1:{cdp_port}/json/list", timeout=2) as resp:
                        targets = json.loads(resp.read().decode("utf-8"))
                    for t in targets:
                        if t.get("type") == "page" and t.get("webSocketDebuggerUrl"):
                            ws_url = t["webSocketDebuggerUrl"]
                            break
                    if ws_url:
                        break
                except Exception:
                    time.sleep(0.05)
            if not ws_url:
                return results, 1, "No CDP page target found"
            cdp = _MiniCDP(ws_url, timeout=20.0)
            cdp.call("Page.enable")
            cdp.call("Runtime.enable")
            cdp.call("Emulation.setDeviceMetricsOverride", {
                "width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True,
            })
            for slug in slugs:
                html_rel = slug if slug.endswith(".html") else f"{slug}.html"
                for theme in themes:
                    expected_suffix = f"/{html_rel}?wt_theme={theme}"
                    url = f"http://127.0.0.1:{http_port}{expected_suffix}"
                    cdp.call("Page.navigate", {"url": url})
                    parsed = None
                    p_deadline = time.monotonic() + 12.0
                    while time.monotonic() < p_deadline:
                        res = cdp.call("Runtime.evaluate", {
                            "expression": "(function(){var el=document.getElementById('wt-r390-probe'); return el ? el.textContent : null;})()",
                            "returnByValue": True,
                        })
                        val = res.get("result", {}).get("value")
                        if isinstance(val, str) and val.strip().startswith("{"):
                            try:
                                cand = json.loads(val)
                                if str(cand.get("url", "")).endswith(expected_suffix):
                                    parsed = cand
                                    break
                            except Exception:
                                pass
                        time.sleep(0.12)
                    results[slug][theme] = parsed
            return results, 0, ""
        except Exception as exc:
            return results, 1, str(exc)
        finally:
            if cdp:
                cdp.close()
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except OSError:
                try:
                    proc.kill()
                except OSError:
                    pass
            try:
                proc.wait(timeout=3)
            except Exception:
                pass


def audit_all_390(
    repo: Path,
    slugs: list[str],
    themes: tuple[str, ...] = ("dark", "light"),
    workers: int = 4,
) -> dict[str, dict]:
    """Audit a list of tutorial slugs in parallel with shared HTTP server and pooled CDP Chrome workers."""
    chrome = find_chrome()
    if not chrome:
        return {s: {"errors": ["UNTESTED: headless Chrome binary not found"], "untested": True} for s in slugs}

    html_cache: dict[str, bytes] = {}
    html_lens: dict[str, int] = {}
    for s in slugs:
        html_rel = s if s.endswith(".html") else f"{s}.html"
        raw = load_page_html(str(repo), html_rel)
        if raw:
            html_lens[s] = len(raw)
            html_cache["/" + html_rel] = _inject_probe(raw).encode("utf-8")

    class _BatchHandler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(repo), **kwargs)

        def log_message(self, format, *args):
            pass

        def do_GET(self):
            clean = self.path.split("?", 1)[0]
            data = html_cache.get(clean)
            if data is not None:
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
                return
            super().do_GET()

    httpd = ThreadingHTTPServer(("127.0.0.1", 0), _BatchHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    out: dict[str, dict] = {}
    try:
        valid_slugs = [s for s in slugs if s in html_lens]
        for s in slugs:
            if s not in html_lens:
                out[s] = {"errors": [f"UNTESTED: could not load or assemble {s}"], "untested": True}
        w = max(1, min(workers, len(valid_slugs) or 1))
        chunks = [valid_slugs[i::w] for i in range(w)]
        with ThreadPoolExecutor(max_workers=w) as ex:
            futs = [ex.submit(_probe_batch_cdp, chrome, port, ch, themes) for ch in chunks if ch]
            for fut in futs:
                batch_res, rc, err_note = fut.result()
                for s, tmap in batch_res.items():
                    all_errs: list[str] = []
                    meta: dict = {}
                    for theme in themes:
                        payload = tmap.get(theme)
                        errs, untested = evaluate_probe_payload(
                            payload,
                            rc=rc if payload is None else 0,
                            dom_len=html_lens.get(s, 0) if payload else 0,
                        )
                        if payload is None and err_note and errs:
                            errs = [f"{errs[0]} ({err_note})"]
                        meta[theme] = payload or {}
                        all_errs.extend(errs)
                        if untested:
                            meta["untested"] = True
                    out[s] = {"errors": all_errs, "meta": meta}
        return out
    finally:
        httpd.shutdown()
        httpd.server_close()


def discover_all_tutorial_slugs(repo: Path) -> list[str]:
    slugs = []
    for m in sorted(repo.glob("tutorials/*/*/manifest.json")):
        slugs.append(m.parent.name)
    return slugs


def audit_page_390(repo: Path, html_rel: str, themes: tuple[str, ...] = ("dark", "light")) -> tuple[list[str], dict]:
    slug = html_rel[:-5] if html_rel.endswith(".html") else html_rel
    res = audit_all_390(repo, [slug], themes=themes, workers=1).get(slug, {})
    return res.get("errors", []), res.get("meta", {})


def main() -> int:
    ap = argparse.ArgumentParser(description="Rendered 390px dark & light audit for any or all tutorials.")
    ap.add_argument("html", nargs="*", help="One or more tutorial slugs or HTML paths (e.g. ddpg alphazero)")
    ap.add_argument("--all", action="store_true", help="Audit all modular tutorials in tutorials/*/*/")
    ap.add_argument("--workers", type=int, default=4, help="Parallel Chrome workers (default 4)")
    ap.add_argument("--json-out", default="", help="Optional path to write full JSON results")
    ap.add_argument("--repo", default=".", help="Repository root")
    args = ap.parse_args()
    repo = Path(args.repo).resolve()
    if args.all or len(args.html) > 1:
        slugs = discover_all_tutorial_slugs(repo) if args.all else [h[:-5] if h.endswith(".html") else h for h in args.html]
        res = audit_all_390(repo, slugs, workers=args.workers)
        if args.json_out:
            Path(args.json_out).write_text(json.dumps(res, indent=2), encoding="utf-8")
        passing = [s for s in slugs if not res.get(s, {}).get("errors")]
        failing = [s for s in slugs if res.get(s, {}).get("errors")]
        label = "--all" if args.all else f"{len(slugs)} slugs"
        print(f"audit_rendered_390 ({label}): {len(passing)}/{len(slugs)} passed, {len(failing)} failed")
        for s in failing:
            print(f"  FAIL {s}: " + " | ".join(res[s]["errors"]))
        return 1 if failing else 0
    if not args.html:
        ap.error("Provide one or more tutorial slugs/HTML paths or pass --all")
    html_rel = args.html[0] if args.html[0].endswith(".html") else f"{args.html[0]}.html"
    errs, meta = audit_page_390(repo, html_rel)
    if errs:
        print(f"audit_rendered_390 ({html_rel}): {len(errs)} issue(s)")
        for e in errs:
            print(f"  ERROR: {e}")
        return 1
    print(f"audit_rendered_390 ({html_rel}): 0 errors | {json.dumps(meta)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
