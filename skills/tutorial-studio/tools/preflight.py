#!/usr/bin/env python3
"""Pre-commit / CI preflight gate for raminaeye.github.io tutorials.

Detects tutorials changed vs origin/main (or checks explicit slugs):
  1. Flags any unsynced root <slug>.html edits (must edit tutorials/<cat>/<slug>/).
  2. Runs audit_page.py on every changed tutorial (errors block commit).
  3. Reports non-audio readiness (term keys, SVG part IDs, wtStep on .demo tools).
  4. If podcasts/<slug>-walkthrough-script.json changed, runs audit_transcript.py.

Usage:
  python3 preflight.py [slug ...] [--repo <dir>] [--base origin/main] [--ci]
"""
import argparse
import glob
import os
import re
import subprocess
import sys
from bs4 import BeautifulSoup

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, TOOLS_DIR)
from audit_page import audit_page
from build_page import load_page_html, protect_math_for_bs4

NON_TUTORIAL_HTML = {"cv.html", "index.html", "loss.html", "maddpg.html", "pubs.html", "sensory-data.html", "tutorial.html"}


def _changed_files(repo: str, base: str):
    files = set()
    for cmd in (
        ["git", "-C", repo, "diff", "--name-only", f"{base}...HEAD"],
        ["git", "-C", repo, "diff", "--name-only"],
        ["git", "-C", repo, "diff", "--name-only", "--cached"],
        ["git", "-C", repo, "ls-files", "--others", "--exclude-standard"],
    ):
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode == 0:
            for line in res.stdout.splitlines():
                line = line.strip()
                if line:
                    files.add(line)
    return sorted(files)


def audio_readiness(repo: str, slug: str):
    """Return list of readiness gaps for a tutorial (even before audio exists)."""
    raw = load_page_html(repo, slug)
    safe, _ = protect_math_for_bs4(raw)
    soup = BeautifulSoup(safe, "lxml")
    body = soup.body or soup
    gaps = []
    demos = body.find_all(class_="demo")
    if demos and "wtStep" not in raw:
        gaps.append(f"READY-1 {slug}: {len(demos)} interactive .demo tool(s) but no wtStep(ordinal) hook")
    figs_svg = [f for f in body.find_all("figure") if f.find("svg")]
    script_text = "\n".join(s.get_text() for s in soup.find_all("script"))
    unlabeled = []
    for f in figs_svg:
        svg = f.find("svg")
        if svg.find(id=True):
            continue
        fid = f.get("id") or ""
        sid = svg.get("id") or ""
        # Skip false READY-2 when inline script dynamically builds SVG part IDs
        if (sid and sid in script_text and ("setAttribute" in script_text or "id=" in script_text)) or (
            fid and fid in script_text and ("setAttribute" in script_text or "id=" in script_text)
        ):
            continue
        unlabeled.append(fid or "?")
    if unlabeled:
        gaps.append(f"READY-2 {slug}: {len(unlabeled)} SVG figure(s) have 0 part IDs ({unlabeled[:4]})")
    return gaps


def main():
    ap = argparse.ArgumentParser(description="Pre-commit and CI preflight gate for tutorials.")
    ap.add_argument("slugs", nargs="*", help="Optional explicit tutorial slugs (default: changed vs --base)")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--base", default="origin/main", help="Git base ref for changed files")
    ap.add_argument("--ci", action="store_true", help="Emit GitHub Actions ::warning annotations and never block deploy")
    args = ap.parse_args()

    repo = os.path.abspath(args.repo)
    changed = _changed_files(repo, args.base)

    # 1. Flag unsynced root tutorial *.html files
    stray_root = [
        f for f in changed
        if "/" not in f and f.endswith(".html") and f not in NON_TUTORIAL_HTML
    ]
    # Also check working tree root for any leftover tutorial HTMLs
    for p in glob.glob(os.path.join(repo, "*.html")):
        bn = os.path.basename(p)
        if bn not in NON_TUTORIAL_HTML and bn not in stray_root:
            stray_root.append(bn)

    slugs = set(s[:-5] if s.endswith(".html") else s for s in args.slugs)
    changed_scripts = set()
    if not slugs:
        for f in changed:
            m = re.match(r"^tutorials/[^/]+/([^/]+)/", f)
            if m:
                slugs.add(m.group(1))
            ms = re.match(r"^podcasts/([a-z0-9-]+)-walkthrough-script\.json$", f)
            if ms:
                changed_scripts.add(ms.group(1))

    def _emit(level: str, msg: str):
        if args.ci:
            print(f"::{level}::{msg}")
        else:
            print(f"  {level.upper()}: {msg}")

    hard_errors = 0
    if stray_root:
        hard_errors += len(stray_root)
        for fn in sorted(stray_root):
            _emit("warning" if args.ci else "error",
                  f"ROOT-1 unsynced root HTML '{fn}' in repo root. Run split_page.py {fn[:-5]} --sync and delete root {fn}.")

    if not slugs and not changed_scripts:
        print("preflight: 0 changed tutorials to check — OK")
        sys.exit(0 if (args.ci or hard_errors == 0) else 1)

    for slug in sorted(slugs):
        errs, warns = audit_page(repo, f"{slug}.html")
        gaps = audio_readiness(repo, slug)
        hard_errors += len(errs)
        status = "PASS" if not errs else f"FAIL ({len(errs)} errors)"
        readiness = "READY" if not gaps else f"NOT READY ({len(gaps)} gaps)"
        print(f"preflight {slug}: {status}, {len(warns)} warnings, audio-readiness={readiness}")
        for e in errs:
            _emit("warning" if args.ci else "error", e)
        for w in warns:
            _emit("warning", w)
        for g in gaps:
            _emit("notice" if args.ci else "info", g)

    for slug in sorted(changed_scripts):
        res = subprocess.run(
            [sys.executable, os.path.join(TOOLS_DIR, "audit_transcript.py"), slug, "--repo", repo],
            capture_output=True, text=True,
        )
        print(res.stdout.strip())
        if res.returncode != 0:
            hard_errors += 1

        for slug in sorted(slugs):
            sc_path = os.path.join(repo, "podcasts", f"{slug}-walkthrough-sidecar.json")
            if os.path.isfile(sc_path):
                import json as _json
                try:
                    sc = _json.load(open(sc_path, encoding="utf-8"))
                    sc_errs = []
                    if sc.get("formatVersion") != 1:
                        sc_errs.append("formatVersion != 1")
                    if not sc.get("segments"):
                        sc_errs.append("empty segments")
                    if not (isinstance(sc.get("paragraphs"), list) or isinstance(sc.get("paragraphManifest"), list)):
                        sc_errs.append("missing paragraphs manifest")
                    if not (isinstance(sc.get("audioFingerprint"), str) and sc.get("audioFingerprint")):
                        sc_errs.append("missing audioFingerprint")
                    if sc_errs:
                        hard_errors += len(sc_errs)
                        _emit("warning" if args.ci else "error",
                              f"SIDECAR-1 {slug}: invalid sidecar ({', '.join(sc_errs)}). Run rebuild_paragraphs.py / sync_markers.py.")
                except Exception as exc:
                    hard_errors += 1
                    _emit("warning" if args.ci else "error", f"SIDECAR-1 {slug}: unreadable sidecar ({exc})")

    print(f"\npreflight summary: {len(slugs)} tutorial(s) checked, {hard_errors} blocking error(s)")
    sys.exit(0 if args.ci else (1 if hard_errors else 0))


if __name__ == "__main__":
    main()
