#!/usr/bin/env python3
"""Byte-exact modular splitter for monolithic tutorial HTML files.

Slices root `<slug>.html` by exact raw character offsets (NEVER lxml re-serialization,
so SVG camelCase attributes like `viewBox` and KaTeX `\\(...\\)` stay 100% intact) into:
  tutorials/<category>/<slug>/
    manifest.json        (assembly order + .built-sha256)
    00-head.html         (everything before <style>)
    page.css             (inline <style> content)
    sections/            (each <section>...</section> and interstitial chunks)
    figures/             (each inline <svg>...</svg> replaced by <!-- @include figures/... -->)
    scripts/             (each inline <script>...</script> replaced by <!-- @include scripts/... -->)

Immediately verifies byte-for-byte round-trip equality with `<slug>.html`; aborts if even 1 byte differs!

Usage:
  python3 split_page.py <slug> [--repo <dir>] [--sync]
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import sys

STYLE_RE = re.compile(r"(<style\b[^>]*>)(.*?)(</style>)", re.S | re.I)
SECTION_RE = re.compile(r"<section\b[^>]*>.*?</section>", re.S | re.I)
SVG_RE = re.compile(r"<svg\b[^>]*>.*?</svg>", re.S | re.I)
INLINE_SCRIPT_RE = re.compile(r"(<script\b(?![^>]*\bsrc=)[^>]*>)(.*?)(</script>)", re.S | re.I)
ID_ATTR_RE = re.compile(r'\bid=["\']([^"\']+)["\']')
INCLUDE_RE = re.compile(r"<!-- @include ([a-zA-Z0-9_./-]+) -->")


def lookup_category(repo: str, slug: str) -> str:
    tpath = os.path.join(repo, "tutorials.json")
    if not os.path.isfile(tpath):
        return "misc"
    data = json.load(open(tpath, encoding="utf-8"))
    target = f"{slug}.html"
    for cat in data.get("categories", []):
        found = [False]

        def walk(x):
            if found[0]:
                return
            if isinstance(x, dict):
                if x.get("href") == target:
                    found[0] = True
                    return
                for v in x.values():
                    walk(v)
            elif isinstance(x, list):
                for i in x:
                    walk(i)

        walk(cat)
        if found[0]:
            return cat.get("id", "misc")
    return "misc"


def _slug_name(s: str, fallback: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "-", s).strip("-").lower()
    return cleaned[:40] or fallback


def _extract_assets(chunk: str, out_dir: str, fig_counter: list, script_counter: list) -> str:
    """Extract inline <svg> and inline <script> blocks into figures/ and scripts/ using exact include tokens."""
    def _repl_svg(m):
        raw_svg = m.group(0)
        fig_counter[0] += 1
        im = ID_ATTR_RE.search(raw_svg[:200])
        fig_dir = os.path.join(out_dir, "figures")
        prefix = f"{fig_counter[0]:02d}-"
        existing = []
        if os.path.isdir(fig_dir):
            existing = sorted(f for f in os.listdir(fig_dir) if f.startswith(prefix) and f.endswith(".svg"))
        chosen = None
        for ex in existing:
            ex_path = os.path.join(fig_dir, ex)
            try:
                if open(ex_path, encoding="utf-8").read() == raw_svg:
                    chosen = ex
                    break
            except OSError:
                pass
        fname = chosen or f"{prefix}{_slug_name(im.group(1) if im else '', f'fig-{fig_counter[0]}')}.svg"
        rel = f"figures/{fname}"
        full = os.path.join(out_dir, rel)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as f:
            f.write(raw_svg)
        return f"<!-- @include {rel} -->"

    def _repl_script(m):
        open_tag, body, close_tag = m.group(1), m.group(2), m.group(3)
        if len(body.strip()) < 20:
            return m.group(0)
        script_counter[0] += 1
        fname = f"{script_counter[0]:02d}-inline.js"
        rel = f"scripts/{fname}"
        full = os.path.join(out_dir, rel)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as f:
            f.write(body)
        return f"{open_tag}<!-- @include {rel} -->{close_tag}"

    # Extract inline <script> BEFORE <svg> so JS strings containing '<svg>...</svg>' stay intact!
    chunk = INLINE_SCRIPT_RE.sub(_repl_script, chunk)
    chunk = SVG_RE.sub(_repl_svg, chunk)
    return chunk


def assemble_from_dir(src_dir: str) -> str:
    manifest = json.load(open(os.path.join(src_dir, "manifest.json"), encoding="utf-8"))
    parts = []
    for rel in manifest["parts"]:
        content = open(os.path.join(src_dir, rel), encoding="utf-8").read()

        def _inc(m):
            inc_path = os.path.join(src_dir, m.group(1))
            return open(inc_path, encoding="utf-8").read()

        content = INCLUDE_RE.sub(_inc, content)
        parts.append(content)
    return "".join(parts)


def split_page(repo: str, slug: str, sync: bool = False) -> str:
    html_path = os.path.join(repo, f"{slug}.html")
    if not os.path.isfile(html_path):
        raise FileNotFoundError(f"{html_path} not found")

    raw = open(html_path, encoding="utf-8").read()
    raw_sha = hashlib.sha256(raw.encode("utf-8")).hexdigest()
    category = lookup_category(repo, slug)
    out_dir = os.path.join(repo, "tutorials", category, slug)

    if os.path.exists(out_dir):
        if not sync:
            raise FileExistsError(f"{out_dir} already exists. Pass --sync to re-split from {slug}.html.")
        shutil.rmtree(out_dir)

    os.makedirs(os.path.join(out_dir, "sections"), exist_ok=True)
    parts = []
    fig_counter = [0]
    script_counter = [0]

    # 1. Split first inline <style> block into page.css if present
    sm = STYLE_RE.search(raw)
    if sm:
        before_style = raw[:sm.start(2)]
        css_body = sm.group(2)
        after_style = raw[sm.end(2):]

        open(os.path.join(out_dir, "00-head.html"), "w", encoding="utf-8").write(before_style)
        open(os.path.join(out_dir, "page.css"), "w", encoding="utf-8").write(css_body)
        parts.extend(["00-head.html", "page.css"])
        rest = after_style
    else:
        rest = raw

    # 2. Split <section>...</section> blocks; if none exist, split cleanly at each <h2 ...> boundary
    sec_matches = list(SECTION_RE.finditer(rest))
    cursor = 0
    sec_num = 0
    if sec_matches:
        for m in sec_matches:
            if m.start() > cursor:
                pre = rest[cursor:m.start()]
                rel = f"sections/{sec_num:02d}-preamble.html"
                pre_out = _extract_assets(pre, out_dir, fig_counter, script_counter)
                open(os.path.join(out_dir, rel), "w", encoding="utf-8").write(pre_out)
                parts.append(rel)
                sec_num += 1
            sec_raw = m.group(0)
            im = ID_ATTR_RE.search(sec_raw[:160])
            sname = _slug_name(im.group(1) if im else "", f"sec-{sec_num}")
            rel = f"sections/{sec_num:02d}-{sname}.html"
            sec_out = _extract_assets(sec_raw, out_dir, fig_counter, script_counter)
            open(os.path.join(out_dir, rel), "w", encoding="utf-8").write(sec_out)
            parts.append(rel)
            sec_num += 1
            cursor = m.end()
        if cursor < len(rest):
            tail = rest[cursor:]
            rel = f"sections/{sec_num:02d}-tail.html"
            tail_out = _extract_assets(tail, out_dir, fig_counter, script_counter)
            open(os.path.join(out_dir, rel), "w", encoding="utf-8").write(tail_out)
            parts.append(rel)
    else:
        h2_starts = [m.start() for m in re.finditer(r"<h2\b", rest, re.I)]
        cuts = [0] + [p for p in h2_starts if p > 0] + [len(rest)]
        for i in range(len(cuts) - 1):
            chunk = rest[cuts[i]:cuts[i + 1]]
            if not chunk:
                continue
            if i == 0:
                sname = "intro"
            else:
                hm = re.search(r"<h2[^>]*>(.*?)</h2>", chunk[:300], re.S | re.I)
                htxt = re.sub(r"<[^>]+>", "", hm.group(1)) if hm else f"sec-{i}"
                sname = _slug_name(htxt, f"sec-{i}")
            rel = f"sections/{sec_num:02d}-{sname}.html"
            chunk_out = _extract_assets(chunk, out_dir, fig_counter, script_counter)
            open(os.path.join(out_dir, rel), "w", encoding="utf-8").write(chunk_out)
            parts.append(rel)
            sec_num += 1

    manifest = {
        "slug": slug,
        "category": category,
        "parts": parts,
        "builtSha256": raw_sha,
    }
    with open(os.path.join(out_dir, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    with open(os.path.join(out_dir, ".built-sha256"), "w", encoding="utf-8") as f:
        f.write(raw_sha + "\n")

    # 3. Hard safety invariant: assert 100% byte-identical round-trip!
    rebuilt = assemble_from_dir(out_dir)
    if rebuilt != raw:
        shutil.rmtree(out_dir)
        raise RuntimeError(f"ABORTED: split->build round-trip for {slug}.html was NOT byte-identical!")

    return out_dir


def main():
    ap = argparse.ArgumentParser(description="Byte-exact splitter from root <slug>.html into tutorials/<cat>/<slug>/.")
    ap.add_argument("slug", help="Tutorial slug (e.g. actor-critic)")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--sync", action="store_true", help="Overwrite existing tutorials/<cat>/<slug>/ from root HTML")
    args = ap.parse_args()

    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    out_dir = split_page(os.path.abspath(args.repo), slug, sync=args.sync)
    m = json.load(open(os.path.join(out_dir, "manifest.json"), encoding="utf-8"))
    print(f"Split {slug}.html -> {os.path.relpath(out_dir, os.path.abspath(args.repo))} "
          f"({len(m['parts'])} parts, byte-identical round-trip VERIFIED, sha256={m['builtSha256'][:12]})")


if __name__ == "__main__":
    main()
