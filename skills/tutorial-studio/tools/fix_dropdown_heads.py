#!/usr/bin/env python3
"""Replace empty or generic dropdown heads (.eq-drop-head, .fig-drop-head, .code-drop-head)
with concise actual concept names across modular tutorials, without touching prose <p> tags
or sidecar paragraph hashes.

Usage:
  python3 skills/tutorial-studio/tools/fix_dropdown_heads.py [--apply] [--repo .]
"""
from __future__ import annotations

import argparse
import glob
import html
import re
from pathlib import Path

GENERIC_EQ_RE = re.compile(r"^(?:(?:Line|Step|Part)\s*\d+|Explanation)?$", re.I)
GENERIC_FIG_RE = re.compile(r"^(?:Notes|What\s+Figure\s+\d+\s+shows|Figure\s+\d+\s+notes)$", re.I)
GENERIC_CODE_RE = re.compile(r"^(?:Code\s+notes|Notes)$", re.I)


DANGLING_TAIL = {
    "the", "a", "an", "of", "to", "in", "on", "for", "with", "and", "or",
    "by", "as", "at", "is", "are", "from", "that", "which", "into", "its",
    "their", "this", "these", "those", "be", "has", "have", "each", "one",
    "two", "all", "no", "not", "so", "but", "if", "when", "where", "how",
}


def _clean_text(s: str) -> str:
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    s = re.sub(r"\\\(.*?\\\)|\\\[.*?\\\]", " ", s, flags=re.S)
    s = re.sub(r"\s+([,.;:?!])", r"\1", s)
    s = re.sub(r"\band\s*,", ",", s, flags=re.I)
    s = re.sub(r",\s*,+", ",", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _shorten_label(raw: str, max_len: int = 58) -> str:
    s = _clean_text(raw)
    s = re.sub(r"^(?:Figure|Fig\.?)\s*\d+[.:—–-]?\s*", "", s, flags=re.I).strip()
    # Prefer the first sentence; if still long, prefer first clause before ':' or ','
    m = re.match(r"^([^.!?;]+)", s)
    if m and len(m.group(1).strip()) >= 8:
        s = m.group(1).strip()
    if len(s) > max_len:
        for sep in (":", " — ", " - ", ", "):
            if sep in s:
                head = s.split(sep, 1)[0].strip()
                if 10 <= len(head) <= max_len:
                    s = head
                    break
    if len(s) > max_len:
        cut = s[:max_len].rsplit(" ", 1)[0].rstrip(".,;:—–- ")
        if len(cut) >= 12:
            s = cut
    # Strip any dangling articles/prepositions/conjunctions at the end
    words = s.split()
    while len(words) > 2 and words[-1].rstrip(".,;:—–-").lower() in DANGLING_TAIL:
        words.pop()
    s = " ".join(words).rstrip(".,;:—–- ").strip()
    if s:
        s = s[0].upper() + s[1:]
    return s


def _derive_eq_label(drop_html: str, card_what: str) -> str:
    # 1. data-label
    m = re.search(r'data-label=["\']([^"\']+)["\']', drop_html)
    if m and not GENERIC_EQ_RE.fullmatch(m.group(1).strip()):
        return _shorten_label(m.group(1))
    # 2. named data-equation (not lineN / stepN / partN)
    m = re.search(r'data-equation=["\']([^"\']+)["\']', drop_html)
    if m and not re.fullmatch(r"(?:line|step|part)\d+", m.group(1).strip(), re.I):
        words = re.sub(r"[-_]+", " ", m.group(1)).strip()
        if len(words) >= 3:
            return _shorten_label(words)
    # 3. intuition part inside drop
    m = re.search(r'data-part=["\']intuition["\'][^>]*>(.*?)</div>', drop_html, re.S)
    if m:
        lbl = _shorten_label(m.group(1))
        if len(lbl) >= 6:
            return lbl
    # 4. card .eq-what
    if card_what:
        lbl = _shorten_label(card_what)
        if len(lbl) >= 6:
            return lbl
    # 5. first eq-why-part or paragraph in drop body
    m = re.search(r'class=["\'][^"\']*eq-drop-body[^"\']*["\'][^>]*>(.*?)</div>', drop_html, re.S)
    if m:
        lbl = _shorten_label(m.group(1))
        if len(lbl) >= 6:
            return lbl
    return "Equation walkthrough"


def fix_section_html(txt: str) -> tuple[str, dict[str, int]]:
    counts = {"eq": 0, "fig": 0, "code": 0}

    # 1. Fix empty or Line/Step/Part .eq-drop-head inside each .eq-card or standalone .eq-drop
    def _fix_eq_drop(m_drop: re.Match, card_what: str = "") -> str:
        block = m_drop.group(0)
        bm = re.search(r'(<button[^>]*class=["\'][^"\']*eq-drop-head[^"\']*["\'][^>]*>)(.*?)(</button>)', block, re.S)
        if not bm:
            return block
        cur = _clean_text(bm.group(2))
        if not GENERIC_EQ_RE.fullmatch(cur):
            return block
        lbl = _derive_eq_label(block, card_what)
        counts["eq"] += 1
        return block[: bm.start()] + bm.group(1) + html.escape(lbl) + bm.group(3) + block[bm.end() :]

    # Process eq-cards first so we have .eq-what context
    def _fix_card(m_card: re.Match) -> str:
        card = m_card.group(0)
        wm = re.search(r'<div[^>]*class=["\'][^"\']*eq-what[^"\']*["\'][^>]*>(.*?)</div>', card, re.S)
        card_what = wm.group(1) if wm else ""
        return re.sub(
            r'<div[^>]*class=["\'][^"\']*eq-drop[^"\']*["\'][^>]*>.*?(?=<div[^>]*class=["\'][^"\']*(?:eq-drop|eq-legend)["\']|</div>\s*$)',
            lambda md: _fix_eq_drop(md, card_what),
            card,
            flags=re.S,
        )

    txt = re.sub(r'<div[^>]*class=["\'][^"\']*eq-card[^"\']*["\'][^>]*>.*?</div\s*>\s*(?=<(?:p|h[1-6]|div|figure|pre|section|script|table|ul|ol|blockquote|nav)|\Z)', _fix_card, txt, flags=re.S)

    # Catch any remaining standalone empty/Line N eq-drop-head buttons anywhere in the section
    def _fix_any_eq_btn(m: re.Match) -> str:
        cur = _clean_text(m.group(2))
        if not GENERIC_EQ_RE.fullmatch(cur):
            return m.group(0)
        start = max(0, m.start() - 400)
        end = min(len(txt), m.end() + 900)
        ctx = txt[start:end]
        wm = re.search(r'<div[^>]*class=["\'][^"\']*eq-what[^"\']*["\'][^>]*>(.*?)</div>', ctx, re.S)
        lbl = _derive_eq_label(ctx, wm.group(1) if wm else "")
        counts["eq"] += 1
        return m.group(1) + html.escape(lbl) + m.group(3)

    txt = re.sub(r'(<button[^>]*class=["\'][^"\']*eq-drop-head[^"\']*["\'][^>]*>)(.*?)(</button>)', _fix_any_eq_btn, txt, flags=re.S)

    # 2. Upgrade generic .fig-drop-head (Notes / What Figure N shows) from nearest <figcaption> or .caption
    def _fix_fig_btn(m: re.Match) -> str:
        cur = _clean_text(m.group(2))
        if not GENERIC_FIG_RE.fullmatch(cur):
            return m.group(0)
        prev = txt[max(0, m.start() - 1200) : m.start()]
        caps = list(re.finditer(r'<(?:figcaption|p)[^>]*class=["\'][^"\']*caption[^"\']*["\'][^>]*>(.*?)</(?:figcaption|p)>|<figcaption[^>]*>(.*?)</figcaption>', prev, re.S))
        if not caps:
            # Fallback: nearest <h3> or <h2> heading before this figure
            hs = list(re.finditer(r'<h[23][^>]*>(.*?)</h[23]>', prev, re.S))
            if not hs:
                return m.group(0)
            cap_txt = re.sub(r'<span[^>]*class=["\']secnum["\'][^>]*>.*?</span>', '', hs[-1].group(1), flags=re.S)
        else:
            cap_txt = caps[-1].group(1) or caps[-1].group(2) or ""
        lbl = _shorten_label(cap_txt, max_len=52)
        if len(lbl) < 6:
            # Fallback 1: first code-drop note sentence (stripping badge number)
            after = txt[m.end() : min(len(txt), m.end() + 800)]
            li_m = re.search(r'<li[^>]*>(?:<span[^>]*class=["\']cs-n["\'][^>]*>.*?</span>)?(.*?)</li>', after, re.S)
            if li_m:
                lbl = _shorten_label(li_m.group(1), max_len=52)
        if len(lbl) < 6:
            hs = list(re.finditer(r'<h[23][^>]*>(.*?)</h[23]>', prev, re.S))
            if hs:
                h_txt = re.sub(r'<span[^>]*class=["\']secnum["\'][^>]*>.*?</span>', '', hs[-1].group(1), flags=re.S)
                lbl = _shorten_label(h_txt, max_len=52)
        if len(lbl) < 6:
            return m.group(0)
        counts["fig"] += 1
        return m.group(1) + html.escape(lbl) + m.group(3)

    txt = re.sub(r'(<button[^>]*class=["\'][^"\']*fig-drop-head[^"\']*["\'][^>]*>)(.*?)(</button>)', _fix_fig_btn, txt, flags=re.S)

    # 3. Upgrade generic .code-drop-head (Code notes) from nearest .code-lead or pre aria-label
    def _fix_code_btn(m: re.Match) -> str:
        cur = _clean_text(m.group(2))
        if not GENERIC_CODE_RE.fullmatch(cur):
            return m.group(0)
        prev = txt[max(0, m.start() - 2500) : m.start()]
        leads = list(re.finditer(r'<p[^>]*class=["\'][^"\']*code-lead[^"\']*["\'][^>]*>(.*?)</p>', prev, re.S))
        raw_lbl = ""
        if leads:
            raw_lbl = leads[-1].group(1)
        else:
            arias = list(re.finditer(r'<pre[^>]*aria-label=["\']([^"\']+)["\']', prev, re.S))
            if arias:
                a = re.sub(r"^Code listing,\s*", "", arias[-1].group(1), flags=re.I)
                a = re.sub(r"\.\s*Scroll sideways.*$", "", a, flags=re.I)
                raw_lbl = a
        lbl = _shorten_label(raw_lbl, max_len=52)
        if len(lbl) < 6:
            # Fallback 1: first code-drop note sentence (stripping badge number)
            after = txt[m.end() : min(len(txt), m.end() + 800)]
            li_m = re.search(r'<li[^>]*>(?:<span[^>]*class=["\']cs-n["\'][^>]*>.*?</span>)?(.*?)</li>', after, re.S)
            if li_m:
                lbl = _shorten_label(li_m.group(1), max_len=52)
        if len(lbl) < 6:
            hs = list(re.finditer(r'<h[23][^>]*>(.*?)</h[23]>', prev, re.S))
            if hs:
                h_txt = re.sub(r'<span[^>]*class=["\']secnum["\'][^>]*>.*?</span>', '', hs[-1].group(1), flags=re.S)
                lbl = _shorten_label(h_txt, max_len=52)
        if len(lbl) < 6:
            return m.group(0)
        counts["code"] += 1
        return m.group(1) + html.escape(lbl) + m.group(3)

    txt = re.sub(r'(<button[^>]*class=["\'][^"\']*code-drop-head[^"\']*["\'][^>]*>)(.*?)(</button>)', _fix_code_btn, txt, flags=re.S)
    return txt, counts


def main() -> int:
    ap = argparse.ArgumentParser(description="Fix empty/generic dropdown heads across modular tutorials.")
    ap.add_argument("--apply", action="store_true", help="Write changes to disk")
    ap.add_argument("--repo", default=".", help="Repository root")
    args = ap.parse_args()
    repo = Path(args.repo).resolve()
    totals = {"eq": 0, "fig": 0, "code": 0, "files": 0}
    for m in sorted(glob.glob(str(repo / "tutorials/*/*/manifest.json"))):
        for sec in sorted(Path(m).parent.glob("sections/*.html")):
            orig = sec.read_text(encoding="utf-8")
            updated, c = fix_section_html(orig)
            if updated != orig:
                totals["files"] += 1
                for k in ("eq", "fig", "code"):
                    totals[k] += c[k]
                if args.apply:
                    sec.write_text(updated, encoding="utf-8")
    mode = "APPLIED" if args.apply else "DRY-RUN"
    print(f"fix_dropdown_heads ({mode}): files={totals['files']} eq={totals['eq']} fig={totals['fig']} code={totals['code']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
