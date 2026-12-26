#!/usr/bin/env python3
"""Remove basic undergrad-engineering math symbols, operators, punctuation, and
standard functions from .eq-legend blocks across modular tutorials.

Rule (Ramin 2026-12-25): Equation legends only introduce NEW variables and
genuinely new concepts for that tutorial — never =, +, -, *, /, fraction bar,
sum, product, min, max, argmin, argmax, log, ln, exp, sin, cos, tan, sqrt,
colon, semicolon, curly brackets, double bar, cases, or basic calculus notation.

Usage:
  python3 skills/tutorial-studio/tools/prune_basic_legend_terms.py [--apply] [--repo .]
"""
from __future__ import annotations

import argparse
import glob
import html
import re
from pathlib import Path

# Match the exact TeX expression inside <var>\(...\)</var> for a basic symbol/operator/fn
BASIC_TEX_RE = re.compile(
    r"^(?:"
    r"[=+\-−×·÷/:;|!,()\[\]{}\s\\,]+"
    r"|\\(?:sum|prod|int|iint|oint|partial|nabla|cdot|times|div|pm|mp|approx|equiv|sim|propto"
    r"|le|leq|ge|geq|ne|neq|lt|gt|in|notin|subset|subseteq|cup|cap|to|rightarrow|leftarrow|Rightarrow|mapsto|odot"
    r"|min|max|inf|sup|lim|log|ln|exp|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|sinh|cosh|tanh|sqrt|frac|dfrac"
    r"|arg\s*\\?(?:min|max)|operatorname\{(?:min|max|argmin|argmax|log|ln|exp|sin|cos|tan|sqrt)\}"
    r"|mathrm\{(?:min|max|argmin|argmax|log|ln|exp|sin|cos|tan|sqrt)\}"
    r"|mathbb\{E\}"
    r"|\{|\}|\||\\||lbrace|rbrace|langle|rangle|lfloor|rfloor|lceil|rceil"
    r"|dots|cdots|ldots|vdots|ddots|forall|exists"
    r")(?:_\{?[^{}\s]+\}?|\^\{?[^{}\s]+\}?)?(?:\s|\\,|\\;|\\:|\\!)*)+"
    r"|^(?:min|max|argmin|argmax|log|ln|exp|sin|cos|tan|sqrt|frac|sum|prod|lim|dx|dy|dt|\^2|E\[\\cdot\])$",
    re.I,
)

# Also catch plain-text descriptions of basic operators/punctuation
BASIC_DESC_RE = re.compile(
    r"^(?:the\s+)?(?:"
    r"equals?|is equal to|plus\b|minus\b|times\b|divided by|fraction bar|the fraction bar"
    r"|curly brackets?|braces?|cases,\s*one case per line|double bar|the double bar"
    r"|colon\b|semicolon\b|such that\b|given,\s*written before"
    r"|sum\b|sums\b|summation\b|adds over\b|product\b|entry-by-entry product|dot product|square root\b|square of\b|natural log\b|logarithm\b"
    r"|exponential\b|cosine\b|sine\b|tangent\b|minimum\b|maximum\b|smallest value\b|largest value\b|smaller of two\b"
    r"|larger of two\b|expected value\b|the average\b|average over\b|with the [a-z ]+ added$"
    r")",
    re.I,
)

ITEM_RE = re.compile(
    r'<span[^>]*class=["\'][^"\']*\beq-item\b[^"\']*["\'][^>]*>(?:(?!<span[^>]*class=["\'][^"\']*\beq-item\b).)*?</span>\s*',
    re.S,
)
LEGEND_RE = re.compile(
    r'(<div[^>]*class=["\'][^"\']*\beq-legend\b[^"\']*["\'][^>]*>)(.*?)(</div>)',
    re.S,
)


def is_basic_legend_item(item_html: str) -> bool:
    """Return True if an .eq-item span defines only a basic undergrad symbol/operator/fn."""
    # Extract inner TeX if present inside <var>\(...\)</var>
    tex_m = re.search(r'<var[^>]*>\s*\\\(\s*(.*?)\s*\\\)\s*</var>', item_html, re.S)
    tex = html.unescape(tex_m.group(1)).strip() if tex_m else ""
    # Strip the swatch span and var tag to inspect plain English description
    no_sw = re.sub(r'<span[^>]*class=["\']eq-sw["\'][^>]*>.*?</span>', "", item_html, flags=re.S)
    no_var = re.sub(r'<var[^>]*>.*?</var>', "", no_sw, flags=re.S)
    desc = re.sub(r"<[^>]+>", " ", no_var)
    desc = html.unescape(desc)
    desc = re.sub(r"\s+", " ", desc).strip(" :—–-.,;")

    if tex:
        # Never drop domain-specific math blackboard/calligraphic/Greek/sub/superscripted variables
        # unless it is literally a bare operator/punctuation/standard function.
        if BASIC_TEX_RE.fullmatch(tex):
            return True
    if desc and BASIC_DESC_RE.match(desc):
        # Allow dropping bare \mathbb{E}, \sum_{ij}, \odot, min, ⟨,⟩, cos(a,b), Σ i
        if re.search(r"^(?:the\s+)?(?:dot product|smallest value|entry-by-entry product|average(?:\s+over\s+[a-z]+)?|expected value|sum over|adds over|square of)", desc, re.I):
            return True
        # Safety check: if tex is a named domain variable like \mathcal{R}, \pi_\theta, \mathbb{D}_{\mathrm{KL}}, keep it
        if tex and re.search(r"\\(?:mathbb|mathcal|alpha|beta|gamma|delta|theta|phi|psi|pi|rho|sigma|tau|lambda|mu|nu|omega|eta|epsilon|varepsilon)", tex):
            if tex.strip() != r"\mathbb{E}":
                return False
        if tex and len(re.sub(r"[^A-Za-z]", "", tex)) >= 1 and not BASIC_TEX_RE.fullmatch(tex):
            return False
        return True
    if desc and re.search(r"(?:^|\b)(?:adds over every cell|sum over instance and depth|the fraction bar work entry by entry|the cosine of the two vectors)$", desc, re.I):
        return True
    if re.search(r"⟨\s*,\s*⟩", item_html) and "dot product" in desc.lower():
        return True
    return False


def _split_eq_items(legend_body: str) -> list[str]:
    """Split legend inner HTML into balanced <span class="eq-item">...</span> chunks."""
    items: list[str] = []
    pos = 0
    for m in re.finditer(r'<span[^>]*class=["\'][^"\']*\beq-item\b[^"\']*["\'][^>]*>', legend_body):
        start = m.start()
        if start < pos:
            continue
        depth = 0
        i = start
        end = len(legend_body)
        for tm in re.finditer(r"</?span\b[^>]*>", legend_body[start:], re.I):
            tag = tm.group(0)
            if tag.startswith("</"):
                depth -= 1
                if depth == 0:
                    end = start + tm.end()
                    break
            elif not tag.endswith("/>"):
                depth += 1
        items.append(legend_body[start:end])
        pos = end
    return items


def prune_section_html(txt: str) -> tuple[str, int, int]:
    """Return (updated_html, total_items_seen, removed_count)."""
    total_seen = 0
    removed = 0

    def _fix_legend(m: re.Match) -> str:
        nonlocal total_seen, removed
        open_t, body, close_t = m.group(1), m.group(2), m.group(3)
        items = _split_eq_items(body)
        if not items:
            return m.group(0)
        total_seen += len(items)
        kept = []
        loc_rem = 0
        for it in items:
            if is_basic_legend_item(it):
                loc_rem += 1
            else:
                kept.append(it)
        if loc_rem == 0:
            return m.group(0)
        removed += loc_rem
        if not kept:
            return ""
        return open_t + "\n" + "\n".join(kept) + "\n" + close_t

    updated = LEGEND_RE.sub(_fix_legend, txt)
    return updated, total_seen, removed


def main() -> int:
    ap = argparse.ArgumentParser(description="Prune basic undergrad symbols from .eq-legend blocks.")
    ap.add_argument("--apply", action="store_true", help="Write changes to disk")
    ap.add_argument("--repo", default=".", help="Repository root")
    args = ap.parse_args()
    repo = Path(args.repo).resolve()
    files = 0
    total_seen = 0
    total_rem = 0
    for mp in sorted(glob.glob(str(repo / "tutorials/*/*/manifest.json"))):
        for sec in sorted(Path(mp).parent.glob("sections/*.html")):
            orig = sec.read_text(encoding="utf-8")
            upd, seen, rem = prune_section_html(orig)
            total_seen += seen
            total_rem += rem
            if rem and upd != orig:
                files += 1
                if args.apply:
                    sec.write_text(upd, encoding="utf-8")
    mode = "APPLIED" if args.apply else "DRY-RUN"
    print(f"prune_basic_legend_terms ({mode}): total_items={total_seen} removed={total_rem} files={files}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
