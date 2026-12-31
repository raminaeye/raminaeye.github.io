#!/usr/bin/env python3
"""Compute raw SHA-256 and audio-safe contentFingerprint (HTML stripped of <style>, <script>, comments).

With --apply, updates WALKTHROUGHS[slug] in walkthrough-player.js and sourceFingerprint in
podcasts/<slug>-walkthrough-sidecar.json so live audio stays visible after non-prose edits.

Usage:
  python3 refresh_fingerprint.py <slug> [--repo <dir>] [--apply]
"""
import argparse
import hashlib
import json
import os
import re
import sys


def strip_style_and_script(html: str) -> str:
    s = re.sub(r"<style\b[^>]*>.*?</style>", "", html, flags=re.S | re.I)
    s = re.sub(r"<script\b[^>]*>.*?</script>", "", s, flags=re.S | re.I)
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def compute_fingerprints_from_html(raw: str):
    raw_sha = hashlib.sha256(raw.encode("utf-8")).hexdigest()
    content_sha = hashlib.sha256(strip_style_and_script(raw).encode("utf-8")).hexdigest()
    return raw_sha, content_sha


def compute_fingerprints(html_path: str):
    raw = open(html_path, encoding="utf-8").read()
    return compute_fingerprints_from_html(raw)


def main():
    ap = argparse.ArgumentParser(description="Refresh raw + contentFingerprint for a tutorial.")
    ap.add_argument("slug", help="Tutorial slug")
    ap.add_argument("--repo", default=os.getcwd(), help="Repo root")
    ap.add_argument("--apply", action="store_true", help="Write updated fingerprints to player & sidecar")
    args = ap.parse_args()

    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from build_page import load_page_html

    repo = os.path.abspath(args.repo)
    slug = args.slug[:-5] if args.slug.endswith(".html") else args.slug
    try:
        raw = load_page_html(repo, slug)
    except FileNotFoundError as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(2)

    raw_sha, content_sha = compute_fingerprints_from_html(raw)
    print(f"{slug}.html:\n  fingerprint:        {raw_sha}\n  contentFingerprint: {content_sha}")

    if not args.apply:
        print("Dry-run only. Pass --apply to update walkthrough-player.js and sidecar.")
        return

    wp_path = os.path.join(repo, "walkthrough-player.js")
    if os.path.isfile(wp_path):
        wp = open(wp_path, encoding="utf-8").read()
        pat = re.compile(
            rf'("{re.escape(slug)}\.html"\s*:\s*\{{[^\n]*?"fingerprint":\s*")[0-9a-f]{{64}}("(?:,\s*"contentFingerprint":\s*"[0-9a-f]{{64}}")?)'
        )
        new_wp, n = pat.subn(rf'\g<1>{raw_sha}", "contentFingerprint": "{content_sha}"', wp, count=1)
        if n:
            open(wp_path, "w", encoding="utf-8").write(new_wp)
            print(f"Updated WALKTHROUGHS['{slug}.html'] in walkthrough-player.js")
            print("REMINDER (LOADER-1): Bump walkthrough-player.js?v=... in tutorial-nav.js in the same commit.")
        else:
            print(f"Note: '{slug}.html' not found in WALKTHROUGHS registry (skipped walkthrough-player.js)")

    sc_path = os.path.join(repo, "podcasts", f"{slug}-walkthrough-sidecar.json")
    sc_sha = None
    if os.path.isfile(sc_path):
        sc = json.load(open(sc_path, encoding="utf-8"))
        if sc.get("sourceFingerprint") != raw_sha:
            sc["sourceFingerprint"] = raw_sha
            with open(sc_path, "w", encoding="utf-8") as f:
                json.dump(sc, f, indent=2)
            print(f"Updated sourceFingerprint in podcasts/{slug}-walkthrough-sidecar.json")
        sc_sha = hashlib.sha256(open(sc_path, "rb").read()).hexdigest()

    mf_path = os.path.join(repo, "podcasts", "manifest.json")
    if os.path.isfile(mf_path):
        mf = json.load(open(mf_path, encoding="utf-8"))
        wt_entry = (mf.get("walkthroughs") or {}).get(f"{slug}.html")
        if wt_entry:
            changed = False
            if wt_entry.get("source_fingerprint") != raw_sha:
                wt_entry["source_fingerprint"] = raw_sha
                changed = True
            if sc_sha and wt_entry.get("sidecar_sha256") != sc_sha:
                wt_entry["sidecar_sha256"] = sc_sha
                changed = True
            if changed:
                with open(mf_path, "w", encoding="utf-8") as f:
                    json.dump(mf, f, indent=2, ensure_ascii=False)
                    f.write("\n")
                print(f"Updated podcasts/manifest.json for {slug}.html")


if __name__ == "__main__":
    main()
