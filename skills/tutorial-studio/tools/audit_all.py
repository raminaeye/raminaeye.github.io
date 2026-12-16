#!/usr/bin/env python3
"""Single-command full auditor: runs audit_page, audit_transcript, and check_markers (--pre and --post).

Usage:
  python3 audit_all.py <slug> [--repo <dir>] [--skip-post]
"""
import argparse
import os
import subprocess
import sys

TOOLS = os.path.dirname(os.path.abspath(__file__))


def _run(cmd):
    print(f"\n>>> {' '.join(cmd)}")
    res = subprocess.run(cmd)
    return res.returncode


def main():
    ap = argparse.ArgumentParser(description="Run all tutorial-studio checks for a slug.")
    ap.add_argument("slug", help="Tutorial slug (e.g. rl-policy-gradients)")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--skip-post", action="store_true", help="Skip headless Chrome --post check")
    args = ap.parse_args()

    repo = os.path.abspath(args.repo)
    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    has_script = os.path.isfile(os.path.join(repo, "podcasts", f"{slug}-walkthrough-script.json"))
    has_sidecar = os.path.isfile(os.path.join(repo, "podcasts", f"{slug}-walkthrough-sidecar.json"))
    rcs = []
    rcs.append(_run([sys.executable, os.path.join(TOOLS, "audit_page.py"), slug, "--repo", repo]))
    if has_script:
        rcs.append(_run([sys.executable, os.path.join(TOOLS, "audit_transcript.py"), slug, "--repo", repo]))
        rcs.append(_run([sys.executable, os.path.join(TOOLS, "check_markers.py"), "--pre", slug, "--repo", repo]))
    else:
        rcs.append(_run([sys.executable, os.path.join(TOOLS, "preflight.py"), slug, "--repo", repo]))
    if not args.skip_post and has_sidecar:
        rcs.append(_run([sys.executable, os.path.join(TOOLS, "check_markers.py"), "--post", slug, "--repo", repo]))

    failed = sum(1 for r in rcs if r != 0)
    print(f"\n=== audit_all {slug}: {len(rcs) - failed}/{len(rcs)} checks passed ===")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
