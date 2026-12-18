#!/usr/bin/env python3
"""Shared detectors + idempotent text fixers used by audit_page.py, autofix_page.py, and preflight.py.

Every rule here comes from a real mistake seen in content-agent commits (see contracts/failure-modes.md).
Each fixer is idempotent: running it twice produces byte-identical output.
"""
import os
import re
from typing import List, Tuple

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
BASE_CSS_PATH = os.path.abspath(os.path.join(TOOLS_DIR, "..", "components", "tutorial-base.css"))

CSS_BEGIN = "/* tutorial-base:begin (managed by autofix_page.py; edit components/tutorial-base.css instead) */"
CSS_END = "/* tutorial-base:end */"
LEGACY_CSS_MARKER = "/* Shared tutorial-base.css (eliminates 14-25 KB of per-page CSS drift) */"

MATH_SPAN_RE = re.compile(r"(\\\(.*?\\\)|\\\[.*?\\\])", re.S)
DOUBLE_EQT = "\\htmlClass{eqt}{\\htmlClass{eqt}{"
CLOSE_TAG_RE = re.compile(r"</([a-zA-Z][a-zA-Z0-9-]*)\s*>")

KNOWN_TAGS = set("""
a abbr address area article aside audio b base bdi bdo blockquote body br button canvas caption cite code col
colgroup data datalist dd del details dfn dialog div dl dt em embed fieldset figcaption figure footer form h1 h2
h3 h4 h5 h6 head header hgroup hr html i iframe img input ins kbd label legend li link main map mark menu meta
meter nav noscript object ol optgroup option output p param picture pre progress q rp rt ruby s samp script
search section select slot small source span strong style sub summary sup table tbody td template textarea tfoot
th thead time title tr track u ul var video wbr math mi mo mn ms mrow msup msub mfrac msqrt mroot mtext semantics
annotation svg g path rect circle ellipse line polyline polygon text tspan textpath defs use symbol marker
lineargradient radialgradient stop clippath mask pattern filter fegaussianblur feoffset feblend fecolormatrix
femerge femergenode feflood fecomposite foreignobject title desc image switch animate animatetransform set
""".split())


SCRIPT_STYLE_RE = re.compile(r"<(script|style)\b.*?</\1\s*>", re.S | re.I)


def _hide_scripts(html: str):
    saved = []

    def _h(m):
        saved.append(m.group(0))
        return f"__WT_SCRIPT_{len(saved) - 1}__"

    return SCRIPT_STYLE_RE.sub(_h, html), saved


def _unhide_scripts(html: str, saved) -> str:
    for i, s in enumerate(saved):
        html = html.replace(f"__WT_SCRIPT_{i}__", s)
    return html


# ---------- MATH-1: raw < / > inside LaTeX ----------
def math_spans_with_raw_lt(html: str) -> List[str]:
    body, _ = _hide_scripts(html)
    return [m for m in MATH_SPAN_RE.findall(body) if re.search(r"<[a-zA-Z/]", m)]


def fix_math_lt_gt(html: str) -> Tuple[str, int]:
    """Inside any math span holding a raw '<tag'-like sequence, write every < and > as \\lt / \\gt (renders identically)."""
    body, saved = _hide_scripts(html)
    count = [0]

    def _fix(m):
        span = m.group(0)
        if not re.search(r"<[a-zA-Z/]", span):
            return span
        count[0] += 1
        return span.replace("<", "\\lt ").replace(">", "\\gt ")

    body = MATH_SPAN_RE.sub(_fix, body)
    return _unhide_scripts(body, saved), count[0]


# ---------- STRAY-1: bogus closing tags left by HTML-parser mangling ----------
def stray_close_tags(html: str) -> List[str]:
    body, _ = _hide_scripts(html)
    body = MATH_SPAN_RE.sub("", body)
    bad = [t for t in CLOSE_TAG_RE.findall(body) if "-" not in t and t.lower() not in KNOWN_TAGS]
    if len(re.findall(r"</body\s*>", body, re.I)) > 1:
        bad.append("body")
    if len(re.findall(r"</html\s*>", body, re.I)) > 1:
        bad.append("html")
    return bad


def fix_stray_close_tags(html: str) -> Tuple[str, int]:
    bad = set(stray_close_tags(html))
    if not bad:
        return html, 0
    body, saved = _hide_scripts(html)
    n = 0
    for t in bad:
        body, k = re.subn(rf"</{re.escape(t)}\s*>", "", body)
        n += k
    return _unhide_scripts(body, saved), n


# ---------- EQ-5: doubled \htmlClass{eqt}{\htmlClass{eqt}{...}} ----------
def count_double_eqt(html: str) -> int:
    return html.count(DOUBLE_EQT)


def _match_brace(s: str, open_idx: int) -> int:
    depth = 0
    i = open_idx
    while i < len(s):
        c = s[i]
        if c == "\\":
            i += 2
            continue
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return -1


def fix_double_eqt(html: str) -> Tuple[str, int]:
    n = 0
    while True:
        idx = html.find(DOUBLE_EQT)
        if idx < 0:
            break
        outer_open = idx + len("\\htmlClass{eqt}")
        outer_close = _match_brace(html, outer_open)
        inner_start = outer_open + 1
        if outer_close < 0 or not html.startswith("\\htmlClass{eqt}{", inner_start):
            break
        inner_open = inner_start + len("\\htmlClass{eqt}")
        inner_close = _match_brace(html, inner_open)
        if inner_close != outer_close - 1:
            # Outer wrapper holds more than the inner wrapper; drop only the inner wrapper.
            html = html[:inner_start] + html[inner_open + 1:inner_close] + html[inner_close + 1:]
        else:
            html = html[:idx] + html[inner_start:inner_close + 1] + html[outer_close + 1:]
        n += 1
    return html, n


# ---------- FMT-3: <b> -> <strong> outside pre/code/svg ----------
def fix_b_to_strong(html: str) -> Tuple[str, int]:
    protected = []

    def _hide(m):
        protected.append(m.group(0))
        return f"__WT_PROT_{len(protected) - 1}__"

    tmp = re.sub(r"<(pre|code|svg|script|style)\b.*?</\1>", _hide, html, flags=re.S | re.I)
    tmp, n1 = re.subn(r"<b(\s[^>]*)?>", lambda m: "<strong" + (m.group(1) or "") + ">", tmp)
    tmp, n2 = re.subn(r"</b>", "</strong>", tmp)
    for i, p in enumerate(protected):
        tmp = tmp.replace(f"__WT_PROT_{i}__", p)
    return tmp, n1


# ---------- CSS-1: one managed, current copy of tutorial-base.css ----------
def base_css() -> str:
    return open(BASE_CSS_PATH, encoding="utf-8").read().strip() if os.path.isfile(BASE_CSS_PATH) else ""


def managed_css_block() -> str:
    return f"{CSS_BEGIN}\n{base_css()}\n{CSS_END}"


def css_status(html: str) -> str:
    """Return 'ok', 'missing', 'stale', 'legacy', or 'duplicate'."""
    n_begin = html.count(CSS_BEGIN)
    if n_begin > 1:
        return "duplicate"
    outside = re.sub(re.escape(CSS_BEGIN) + r".*?" + re.escape(CSS_END), "", html, flags=re.S)
    if LEGACY_CSS_MARKER in outside:
        return "legacy"
    if n_begin == 0:
        # Pages that already carry their own canonical inline rules (e.g. the gold reference page) are left alone.
        return "ok" if ("var.num" in outside or ".eq-drop-body" in outside) else "missing"
    m = re.search(re.escape(CSS_BEGIN) + r"\n(.*?)\n" + re.escape(CSS_END), html, re.S)
    if not m or m.group(1).strip() != base_css():
        return "stale"
    return "ok"


def fix_css_block(html: str) -> Tuple[str, str]:
    status = css_status(html)
    if status == "ok" or not base_css():
        return html, "ok"
    out = html
    # Remove every existing managed block (remember where the first one was).
    pos_m = re.search(re.escape(CSS_BEGIN), out)
    out = re.sub(re.escape(CSS_BEGIN) + r".*?" + re.escape(CSS_END) + r"\n?", "__WT_CSS_SLOT__" if pos_m else "", out, count=1, flags=re.S)
    out = re.sub(re.escape(CSS_BEGIN) + r".*?" + re.escape(CSS_END) + r"\n?", "", out, flags=re.S)
    # The legacy unmanaged copy was appended at the very end of page.css, i.e. it runs to </style>.
    if "__WT_CSS_SLOT__" not in out:
        out, k = re.subn(r"\n*" + re.escape(LEGACY_CSS_MARKER) + r".*?(?=</style>)", "\n__WT_CSS_SLOT__\n", out, count=1, flags=re.S)
    if "__WT_CSS_SLOT__" not in out:
        m = re.search(r"</style>", out, re.I)
        if not m:
            return html, status
        out = out[:m.start()].rstrip() + "\n\n__WT_CSS_SLOT__\n" + out[m.start():]
    out = out.replace("__WT_CSS_SLOT__", managed_css_block(), 1)
    return out, status


def apply_all_text_fixes(html: str) -> Tuple[str, List[str]]:
    """Run every safe, idempotent text fixer. Returns (new_html, change_log)."""
    log = []
    html, n = fix_math_lt_gt(html)
    if n:
        log.append(f"MATH-1: rewrote raw < / > as \\lt / \\gt in {n} math span(s)")
    html, n = fix_stray_close_tags(html)
    if n:
        log.append(f"STRAY-1: removed {n} bogus closing tag(s)")
    html, n = fix_double_eqt(html)
    if n:
        log.append(f"EQ-5: collapsed {n} doubled \\htmlClass{{eqt}} wrapper(s)")
    html, n = fix_b_to_strong(html)
    if n:
        log.append(f"FMT-3: converted {n} <b> tag(s) to <strong>")
    html, st = fix_css_block(html)
    if st != "ok":
        log.append(f"CSS-1: refreshed managed tutorial-base.css block (was {st})")
    return html, log
