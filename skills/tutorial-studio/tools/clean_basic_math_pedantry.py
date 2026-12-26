#!/usr/bin/env python3
"""Remove basic undergrad-engineering pedantry from tutorial HTML sections (PED-3).

Assumes undergraduate engineering math: never define brackets/parentheses,
"the dot means multiply", basic operators/fractions/min/max/log-of-chance,
Greek letter pronunciations (", read as sigma,"), visual glyph descriptions
(", written with a tilde over it,", "across the double bar"), basic set/cond
notation (", the bar means given", "the union sign joins..."), subscript
syntax ("where the subscript names..."), ", the counting numbers,",
"the arrow means replace", or redundant trailing "Read as a whole, ..." /
"Read whole, ..." / "Read together, ..." summary filler when another sentence
already exists.

Report-only by default; pass --apply to rewrite files in place.
Skips <script>, <style>, <pre>, <code>, and HTML attributes.
"""
from __future__ import annotations

import argparse
import glob
import os
import re
import sys

# Protected tags whose inner contents are never touched.
_PROTECTED_RE = re.compile(
    r"(<(?:script|style|pre|code)\b[^>]*>.*?</(?:script|style|pre|code)>)",
    re.IGNORECASE | re.DOTALL,
)

# Prose container blocks where standalone sentences may be safely stripped
# only when at least one non-empty sentence remains inside the block.
_BLOCK_RE = re.compile(
    r'(<(?:div|p)\b[^>]*class="[^"]*\b(?:eq-why-part|eq-why)\b[^"]*"[^>]*>)(.*?)(</(?:div|p)>)',
    re.IGNORECASE | re.DOTALL,
)

# Inline pedantic parentheticals (safe anywhere in visible prose text).
# IMPORTANT: parenthetical ", ...," removals replace with "" (never a stray comma!).
_INLINE_SUBS: list[tuple[re.Pattern[str], object]] = [
    (re.compile(r",\s*the dot means multiply,\s*", re.IGNORECASE), ", "),
    (
        re.compile(r"(?:^|(?<=[.!?]\s)|(?<=>))The dot means multiply,\s+and\s+([a-z\\<])", re.IGNORECASE),
        lambda m: (m.group(1).upper() if m.group(1).isalpha() else m.group(1)),
    ),
    (
        re.compile(
            r",\s*read\s+(?:as\s+)?(?:alpha|beta|gamma|delta|epsilon|eta|theta|"
            r"lambda|mu|nu|xi|pi|rho|sigma|tau|phi|chi|psi|omega|"
            r"[A-Za-z]\s+(?:hat|bar|tilde)|log\s+base\s+ten)\s*,",
            re.IGNORECASE,
        ),
        "",
    ),
    (
        re.compile(
            r",\s*written\s+with\s+a\s+(?:tilde|bar|hat|star|prime)\s+(?:over|under)\s+[^,.]+,",
            re.IGNORECASE,
        ),
        "",
    ),
    (re.compile(r"\s+across\s+the\s+double\s+bar", re.IGNORECASE), ""),
    (re.compile(r",\s*with\s+the\s+double\s+bar\s+separating\s+[^,.]+", re.IGNORECASE), ""),
    (re.compile(r",\s*where\s+the\s+bar\s+(?:means|reads\s+as)\s+given", re.IGNORECASE), ""),
    (
        re.compile(
            r",\s*the\s+bar\s+(?:means|reads\s+as|reading\s+as)\s+given"
            r"(?:,\s*so\s+the\s+right\s+side\s+is\s+the\s+condition\s+and\s+the\s+left\s+side\s+is\s+the\s+event)?",
            re.IGNORECASE,
        ),
        "",
    ),
    (re.compile(r",\s*where\s+the\s+(?:subscript|superscript)\s+(?:means|marks|names|counts)\s+[^,.]+", re.IGNORECASE), ""),
    (re.compile(r"\s+where\s+the\s+(?:subscript|superscript)\s+(?:means|marks|names|counts)\s+[^.,]+", re.IGNORECASE), ""),
    (re.compile(r",\s*the counting numbers\s*,", re.IGNORECASE), ""),
    (re.compile(r",?\s*(?:where|and)\s+the\s+bar\s+reads\s+given(?:\s*,\s*so\s+[^.,]+)?", re.IGNORECASE), ""),
    (re.compile(r",\s*and\s+the\s+dot\s+means\s+it\s+multiplies\s+[^.,]+", re.IGNORECASE), ""),
    (re.compile(r",?\s*written\s+as\s+the\s+letters\s+for\s+\w+\s+in\s+the\s+line,?\s*", re.IGNORECASE), ", "),
    (
        re.compile(
            r"\bThe\s+Greek\s+letter\s+(alpha|beta|gamma|delta|epsilon|eta|theta|lambda|mu|nu|xi|pi|rho|sigma|tau|phi|chi|psi|omega)\b",
            re.IGNORECASE,
        ),
        lambda m: m.group(1).capitalize(),
    ),
]

# Standalone pedantic sentences (matched on a full sentence ending in '.').
_PEDANTIC_SENT_PATTERNS: list[re.Pattern[str]] = [
    re.compile(
        r"^(?:The\s+)?(?:small|big|large|square|curly|opening|closing|open|close|outer|inner)?\s*"
        r"(?:bracket|parenthes(?:is|es)|brace)s?\s+(?:opens?|closes?|holds?)\b[^.]*\.$",
        re.IGNORECASE,
    ),
    re.compile(r"^The dot means multiply\.$", re.IGNORECASE),
    re.compile(r"^The plus adds [^.]+\.$", re.IGNORECASE),
    re.compile(r"^The min reads as the smaller of the two\.$", re.IGNORECASE),
    re.compile(r"^The\s+(?:min|max)\s+(?:takes|picks)\s+the\s+(?:smaller|larger|bigger)\s+of\s+[^.]+\.$", re.IGNORECASE),
    re.compile(r"^The bars mean size,\s*ignoring sign,\s*and max picks the larger of the two\.$", re.IGNORECASE),
    re.compile(r"^The fraction divides [^.]+\.$", re.IGNORECASE),
    re.compile(r"^The arrow means replace\.$", re.IGNORECASE),
    re.compile(r"^The log of a chance is [^.]+\.$", re.IGNORECASE),
    re.compile(r"^The\s+symbol\s+.{1,40}\s+is\s+read\s+[^.]+\.$", re.IGNORECASE),
    re.compile(r"^The\s+double\s+bar\s+separates\s+[^.]+\.$", re.IGNORECASE),
    re.compile(r"^The\s+union\s+sign\s+joins\s+the\s+two\s+sets[^.]*\.$", re.IGNORECASE),
    re.compile(r"^The\s+comma\s+means\s+together\s+and\s+the\s+bar\s+reads\s+as\s+given\.$", re.IGNORECASE),
    re.compile(r"^Read\s+as\s+a\s+whole,\s*[^.]+\.$", re.IGNORECASE),
    re.compile(r"^Read\s+whole,\s*[^.]+\.$", re.IGNORECASE),
    re.compile(r"^Read\s+together,\s*[^.]+\.$", re.IGNORECASE),
    re.compile(r"^(?:Put|Putting\s+(?:it|this|these))\s+together,\s*[^.]+\.$", re.IGNORECASE),
    re.compile(r"^The\s+bar\s+reads\s+given\.$", re.IGNORECASE),
    re.compile(r"^The\s+round\s+brackets?\s+(?:gather|group|hold)\s+[^.]+\.$", re.IGNORECASE),
    re.compile(r"^The\s+equals\s+sign\s+says\s+[^.]+\.$", re.IGNORECASE),
    re.compile(r"^The\s+dots?\s+multiply\s+[^.]+\.$", re.IGNORECASE),
]

# Lightweight detector exported for audit_page.py PED-3 warnings & tests (checks visible text).
PED3_DETECT_RE = re.compile(
    r"\b(?:"
    r"the dot means multiply"
    r"|the (?:small|big|large|square|curly|opening|closing|open|close|outer|inner)\s+(?:bracket|parenthes(?:is|es)|brace)s?\s+(?:opens?|closes?)"
    r"|the min reads as the smaller of the two"
    r"|the (?:min|max) (?:takes|picks) the (?:smaller|larger|bigger)"
    r"|the arrow means replace"
    r"|the fraction divides\b"
    r"|the counting numbers"
    r"|read\s+(?:as\s+)?(?:alpha|beta|gamma|delta|epsilon|eta|theta|lambda|mu|nu|xi|pi|rho|sigma|tau|phi|chi|psi|omega|[A-Za-z]\s+(?:hat|bar|tilde)|sigma\s+sub\s+\w+)"
    r"|written with a (?:tilde|bar|hat|star|prime) (?:over|under)"
    r"|across the double bar"
    r"|the double bar separates"
    r"|the bar (?:means|reads as|reads|reading as) given"
    r"|the dot means it multiplies"
    r"|the round brackets? (?:gather|group|hold)\b"
    r"|the equals sign says\b"
    r"|the greek letter (?:alpha|beta|gamma|delta|epsilon|eta|theta|lambda|mu|nu|xi|pi|rho|sigma|tau|phi|chi|psi|omega)"
    r"|the comma means together"
    r"|the membership sign reads as"
    r"|the union sign joins the two sets"
    r"|where the (?:subscript|superscript) (?:means|marks|names|counts)"
    r"|read (?:as a )?whole,"
    r")\b",
    re.IGNORECASE,
)


def _split_sentences_html(fragment: str) -> list[str]:
    """Split an HTML prose fragment into sentences on '. ' outside tags/math."""
    parts: list[str] = []
    buf: list[str] = []
    in_tag = False
    in_math = False
    i = 0
    n = len(fragment)
    while i < n:
        ch = fragment[i]
        if not in_tag and fragment.startswith("\\(", i):
            in_math = True
            buf.append("\\(")
            i += 2
            continue
        if in_math and fragment.startswith("\\)", i):
            in_math = False
            buf.append("\\)")
            i += 2
            continue
        if not in_math:
            if ch == "<":
                in_tag = True
            elif ch == ">":
                in_tag = False
            elif not in_tag and ch == "." and (i + 1 < n and fragment[i + 1].isspace()):
                buf.append(".")
                parts.append("".join(buf).strip())
                buf = []
                i += 1
                while i < n and fragment[i].isspace():
                    i += 1
                continue
        buf.append(ch)
        i += 1
    tail = "".join(buf).strip()
    if tail:
        parts.append(tail)
    return parts


def _plain_text(html_frag: str) -> str:
    txt = re.sub(r"<[^>]+>", " ", html_frag)
    return re.sub(r"\s+", " ", txt).strip()


def _is_pedantic_sentence(sent_html: str) -> bool:
    plain = _plain_text(sent_html)
    if not plain:
        return False
    return any(rx.match(plain) for rx in _PEDANTIC_SENT_PATTERNS)


def _apply_inline_text_subs(chunk: str) -> tuple[str, int]:
    """Apply inline parenthetical removals to text outside HTML tags."""
    # Preserve HTML tags verbatim; only substitute text nodes.
    pieces = re.split(r"(<[^>]+>)", chunk)
    total = 0
    for idx in range(0, len(pieces), 2):
        txt = pieces[idx]
        if not txt:
            continue
        local_n = 0
        for rx, repl in _INLINE_SUBS:
            txt, n = rx.subn(repl, txt)
            local_n += n
        if local_n:
            total += local_n
            txt = re.sub(r"[ \t]{2,}", " ", txt)
            txt = re.sub(r"\s+([,.;:])", r"\1", txt)
            txt = re.sub(r",\s*,+", ",", txt)
            # Drop stray comma left immediately before a verb after removing an appositive
            txt = re.sub(r",\s+(?=(?:is|are|was|were)\s)", " ", txt)
        pieces[idx] = txt
    return "".join(pieces), total


def _clean_eq_block(inner: str) -> tuple[str, int]:
    """Remove standalone pedantic sentences inside .eq-why / .eq-why-part while keeping >= 1 sentence."""
    sents = _split_sentences_html(inner)
    if len(sents) <= 1:
        return inner, 0
    kept: list[str] = []
    removed = 0
    for idx, s in enumerate(sents):
        remaining_after = len(sents) - idx - 1
        if _is_pedantic_sentence(s) and (len(kept) + remaining_after >= 1):
            removed += 1
        else:
            kept.append(s)
    if not removed:
        return inner, 0
    return " ".join(kept), removed


def clean_section_html(html: str) -> tuple[str, int]:
    """Clean basic-algebra pedantry from one HTML section. Returns (cleaned, count)."""
    # Protect <script>, <style>, <pre>, <code>.
    segs = _PROTECTED_RE.split(html)
    total = 0
    for idx in range(0, len(segs), 2):
        seg = segs[idx]
        # 1. Strip standalone pedantic sentences in .eq-why / .eq-why-part blocks
        def _repl_block(m: re.Match[str]) -> str:
            nonlocal total
            new_inner, n = _clean_eq_block(m.group(2))
            total += n
            return m.group(1) + new_inner + m.group(3)

        seg = _BLOCK_RE.sub(_repl_block, seg)
        # 2. Strip inline pedantic parentheticals everywhere outside protected tags/attrs
        seg, n_in = _apply_inline_text_subs(seg)
        total += n_in
        segs[idx] = seg
    return "".join(segs), total


def find_pedantry_hits(html: str) -> list[str]:
    """Return short plain-text excerpts matching PED3_DETECT_RE in visible prose."""
    cleaned = _PROTECTED_RE.sub(" ", html)
    plain = _plain_text(cleaned)
    return [m.group(0) for m in PED3_DETECT_RE.finditer(plain)]


def process_repo(repo_root: str, apply: bool = False) -> tuple[int, int]:
    files_changed = 0
    total_removed = 0
    pattern = os.path.join(repo_root, "tutorials", "*", "*", "sections", "*.html")
    for fp in sorted(glob.glob(pattern)):
        with open(fp, "r", encoding="utf-8") as fh:
            orig = fh.read()
        new_html, n = clean_section_html(orig)
        if n > 0 and new_html != orig:
            files_changed += 1
            total_removed += n
            rel = os.path.relpath(fp, repo_root)
            print(f"{'CLEANED' if apply else 'WOULD CLEAN'} {rel}: {n} hit(s)")
            if apply:
                with open(fp, "w", encoding="utf-8") as fh:
                    fh.write(new_html)
    print(
        f"clean_basic_math_pedantry: {total_removed} hit(s) across {files_changed} file(s)"
        + ("" if apply else " (dry-run; pass --apply to write)")
    )
    return files_changed, total_removed


def main() -> int:
    ap = argparse.ArgumentParser(description="Remove basic-algebra pedantry from tutorial HTML sections (PED-3).")
    ap.add_argument("--repo", default=os.getcwd(), help="Repository root")
    ap.add_argument("--apply", action="store_true", help="Write changes in place")
    args = ap.parse_args()
    process_repo(args.repo, apply=args.apply)
    return 0


if __name__ == "__main__":
    sys.exit(main())
