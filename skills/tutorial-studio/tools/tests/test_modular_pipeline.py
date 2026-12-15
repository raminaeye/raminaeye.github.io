#!/usr/bin/env python3
"""Proof suite for the modular tutorial pipeline (split_page, build_page, refresh_fingerprint).

Tests (all in temp directories — zero real repo HTML touched):
1. Byte-identical (0-byte diff) split -> build round-trip on 5 diverse real tutorials:
   rl-policy-gradients, actor-critic, dqn, transformers, kd.
2. External-edit overwrite guard (.built-sha256): build_page refuses to clobber direct edits
   made to root <slug>.html until split_page --sync is run.
3. contentFingerprint invariance: editing page.css or scripts/*.js changes raw SHA-256
   but keeps contentFingerprint 100% identical (so CSS/JS fixes never hide live audio).
"""
import hashlib
import os
import shutil
import sys
import tempfile

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
TOOLS_DIR = os.path.dirname(TESTS_DIR)
REPO_ROOT = os.path.abspath(os.path.join(TOOLS_DIR, "..", "..", ".."))
sys.path.insert(0, TOOLS_DIR)

from build_page import build_page, load_page_html
from refresh_fingerprint import compute_fingerprints
from split_page import split_page


def test_five_page_byte_identical_roundtrip():
    slugs = ["rl-policy-gradients", "actor-critic", "dqn", "transformers", "kd"]
    with tempfile.TemporaryDirectory(prefix="wt-mod-rt-") as tmp:
        shutil.copy2(os.path.join(REPO_ROOT, "tutorials.json"), os.path.join(tmp, "tutorials.json"))
        for slug in slugs:
            dst_html = os.path.join(tmp, f"{slug}.html")
            with open(dst_html, "w", encoding="utf-8") as f:
                f.write(load_page_html(REPO_ROOT, slug))
            orig_bytes = open(dst_html, "rb").read()
            orig_sha = hashlib.sha256(orig_bytes).hexdigest()

            out_dir = split_page(tmp, slug)
            new_sha = build_page(tmp, slug)
            rebuilt_bytes = open(dst_html, "rb").read()
            assert rebuilt_bytes == orig_bytes, f"{slug}: rebuilt bytes differ from original!"
            assert new_sha == orig_sha, f"{slug}: sha256 mismatch!"
            # Verify modular files were actually created
            n_sec = len(os.listdir(os.path.join(out_dir, "sections")))
            n_fig = len(os.listdir(os.path.join(out_dir, "figures"))) if os.path.isdir(os.path.join(out_dir, "figures")) else 0
            n_js = len(os.listdir(os.path.join(out_dir, "scripts"))) if os.path.isdir(os.path.join(out_dir, "scripts")) else 0
            print(f"  {slug:22s}: 0-byte diff VERIFIED ({n_sec} sections, {n_fig} SVGs, {n_js} scripts)")
    print("PASS [1/3]: 5/5 diverse tutorials passed byte-identical split->build round-trip")


def test_overwrite_guard_and_sync():
    with tempfile.TemporaryDirectory(prefix="wt-mod-guard-") as tmp:
        shutil.copy2(os.path.join(REPO_ROOT, "tutorials.json"), os.path.join(tmp, "tutorials.json"))
        dst_html = os.path.join(tmp, "actor-critic.html")
        with open(dst_html, "w", encoding="utf-8") as f:
            f.write(load_page_html(REPO_ROOT, "actor-critic"))

        split_page(tmp, "actor-critic")
        # Simulate another agent editing root actor-critic.html directly
        with open(dst_html, "a", encoding="utf-8") as f:
            f.write("\n<!-- external agent edit -->\n")

        blocked = False
        try:
            build_page(tmp, "actor-critic")
        except RuntimeError as e:
            blocked = "GUARD REFUSED OVERWRITE" in str(e)
        assert blocked, "Expected build_page to refuse overwriting externally edited HTML!"

        # Now sync from root HTML -> build succeeds cleanly and preserves external edit
        split_page(tmp, "actor-critic", sync=True)
        build_page(tmp, "actor-critic")
        assert "<!-- external agent edit -->" in open(dst_html, encoding="utf-8").read()
    print("PASS [2/3]: .built-sha256 overwrite guard blocks external clobber and recovers via --sync")


def test_content_fingerprint_invariance():
    with tempfile.TemporaryDirectory(prefix="wt-mod-fp-") as tmp:
        shutil.copy2(os.path.join(REPO_ROOT, "tutorials.json"), os.path.join(tmp, "tutorials.json"))
        dst_html = os.path.join(tmp, "rl-policy-gradients.html")
        with open(dst_html, "w", encoding="utf-8") as f:
            f.write(load_page_html(REPO_ROOT, "rl-policy-gradients"))

        raw1, content1 = compute_fingerprints(dst_html)
        out_dir = split_page(tmp, "rl-policy-gradients")

        # Edit CSS and JS inside modular source
        with open(os.path.join(out_dir, "page.css"), "a", encoding="utf-8") as f:
            f.write("\n/* cosmetic CSS tweak */\n.eq-card { border-radius: 12px; }\n")
        js_dir = os.path.join(out_dir, "scripts")
        if os.path.isdir(js_dir):
            first_js = sorted(os.listdir(js_dir))[0]
            with open(os.path.join(js_dir, first_js), "a", encoding="utf-8") as f:
                f.write("\n/* harmless JS tweak */\n")

        build_page(tmp, "rl-policy-gradients")
        raw2, content2 = compute_fingerprints(dst_html)
        assert raw2 != raw1, "Expected raw SHA-256 to change after CSS/JS edit"
        assert content2 == content1, "Expected contentFingerprint to stay IDENTICAL after CSS/JS edit!"
    print("PASS [3/3]: contentFingerprint stays 100% identical across CSS and JS edits")


if __name__ == "__main__":
    test_five_page_byte_identical_roundtrip()
    test_overwrite_guard_and_sync()
    test_content_fingerprint_invariance()
    print("\nALL 3 MODULAR PIPELINE PROOFS PASSED")
