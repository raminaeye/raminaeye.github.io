#!/usr/bin/env python3
"""Compile modular tutorials/<category>/<slug>/ back into self-contained root <slug>.html.

Safety features:
  1. Inlines all CSS, sections, SVGs, and JS so wt-sw.js offline playback works with 0 extra fetches.
  2. Checks .built-sha256 guard: refuses to overwrite <slug>.html if modified externally since last build
     (prevents clobbering edits made by another agent; pass --force to override or run split_page.py --sync).
  3. Optional --verify runs audit_page.py + refresh_fingerprint.py + check_markers.py --post.

Usage:
  python3 build_page.py <slug> [--repo <dir>] [--force] [--verify]
"""
import argparse
import glob
import hashlib
import json
import os
import re
import subprocess
import sys

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, TOOLS_DIR)
from split_page import assemble_from_dir, split_page

MATH_SPAN_RE = re.compile(r"(\\\(.*?\\\)|\\\[.*?\\\])", re.S)


def protect_math_for_bs4(html: str):
    """Replace \\(...\\) and \\[...\\] spans with inert tokens so BeautifulSoup/lxml never parses <t or <API> inside LaTeX as HTML tags."""
    saved = []

    def _sub(m):
        idx = len(saved)
        saved.append(m.group(0))
        return f"__WT_MATH_TOKEN_{idx}__"

    return MATH_SPAN_RE.sub(_sub, html), saved


def restore_math_from_bs4(html: str, saved) -> str:
    for idx, orig in enumerate(saved):
        html = html.replace(f"__WT_MATH_TOKEN_{idx}__", orig)
    return restore_svg_case(html)


SVG_CASE_MAP = [
    ("viewbox=", "viewBox="),
    ("preserveaspectratio=", "preserveAspectRatio="),
    ("markerwidth=", "markerWidth="),
    ("markerheight=", "markerHeight="),
    ("refx=", "refX="),
    ("refy=", "refY="),
    ("markerunits=", "markerUnits="),
    ("gradientunits=", "gradientUnits="),
    ("gradienttransform=", "gradientTransform="),
    ("patternunits=", "patternUnits="),
    ("patterntransform=", "patternTransform="),
    ("clippathunits=", "clipPathUnits="),
    ("spreadmethod=", "spreadMethod="),
    ("textlength=", "textLength="),
    ("lengthadjust=", "lengthAdjust="),
    ("startoffset=", "startOffset="),
    ("stddeviation=", "stdDeviation="),
    ("<clippath", "<clipPath"),
    ("</clippath>", "</clipPath>"),
    ("<lineargradient", "<linearGradient"),
    ("</lineargradient>", "</linearGradient>"),
    ("<radialgradient", "<radialGradient"),
    ("</radialgradient>", "</radialGradient>"),
    ("<foreignobject", "<foreignObject"),
    ("</foreignobject>", "</foreignObject>"),
    ("<fegaussianblur", "<feGaussianBlur"),
    ("</fegaussianblur>", "</feGaussianBlur>"),
    ("<feoffset", "<feOffset"),
    ("</feoffset>", "</feOffset>"),
    ("<femerge", "<feMerge"),
    ("</femerge>", "</feMerge>"),
    ("<femergenode", "<feMergeNode"),
    ("</femergenode>", "</feMergeNode>"),
    ("<fedropshadow", "<feDropShadow"),
    ("</fedropshadow>", "</feDropShadow>"),
]


def restore_svg_case(html: str) -> str:
    """Restore SVG camelCase tags/attributes lowercased by BeautifulSoup lxml."""
    for lo, cc in SVG_CASE_MAP:
        if lo in html:
            html = html.replace(lo, cc)
    return html


def find_source_dir(repo: str, slug: str) -> str:
    matches = glob.glob(os.path.join(repo, "tutorials", "*", slug, "manifest.json"))
    if not matches:
        raise FileNotFoundError(f"No modular source found at tutorials/*/{slug}/manifest.json. Run split_page.py {slug} first.")
    return os.path.dirname(matches[0])


def load_page_html(repo: str, slug_or_html: str) -> str:
    """Return full HTML for a tutorial, preferring modular tutorials/*/<slug>/ when present so stale root HTMLs never shadow edits."""
    html_name = slug_or_html if slug_or_html.endswith(".html") else f"{slug_or_html}.html"
    slug = html_name[:-5]
    if glob.glob(os.path.join(repo, "tutorials", "*", slug, "manifest.json")):
        src_dir = find_source_dir(repo, slug)
        return assemble_from_dir(src_dir)
    html_path = os.path.join(repo, html_name)
    if os.path.isfile(html_path):
        return open(html_path, encoding="utf-8").read()
    src_dir = find_source_dir(repo, slug)
    return assemble_from_dir(src_dir)


def save_page_html(repo: str, slug_or_html: str, content: str) -> str:
    """Write updated HTML either directly to root <slug>.html (if it existed on disk) or sync back into tutorials/*/<slug>/ without leaving a duplicate root HTML."""
    html_name = slug_or_html if slug_or_html.endswith(".html") else f"{slug_or_html}.html"
    slug = html_name[:-5]
    html_path = os.path.join(repo, html_name)
    existed = os.path.isfile(html_path)
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(content)
    if glob.glob(os.path.join(repo, "tutorials", "*", slug, "manifest.json")):
        try:
            split_page(repo, slug, sync=True)
        finally:
            if not existed and os.path.isfile(html_path):
                os.remove(html_path)
        return html_path if existed else find_source_dir(repo, slug)
    return html_path


def build_page(repo: str, slug: str, force: bool = False) -> str:
    src_dir = find_source_dir(repo, slug)
    out_path = os.path.join(repo, f"{slug}.html")
    guard_path = os.path.join(src_dir, ".built-sha256")

    if os.path.isfile(out_path) and os.path.isfile(guard_path) and not force:
        expected_sha = open(guard_path, encoding="utf-8").read().strip()
        live_sha = hashlib.sha256(open(out_path, "rb").read()).hexdigest()
        if live_sha != expected_sha:
            src_mtime = max(
                (os.path.getmtime(os.path.join(r, fn)) for r, _, fns in os.walk(src_dir) for fn in fns),
                default=0.0,
            )
            if os.path.getmtime(out_path) < src_mtime:
                raise RuntimeError(
                    f"STALE ROOT ARTIFACT: {slug}.html is older than {src_dir} (left over from before git pull). "
                    f"Delete root {slug}.html or pass --force."
                )
            raise RuntimeError(
                f"GUARD REFUSED OVERWRITE: {slug}.html was edited externally "
                f"(live={live_sha[:12]} != last_built={expected_sha[:12]}). "
                f"Run `split_page.py {slug} --sync` first to pull those changes into tutorials/, or pass --force."
            )

    html = assemble_from_dir(src_dir)
    new_sha = hashlib.sha256(html.encode("utf-8")).hexdigest()
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    with open(guard_path, "w", encoding="utf-8") as f:
        f.write(new_sha + "\n")
    mpath = os.path.join(src_dir, "manifest.json")
    manifest = json.load(open(mpath, encoding="utf-8"))
    manifest["builtSha256"] = new_sha
    with open(mpath, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    return new_sha


def build_all(repo: str, force: bool = False) -> int:
    manifests = sorted(glob.glob(os.path.join(repo, "tutorials", "*", "*", "manifest.json")))
    count = 0
    for mp in manifests:
        slug = os.path.basename(os.path.dirname(mp))
        build_page(repo, slug, force=force)
        count += 1
    return count


def main():
    ap = argparse.ArgumentParser(description="Compile tutorials/<cat>/<slug>/ into root <slug>.html.")
    ap.add_argument("slug", nargs="?", default="", help="Tutorial slug (omit when using --all)")
    ap.add_argument("--all", action="store_true", help="Build all modular tutorials under tutorials/*/*/")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--force", action="store_true", help="Override .built-sha256 external-edit guard")
    ap.add_argument("--verify", action="store_true", help="Run audit_page, refresh_fingerprint, and Chrome --post check")
    ap.add_argument("--keep-html", action="store_true", help="Keep compiled root <slug>.html after --verify (default: clean up so preflight ROOT-1 stays clean)")
    args = ap.parse_args()

    repo = os.path.abspath(args.repo)
    if args.all:
        n = build_all(repo, force=args.force)
        print(f"Built {n} tutorials into {repo}")
        return
    if not args.slug:
        ap.error("Provide <slug> or --all")
    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    new_sha = build_page(repo, slug, force=args.force)
    print(f"Built {slug}.html (sha256={new_sha[:12]})")

    if args.verify:
        try:
            r_aud = subprocess.run([sys.executable, os.path.join(TOOLS_DIR, "audit_page.py"), slug, "--repo", repo])
            subprocess.run([sys.executable, os.path.join(TOOLS_DIR, "refresh_fingerprint.py"), slug, "--repo", repo, "--apply"], check=False)
            r_chk = subprocess.run([sys.executable, os.path.join(TOOLS_DIR, "check_markers.py"), "--post", slug, "--repo", repo])
            rc = r_aud.returncode or r_chk.returncode
        finally:
            out_path = os.path.join(repo, f"{slug}.html")
            if not args.keep_html and os.path.isfile(out_path):
                os.remove(out_path)
        sys.exit(rc)


if __name__ == "__main__":
    main()
