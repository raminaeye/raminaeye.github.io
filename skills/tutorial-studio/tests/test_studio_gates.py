#!/usr/bin/env python3
"""Regression test suite for skills/tutorial-studio/tools/ gates and fixers.

Run from repo root:
  python3 -m unittest discover -s skills/tutorial-studio/tests -v
"""
import json
import os
import subprocess
import sys
import tempfile
import unittest

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
TOOLS_DIR = os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools")
sys.path.insert(0, TOOLS_DIR)

from audit_page import audit_page
from audit_transcript import audit_transcript


def _make_page(tmpdir: str, slug: str, body_html: str, head_extra: str = ""):
    html = (
        "<!doctype html><html><head><title>Test</title>"
        '<link rel="stylesheet" href="site.css">'
        '<script src="site-math.js"></script>'
        f"{head_extra}</head><body>"
        '<p class="crumb"><a href="index.html">Home</a></p>'
        '<script src="tutorial-nav.js"></script>'
        f"{body_html}</body></html>"
    )
    path = os.path.join(tmpdir, f"{slug}.html")
    with open(path, "w", encoding="utf-8") as f:
        f.write(html)
    return path


class TestAuditPageGates(unittest.TestCase):
    def test_nav1_blocks_series_map(self):
        with tempfile.TemporaryDirectory() as tmp:
            _make_page(tmp, "t-nav", '<nav class="sermap"><a>1</a></nav><p>Hi</p>')
            errs, _ = audit_page(tmp, "t-nav.html")
            self.assertTrue(any(e.startswith("NAV-1") for e in errs), errs)

    def test_drop1_blocks_empty_dropdown_bodies(self):
        with tempfile.TemporaryDirectory() as tmp:
            _make_page(
                tmp,
                "t-drop",
                '<div class="eq-card" id="c1"><div class="eq-drop" id="c1-d">'
                '<div class="eq-line">\\(\\htmlClass{eqt}{\\htmlData{k=c1-x-1}{x}}\\)</div>'
                '<button class="eq-drop-head" type="button"></button>'
                '<div class="eq-drop-body">   </div></div></div>',
            )
            errs, _ = audit_page(tmp, "t-drop.html")
            self.assertTrue(any(e.startswith("DROP-1") for e in errs), errs)

    def test_math2_catches_html_double_backslash_but_ignores_script_strings(self):
        with tempfile.TemporaryDirectory() as tmp:
            _make_page(
                tmp,
                "t-script-ok",
                "<p>Clean math \\(\\frac{1}{2}\\)</p><script>var s = '\\\\frac{1}{2}';</script>",
            )
            errs_ok, _ = audit_page(tmp, "t-script-ok.html")
            self.assertFalse(any(e.startswith("MATH-2") for e in errs_ok), errs_ok)

            _make_page(tmp, "t-html-bad", "<p>Broken \\(\\\\frac{1}{2}\\)</p>")
            errs_bad, _ = audit_page(tmp, "t-html-bad.html")
            self.assertTrue(any(e.startswith("MATH-2") for e in errs_bad), errs_bad)

    def test_fig_dup_and_code_drop1_warnings(self):
        with tempfile.TemporaryDirectory() as tmp:
            _make_page(
                tmp,
                "t-dup",
                '<figure id="f1"><svg><g id="p1"><rect width="10" height="10"/></g></svg>'
                "<figcaption>Figure 1. Two bars.</figcaption></figure>"
                "<p>Figure 1 shows two bars side by side.</p>"
                '<pre class="cs" data-cs="1"><code>x = 1</code></pre>'
                '<ol class="cs-notes"><li>Sets x.</li></ol>',
            )
            errs, warns = audit_page(tmp, "t-dup.html")
            self.assertEqual(errs, [])
            self.assertTrue(any(w.startswith("FIG-DUP") for w in warns), warns)
            self.assertTrue(any(w.startswith("CODE-DROP-1") for w in warns), warns)

    def test_fig3_checks_svg_descendants_not_outer_figure_id(self):
        with tempfile.TemporaryDirectory() as tmp:
            _make_page(
                tmp,
                "t-svg",
                '<figure id="f1"><svg><rect width="10" height="10"/></svg>'
                "<figcaption>Figure 1. Box.</figcaption></figure>",
            )
            _, warns = audit_page(tmp, "t-svg.html")
            self.assertTrue(any(w.startswith("FIG-3") for w in warns), warns)


class TestAuditTranscriptGates(unittest.TestCase):
    def test_ly2_all_speakers_and_ly1_error_and_tr8_underscore(self):
        with tempfile.TemporaryDirectory() as tmp:
            sp = os.path.join(tmp, "demo-script.json")
            script = {
                "units": [
                    {"speaker": "narrator", "kind": "prose", "spoken": "We set hidden_size to sixty four. Does that make sense?"},
                    {"speaker": "questioner", "kind": "question", "spoken": "Yeah, that makes sense."},
                ]
            }
            with open(sp, "w", encoding="utf-8") as f:
                json.dump(script, f)
            errs, warns = audit_transcript(sp)
            self.assertTrue(any("LY-2" in e and "narrator" in e for e in errs), errs)
            self.assertTrue(any("LY-2" in e and "Yeah, that makes sense." in e for e in errs), errs)
            self.assertTrue(any("LY-1" in e for e in errs), errs)
            self.assertTrue(any("TR-8" in w for w in warns), warns)

    def test_tr_ref_counts_fignum_for_resnet(self):
        sp = os.path.join(REPO_ROOT, "podcasts", "resnet-walkthrough-script.json")
        if os.path.isfile(sp):
            errs, _ = audit_transcript(sp, repo_root=REPO_ROOT, slug="resnet")
            self.assertFalse(any(e.startswith("TR-REF") for e in errs), errs)


class TestSidecarAndSkillsGates(unittest.TestCase):
    def test_audit_skills_passes_zero_errors(self):
        res = subprocess.run(
            [sys.executable, os.path.join(TOOLS_DIR, "audit_skills.py")],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
        )
        self.assertEqual(res.returncode, 0, res.stdout + res.stderr)

    def test_preflight_sidecar1_rejects_six_key_sidecar(self):
        with tempfile.TemporaryDirectory() as tmp:
            os.makedirs(os.path.join(tmp, "tutorials", "rl", "toy", "sections"))
            os.makedirs(os.path.join(tmp, "podcasts"))
            with open(os.path.join(tmp, "tutorials", "rl", "toy", "00-head.html"), "w") as f:
                f.write('<!doctype html><html><head><title>Toy</title><link rel="stylesheet" href="site.css"><script src="site-math.js"></script></head><body><p class="crumb"></p><script src="tutorial-nav.js"></script>')
            with open(os.path.join(tmp, "tutorials", "rl", "toy", "sections", "00-intro.html"), "w") as f:
                f.write("<p>Hello world.</p></body></html>")
            with open(os.path.join(tmp, "tutorials", "rl", "toy", "manifest.json"), "w") as f:
                json.dump({"slug": "toy", "parts": ["00-head.html", "sections/00-intro.html"]}, f)
            # Broken 6-key sidecar missing paragraphs & audioFingerprint
            with open(os.path.join(tmp, "podcasts", "toy-walkthrough-sidecar.json"), "w") as f:
                json.dump({"formatVersion": 1, "page": "toy.html", "segments": [{"startSeconds": 0, "durationSeconds": 2}]}, f)
            res = subprocess.run(
                [sys.executable, os.path.join(TOOLS_DIR, "preflight.py"), "toy", "--repo", tmp],
                capture_output=True,
                text=True,
            )
            self.assertNotEqual(res.returncode, 0, res.stdout + res.stderr)
            self.assertIn("SIDECAR-1", res.stdout + res.stderr)


if __name__ == "__main__":
    unittest.main()
