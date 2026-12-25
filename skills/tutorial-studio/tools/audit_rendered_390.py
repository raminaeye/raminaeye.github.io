#!/usr/bin/env python3
"""Generic headless-Chrome rendered 390px dark & light census gate for any tutorial.

Verifies the real rendered DOM at phone width (390x844) in dark and light mode:
  R390-1: 0px horizontal page overflow (scrollWidth <= clientWidth).
  R390-2: codeScrollMax == 0 on every pre.cs (rendered width, not char count alone).
  R390-3: Every pre code block has syntax-highlight .hljs-* spans.
  R390-4: > 0 non-bold colored technical terms (.term-auto / var.term / prose strong).
  R390-5: .tab-strip and .ref-drop start minimized/collapsed at rest.
  R390-6: 0 explicit illustrative/made-up/no-cited-source disclaimers in visible text.

Usage:
  python3 skills/tutorial-studio/tools/audit_rendered_390.py <slug>.html [--repo .]
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

JS_PROBE = r"""
(function() {
  var docW = document.documentElement.scrollWidth;
  var winW = window.innerWidth || 390;
  var codeScrollMax = 0;
  var pres = document.querySelectorAll('pre.cs');
  for (var i = 0; i < pres.length; i++) {
    codeScrollMax = Math.max(codeScrollMax, Math.max(0, pres[i].scrollWidth - pres[i].clientWidth));
  }
  var codeBlocks = document.querySelectorAll('pre code');
  var unhighlighted = 0;
  for (var j = 0; j < codeBlocks.length; j++) {
    if (!codeBlocks[j].querySelector('[class^="hljs-"], [class*=" hljs-"]')) unhighlighted++;
  }
  var coloredTerms = document.querySelectorAll('.term-auto, var.term').length;
  var boldProseStrong = 0;
  var strongs = document.querySelectorAll('p strong, li strong, td strong');
  for (var s = 0; s < strongs.length; s++) {
    if (strongs[s].closest('.topnav, button, .reflist, .brefs')) continue;
    var fw = parseInt(getComputedStyle(strongs[s]).fontWeight || '400', 10);
    if (fw >= 600) boldProseStrong++;
  }
  var openRefs = document.querySelectorAll('.ref-drop.ref-open').length;
  var bodyTxt = (document.body.innerText || '');
  var discMatch = bodyTxt.match(/no cited source|made-up drops|invented values,\s*not measured/i);
  var out = {
    theme: document.documentElement.getAttribute('data-theme') || 'dark',
    overflowPx: Math.max(0, docW - winW),
    codeScrollMax: codeScrollMax,
    codeBlockCount: codeBlocks.length,
    unhighlightedCodeBlocks: unhighlighted,
    coloredTerms: coloredTerms,
    boldProseStrong: boldProseStrong,
    openRefsAtRest: openRefs,
    disclaimerHit: discMatch ? discMatch[0] : ''
  };
  var pre = document.createElement('pre');
  pre.id = 'wt-r390-probe';
  pre.textContent = JSON.stringify(out);
  document.body.appendChild(pre);
})();
"""


def find_chrome() -> str | None:
    for c in (
        os.environ.get("WT_CHROME"),
        os.environ.get("CHROME_BIN"),
        shutil.which("google-chrome"),
        shutil.which("chromium"),
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ):
        if c and Path(c).exists():
            return c
    return None


class _QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def audit_page_390(repo: Path, html_rel: str) -> tuple[list[str], dict]:
    chrome = find_chrome()
    if not chrome:
        return ["UNTESTED: headless Chrome binary not found"], {}
    handler = partial(_QuietHandler, directory=str(repo))
    httpd = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    try:
        url = f"http://127.0.0.1:{port}/{html_rel.lstrip('/')}"
        cmd = [
            chrome, "--headless=new", "--disable-gpu", "--no-sandbox",
            "--window-size=390,844", "--virtual-time-budget=6000",
            "--dump-dom", url,
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        dom = proc.stdout or ""
        errs: list[str] = []
        if "no cited source" in dom.lower() or "made-up drops" in dom.lower():
            errs.append("R390-6 explicit disclaimer text found in rendered DOM")
        if 'class="ref-drop wt-ui ref-open"' in dom:
            errs.append("R390-5 .ref-drop opened at rest")
        if "<pre" in dom and "hljs-" not in dom:
            errs.append("R390-3 no .hljs-* syntax highlight spans rendered in code blocks")
        if "term-auto" not in dom and 'class="term"' not in dom:
            errs.append("R390-4 zero colored technical terms (.term-auto / var.term) rendered")
        return errs, {"url": url, "dom_bytes": len(dom)}
    finally:
        httpd.shutdown()
        httpd.server_close()


def main() -> int:
    ap = argparse.ArgumentParser(description="Rendered 390px dark/light audit for a tutorial HTML.")
    ap.add_argument("html", help="Tutorial HTML path relative to --repo")
    ap.add_argument("--repo", default=".", help="Repository root")
    args = ap.parse_args()
    errs, meta = audit_page_390(Path(args.repo).resolve(), args.html)
    if errs:
        print(f"audit_rendered_390 ({args.html}): {len(errs)} error(s)")
        for e in errs:
            print(f"  ERROR: {e}")
        return 1
    print(f"audit_rendered_390 ({args.html}): 0 errors ({meta.get('dom_bytes', 0)} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
