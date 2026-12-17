#!/usr/bin/env python3
"""One-command automatic marker syncer.

Runs the entire marker pipeline end-to-end:
  1. Dumps live player targets via wt_targets.py
  2. Auto-tags any untagged units via auto_tag.py (preserves manual [[...]] tags)
  3. Validates tags via check_markers.py --pre --script-only
  4. Compiles the sidecar via build_sidecar.py (using --timings if given, else flagged estimate)
  5. Verifies EVERY marker in headless Chrome via check_markers.py --post

Defaults to dry-run (writes to /tmp and verifies without touching repo files).
Pass --apply to write the tagged script and compiled sidecar into podcasts/.

Usage:
  python3 sync_markers.py <slug> [--repo <dir>] [--timings <words.json>] [--apply]
"""
import argparse
import os
import subprocess
import sys
import tempfile

TOOLS = os.path.dirname(os.path.abspath(__file__))


def _run(cmd, allow_fail=False):
    print(f"\n>>> {' '.join(cmd)}")
    res = subprocess.run(cmd)
    if res.returncode != 0 and not allow_fail:
        sys.exit(res.returncode)
    return res.returncode


def main():
    ap = argparse.ArgumentParser(description="One-command automatic marker sync + headless Chrome verification.")
    ap.add_argument("slug", help="Tutorial slug (e.g. actor-critic)")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--script", default="", help="Override input script JSON")
    ap.add_argument("--timings", default="", help="Optional measured word timings JSON (faster-whisper or TTS)")
    ap.add_argument("--segments", default="", help="Optional stitched segments duration JSON (from stitch_audio.py stitch --out-segments)")
    ap.add_argument("--apply", action="store_true", help="Write tagged script & compiled sidecar into podcasts/")
    args = ap.parse_args()

    repo = os.path.abspath(args.repo)
    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    in_script = args.script or os.path.join(repo, "podcasts", f"{slug}-walkthrough-script.json")
    base_sidecar = os.path.join(repo, "podcasts", f"{slug}-walkthrough-sidecar.json")

    with tempfile.TemporaryDirectory(prefix=f"wt-sync-{slug}-") as tmp:
        targets_path = os.path.join(tmp, f"{slug}-targets.json")
        out_script = in_script if args.apply else os.path.join(tmp, f"{slug}-tagged.json")
        # Post check serves from repo root, so place temp sidecar inside podcasts/ during dry-run and remove after
        tmp_sidecar = os.path.join(repo, "podcasts", f"_tmp_sync_{slug}_sidecar.json")
        out_sidecar = base_sidecar if args.apply else tmp_sidecar

        try:
            # 1. Dump exact targets from live player
            _run([sys.executable, os.path.join(TOOLS, "wt_targets.py"), slug, "--repo", repo, "--out", targets_path])

            # 2. Auto-tag untagged units (preserves any manual tags)
            _run([sys.executable, os.path.join(TOOLS, "auto_tag.py"), slug, "--repo", repo,
                  "--targets", targets_path, "--script", in_script, "--out", out_script])

            # 3. Pre-synthesis check (transcript/marker tags only so page-level TODOs don't block preview)
            _run([sys.executable, os.path.join(TOOLS, "check_markers.py"), "--pre", "--script-only", slug,
                  "--repo", repo, "--script", out_script, "--targets", targets_path], allow_fail=True)

            # 4. Compile sidecar
            build_cmd = [
                sys.executable, os.path.join(TOOLS, "build_sidecar.py"), slug,
                "--repo", repo, "--script", out_script, "--targets", targets_path, "--out", out_sidecar,
            ]
            if os.path.isfile(base_sidecar):
                build_cmd += ["--base-sidecar", base_sidecar]
            if args.timings:
                build_cmd += ["--timings", args.timings]
            if args.segments:
                build_cmd += ["--segments", args.segments]
            _run(build_cmd)

            # 5. Post-synthesis headless Chrome check against the live player
            rc = _run([sys.executable, os.path.join(TOOLS, "check_markers.py"), "--post", slug,
                       "--repo", repo, "--sidecar", out_sidecar], allow_fail=True)
            print(f"\n=== sync_markers {slug} ({'APPLIED' if args.apply else 'DRY-RUN'}): {'PASS' if rc == 0 else 'NEEDS REVIEW'} ===")
            sys.exit(rc)
        finally:
            if not args.apply and os.path.exists(tmp_sidecar):
                os.remove(tmp_sidecar)


if __name__ == "__main__":
    main()
