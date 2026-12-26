#!/usr/bin/env python3
"""Remove print() calls, assert guards, and .output printed-result boxes from tutorial HTML.

Remaps data-cs line ranges on <pre class="cs"> blocks automatically when lines are
removed, and drops any paired ol.cs-notes <li> whose entire band becomes empty.
Report-only by default; pass --apply to write files in place.
"""
from __future__ import annotations

import argparse
import glob
import html as htmllib
import os
import re
import sys
from bs4 import BeautifulSoup

OUTPUT_CLASSES = {"output", "code-out", "py-out", "print-out"}


def _stmt_end_line(lines: list[str], start: int) -> int:
    """Return inclusive end index of a Python statement starting at `start`, balancing ()[]{} and \\."""
    depth = 0
    in_str: str | None = None
    i = start
    while i < len(lines):
        line = lines[i]
        j = 0
        while j < len(line):
            ch = line[j]
            if in_str:
                if ch == "\\":
                    j += 2
                    continue
                if ch == in_str:
                    in_str = None
            else:
                if ch == "#":
                    break
                if ch in ("'", '"'):
                    if line[j : j + 3] == ch * 3:
                        in_str = ch * 3
                        j += 3
                        continue
                    in_str = ch
                elif ch in "([{":
                    depth += 1
                elif ch in ")]}" and depth > 0:
                    depth -= 1
            j += 1
        stripped = line.rstrip()
        if depth == 0 and not stripped.endswith("\\"):
            break
        i += 1
    return min(i, len(lines) - 1)


def _strip_python_code(code_text: str) -> tuple[str, set[int], int]:
    """Remove standalone print(...) and assert ... statements.

    Returns (new_code, removed_1based_lines, removed_stmt_count).
    If a removed statement was the sole body of a block ending with ':', replace with '<indent>pass'.
    """
    lines = code_text.splitlines()
    if not lines:
        return code_text, set(), 0

    to_remove: set[int] = set()
    stmt_count = 0
    i = 0
    while i < len(lines):
        m = re.match(r"^(\s*)(print\s*\(|assert\b)", lines[i])
        if m:
            end = _stmt_end_line(lines, i)
            for k in range(i, end + 1):
                to_remove.add(k)
            stmt_count += 1
            i = end + 1
            continue
        i += 1

    if not to_remove:
        return code_text, set(), 0

    # Check if removing a statement leaves a header ending in ':' with no indented body
    new_lines: list[str] = []
    removed_1based: set[int] = set()
    kept_old_idx: list[int] = []

    i = 0
    while i < len(lines):
        if i in to_remove:
            # Find previous kept non-empty/non-comment line
            prev = None
            for p_idx in range(len(new_lines) - 1, -1, -1):
                ps = new_lines[p_idx].strip()
                if ps and not ps.startswith("#"):
                    prev = new_lines[p_idx]
                    break
            if prev is not None and re.sub(r"#.*$", "", prev).rstrip().endswith(":"):
                prev_indent = len(prev) - len(prev.lstrip())
                cur_indent = len(lines[i]) - len(lines[i].lstrip())
                # Look ahead to next kept non-empty line
                nxt = None
                for n_idx in range(i + 1, len(lines)):
                    if n_idx in to_remove:
                        continue
                    ns = lines[n_idx].strip()
                    if ns and not ns.startswith("#"):
                        nxt = lines[n_idx]
                        break
                nxt_indent = (len(nxt) - len(nxt.lstrip())) if nxt is not None else -1
                if cur_indent > prev_indent and nxt_indent <= prev_indent:
                    new_lines.append(" " * cur_indent + "pass")
                    kept_old_idx.append(i)
                    # Skip remaining lines in this contiguous removed block safely
                    j = i + 1
                    while j in to_remove:
                        removed_1based.add(j + 1)
                        j += 1
                    i = j
                    continue
            removed_1based.add(i + 1)
            i += 1
            continue
        new_lines.append(lines[i])
        kept_old_idx.append(i)
        i += 1

    # Trim trailing blank lines left at the end of the snippet
    while new_lines and not new_lines[-1].strip():
        old_i = kept_old_idx.pop()
        removed_1based.add(old_i + 1)
        new_lines.pop()

    # Collapse consecutive blank lines > 2
    final_lines: list[str] = []
    final_old_idx: list[int] = []
    blank_run = 0
    for ln, oi in zip(new_lines, kept_old_idx):
        if not ln.strip():
            blank_run += 1
            if blank_run > 1:
                removed_1based.add(oi + 1)
                continue
        else:
            blank_run = 0
        final_lines.append(ln)
        final_old_idx.append(oi)

    return "\n".join(final_lines), removed_1based, stmt_count


def _remap_data_cs(dcs: str, total_old: int, removed_1based: set[int]) -> tuple[str, list[int]]:
    """Remap comma-separated data-cs ranges (e.g. '1-3,4-6') after removing lines.

    Returns (new_data_cs, kept_band_0based_indices).
    """
    if not dcs.strip():
        return "", []
    old_to_new: dict[int, int] = {}
    new_ln = 0
    for old_ln in range(1, total_old + 1):
        if old_ln not in removed_1based:
            new_ln += 1
            old_to_new[old_ln] = new_ln

    new_ranges: list[str] = []
    kept_bands: list[int] = []
    for bi, tok in enumerate(dcs.split(",")):
        tok = tok.strip()
        if not tok:
            continue
        if "-" in tok:
            a_s, b_s = tok.split("-", 1)
            a, b = int(a_s), int(b_s)
        else:
            a = b = int(tok)
        mapped = [old_to_new[x] for x in range(a, b + 1) if x in old_to_new]
        if not mapped:
            continue
        kept_bands.append(bi)
        lo, hi = min(mapped), max(mapped)
        new_ranges.append(f"{lo}-{hi}" if lo != hi else str(lo))
    return ",".join(new_ranges), kept_bands


def _find_paired_notes(pre_tag) -> tuple[object | None, object | None]:
    """Find paired ol.cs-notes (either directly next sibling or inside following .code-drop)."""
    nxt = pre_tag.find_next_sibling()
    if not nxt:
        return None, None
    cls = nxt.get("class") or []
    if nxt.name == "ol" and "cs-notes" in cls:
        return nxt, None
    if "code-drop" in cls:
        ol = nxt.find("ol", class_="cs-notes")
        return ol, nxt
    return None, None


def clean_html_file(orig: str) -> tuple[str, dict[str, int]]:
    """Clean print(), assert, and .output boxes from one HTML section."""
    stats = {"prints_asserts": 0, "output_boxes": 0, "pre_removed": 0}
    if not re.search(r"print\s*\(|assert\b|\boutput\b|\bcode-out\b|\bpy-out\b|\bprint-out\b", orig):
        return orig, stats

    # Use regex/string preservation carefully ONLY where BeautifulSoup won't break partial fragments:
    # We locate each <pre ...><code ...>...</code></pre> and each <div/pre class="output">...</div> by BS4
    # only if matching counts > 0, and re-serialize cleanly if modified.
    soup = BeautifulSoup(orig, "html.parser")
    changed = False

    # 1. Remove .output / printed-result boxes
    for el in list(soup.find_all(class_=lambda c: c and bool(set(c if isinstance(c, list) else c.split()) & OUTPUT_CLASSES))):
        # Avoid stripping nested children if parent already decomposed
        if el.parent is None:
            continue
        el.decompose()
        stats["output_boxes"] += 1
        changed = True

    # 2. Clean <pre> blocks containing print(...) or assert ...
    for pre in list(soup.find_all("pre")):
        if pre.parent is None:
            continue
        code_el = pre.find("code")
        target = code_el if code_el is not None else pre
        raw_code = target.get_text()
        if not re.search(r"^\s*(?:print\s*\(|assert\b)", raw_code, re.M):
            continue
        total_old = len(raw_code.splitlines())
        new_code, removed_1based, stmt_count = _strip_python_code(raw_code)
        if stmt_count == 0:
            continue
        stats["prints_asserts"] += stmt_count
        changed = True

        ol, drop_wrap = _find_paired_notes(pre)
        dcs = (pre.get("data-cs") or "").strip()

        if not new_code.strip():
            # Whole block was print/assert only — remove it and its paired notes/drop
            pre.decompose()
            if drop_wrap is not None:
                drop_wrap.decompose()
            elif ol is not None:
                ol.decompose()
            stats["pre_removed"] += 1
            continue

        # Update code text (drop stale hljs spans so tutorial-nav.js re-highlights cleanly)
        if code_el is not None:
            code_el.clear()
            code_el.string = new_code
            if code_el.has_attr("data-highlighted"):
                del code_el["data-highlighted"]
        else:
            pre.clear()
            pre.string = new_code

        # Remap data-cs and notes
        if dcs:
            new_dcs, kept_bands = _remap_data_cs(dcs, total_old, removed_1based)
            if new_dcs:
                pre["data-cs"] = new_dcs
            else:
                del pre["data-cs"]
                pre["data-cs-allow-unbanded"] = ""
            if ol is not None:
                lis = ol.find_all("li", recursive=False)
                if len(kept_bands) == 0:
                    if drop_wrap is not None:
                        drop_wrap.decompose()
                    else:
                        ol.decompose()
                elif len(kept_bands) < len(lis):
                    for idx, li in enumerate(lis):
                        if idx not in kept_bands:
                            li.decompose()
                    # Renumber .cs-n badges sequentially 1..N
                    for new_num, li in enumerate(ol.find_all("li", recursive=False), 1):
                        badge = li.find(class_="cs-n")
                        if badge:
                            badge.string = str(new_num)

    if not changed:
        return orig, stats
    return str(soup), stats


def process_repo(repo_root: str, apply: bool = False) -> dict[str, int]:
    totals = {"files": 0, "prints_asserts": 0, "output_boxes": 0, "pre_removed": 0}
    for fp in sorted(glob.glob(os.path.join(repo_root, "tutorials", "*", "*", "sections", "*.html"))):
        with open(fp, "r", encoding="utf-8") as fh:
            orig = fh.read()
        new_html, st = clean_html_file(orig)
        if st["prints_asserts"] or st["output_boxes"]:
            totals["files"] += 1
            for k in ("prints_asserts", "output_boxes", "pre_removed"):
                totals[k] += st[k]
            rel = os.path.relpath(fp, repo_root)
            print(f"{'CLEANED' if apply else 'WOULD CLEAN'} {rel}: stmts={st['prints_asserts']}, outputs={st['output_boxes']}, pre_removed={st['pre_removed']}")
            if apply:
                with open(fp, "w", encoding="utf-8") as fh:
                    fh.write(new_html)
    print(f"clean_code_prints_and_asserts: {totals}")
    return totals


def main() -> int:
    ap = argparse.ArgumentParser(description="Remove print(), assert, and .output boxes from tutorial HTML.")
    ap.add_argument("--repo", default=os.getcwd())
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    process_repo(args.repo, apply=args.apply)
    return 0


if __name__ == "__main__":
    sys.exit(main())
