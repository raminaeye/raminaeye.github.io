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
NOOP_CSS_ADD_RE = re.compile(
    r"^\+\s*(?:html|body)\s+[a-z][a-z0-9-]*\s*\{\s*"
    r"(?:direction\s*:\s*ltr|unicode-bidi\s*:\s*isolate|writing-mode\s*:\s*horizontal-tb|"
    r"text-orientation\s*:\s*mixed|box-sizing\s*:\s*(?:border-box|content-box)|"
    r"opacity\s*:\s*1(?:\.0+)?|filter\s*:\s*none|box-shadow\s*:\s*none|"
    r"background\s*:\s*transparent|font-style\s*:\s*normal|font-weight\s*:\s*(?:normal|400)|"
    r"caption-side\s*:\s*top|flex-wrap\s*:\s*nowrap|width\s*:\s*auto|"
    r"border-radius\s*:\s*0(?:px)?)"
    r"\s*;?\s*\}\s*$",
    re.I,
)


def _check_noop_css_diffs(repo: str, base: str, changed: list[str]) -> list[str]:
    """Block newly added per-tag browser-default CSS churn in tutorials/*/*/page.css."""
    css_files = [f for f in changed if re.match(r"^tutorials/[^/]+/[^/]+/page\.css$", f)]
    if not css_files:
        return []
    hits: list[str] = []
    for rel in css_files:
        added_lines: list[str] = []
        for cmd in (
            ["git", "-C", repo, "diff", "-U0", base, "--", rel],
            ["git", "-C", repo, "diff", "-U0", "--", rel],
            ["git", "-C", repo, "diff", "-U0", "--cached", "--", rel],
        ):
            res = subprocess.run(cmd, capture_output=True, text=True)
            if res.returncode == 0 and res.stdout:
                for ln in res.stdout.splitlines():
                    if ln.startswith("+") and not ln.startswith("+++"):
                        added_lines.append(ln)
        for ln in added_lines:
            if NOOP_CSS_ADD_RE.match(ln):
                hits.append(f"{rel}: '{ln[1:].strip()}'")
                break
    return hits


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
    script_text = "\n".join(s.get_text() for s in soup.find_all("script"))
    if demos:
        missing_demos = []
        for idx, d in enumerate(demos):
            did = d.get("id") or ""
            if "wtStep" not in script_text:
                missing_demos.append(did or f"demo#{idx + 1}")
            elif did and did not in script_text:
                missing_demos.append(did)
            elif not did:
                missing_demos.append(f"demo#{idx + 1}(no-id)")
        if missing_demos:
            gaps.append(
                f"READY-1 {slug}: {len(missing_demos)}/{len(demos)} interactive .demo tool(s) missing wtStep(ordinal) hook ({missing_demos[:4]})"
            )
    figs_svg = [f for f in body.find_all("figure") if f.find("svg")]
    unlabeled = []
    for f in figs_svg:
        # Match walkthrough-player.js wtcheck=targets: any addressable descendant [id]
        # inside <figure> (excluding <figcaption> and .fig-drop) counts as a part ID.
        has_part_id = any(
            el.get("id") and not el.find_parent("figcaption") and not el.find_parent(class_="fig-drop")
            for el in f.find_all(id=True)
        )
        if has_part_id:
            continue
        svg = f.find("svg")
        fid = f.get("id") or ""
        sid = (svg.get("id") or "") if svg else ""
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

    # 1. Flag unsynced root tutorial *.html files AND forbidden secret/bytecode files (SCOPE-1)
    forbidden_files = [
        f for f in changed
        if f.endswith(".enc.json") or f.endswith(".pyc") or "__pycache__/" in f
    ]
    if forbidden_files:
        print(f"ERROR SCOPE-1 forbidden encrypted/bytecode file(s) in change set: {forbidden_files}")
        sys.exit(1)

    stray_root = [
        f for f in changed
        if "/" not in f and f.endswith(".html") and f not in NON_TUTORIAL_HTML
        and os.path.isfile(os.path.join(repo, f))
    ]
    # Also check working tree root for any leftover tutorial HTMLs
    for p in glob.glob(os.path.join(repo, "*.html")):
        bn = os.path.basename(p)
        if bn not in NON_TUTORIAL_HTML and bn not in stray_root:
            stray_root.append(bn)

    slugs = set(s[:-5] if s.endswith(".html") else s for s in args.slugs)
    changed_scripts = set()
    changed_sidecars = set()
    if not slugs:
        for f in changed:
            m = re.match(r"^tutorials/[^/]+/([^/]+)/", f)
            if m:
                slugs.add(m.group(1))
            ms = re.match(r"^podcasts/([a-z0-9-]+)-walkthrough-script\.json$", f)
            if ms:
                changed_scripts.add(ms.group(1))
            msc = re.match(r"^podcasts/([a-z0-9-]+)-walkthrough-sidecar\.json$", f)
            if msc:
                changed_sidecars.add(msc.group(1))

    def _emit(level: str, msg: str):
        if args.ci:
            print(f"::{level}::{msg}")
        else:
            print(f"  {level.upper()}: {msg}")

    hard_errors = 0
    # SKILL-GUARD-1: Enforce that the agent actually ran skill_guard.py start + ack for every touched skill surface
    guard_script = os.path.join(repo, "skills", "skill-authoring-and-testing", "tools", "skill_guard.py")
    if not args.ci and changed and os.path.isfile(guard_script):
        sg_res = subprocess.run(
            [sys.executable, guard_script, "--repo", repo, "for-files", "--enforce"] + changed,
            capture_output=True,
            text=True,
        )
        if sg_res.returncode != 0:
            hard_errors += 1
            for ln in (sg_res.stdout or sg_res.stderr).strip().splitlines():
                _emit("error", ln)

    # CSS-NOOP-1: Block per-page browser-default CSS busywork (direction/unicode-bidi/writing-mode/text-orientation)
    noop_css_hits = _check_noop_css_diffs(repo, args.base, changed)
    if noop_css_hits:
        hard_errors += len(noop_css_hits)
        _emit(
            "warning" if args.ci else "error",
            f"CSS-NOOP-1 browser-default CSS churn added to {len(noop_css_hits)} page.css file(s) "
            f"(e.g. {noop_css_hits[:3]}). Shared CSS belongs in tutorial-nav.js/site.css, never per-page spam. "
            f"Run 'python3 skills/tutorial-studio/tools/doctor.py --find-work' and fix a real defect instead.",
        )

    if stray_root:
        hard_errors += len(stray_root)
        for fn in sorted(stray_root):
            _emit("warning" if args.ci else "error",
                  f"ROOT-1 unsynced root HTML '{fn}' in repo root. Run split_page.py {fn[:-5]} --sync and delete root {fn}.")

    # LOADER-1: Enforce tutorial-nav.js ?v= cache-bust bump whenever walkthrough-player.js or podcast-player.js changes
    for player_fn in ("walkthrough-player.js", "podcast-player.js"):
        if player_fn in changed:
            nav_diff = subprocess.run(
                ["git", "-C", repo, "diff", args.base, "--", "tutorial-nav.js"],
                capture_output=True, text=True,
            )
            if nav_diff.returncode == 0 and f"{player_fn}?v=" not in nav_diff.stdout:
                hard_errors += 1
                _emit(
                    "warning" if args.ci else "error",
                    f"LOADER-1 {player_fn} changed without bumping '{player_fn}?v=...' in tutorial-nav.js (D14 cache-bust rule).",
                )

    if not slugs and not changed_scripts and not changed_sidecars:
        print(f"preflight: 0 changed tutorials to check — {'OK' if hard_errors == 0 else f'FAIL ({hard_errors} error(s))'}")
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

    from check_markers import validate_sidecar_schema
    for slug in sorted(slugs | changed_sidecars):
        sc_path = os.path.join(repo, "podcasts", f"{slug}-walkthrough-sidecar.json")
        if os.path.isfile(sc_path):
            sc_errs, sc_warns = validate_sidecar_schema(sc_path, slug)
            for w in sc_warns:
                _emit("warning", w)
            if sc_errs:
                hard_errors += len(sc_errs)
                for e in sc_errs:
                    _emit("warning" if args.ci else "error", e)

    print(f"\npreflight summary: {len(slugs)} tutorial(s) checked, {hard_errors} blocking error(s)")
    sys.exit(0 if args.ci else (1 if hard_errors else 0))


if __name__ == "__main__":
    main()
