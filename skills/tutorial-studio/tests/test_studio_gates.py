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
from check_markers import validate_sidecar_schema
from rebuild_paragraphs import reconcile_paragraphs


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
            self.assertTrue(any(e.startswith("FIG-CAP-DROP-1") for e in errs), errs)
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

    def test_drop_owner1_blocks_dual_owner_script_and_css(self):
        with tempfile.TemporaryDirectory() as tmp:
            _make_page(
                tmp,
                "t-dual-js",
                '<figure id="f1"><div class="fig-drop"><button class="fig-drop-head"></button>'
                '<div class="fig-drop-body">Text</div></div></figure>'
                "<script>document.querySelectorAll('.fig-drop-head').forEach(b=>b.addEventListener('click',()=>b.parentElement.classList.toggle('eq-open')));</script>",
            )
            errs_js, _ = audit_page(tmp, "t-dual-js.html")
            self.assertTrue(any(e.startswith("DROP-OWNER-1") for e in errs_js), errs_js)

            _make_page(
                tmp,
                "t-dual-css",
                '<style>.fig-drop.eq-open .fig-drop-body{display:block}</style><p>Hi</p>',
            )
            errs_css, _ = audit_page(tmp, "t-dual-css.html")
            self.assertTrue(any(e.startswith("DROP-OWNER-1") for e in errs_css), errs_css)

    def test_stray1_catches_duplicate_closing_body(self):
        with tempfile.TemporaryDirectory() as tmp:
            _make_page(tmp, "t-body", "<p>Intro</p></body><section><h2>S1</h2></section>")
            errs, _ = audit_page(tmp, "t-body.html")
            self.assertTrue(any(e.startswith("STRAY-1") and "body" in e for e in errs), errs)

    def test_diag12_catches_disconnected_and_skewed_svg_arrows(self):
        with tempfile.TemporaryDirectory() as tmp:
            # Disconnected arrow pointing into empty space (agents-intro fig-1 regression)
            _make_page(
                tmp,
                "t-arr-bad",
                '<figure id="fig-1"><svg viewBox="0 0 400 260">'
                '<rect x="125" y="182" width="150" height="48"/>'
                '<rect x="10" y="106" width="115" height="48"/>'
                '<line x1="125" y1="206" x2="137" y2="166"/>'
                '<polygon points="140,156 132,168 143,172"/>'
                '</svg><figcaption>Figure 1. Loop.</figcaption></figure>',
            )
            errs, _ = audit_page(tmp, "t-arr-bad.html")
            self.assertTrue(any(e.startswith("DIAG-12") and "disconnected" in e for e in errs), errs)

            # Skewed hand-drawn polygon arrowhead (mrkl/react regression)
            _make_page(
                tmp,
                "t-arr-skew",
                '<figure id="fig-1"><svg viewBox="0 0 400 260">'
                '<rect x="120" y="80" width="160" height="46"/>'
                '<rect x="10" y="150" width="120" height="52"/>'
                '<line x1="160" y1="126" x2="80" y2="150"/>'
                '<polygon points="75,158 88,148 84,160"/>'
                '</svg><figcaption>Figure 1. Router.</figcaption></figure>',
            )
            errs_s, _ = audit_page(tmp, "t-arr-skew.html")
            self.assertTrue(any(e.startswith("DIAG-12") and "skewed" in e for e in errs_s), errs_s)

            # Clean marker orient="auto-start-reverse" passes with 0 DIAG-12 errors/warnings
            _make_page(
                tmp,
                "t-arr-ok",
                '<figure id="fig-1"><svg viewBox="0 0 400 260">'
                '<defs><marker id="f1-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">'
                '<path d="M 1 1.5 L 9 5 L 1 8.5 z" style="fill:#1f618d;stroke:none"/></marker></defs>'
                '<g id="p1"><rect x="125" y="182" width="150" height="48"/></g>'
                '<g id="p2"><rect x="10" y="106" width="115" height="48"/></g>'
                '<line x1="125" y1="206" x2="71" y2="157" marker-end="url(#f1-arr)"/>'
                '</svg><figcaption>Figure 1. Clean.</figcaption></figure>',
            )
            errs_ok, warns_ok = audit_page(tmp, "t-arr-ok.html")
            self.assertFalse(any("DIAG-12" in m for m in errs_ok + warns_ok), errs_ok + warns_ok)

    def test_diag12_agents_fixed_pages_have_zero_arrow_errors(self):
        for slug in ("agents-intro", "react", "mrkl", "grpo", "q-learning"):
            errs, warns = audit_page(REPO_ROOT, f"{slug}.html")
            diag12_err = [e for e in errs if e.startswith("DIAG-12")]
            self.assertEqual(diag12_err, [], f"{slug} still has DIAG-12 errors: {diag12_err}")

    def test_q_learning_fig3_preserves_all_sidecar_part_ids(self):
        svg_path = os.path.join(REPO_ROOT, "tutorials", "rl", "q-learning", "figures", "03-fig-3.svg")
        svg = open(svg_path, encoding="utf-8").read()
        for pid in ("qTableFig", "qTableTris", "qTableBright", "qTableLedge", "qTableDock", "qTableRows"):
            self.assertIn(f'id="{pid}"', svg, f"Missing required sidecar part id {pid} in q-learning 03-fig-3.svg")

    def test_diag13_warns_on_over_dense_diagram_and_errors_in_strict_mode(self):
        with tempfile.TemporaryDirectory() as tmp:
            # 8 boxes (>7 cap) even with <=10 labels triggers DIAG-13 ('or' condition)
            boxes = "".join(
                f'<rect x="{10 + i * 70}" y="20" width="60" height="40"/><text x="{40 + i * 70}" y="40">B{i}</text>'
                for i in range(8)
            )
            _make_page(tmp, "t-dense", f'<figure id="f1"><svg viewBox="0 0 640 120">{boxes}</svg><figcaption>Figure 1. Dense.</figcaption></figure>')
            errs_def, warns_def = audit_page(tmp, "t-dense.html")
            self.assertFalse(any(e.startswith("DIAG-13") for e in errs_def), errs_def)
            self.assertTrue(any(w.startswith("DIAG-13") for w in warns_def), warns_def)
            errs_strict, _ = audit_page(tmp, "t-dense.html", strict_density=True)
            self.assertTrue(any(e.startswith("DIAG-13") for e in errs_strict), errs_strict)

    def test_diag14_catches_bold_and_scaled_huge_svg_text(self):
        from normalize_svg_text import normalize_svg_string

        with tempfile.TemporaryDirectory() as tmp:
            bad_svg = (
                '<svg viewBox="0 0 640 240" style="max-width:640px;width:100%;height:auto">'
                '<g transform="translate(20 20) scale(1.5)">'
                '<text x="40" y="40" style="font-size:16.5px;font-weight:700">Huge Bold</text>'
                '</g></svg>'
            )
            _make_page(tmp, "t-diag14", f'<figure id="f1">{bad_svg}<figcaption>Figure 1. Test.</figcaption></figure>')
            errs_s, _ = audit_page(tmp, "t-diag14.html", strict_density=True)
            self.assertTrue(any(e.startswith("DIAG-14") for e in errs_s), errs_s)

            fixed_svg, bf, sf = normalize_svg_string(bad_svg)
            self.assertGreater(bf, 0)
            self.assertGreater(sf, 0)
            _make_page(tmp, "t-diag14-ok", f'<figure id="f1">{fixed_svg}<figcaption>Figure 1. Test.</figcaption></figure>')
            errs_ok, warns_ok = audit_page(tmp, "t-diag14-ok.html", strict_density=True)
            self.assertFalse(any("DIAG-14" in m for m in errs_ok + warns_ok), errs_ok + warns_ok)

    def test_drop2_tail1_and_diag12_cross_svg_marker_and_gap(self):
        with tempfile.TemporaryDirectory() as tmp:
            long_text = " ".join(["word"] * 510)
            _make_page(
                tmp,
                "t-drop2",
                f'<div class="eq-card" id="c1"><div class="eq-drop" id="c1-d">'
                f'<button class="eq-drop-head">Why</button>'
                f'<div class="eq-drop-body">{long_text}</div></div></div>',
            )
            _, warns = audit_page(tmp, "t-drop2.html")
            self.assertTrue(any(w.startswith("DROP-2") for w in warns), warns)

            # Missing closing </body></html>
            p = os.path.join(tmp, "t-tail.html")
            with open(p, "w", encoding="utf-8") as f:
                f.write("<!doctype html><html><head><title>T</title></head><body><p>Hi</p>")
            _, warns_t = audit_page(tmp, "t-tail.html")
            self.assertTrue(any(w.startswith("TAIL-1") for w in warns_t), warns_t)

            # Cross-SVG marker ref + arrow stopping 12 units short
            _make_page(
                tmp,
                "t-diag-tight",
                '<figure id="f1"><svg viewBox="0 0 200 100"><defs><marker id="m-ink" viewBox="0 0 10 10"><path d="M0 0 L10 5 L0 10 z" style="fill:#000"/></marker></defs></svg><figcaption>Figure 1. A.</figcaption></figure>'
                '<figure id="f2"><svg viewBox="0 0 200 100">'
                '<rect x="10" y="30" width="50" height="40"/>'
                '<rect x="120" y="30" width="50" height="40"/>'
                '<line x1="60" y1="50" x2="108" y2="50" marker-end="url(#m-ink)"/>'
                '</svg><figcaption>Figure 2. B.</figcaption></figure>',
            )
            _, warns_d = audit_page(tmp, "t-diag-tight.html")
            self.assertTrue(any("not defined inside this SVG" in w for w in warns_d), warns_d)
            self.assertTrue(any("arrow gap" in w for w in warns_d), warns_d)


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

    def test_tr8_splits_underscore_char_word_and_bracket_keys(self):
        with tempfile.TemporaryDirectory() as tmp:
            sp = os.path.join(tmp, "tr8-script.json")
            script = {
                "units": [
                    {"speaker": "narrator", "kind": "prose", "spoken": "We update learning_rate and state['v'] using my underscore key."}
                ]
            }
            with open(sp, "w", encoding="utf-8") as f:
                json.dump(script, f)
            _, warns = audit_transcript(sp)
            self.assertTrue(any(w.startswith("TR-8a") for w in warns), warns)
            self.assertTrue(any(w.startswith("TR-8b") for w in warns), warns)
            self.assertTrue(any(w.startswith("TR-8c") for w in warns), warns)
            self.assertTrue(
                any("underscore_char=1, underscore_word=1, bracket_key=1" in w for w in warns),
                warns,
            )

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
        self.assertRegex(res.stdout, r"\d+ skills checked, 0 errors")

    def test_audit_skills_catches_orphan_prose_wall_invalid_kind_and_duration_conflict(self):
        from audit_skills import audit_all_skills

        with tempfile.TemporaryDirectory() as tmp:
            # 1. Toy general skill with broken link (SK-6), orphan file (SK-7), and >120w prose wall (SK-9)
            s1 = os.path.join(tmp, "skills", "toy-ops")
            os.makedirs(os.path.join(s1, "references"))
            with open(os.path.join(s1, "SKILL.md"), "w", encoding="utf-8") as f:
                f.write(
                    "---\nname: toy-ops\ndescription: Clean operational skill for testing fleet gates.\n---\n\n"
                    "# Toy Ops\n\nRead `references/missing.md`.\n"
                )
            wall = " ".join(["word"] * 125)
            with open(os.path.join(s1, "references", "orphan.md"), "w", encoding="utf-8") as f:
                f.write(f"# Orphan\n\n- {wall}\n")

            # 2. Toy tutorial-studio with invalid JSON kind (SK-11) and 15 vs 22 min conflict (SK-12)
            s2 = os.path.join(tmp, "skills", "tutorial-studio")
            os.makedirs(os.path.join(s2, "stages"))
            with open(os.path.join(s2, "SKILL.md"), "w", encoding="utf-8") as f:
                f.write(
                    "---\nname: tutorial-studio\ndescription: Clean tutorial studio skill for testing JSON and duration gates.\n---\n\n"
                    "# Studio\n\nRead `stages/05-write-transcript.md` and `stages/10-notebooklm-episode.md`.\n"
                )
            with open(os.path.join(s2, "stages", "05-write-transcript.md"), "w", encoding="utf-8") as f:
                f.write('# S05\n\n```json\n{"paragraph_id": "s1-e1", "kind": "eq", "spoken": "Hi"}\n```\n')
            with open(os.path.join(s2, "stages", "10-notebooklm-episode.md"), "w", encoding="utf-8") as f:
                f.write("# S10\n\nCap <= 15 min, but Default up to 22 min is ok.\n")

            skills, errs = audit_all_skills(os.path.join(tmp, "skills"))
            self.assertEqual(skills, 2)
            self.assertTrue(any("SK-6" in e for e in errs), errs)
            self.assertTrue(any("SK-7" in e for e in errs), errs)
            self.assertTrue(any("SK-9" in e for e in errs), errs)
            self.assertTrue(any("SK-11" in e for e in errs), errs)
            self.assertTrue(any("SK-12" in e for e in errs), errs)

    def test_resume_and_catalog_validators(self):
        resume_tool = os.path.join(REPO_ROOT, "skills", "interactive-resume", "tools", "audit_resume.py")
        catalog_tool = os.path.join(REPO_ROOT, "skills", "catalog-motion-design", "tools", "audit_catalog.py")
        with tempfile.TemporaryDirectory() as tmp:
            bad_cv = os.path.join(tmp, "bad-cv.html")
            with open(bad_cv, "w", encoding="utf-8") as f:
                f.write(
                    "<html><head><style>body{font-family:Inter;border:1px solid #4A5768}@media print{}</style></head>"
                    '<body><p>NOW PASSING — Beautiful Soup</p>'
                    '<div data-kmeans-plot="skills"><circle data-dot-id="s1"/><circle data-dot-id="s2"/><text data-label-id="s1">PyTorch</text></div>'
                    "</body></html>"
                )
            r_bad = subprocess.run([sys.executable, resume_tool, "--html", bad_cv, "--static-only"], capture_output=True, text=True)
            self.assertNotEqual(r_bad.returncode, 0)
            self.assertIn("RES-1", r_bad.stdout)
            self.assertIn("RES-2", r_bad.stdout)
            self.assertIn("RES-5", r_bad.stdout)

            ok_cv = os.path.join(tmp, "ok-cv.html")
            with open(ok_cv, "w", encoding="utf-8") as f:
                f.write(
                    '<html><head><style>body{font-family:"Work Sans";border:1px solid #7A8899}@media print{}</style></head>'
                    '<body><div data-role-plate><svg></svg></div>'
                    '<div data-kmeans-plot="skills"><circle data-dot-id="s1"/><text data-label-id="s1">PyTorch</text></div>'
                    '<div data-kmeans-plot="tutorials"><circle data-dot-id="t1"/><text data-label-id="t1">PPO</text></div>'
                    "</body></html>"
                )
            r_ok = subprocess.run([sys.executable, resume_tool, "--html", ok_cv, "--static-only"], capture_output=True, text=True)
            self.assertEqual(r_ok.returncode, 0, r_ok.stdout + r_ok.stderr)

            cat_json = os.path.join(tmp, "tutorials.json")
            with open(cat_json, "w", encoding="utf-8") as f:
                json.dump([{"slug": "ppo"}, {"slug": "grpo"}], f)
            cat_html = os.path.join(tmp, "tutorial.html")
            with open(cat_html, "w", encoding="utf-8") as f:
                f.write(
                    '<div data-catalog-view="list"><button data-set-view="gallery" aria-pressed="false">GALLERY</button>'
                    '<a href="ppo.html">PPO</a><a href="grpo.html">GRPO</a>'
                    "<script>history.replaceState(null,'','?view=list');/* prefers-reduced-motion */</script></div>"
                )
            c_ok = subprocess.run([sys.executable, catalog_tool, "--catalog", cat_json, "--html", cat_html], capture_output=True, text=True)
            self.assertEqual(c_ok.returncode, 0, c_ok.stdout + c_ok.stderr)
            c_read = subprocess.run([sys.executable, catalog_tool, "--html", cat_html, "--reading-page"], capture_output=True, text=True)
            self.assertNotEqual(c_read.returncode, 0)
            self.assertIn("CAT-3", c_read.stdout)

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

    def test_validate_sidecar_schema_catches_unknown_kind_and_heading_prose(self):
        with tempfile.TemporaryDirectory() as tmp:
            sc_path = os.path.join(tmp, "toy-walkthrough-sidecar.json")
            sc = {
                "formatVersion": 1,
                "audioFingerprint": "abc123",
                "paragraphs": [{"id": "s0-title", "kind": "section_title", "fp": "Title"}],
                "segments": [
                    {"kind": "prose", "paragraphId": "s0-title"},
                    {"kind": "mystery_branch"},
                ],
            }
            with open(sc_path, "w", encoding="utf-8") as f:
                json.dump(sc, f)
            errs, warns = validate_sidecar_schema(sc_path, "toy")
            self.assertTrue(any("SIDECAR-KIND-1" in e and "mystery_branch" in e for e in errs), errs)
            self.assertTrue(any("SIDECAR-KIND-1" in w and "s0-title" in w for w in warns), warns)

    def test_rebuild_paragraphs_adds_new_figure_and_split_code_and_protects_shift(self):
        sc = {
            "segments": [
                {"id": 0, "kind": "prose", "paragraphId": "s6-p5", "startSeconds": 10.0},
                {"id": 1, "kind": "code", "paragraphId": "s6-c2", "startSeconds": 20.0},
            ],
            "paragraphs": [
                {"id": "s6-p5", "kind": "prose", "domId": None, "fp": "Original discussion of client errors and retries", "hash": "h-old-p5"},
                {"id": "s6-c2", "kind": "code", "domId": "code-1", "fp": "def connect(): pass", "hash": "h-old-c2"},
            ],
        }
        # New figure + split code piece added, AND a new lead-in paragraph shifted into s6-p5!
        new_targets = {
            "s6-p5": {"kind": "prose", "section": 6, "ordinal": 5, "domId": None, "fp": "Brand new short lead-in before envelope diagram", "hash": "h-new-lead"},
            "s6-f6": {"kind": "figure", "section": 6, "ordinal": 6, "domId": "fig-message-envelope", "fp": "Message envelope figure", "hash": "h-fig6"},
            "s6-c2": {"kind": "code", "section": 6, "ordinal": 2, "domId": "code-1", "fp": "def connect(): pass", "hash": "h-old-c2"},
            "s6-c3": {"kind": "code", "section": 6, "ordinal": 3, "domId": "code-2", "fp": "def call_tool(): pass", "hash": "h-new-c3"},
        }
        updated, added, collisions = reconcile_paragraphs(sc, new_targets, allow_shift=False)
        self.assertEqual(added, 2, "Expected new figure s6-f6 and split code s6-c3 to be added")
        self.assertEqual(len(collisions), 1, "Expected shift collision on segment-referenced s6-p5")
        ids = {r["id"]: r for r in sc["paragraphs"]}
        self.assertIn("s6-f6", ids)
        self.assertIn("s6-c3", ids)
        # Legacy s6-p5 must be preserved untouched
        self.assertEqual(ids["s6-p5"]["hash"], "h-old-p5")

    def test_player_invariants_spotlight_mute_and_reader_choice(self):
        with open(os.path.join(REPO_ROOT, "walkthrough-player.js"), encoding="utf-8") as f:
            js = f.read()
        # 1. Spotlight must not dim text[id] directly
        self.assertNotIn("svg.wt-svg-focus text[id]:not(.wt-part-active)", js)
        # 2. Music mute button must not be appended inside volLab (<label>)
        self.assertNotIn("volLab.appendChild(muteBtn)", js)
        self.assertIn("state.musicMuteBtn = muteBtn", js)
        # 3. Leaving a narrated drop must not strip data-wt-reader
        self.assertNotIn("state.playerDrop.removeAttribute('data-wt-reader')", js)
        self.assertNotIn("state.playerFigDrop.removeAttribute('data-wt-reader')", js)
        self.assertNotIn("state.playerCodeDrop.removeAttribute('data-wt-reader')", js)
        # 4. tutorial-nav.js injects skip-link (z-index:10001 + tabindex=-1), secnum contrast & global var.term CSS, and versioned player URL
        with open(os.path.join(REPO_ROOT, "tutorial-nav.js"), encoding="utf-8") as f:
            nav_js = f.read()
        self.assertIn("a.skip-link{position:absolute;left:-9999px", nav_js)
        self.assertIn("z-index:10001", nav_js)
        self.assertIn("setAttribute('tabindex', '-1')", nav_js)
        self.assertIn("body .tab-strip .secnum{opacity:1}", nav_js)
        self.assertIn("var.term{", nav_js)
        self.assertIn("white-space:normal", nav_js)
        self.assertRegex(nav_js, r"walkthrough-player\.js\?v=\d{8}[a-z]?")
        # 5. .cs-g gutter CSS, openFigDrop demo-sibling walk, .length-guarded anchorUnitFor, and race-free runCheckTargets paragraphRows
        self.assertIn("pre.cs .cs-g::before{content:attr(data-n)}", js)
        self.assertIn("n.classList.contains('demo') && n.querySelector && n.querySelector('.fig-drop, .adc-drop, .lti-drop')", js)
        self.assertIn("(seg.termAnchors && seg.termAnchors.length) ? seg.termAnchors", js)
        self.assertIn("(seg.sentenceAnchors && seg.sentenceAnchors.length) ? seg.sentenceAnchors", js)
        self.assertIn("out.paragraphRows.push(row)", js)
        self.assertIn("row.hash = h;", js)
        # 6. Shared tutorial-base.css includes var.term and .cs-g
        with open(os.path.join(REPO_ROOT, "skills", "tutorial-studio", "components", "tutorial-base.css"), encoding="utf-8") as f:
            base_css = f.read()
        self.assertIn("var.term", base_css)
        self.assertIn(".cs-g::before", base_css)


class TestSiteWideModernThemeAndPrivacyGates(unittest.TestCase):
    def test_homepage_dark_default_no_inline_tutorials_no_meta_details(self):
        with open(os.path.join(REPO_ROOT, "index.html"), encoding="utf-8") as f:
            html = f.read()
        self.assertIn('data-theme="dark"', html)
        self.assertNotIn('id="tutorials"', html)
        self.assertIn('href="tutorial.html?view=gallery"', html)
        self.assertIn('href="cv.html"', html)
        self.assertNotIn("SensorLLM", html)
        self.assertNotIn("100 engineers", html)

    def test_public_cv_dramatic_curtain_danilo_zoom_3d_axes_and_no_meta_details(self):
        with open(os.path.join(REPO_ROOT, "cv.html"), encoding="utf-8") as f:
            html = f.read()
        self.assertIn('id="cvCurtain"', html)
        self.assertNotIn("CURRICULUM VITAE", html)
        self.assertIn("pin-track", html)
        self.assertIn("pin-stage", html)
        self.assertNotIn('id="dzTrack"', html)
        self.assertIn("tsne3d-canvas", html)
        self.assertIn("project3D(", html)
        self.assertIn("is-orbiting", html)
        self.assertIn("smoothstep(0, 30,", html)
        self.assertIn("var startTs = null;", html)
        self.assertIn("hslToRgb(", html)
        self.assertIn("left: 14px !important;", html)
        # No smooth quadratic Bezier sinusoids in .gen-wave paths (must be realistic multi-burst audio waveforms)
        import re as _re
        for wm in _re.findall(r'<path\b[^>]*\bclass="[^"]*\bgen-wave2?\b[^"]*"[^>]*/>', html):
            self.assertNotIn("Q", wm, f"Smooth sinusoid Q curve found in audio waveform plate: {wm[:120]}")
        res = subprocess.run(
            [sys.executable, os.path.join(REPO_ROOT, "skills", "interactive-resume", "tools", "audit_resume.py"),
             "--html", os.path.join(REPO_ROOT, "cv.html"), "--public-site", "--static-only"],
            capture_output=True, text=True,
        )
        self.assertEqual(res.returncode, 0, res.stdout + res.stderr)

    def test_catalog_gallery_click_fix_and_dark_default(self):
        with open(os.path.join(REPO_ROOT, "tutorial.html"), encoding="utf-8") as f:
            html = f.read()
        self.assertIn('id="galParticles"', html)
        self.assertIn("@keyframes galAuraShift", html)
        self.assertIn('html[data-theme="dark"] .gal-plaque-foot', html)
        self.assertIn('html[data-theme="dark"] .gal-plaque-badge', html)
        self.assertIn("CAT_ICONS", html)
        self.assertIn('html[data-theme="dark"] .card h2 a', html)
        self.assertIn('html[data-theme="dark"] .card p', html)
        self.assertIn('html[data-theme="dark"] h3.sub-head', html)
        self.assertNotIn("Open Tutorial", html)
        self.assertNotIn("Read tutorial", html)
        # Verify matching dynamic category background hues exist in tutorial-nav.js too
        with open(os.path.join(REPO_ROOT, "tutorial-nav.js"), encoding="utf-8") as f:
            nav = f.read()
        self.assertIn("CAT_NAME_TO_ID", nav)
        self.assertIn("wtCatAuraShift", nav)
        self.assertIn('html[data-cat="classical"]{--cat-h:172;', nav)
        # Seeded failing fixture proves audit_catalog catches redundant Open Tutorial & broken list contrast
        import importlib.util
        spec = importlib.util.spec_from_file_location(
            "audit_catalog",
            os.path.join(REPO_ROOT, "skills", "catalog-motion-design", "tools", "audit_catalog.py"),
        )
        cat_mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cat_mod)
        bad_html = '<body data-catalog-view="gallery"><button data-set-view="gallery" aria-pressed="true"></button><a class="gal-plaque" draggable="false">Read tutorial</a><a class="gal-open-btn">Open Tutorial</a><div id="catalog-list-view"></div><script>tutorials.json; replaceState; view;</script></body>'
        bad_errs, _ = cat_mod.audit_catalog_html(bad_html, {"moco"})
        self.assertTrue(any("CAT-ICON-1" in e for e in bad_errs), bad_errs)
        self.assertTrue(any("CAT-LIST-CONTRAST-1" in e for e in bad_errs), bad_errs)
        res = subprocess.run(
            [sys.executable, os.path.join(REPO_ROOT, "skills", "catalog-motion-design", "tools", "audit_catalog.py"),
             "--html", os.path.join(REPO_ROOT, "tutorial.html"),
             "--catalog", os.path.join(REPO_ROOT, "tutorials.json")],
            capture_output=True, text=True,
        )
        self.assertEqual(res.returncode, 0, res.stdout + res.stderr)

    def test_tutorial_nav_dark_theme_and_sw_nocache(self):
        with open(os.path.join(REPO_ROOT, "tutorial-nav.js"), encoding="utf-8") as f:
            nav = f.read()
        self.assertIn('html[data-theme="dark"] body{background:#08090C!important', nav)
        self.assertIn('var,.mvar,var.num,var.term{background:transparent!important', nav)
        self.assertIn('html[data-theme="dark"] :not(pre)>code{background:transparent!important', nav)
        self.assertIn('nav.tut-seq a{', nav)
        self.assertIn('padding:11px 22px!important', nav)
        self.assertIn('.tbtn,.seg button,.demo-btn', nav)
        self.assertIn('function fixDarkModeInlineColors()', nav)
        self.assertIn('data-theme-svg="adaptive"', nav)
        self.assertIn('--fig-bg:#0F141D', nav)
        self.assertIn('html[data-theme="dark"] figure svg', nav)
        self.assertIn("id = 'tutThemeToggle'", nav)
        self.assertIn("href = 'cv.html'", nav)
        self.assertIn("function enhanceIconTransportButtons()", nav)
        self.assertIn("var SEQ_PREV_SVG =", nav)
        self.assertNotIn("btn.textContent = 'Menu \\u25be'", nav)
        # ICON-CTRL-1: All top-level site pages use icon-only Sun/Moon SVG theme toggles (zero literal Light/Dark text)
        for p_name in ("index.html", "pubs.html", "cv.html", "tutorial.html"):
            p_html = open(os.path.join(REPO_ROOT, p_name), encoding="utf-8").read()
            self.assertNotRegex(p_html, r'id="(?:siteThemeToggle|localThemeToggle|themeToggle)"[^>]*>\s*(?:Light|Dark)\s*</button>')
            self.assertNotIn("? 'Light' : 'Dark'", p_html)
        with open(os.path.join(REPO_ROOT, "wt-sw.js"), encoding="utf-8") as f:
            sw = f.read()
        self.assertIn("cache: 'no-cache'", sw)
        res = subprocess.run(
            [sys.executable, os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "audit_dark_mode.py")],
            capture_output=True, text=True,
        )
        self.assertEqual(res.returncode, 0, res.stdout + res.stderr)

    def test_no_encrypted_resume_or_pyc_tracked_in_git(self):
        res = subprocess.run(
            ["git", "-C", REPO_ROOT, "ls-files", "*.enc.json", "*__pycache__*", "*.pyc"],
            capture_output=True, text=True,
        )
        self.assertEqual(res.returncode, 0)
        self.assertEqual(res.stdout.strip(), "", f"Forbidden files tracked in git: {res.stdout}")

    def test_migrate_svg_dark_script_preserves_ids_and_checks_moco(self):
        import importlib.util
        spec = importlib.util.spec_from_file_location(
            "migrate_svg_dark",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "migrate_svg_dark.py"),
        )
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        sample = '<svg viewBox="0 0 100 100"><rect id="r1" data-part="box" style="fill:#f8fafc;stroke:#d5dde6"/><text id="t1" fill="#1e293b">Hi</text></svg>'
        migrated, count, unmapped = mod.migrate_svg_text(sample)
        self.assertGreater(count, 0)
        self.assertIn('data-theme-svg="adaptive"', migrated)
        self.assertIn('id="r1"', migrated)
        self.assertIn('id="t1"', migrated)
        self.assertIn('data-part="box"', migrated)
        self.assertEqual(mod.check_svg_text(migrated), [])
        self.assertTrue(mod.check_svg_text(sample))
        res = subprocess.run(
            [sys.executable, os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "migrate_svg_dark.py"), "moco", "--check"],
            capture_output=True, text=True,
        )
        self.assertEqual(res.returncode, 0, res.stdout + res.stderr)

    def test_gen_waveform_script_generates_real_audio_and_checks_cv(self):
        import importlib.util
        spec = importlib.util.spec_from_file_location(
            "gen_waveform",
            os.path.join(REPO_ROOT, "skills", "interactive-resume", "tools", "gen_waveform.py"),
        )
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        d = mod.build_real_audio_wave(28, 114, 138, 18, 1)
        self.assertTrue(d.startswith("M"))
        self.assertNotIn("Q", d)
        self.assertGreaterEqual(d.count("L"), 44)
        toy_html = '<path class="s-era f-none gen-wave" d="M28,138 Q42,110 56,138 T84,138 T114,138" stroke-width="2"/>'
        self.assertEqual(len(mod.find_sinusoid_waves(toy_html)), 1)
        upgraded, n = mod.upgrade_html_waveforms(toy_html)
        self.assertEqual(n, 1)
        self.assertEqual(mod.find_sinusoid_waves(upgraded), [])
        res = subprocess.run(
            [sys.executable, os.path.join(REPO_ROOT, "skills", "interactive-resume", "tools", "gen_waveform.py"), "--check", os.path.join(REPO_ROOT, "cv.html")],
            capture_output=True, text=True,
        )
        self.assertEqual(res.returncode, 0, res.stdout + res.stderr)

    def test_audit_storyboard_script_enforces_cast_and_census(self):
        import importlib.util
        spec = importlib.util.spec_from_file_location(
            "audit_storyboard",
            os.path.join(REPO_ROOT, "skills", "making-videos-that-hold-together", "tools", "audit_storyboard.py"),
        )
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        good = [{"scene": 1, "description": "Racer leaps gate", "image": "scene-01.png", "expected_count": 2, "visible_count": 2, "duplicates": 0, "missing": 0, "costume_match": True, "prop_match": True}]
        self.assertEqual(mod.validate_storyboard(good, max_cast=2), [])
        bad = [{"scene": 1, "description": "Pack shot", "image": "contact-grid.png", "expected_count": 5, "visible_count": 4, "duplicates": 1, "missing": 1, "costume_match": False, "prop_match": True, "carried": True}]
        errs = mod.validate_storyboard(bad, max_cast=2)
        self.assertGreaterEqual(len(errs), 5)

    def test_sync_manifest_check_passes_zero_drift(self):
        res = subprocess.run(
            [sys.executable, os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "sync_manifest.py"), "--check"],
            capture_output=True, text=True,
        )
        self.assertEqual(res.returncode, 0, res.stdout + res.stderr)

    def test_check_code_reflow_ast_equivalence_and_html_unescape(self):
        import importlib.util
        spec = importlib.util.spec_from_file_location(
            "check_code_reflow",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "check_code_reflow.py"),
        )
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        ok, _ = mod.check_ast_equivalence("x = foo(a, b, c)\n", "x = foo(\n    a, b, c,\n)\n")
        self.assertTrue(ok)
        ok2, _ = mod.check_ast_equivalence("x = foo(a, b)\n", "x = foo(a, c)\n")
        self.assertFalse(ok2)
        # HTML entity &lt; counts as 1 char ('<'), not 4 chars ("if a < b:" == 9 chars)
        m = mod.measure_listing("if a &lt; b:\n    pass\n", max_cols=12)
        self.assertEqual(m["max_len"], 9)
        self.assertEqual(m["over_cap"], [])

    def test_walkthrough_player_enhance_fig_drops_handles_no_id_and_no_figcaption(self):
        with open(os.path.join(REPO_ROOT, "walkthrough-player.js"), encoding="utf-8") as f:
            wp = f.read()
        self.assertIn("if (!drop && (cap || descParas.length))", wp)
        self.assertIn("else fig.appendChild(drop);", wp)
        # enumerateUnits() must include .fig-drop-body > p so multi-paragraph figure notes resolve
        self.assertIn("!isIn(el, '.fig-drop-body')", wp)

    def test_all_208_tutorials_zero_disclaimers_svg_font_overrides_dead_css_prereq_open_and_unclassed_code(self):
        import re as _re
        from pathlib import Path
        tuts = sorted((Path(REPO_ROOT) / "tutorials").glob("*/*/00-head.html"))
        self.assertGreaterEqual(len(tuts), 190)
        disc_re = _re.compile(
            r"(?:no cited source|made-up drops|invented values,\s*not measured|illustrative reply|not measured results|not read from a real model|not a reported [A-Za-z]+ observation)",
            _re.I,
        )
        svg_imp_re = _re.compile(r"^[ \t]*[^\n]*svg[^\n]*font-size:\s*(?:1[4-9]|2[0-9]|3[0-9])px\s*!important", _re.I | _re.M)
        disc_hits, svg_imp_hits, dead_css_hits, prereq_open_hits, no_lang_hits = [], [], [], [], []
        for head in tuts:
            tdir = head.parent
            pcss = tdir / "page.css"
            if pcss.is_file():
                ct = pcss.read_text(encoding="utf-8", errors="ignore")
                if svg_imp_re.search(ct):
                    svg_imp_hits.append(str(pcss.relative_to(REPO_ROOT)))
                if _re.search(r"<(?:script|link)\b", ct, _re.I):
                    dead_css_hits.append(str(pcss.relative_to(REPO_ROOT)))
            for sec in sorted((tdir / "sections").glob("*.html")):
                st = sec.read_text(encoding="utf-8", errors="ignore")
                if disc_re.search(st):
                    disc_hits.append(str(sec.relative_to(REPO_ROOT)))
                if _re.search(r'<pre\b[^>]*>\s*<code(?![^>]*class="[^"]*language-)', st, _re.I):
                    no_lang_hits.append(str(sec.relative_to(REPO_ROOT)))
                if _re.search(r'<nav\b[^>]*class="[^"]*\bprereq\b[^"]*\bopen\b|<details\b[^>]*class="[^"]*\bprereq\b[^>]*\bopen\b', st):
                    prereq_open_hits.append(str(sec.relative_to(REPO_ROOT)))
        self.assertEqual(disc_hits, [], f"Explicit disclaimers found: {disc_hits}")
        self.assertEqual(svg_imp_hits, [], f"Conflicting !important SVG font overrides in page.css: {svg_imp_hits}")
        self.assertEqual(dead_css_hits, [], f"Dead <script>/<link> tags in page.css: {dead_css_hits}")
        self.assertEqual(prereq_open_hits, [], f"Source prereq open tags found: {prereq_open_hits}")
        self.assertEqual(no_lang_hits, [], f"<pre><code> missing language-* class: {no_lang_hits}")

    def test_audit_page_disc1_catches_banned_disclaimer(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = os.path.join(tmp, "disc-test.html")
            with open(p, "w", encoding="utf-8") as f:
                f.write("<!doctype html><html><body><h1>T</h1><p>These curves are illustrative; no cited source reports them.</p></body></html>")
            res = subprocess.run(
                [sys.executable, os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "audit_page.py"), p],
                capture_output=True, text=True,
            )
            self.assertIn("DISC-1", res.stdout + res.stderr)

    def test_dec25_regression_fixes_cs_out_probe_untested_and_fig3_div_boxes(self):
        import importlib.util
        # 1. check_code_reflow must ignore pre.cs-out (only check exact class token 'cs')
        spec_r = importlib.util.spec_from_file_location(
            "check_code_reflow",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "check_code_reflow.py"),
        )
        mod_r = importlib.util.module_from_spec(spec_r)
        spec_r.loader.exec_module(mod_r)
        html_out = '<pre class="cs-out"><code>' + ('x' * 70) + '</code></pre>'
        self.assertEqual(mod_r.check_html_code_blocks(html_out, max_cols=44), [])

        # 2. audit_rendered_390 must return UNTESTED on Chrome crash/empty DOM or innerWidth != 390
        spec_390 = importlib.util.spec_from_file_location(
            "audit_rendered_390",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "audit_rendered_390.py"),
        )
        mod_390 = importlib.util.module_from_spec(spec_390)
        spec_390.loader.exec_module(mod_390)
        errs_crash, unt_crash = mod_390.evaluate_probe_payload(None, rc=1, dom_len=0)
        self.assertTrue(unt_crash)
        self.assertTrue(any("UNTESTED" in e for e in errs_crash))
        errs_500, unt_500 = mod_390.evaluate_probe_payload({"theme": "dark", "innerWidth": 500}, rc=0, dom_len=5000)
        self.assertTrue(unt_500)
        errs_bad, unt_bad = mod_390.evaluate_probe_payload(
            {
                "theme": "dark", "innerWidth": 390, "overflowPx": 12, "preOverflowViewport": 1,
                "codeBlockCount": 1, "unhighlightedCodeBlocks": 1, "coloredTerms": 5,
                "meansColored": 2, "boldProseStrong": 3, "openRefsAtRest": 1,
                "seqNavCount": 1, "bottomSeqVisibleTitles": 0, "badEqHeads": ["Line 1"],
                "disclaimerHit": "no cited source",
            },
            rc=0, dom_len=5000,
        )
        self.assertFalse(unt_bad)
        for code in ("R390-1", "R390-2", "R390-3", "R390-4", "R390-5", "R390-6", "R390-7", "R390-8"):
            self.assertTrue(any(code in e for e in errs_bad), f"Missing {code} in {errs_bad}")

        # 2b. R390-9 catches hidden .eq-line inside .eq-drop and truncated .eq-drop-head ending on stopword
        errs_r9, _ = mod_390.evaluate_probe_payload(
            {
                "theme": "dark", "innerWidth": 390, "overflowPx": 0, "preOverflowViewport": 0,
                "codeBlockCount": 1, "unhighlightedCodeBlocks": 0, "coloredTerms": 10,
                "meansColored": 0, "boldProseStrong": 0, "openRefsAtRest": 0,
                "seqNavCount": 2, "bottomSeqVisibleTitles": 2, "badEqHeads": [],
                "hiddenEqLines": 2, "truncEqHeads": ["The surprise is the target minus the score for"],
                "disclaimerHit": "",
            },
            rc=0, dom_len=5000,
        )
        self.assertTrue(any("R390-9" in e and "hidden" in e for e in errs_r9), errs_r9)
        self.assertTrue(any("R390-9" in e and "truncated" in e for e in errs_r9), errs_r9)

        # 2c. prune_basic_legend_terms drops =, +, -, cos, sin, curly brackets while keeping domain vars
        spec_pb = importlib.util.spec_from_file_location(
            "prune_basic_legend_terms",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "prune_basic_legend_terms.py"),
        )
        mod_pb = importlib.util.module_from_spec(spec_pb)
        spec_pb.loader.exec_module(mod_pb)
        leg_html = (
            '<div class="eq-legend">'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(\\pi_\\theta\\)</var> the policy</span>'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(=\\)</var> equals</span>'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(\\{\\,\\}\\)</var> the cases, one case per line</span>'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(\\cos\\)</var> the cosine</span>'
            '</div>'
        )
        pruned, seen_n, rem_n = mod_pb.prune_section_html(leg_html)
        self.assertEqual((seen_n, rem_n), (4, 3))
        self.assertIn("\\pi_\\theta", pruned)
        self.assertNotIn("equals", pruned)
        self.assertNotIn("cosine", pruned)

        # 2c-ii. Expanded prune_basic_legend_terms drops E, min, inner-product brackets, double sum, and square
        leg_html2 = (
            '<div class="eq-legend">'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(Q_t\\)</var> running value estimate</span>'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(\\mathbb{E}\\)</var> expectation, average over draws</span>'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(\\min\\)</var> the smaller of two numbers</span>'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(\\langle\\,,\\,\\rangle\\)</var> inner product</span>'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(\\sum_{ij}\\)</var> sum over rows and columns</span>'
            '<span class="eq-item"><span class="eq-sw"></span><var>\\(^2\\)</var> squared</span>'
            '</div>'
        )
        pruned2, seen_n2, rem_n2 = mod_pb.prune_section_html(leg_html2)
        self.assertEqual((seen_n2, rem_n2), (6, 5), pruned2)
        self.assertIn("Q_t", pruned2)
        self.assertNotIn("expectation", pruned2.lower())
        self.assertNotIn("inner product", pruned2.lower())
        self.assertNotIn("squared", pruned2.lower())

        # 2c-iii. Zero jammed </strong><span spacing hits across all tutorial sections
        bad_spacing = []
        tut_root = os.path.join(REPO_ROOT, "tutorials")
        for dirpath, _, filenames in os.walk(tut_root):
            for fn in filenames:
                if not fn.endswith(".html"):
                    continue
                fp = os.path.join(dirpath, fn)
                with open(fp, "r", encoding="utf-8") as fh:
                    txt = fh.read()
                if "</strong><span" in txt:
                    bad_spacing.append(os.path.relpath(fp, REPO_ROOT))
        self.assertEqual(bad_spacing, [], f"Jammed </strong><span found in: {bad_spacing[:5]}")

        # 2c-iv. Systemic dark-mode SVG / KaTeX guards in tutorial-nav.js
        with open(os.path.join(REPO_ROOT, "tutorial-nav.js"), "r", encoding="utf-8") as fh:
            nav_js = fh.read()
        self.assertIn('html[data-theme="dark"] .katex svg{filter:none!important}', nav_js)
        self.assertIn('box-sizing:border-box!important;max-width:100%!important', nav_js)
        self.assertIn('stroke:none!important;stroke-width:0!important;paint-order:stroke fill!important', nav_js)
        self.assertIn('max-width:none!important;height:inherit!important;margin-left:0!important;margin-right:0!important', nav_js)

        # 2c-v. clean_basic_math_pedantry strips basic-algebra pedantry & repo has 0 remaining PED-3 hits
        spec_ped = importlib.util.spec_from_file_location(
            "clean_basic_math_pedantry",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "clean_basic_math_pedantry.py"),
        )
        mod_ped = importlib.util.module_from_spec(spec_ped)
        spec_ped.loader.exec_module(mod_ped)
        sample_ped = (
            '<div class="eq-why-part" data-part="mathematics">'
            'The reward <var>\\(r_t\\)</var>, read as tau, multiplies the mask, the dot means multiply, and the gap shrinks. '
            'The set <var>\\(\\hat{\\mathcal{A}}\\)</var>, read A hat, holds all moves. '
            'The weight <var>\\(\\tilde{w}\\)</var>, written with a tilde over it, fades out. '
            'It stays close to the reference across the double bar, where the bar reads as given. '
            'The token <var>\\(y_t\\)</var> carries a score, where the subscript names the step. '
            'The small bracket opens here and closes after the score. '
            'The min reads as the smaller of the two. '
            'The arrow means replace. '
            'Read whole, the policy improves. '
            'Read as a whole, the policy improves.'
            '</div>'
        )
        cleaned_ped, ped_n = mod_ped.clean_section_html(sample_ped)
        self.assertGreaterEqual(ped_n, 10, cleaned_ped)
        self.assertIn("multiplies the mask", cleaned_ped)
        self.assertNotIn(", is ", cleaned_ped)
        self.assertNotIn("the dot means multiply", cleaned_ped.lower())
        self.assertNotIn("read as tau", cleaned_ped.lower())
        self.assertNotIn("read a hat", cleaned_ped.lower())
        self.assertNotIn("written with a tilde over it", cleaned_ped.lower())
        self.assertNotIn("across the double bar", cleaned_ped.lower())
        self.assertNotIn("bar reads as given", cleaned_ped.lower())
        self.assertNotIn("where the subscript names", cleaned_ped.lower())
        self.assertNotIn("small bracket opens", cleaned_ped.lower())
        self.assertNotIn("min reads as the smaller", cleaned_ped.lower())
        self.assertNotIn("arrow means replace", cleaned_ped.lower())
        self.assertNotIn("read whole,", cleaned_ped.lower())
        self.assertNotIn("read as a whole,", cleaned_ped.lower())
        repo_ped_hits = []
        for dirpath, _, filenames in os.walk(tut_root):
            if os.path.basename(dirpath) != "sections":
                continue
            for fn in filenames:
                if not fn.endswith(".html"):
                    continue
                fp = os.path.join(dirpath, fn)
                with open(fp, "r", encoding="utf-8") as fh:
                    hits = mod_ped.find_pedantry_hits(fh.read())
                if hits:
                    repo_ped_hits.append((os.path.relpath(fp, REPO_ROOT), hits))
        self.assertEqual(repo_ped_hits, [], f"Remaining HTML PED-3 pedantry hits: {repo_ped_hits[:5]}")
        # Also assert 0 PED3_DETECT_RE hits across all walkthrough transcripts
        tr_ped_hits = []
        pod_dir = os.path.join(REPO_ROOT, "podcasts")
        for fn in sorted(os.listdir(pod_dir)):
            if not fn.endswith("-walkthrough-script.json"):
                continue
            with open(os.path.join(pod_dir, fn), "r", encoding="utf-8") as fh:
                data = json.load(fh)
            units = data.get("units", data) if isinstance(data, dict) else data
            if not isinstance(units, list):
                continue
            for idx_u, u in enumerate(units):
                if not isinstance(u, dict):
                    continue
                ms = [m.group(0) for m in mod_ped.PED3_DETECT_RE.finditer(u.get("spoken", ""))]
                if ms:
                    tr_ped_hits.append((f"{fn}[{idx_u}]", ms))
        self.assertEqual(tr_ped_hits, [], f"Remaining transcript PED-3 pedantry hits: {tr_ped_hits[:5]}")

        # 2c-vi. clean_code_prints_and_asserts & fix_dark_adaptive_svgs + R390-10..14 unit tests
        spec_cp = importlib.util.spec_from_file_location(
            "clean_code_prints_and_asserts",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "clean_code_prints_and_asserts.py"),
        )
        mod_cp = importlib.util.module_from_spec(spec_cp)
        spec_cp.loader.exec_module(mod_cp)
        sample_code = (
            '<pre class="cs" data-cs="1-2,3-4"><code>assert x is not None\n'
            'y = x * 2\n'
            'print(y)\n'
            'z = y + 1</code></pre>'
            '<div class="code-drop"><ol class="cs-notes">'
            '<li><span class="cs-n">1</span>guard and double</li>'
            '<li><span class="cs-n">2</span>show and add</li>'
            '</ol></div>'
            '<div class="output">4</div>'
        )
        cleaned_code, st_code = mod_cp.clean_html_file(sample_code)
        self.assertEqual(st_code["prints_asserts"], 2)
        self.assertEqual(st_code["output_boxes"], 1)
        self.assertNotIn("print(", cleaned_code)
        self.assertNotIn("assert ", cleaned_code)
        self.assertNotIn('class="output"', cleaned_code)

        spec_fd = importlib.util.spec_from_file_location(
            "fix_dark_adaptive_svgs",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "fix_dark_adaptive_svgs.py"),
        )
        mod_fds = importlib.util.module_from_spec(spec_fd)
        spec_fd.loader.exec_module(mod_fds)
        svg_in = (
            '<svg data-theme-svg="adaptive">'
            '<rect fill="#fdf2e9"/><rect style="fill:#ffffff"/>'
            '<text fill="#333">A</text><tspan style="fill:#0e6b59">b</tspan>'
            '<text fill="#a04000">c</text></svg>'
        )
        svg_out, svg_n = mod_fds.fix_svg_text(svg_in)
        self.assertEqual(svg_n, 5)
        self.assertNotIn("#fdf2e9", svg_out)
        self.assertNotIn("#ffffff", svg_out)
        self.assertNotIn("#333", svg_out)
        self.assertNotIn("#0e6b59", svg_out)
        self.assertNotIn("#a04000", svg_out)
        self.assertIn("var(--fig-ink)", svg_out)
        self.assertIn("var(--fig-teal)", svg_out)
        self.assertIn("var(--fig-amber)", svg_out)

        # R390-10..15 probe failures (tightened thresholds: <8px gutter, >28px step dots, active eqt-active, div code, closed-body disclaimers)
        errs_10_15, _ = mod_390.evaluate_probe_payload(
            {
                "theme": "dark", "innerWidth": 390, "overflowPx": 0, "preOverflowViewport": 0,
                "codeBlockCount": 1, "unhighlightedCodeBlocks": 0, "coloredTerms": 5,
                "meansColored": 0, "boldProseStrong": 0, "openRefsAtRest": 0,
                "seqNavCount": 2, "bottomSeqVisibleTitles": 2, "badEqHeads": [],
                "hiddenEqLines": 0, "truncEqHeads": [], "disclaimerHit": "toy run",
                "printAssertHits": 1, "outputBoxCount": 1, "badGutterCount": 1,
                "whiteBoxes": ["box1:rgb(255, 255, 255)"], "badStepDots": 2,
                "boxedEqTerms": 1, "badDropHeads": ["Line 1: Foo"], "dupFigHeads": 1,
                "darkSvgText": ["Label:rgb(51, 51, 51)"], "svgBleedLeft": 1,
                "uncoloredEqLines": 2, "lowContrastToolText": ["foo:2.1"],
            },
            rc=0, dom_len=5000,
        )
        for code in ("R390-6", "R390-10", "R390-11", "R390-12", "R390-13", "R390-14", "R390-15", "R390-16"):
            self.assertTrue(any(code in e for e in errs_10_15), f"Missing {code} in {errs_10_15}")
        # PED-3 v2 detects bar reads given, dot means it multiplies, round brackets, equals sign says, Greek letter
        spec_pm = importlib.util.spec_from_file_location(
            "clean_basic_math_pedantry_v2",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "clean_basic_math_pedantry.py"),
        )
        mod_pm = importlib.util.module_from_spec(spec_pm)
        spec_pm.loader.exec_module(mod_pm)
        for phrase in ("The bar reads given.", "The dot means it multiplies x.", "The round brackets gather the term.", "The equals sign says both sides match.", "The Greek letter lambda scales it."):
            self.assertTrue(mod_pm.find_pedantry_hits(f"<p>{phrase}</p>"), f"PED-3 v2 missed: {phrase}")
        self.assertTrue(any("<8px" in e for e in errs_10_15), errs_10_15)
        r390_src = open(os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "audit_rendered_390.py"), encoding="utf-8").read()
        self.assertIn("sr.width > 28", r390_src)
        self.assertIn("probeEqt.classList.add('eqt-active')", r390_src)
        self.assertIn(".tl-code", r390_src)
        self.assertIn("bodyClone.textContent", r390_src)
        # audit_page.py must enforce EQ-LEG-1 and PED-3 as hard errors with no silent try/except pass
        ap_src = open(os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "audit_page.py"), encoding="utf-8").read()
        self.assertNotIn('warnings.append(f"EQ-LEG-1', ap_src)
        self.assertNotIn('warnings.append(\n                f"PED-3', ap_src)
        self.assertIn('errors.append(f"EQ-LEG-1', ap_src)
        self.assertIn('errors.append(\n            f"PED-3', ap_src)

        # 2d. clean_visible_disclaimers cleans visible prose/aria-label while preserving id attributes
        spec_cd = importlib.util.spec_from_file_location(
            "clean_visible_disclaimers",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "clean_visible_disclaimers.py"),
        )
        mod_cd = importlib.util.module_from_spec(spec_cd)
        spec_cd.loader.exec_module(mod_cd)
        sample_disc = '<div id="x-illustrative" aria-label="Made-up drawing of loss"><p>Training rounds made up for the tool.</p></div>'
        cleaned_disc = mod_cd._clean_markup(sample_disc)
        self.assertIn('id="x-illustrative"', cleaned_disc)
        self.assertNotIn("made up for", cleaned_disc.lower())
        self.assertNotIn("made-up", cleaned_disc.lower())

        # 3. load_page_html() must prefer modular tutorials/*/<slug>/ over stale root <slug>.html
        from build_page import load_page_html
        with tempfile.TemporaryDirectory() as tmp:
            mod_dir = os.path.join(tmp, "tutorials", "demo", "mod-slug")
            os.makedirs(os.path.join(mod_dir, "sections"), exist_ok=True)
            with open(os.path.join(mod_dir, "00-head.html"), "w", encoding="utf-8") as f:
                f.write("<!doctype html><html><head><title>Fresh</title></head><body>")
            with open(os.path.join(mod_dir, "page.css"), "w", encoding="utf-8") as f:
                f.write("body{color:#000}")
            with open(os.path.join(mod_dir, "sections", "00-intro.html"), "w", encoding="utf-8") as f:
                f.write("<p>FRESH_MODULAR_CONTENT</p>")
            with open(os.path.join(mod_dir, "manifest.json"), "w", encoding="utf-8") as f:
                json.dump({"slug": "mod-slug", "parts": ["00-head.html", "sections/00-intro.html"]}, f)
            with open(os.path.join(tmp, "mod-slug.html"), "w", encoding="utf-8") as f:
                f.write("<!doctype html><html><body><p>STALE_ROOT_HTML</p></body></html>")
            loaded = load_page_html(tmp, "mod-slug.html")
            self.assertIn("FRESH_MODULAR_CONTENT", loaded)
            self.assertNotIn("STALE_ROOT_HTML", loaded)

        # 4. fix_dropdown_heads replaces empty/Line-N heads and strips dangling stopwords
        spec_fd = importlib.util.spec_from_file_location(
            "fix_dropdown_heads",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "fix_dropdown_heads.py"),
        )
        mod_fd = importlib.util.module_from_spec(spec_fd)
        spec_fd.loader.exec_module(mod_fd)
        lbl = mod_fd._shorten_label("Imports: gymnasium runs the games, ale_py is the emulator for Atari")
        self.assertFalse(lbl.lower().endswith((" the", " a", " and", " of")))
        sample = '<div class="eq-card"><div class="eq-what">Bellman backup</div><div class="eq-drop"><button class="eq-drop-head">Line 1</button><div class="eq-drop-body"><div data-part="intuition">Expected return updates from the next state.</div></div></div></div>'
        fixed_html, counts = mod_fd.fix_section_html(sample)
        self.assertEqual(counts["eq"], 1)
        self.assertNotIn(">Line 1<", fixed_html)
        self.assertIn("Expected return updates from the next state", fixed_html)

        # 5. audit_transcript_sync preserves [[part:...]] tags and confirms 0 spoken disclaimers across repo scripts
        spec_ts = importlib.util.spec_from_file_location(
            "audit_transcript_sync",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "audit_transcript_sync.py"),
        )
        mod_ts = importlib.util.module_from_spec(spec_ts)
        spec_ts.loader.exec_module(mod_ts)
        cleaned = mod_ts.clean_spoken_disclaimer(
            "Look at [[part:opt-steps-illustrative]]the curve, and the result is illustrative. Illustrative."
        )
        self.assertIn("[[part:opt-steps-illustrative]]", cleaned)
        self.assertFalse(mod_ts.has_spoken_disclaimer(cleaned))
        from pathlib import Path
        q_repo, rem_repo = mod_ts.audit_and_fix_scripts(Path(REPO_ROOT), apply=False)
        self.assertEqual(q_repo, [], f"Repo scripts still have spoken disclaimers: {q_repo[:3]}")
        self.assertEqual(rem_repo, [])

    def test_hardened_r390_7_10_16_eq_arith_and_tbl_def_gates(self):
        import importlib.util
        spec_r = importlib.util.spec_from_file_location(
            "audit_rendered_390_v2",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "audit_rendered_390.py"),
        )
        mod_r = importlib.util.module_from_spec(spec_r)
        spec_r.loader.exec_module(mod_r)
        errs, _ = mod_r.evaluate_probe_payload(
            {
                "theme": "dark", "innerWidth": 390, "overflowPx": 0, "preOverflowViewport": 0,
                "codeBlockCount": 1, "unhighlightedCodeBlocks": 0, "coloredTerms": 5,
                "meansColored": 0, "boldProseStrong": 0, "openRefsAtRest": 0,
                "seqNavCount": 2, "topSeqHasAll": False, "bottomSeqHasAll": True,
                "bottomSeqVisibleTitles": 2, "badEqHeads": [], "hiddenEqLines": 0,
                "truncEqHeads": [], "disclaimerHit": "", "printAssertHits": 0,
                "logPlotHits": 1, "outputBoxCount": 0, "badGutterCount": 0,
                "whiteBoxes": [], "badStepDots": 0, "boxedEqTerms": 0,
                "badDropHeads": [], "dupFigHeads": 0, "darkSvgText": [],
                "svgBleedLeft": 0, "uncoloredEqLines": 0, "lowContrastToolText": [],
            },
            rc=0, dom_len=5000,
        )
        self.assertTrue(any("top nav.tut-seq missing All tutorials" in e for e in errs), errs)
        self.assertTrue(any("bottom nav.tut-seq must not contain All tutorials" in e for e in errs), errs)
        self.assertTrue(any("R390-10" in e and "logging/plt.*" in e for e in errs), errs)
        r390_src = open(os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "audit_rendered_390.py"), encoding="utf-8").read()
        self.assertIn("hasChromatic", r390_src)

        with tempfile.TemporaryDirectory() as tmp:
            _make_page(
                tmp,
                "t-arith-tbl",
                '<div class="eq-card" id="e1"><div class="eq-drop"><button class="eq-drop-head">Math</button>'
                '<div class="eq-line">\\(\\displaystyle 20 = 10 \\times 2\\)</div>'
                '<div class="eq-line">\\(\\displaystyle \\text{RF} = 1 + 2 \\times 3\\)</div>'
                '<div class="eq-drop-body"><p>Body.</p></div></div></div>'
                '<table><tr><th>Knob, where it enters</th><th>Raise it</th><th>Lower it</th><th>Default</th></tr>'
                '<tr><td>x</td><td>up</td><td>down</td><td>1</td></tr></table>',
            )
            errs_p, _ = audit_page(tmp, "t-arith-tbl.html")
            arith_errs = [e for e in errs_p if e.startswith("EQ-ARITH-1")]
            self.assertEqual(len(arith_errs), 1, arith_errs)
            self.assertTrue(any(e.startswith("TBL-DEF-1") for e in errs_p), errs_p)

            _make_page(
                tmp,
                "t-diag15",
                '<figure id="f1"><svg viewBox="0 0 100 100"><path d="M0 0L10 10"></line></svg><figcaption>Figure 1. Broken.</figcaption></figure>',
            )
            errs_d15, _ = audit_page(tmp, "t-diag15.html")
            self.assertTrue(any(e.startswith("DIAG-15") for e in errs_d15), errs_d15)
            self.assertTrue(any(e.startswith("FIG-CAP-DROP-1") for e in errs_d15), errs_d15)

        errs_r17, _ = mod_r.evaluate_probe_payload(
            {
                "theme": "dark", "innerWidth": 390, "overflowPx": 0, "preOverflowViewport": 0,
                "codeBlockCount": 0, "unhighlightedCodeBlocks": 0, "coloredTerms": 5,
                "meansColored": 0, "boldProseStrong": 0, "openRefsAtRest": 0,
                "seqNavCount": 2, "topSeqHasAll": True, "bottomSeqHasAll": False,
                "bottomSeqVisibleTitles": 2, "badEqHeads": [], "hiddenEqLines": 0,
                "truncEqHeads": [], "disclaimerHit": "", "printAssertHits": 0,
                "logPlotHits": 0, "outputBoxCount": 0, "badGutterCount": 0,
                "whiteBoxes": [], "badStepDots": 0, "boxedEqTerms": 0,
                "badDropHeads": [], "dupFigHeads": 0, "darkSvgText": [],
                "svgBleedLeft": 0, "uncoloredEqLines": 0, "lowContrastToolText": [],
                "visibleFigCaps": 1, "boldUnderFig": 1, "missingStepPrefix": 1,
            },
            rc=0, dom_len=5000,
        )
        self.assertTrue(any("R390-17" in e for e in errs_r17), errs_r17)

    def test_conv_marker_1_second_narrator_spinner_and_topic_box(self):
        wp = open(os.path.join(REPO_ROOT, "walkthrough-player.js"), encoding="utf-8").read()
        for tok in (
            "@keyframes wt-spin",
            ".wt-topic-box",
            'html[data-theme="dark"] .wt-topic-box',
            "rgba(167,139,250",
            "rgba(124,58,237",
            "animation:none!important",
            "function isSecondNarrator",
            "function openEnclosingDropdown",
            "state.convActive = true",
            "updateForTime: updateForTime",
        ):
            self.assertIn(tok, wp, f"CONV-MARKER-1 missing required calm purple conversation marker token: {tok}")
        # Calm purple box only: ZERO red box and ZERO cyan/blue box colors in walkthrough-player.js
        for banned in ("rgba(225,29,72", "rgba(251,113,133", "rgba(56,189,248", "rgba(14,165,233", "wt-conv-pulse"):
            self.assertNotIn(banned, wp, f"CONV-MARKER-1 banned red/blue/pulse marker style returned: {banned}")
        # site-math.js must load auto-render sequentially inside katex.min.js onload callback
        sm = open(os.path.join(REPO_ROOT, "site-math.js"), encoding="utf-8").read()
        self.assertIn("load('katex.min.js', function ()", sm)
        # tutorial-nav.js must include auto-minimizing top bar + restore pill
        tn = open(os.path.join(REPO_ROOT, "tutorial-nav.js"), encoding="utf-8").read()
        self.assertIn("wt-nav-min", tn)
        self.assertIn("wt-nav-restore", tn)

    def test_fix_svg_min_font_and_move_figcaptions_tools(self):
        import importlib.util
        spec_f = importlib.util.spec_from_file_location(
            "fix_svg_min_font",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "fix_svg_min_font.py"),
        )
        mod_f = importlib.util.module_from_spec(spec_f)
        spec_f.loader.exec_module(mod_f)
        svg_in = '<svg viewBox="0 0 640 240"><text x="10" y="20" font-size="10">Tiny</text><tspan dy="4" font-size="9">sub</tspan></svg>'
        svg_out, cnt = mod_f.fix_svg_text(svg_in)
        self.assertEqual(cnt, 1)
        self.assertIn('font-size="14.9"', svg_out)
        self.assertIn('dy="4" font-size="9"', svg_out)

        spec_m = importlib.util.spec_from_file_location(
            "move_figcaptions_to_drops",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "move_figcaptions_to_drops.py"),
        )
        mod_m = importlib.util.module_from_spec(spec_m)
        spec_m.loader.exec_module(mod_m)
        html_in = '<figure id="f1"><svg viewBox="0 0 100 50"></svg><figcaption id="c1">Figure 1. Demo.</figcaption></figure><div class="wk-panel"><p class="wk-step-title">First idea</p></div>'
        html_out, moved, prefixed = mod_m.process_html(html_in)
        self.assertEqual(moved, 1)
        self.assertEqual(prefixed, 1)
        self.assertIn('id="c1"', html_out)
        self.assertIn("Step 1: First idea", html_out)
        self.assertNotIn("<figcaption", html_out)

    def test_r390_17_18_19_and_speaker_sync_gates(self):
        import importlib.util
        spec_r = importlib.util.spec_from_file_location(
            "audit_rendered_390_v3",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "audit_rendered_390.py"),
        )
        mod_r = importlib.util.module_from_spec(spec_r)
        spec_r.loader.exec_module(mod_r)
        errs, _ = mod_r.evaluate_probe_payload(
            {
                "theme": "dark", "innerWidth": 390, "overflowPx": 0, "preOverflowViewport": 0,
                "codeBlockCount": 0, "unhighlightedCodeBlocks": 0, "coloredTerms": 5,
                "meansColored": 0, "boldProseStrong": 0, "openRefsAtRest": 0,
                "seqNavCount": 2, "topSeqHasAll": True, "bottomSeqHasAll": False,
                "bottomSeqVisibleTitles": 2, "badEqHeads": [], "hiddenEqLines": 0,
                "truncEqHeads": [], "disclaimerHit": "", "printAssertHits": 0,
                "logPlotHits": 0, "outputBoxCount": 0, "badGutterCount": 0,
                "whiteBoxes": [], "badStepDots": 0, "boxedEqTerms": 0,
                "badDropHeads": [], "dupFigHeads": 0, "darkSvgText": [],
                "svgBleedLeft": 0, "uncoloredEqLines": 0, "lowContrastToolText": [],
                "visibleFigCaps": 0, "boldUnderFig": 0, "missingStepPrefix": 0,
                "missingStepCaption": 1,
                "narrowOrOffCenterFigs": ["fig-narrow:share=0.55,off=0"],
                "badSvgFonts": ["TinyLabel:4.2px/w400", "HugeLabel:25.0px/w700"],
                "rawLatexHits": ["\\(\\delta\\)"],
                "codeBlockCount": 2,
                "unhighlightedCodeBlocks": 0,
                "unenrichedCodeBlocks": 2,
                "dupVariantFigs": ["fig-cai"],
            },
            rc=0, dom_len=5000,
        )
        self.assertTrue(any("R390-17" in e and "missingStepCaption=1" in e for e in errs), errs)
        self.assertTrue(any("R390-18" in e and "fig-narrow" in e for e in errs), errs)
        self.assertTrue(any("R390-19" in e and "TinyLabel" in e for e in errs), errs)
        self.assertTrue(any("R390-20" in e and "delta" in e for e in errs), errs)
        self.assertTrue(any("R390-3" in e and "enrichPython" in e for e in errs), errs)
        self.assertTrue(any("R390-21" in e and "fig-cai" in e for e in errs), errs)

        # FIG-CAP-DROP-1 catches .paper-caption outside .fig-drop
        with tempfile.TemporaryDirectory() as tmp:
            _make_page(
                tmp,
                "t-paper-cap",
                '<figure id="f1"><svg viewBox="0 0 100 50"></svg><p class="paper-caption">Figure 1. LoRA.</p></figure>',
            )
            errs_pc, _ = audit_page(tmp, "t-paper-cap.html")
            self.assertTrue(any(e.startswith("FIG-CAP-DROP-1") for e in errs_pc), errs_pc)

        # SPEAKER-SYNC-1 fails when script has student unit missing from sidecar
        spec_s = importlib.util.spec_from_file_location(
            "sync_sidecar_speakers",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "sync_sidecar_speakers.py"),
        )
        mod_s = importlib.util.module_from_spec(spec_s)
        spec_s.loader.exec_module(mod_s)
        from pathlib import Path
        with tempfile.TemporaryDirectory() as tmp:
            pdir = Path(tmp) / "podcasts"
            pdir.mkdir()
            (pdir / "demo-walkthrough-script.json").write_text(json.dumps({
                "sections": [{"units": [{"speaker": "narrator", "spoken": "Hi"}, {"speaker": "student", "spoken": "Why?"}]}]
            }))
            (pdir / "demo-walkthrough-sidecar.json").write_text(json.dumps({
                "segments": [{"startSeconds": 0}, {"startSeconds": 5}]
            }))
            _, s_errs, _ = mod_s.audit_or_sync(Path(tmp), apply=False)
            self.assertTrue(any("SPEAKER-SYNC-1" in e for e in s_errs), s_errs)

    def test_no_tutorial_swallows_site_math_in_unclosed_style(self):
        from pathlib import Path
        bad = []
        for tdir in sorted((Path(REPO_ROOT) / "tutorials").glob("*/*")):
            if not (tdir / "manifest.json").exists():
                continue
            head = (tdir / "00-head.html").read_text(encoding="utf-8", errors="replace") if (tdir / "00-head.html").exists() else ""
            css = (tdir / "page.css").read_text(encoding="utf-8", errors="replace") if (tdir / "page.css").exists() else ""
            intro = (tdir / "sections" / "00-intro.html").read_text(encoding="utf-8", errors="replace") if (tdir / "sections" / "00-intro.html").exists() else ""
            if "<style" in head and "</style>" not in head and "</style>" not in css:
                idx_close = intro.find("</style>")
                idx_math = intro.find("site-math.js")
                if idx_math != -1 and (idx_close == -1 or idx_math < idx_close):
                    bad.append(tdir.name)
        self.assertEqual(bad, [], f"Tutorials with site-math.js swallowed inside unclosed <style>: {bad}")

    def test_walkthrough_seek_replay_resets_stale_state(self):
        with open(os.path.join(REPO_ROOT, "walkthrough-player.js"), encoding="utf-8") as f:
            js = f.read()
        self.assertIn("var changed = !state.currentSeg || state.currentSeg !== seg || isSeek;", js)
        self.assertIn("if (isSeek) {", js)
        self.assertIn("updateForTime(seg.startSeconds, true);", js)

    def test_join_split_equations_merges_dup_ln_and_quad(self):
        import importlib.util
        spec = importlib.util.spec_from_file_location(
            "join_split_equations",
            os.path.join(REPO_ROOT, "skills", "tutorial-studio", "tools", "join_split_equations.py"),
        )
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        sample = (
            '<div class="eq-drop" id="t-drop">'
            '<div class="eq-line" data-eqline="0"><span class="eq-ln">4</span>\\(\\displaystyle Q \\leftarrow Q\\)</div>'
            '<div class="eq-line" data-eqline="1"><span class="eq-ln">4</span>\\(\\displaystyle \\quad + \\eta \\delta\\)</div>'
            '<button class="eq-drop-head">Update</button></div>'
        )
        out, joins = mod.join_consecutive_lines(sample)
        self.assertEqual(joins, 1)
        self.assertEqual(out.count('class="eq-line"'), 1)
        self.assertIn("+ \\eta \\delta", out)

    def test_audit_transcript_catches_zero_table_ref_ui_button_and_broken_swap(self):
        from audit_transcript import audit_transcript

        with tempfile.TemporaryDirectory() as tmp:
            html_path = os.path.join(tmp, "toy.html")
            with open(html_path, "w", encoding="utf-8") as f:
                f.write("<html><body><p>No tables on this page.</p></body></html>")
            script_path = os.path.join(tmp, "toy-script.json")
            with open(script_path, "w", encoding="utf-8") as f:
                json.dump({
                    "units": [
                        {
                            "paragraph_id": "s1-p1",
                            "section_index": 1,
                            "speaker": "narrator",
                            "kind": "prose",
                            "spoken": "Table 1 lists the settings in example units. Click the Reset button to restart.",
                        }
                    ]
                }, f)
            errs, warns = audit_transcript(script_path, repo_root=tmp, slug="toy")
            self.assertTrue(any("TR-REF" in e and "Table 1" in e for e in errs), errs)
            self.assertTrue(any("TR-UI" in w for w in warns), warns)
            self.assertTrue(any("TR-SWAP" in e for e in errs), errs)

    def test_splice_queue_header_drift_guard(self):
        from pathlib import Path
        import audit_transcript_sync as ats

        with tempfile.TemporaryDirectory() as tmp:
            bad = Path(tmp) / "bad.json"
            bad.write_text(json.dumps({
                "total_units": 1,
                "slugs": ["alpha"],
                "units": [{"slug": "alpha"}, {"slug": "beta"}],
            }), encoding="utf-8")
            errs = ats.check_splice_queue(bad)
            self.assertTrue(any("QUEUE-2" in e for e in errs), errs)
            self.assertTrue(any("QUEUE-3" in e for e in errs), errs)

            good = Path(tmp) / "good.json"
            good.write_text(json.dumps({
                "total_units": 2,
                "slugs": ["alpha", "beta"],
                "units": [{"slug": "alpha"}, {"slug": "beta"}],
            }), encoding="utf-8")
            self.assertEqual(ats.check_splice_queue(good), [])

    def test_preflight_noop_css_and_doctor_plain_fixes(self):
        import doctor
        from preflight import NOOP_CSS_ADD_RE

        self.assertIsNotNone(NOOP_CSS_ADD_RE.match("+body pre{text-orientation:mixed}"))
        self.assertIsNotNone(NOOP_CSS_ADD_RE.match("+body svg { writing-mode: horizontal-tb; }"))
        self.assertIsNotNone(NOOP_CSS_ADD_RE.match("+body hr{unicode-bidi:isolate}"))
        self.assertIsNotNone(NOOP_CSS_ADD_RE.match("+body label{box-sizing:border-box}"))
        self.assertIsNotNone(NOOP_CSS_ADD_RE.match("+body h3 { opacity: 1; }"))
        self.assertIsNotNone(NOOP_CSS_ADD_RE.match("+body div { background: transparent; }"))
        self.assertIsNone(NOOP_CSS_ADD_RE.match("+.my-card { padding: 12px; }"))

        hint = doctor._hint_for("DIAG-13 toy.html: dense figure", "toy")
        self.assertIn("Split this dense figure", hint)
        hint_svg = doctor._hint_for("ADAPTIVE-SVG 01.svg: missing", "toy")
        self.assertIn("migrate_svg_dark.py toy --apply", hint_svg)
        hint_aria = doctor._hint_for("DROP-HEAD-ARIA toy: dropdown aria-label truncated", "toy")
        self.assertIn("aria-label", hint_aria)
        hint_inset = doctor._hint_for("DIAG-INSET-1 02-inline.js: tiny inset plot", "toy")
        self.assertIn("two equal horizontal subplots", hint_inset)

    def test_check_post_skips_anchors_when_no_sidecar_exists(self):
        import check_markers
        from unittest.mock import patch

        with tempfile.TemporaryDirectory() as tmp:
            called = {}

            def fake_wtcheck(repo, html, query, budget_ms=12000):
                called["query"] = query
                return {"figures": {"f1": {}}, "cards": {}, "paragraphs": {"p1": {}}}

            with patch.object(check_markers, "run_wtcheck", side_effect=fake_wtcheck):
                rc = check_markers.check_post(tmp, "nosidecar", "")
            self.assertEqual(rc, 0)
            self.assertEqual(called.get("query"), "wtcheck=targets")

    def test_audit_notebooklm_and_transcript_skeleton(self):
        from pathlib import Path
        import audit_notebooklm as anlm
        import audit_transcript as at

        # Live template passes against real repo
        tpl = anlm.build_template()
        self.assertEqual(anlm.validate_notebooklm(tpl, repo=Path(REPO_ROOT)), [])

        # Bad NotebookLM proof catches title mismatch, <7m duration, Longer setting, meta leak, code/fig ref, EMA inversion, missing readback
        bad = anlm.build_template()
        bad["notebook_title"] = "Wrong Title Without Brackets"
        bad["length_setting"] = "Longer"
        bad["duration_secs"] = 300
        bad["customize_prompt"] = "Use Customize Default length 8-12 min and link adagrad.html."
        bad["transcript_text"] = (
            "In NotebookLM check Figure 2 where def step(): runs and the EMA coefficient rises closer to one "
            "so the target moves faster and faster every single step in training today."
        )
        bad["direction_claims"] = ["ok"]
        bad["sharing_setting"] = "Restricted"
        bad["auth_readback_ok"] = False
        bad["deleted_existing_notebooks"] = 1
        errs = anlm.validate_notebooklm(bad, repo=Path(REPO_ROOT))
        self.assertTrue(any("NLM-1" in e for e in errs), errs)
        self.assertTrue(any("NLM-2" in e and "Default" in e for e in errs), errs)
        self.assertTrue(any("NLM-2" in e and "300" in e for e in errs), errs)
        self.assertTrue(any("NLM-3" in e and "customize_prompt" in e for e in errs), errs)
        self.assertTrue(any("NLM-3" in e and "transcript speaks" in e for e in errs), errs)
        self.assertTrue(any("NLM-4" in e and "Figure 2" in e for e in errs), errs)
        self.assertTrue(any("NLM-5" in e and "inversion" in e for e in errs), errs)
        self.assertTrue(any("NLM-5" in e and "direction_claims" in e for e in errs), errs)
        self.assertTrue(any("NLM-6" in e and "sharing_setting" in e for e in errs), errs)
        self.assertTrue(any("NLM-6" in e and "deleted_existing_notebooks" in e for e in errs), errs)

        # Transcript skeleton built from real tutorial passes audit_transcript with 0 errors
        skel = at.build_transcript_skeleton(REPO_ROOT, "transformer-cost")
        self.assertIn("fig-one-head", skel["available_dom_ids"]["figures"])
        with tempfile.TemporaryDirectory() as tmp:
            sp = os.path.join(tmp, "skel.json")
            with open(sp, "w", encoding="utf-8") as f:
                json.dump(skel, f)
            s_errs, _ = at.audit_transcript(sp, repo_root=REPO_ROOT, slug="transformer-cost")
            self.assertEqual(s_errs, [], s_errs)

    def test_jan1_tr_swap_blocking_dropdown_punctuation_and_sidecar_kind_zero_regressions(self):
        import glob
        import re as _re
        from pathlib import Path
        import audit_transcript as at
        import check_markers

        # 1. Seeded failing test: TR-SWAP blocks "are example." and "example:." as errors, allows "example scales"
        with tempfile.TemporaryDirectory() as tmp:
            html_path = os.path.join(tmp, "swap.html")
            with open(html_path, "w", encoding="utf-8") as f:
                f.write("<html><body><p>Demo.</p></body></html>")
            bad_sp = os.path.join(tmp, "bad.json")
            with open(bad_sp, "w", encoding="utf-8") as f:
                json.dump({
                    "units": [
                        {"paragraph_id": "s1-p1", "section_index": 1, "speaker": "narrator", "kind": "prose",
                         "spoken": "The curves are example:. Both bars are example, drawn for contrast."}
                    ]
                }, f)
            errs, _ = at.audit_transcript(bad_sp, repo_root=tmp, slug="swap")
            self.assertTrue(any("TR-SWAP" in e for e in errs), f"Expected blocking TR-SWAP error, got: {errs}")

            ok_sp = os.path.join(tmp, "ok.json")
            with open(ok_sp, "w", encoding="utf-8") as f:
                json.dump({
                    "units": [
                        {"paragraph_id": "s1-p1", "section_index": 1, "speaker": "narrator", "kind": "prose",
                         "spoken": "Both patterns are example scales from a trained model."}
                    ]
                }, f)
            ok_errs, ok_warns = at.audit_transcript(ok_sp, repo_root=tmp, slug="swap")
            self.assertFalse(any("TR-SWAP" in m for m in ok_errs + ok_warns), ok_errs + ok_warns)

        # 2. Zero broken "are example" / "example:." grammar across all tutorials & transcripts
        swap_re = _re.compile(r"\bare\s+example(?=[.,:;?!\s]*$|[,.:;?!])|\bis\s+examples\b|example:\.", _re.I)
        bad_html = []
        bad_heads = []
        head_re = _re.compile(r'<(?:summary|button)[^>]*class="[^"]*(?:drop-head|eq-drop-head|fig-drop-head|code-drop-head)[^"]*"[^>]*>.*?</(?:summary|button)>', _re.S)
        punct_re = _re.compile(r'\s+,|\s+’')
        for p in sorted(glob.glob(os.path.join(REPO_ROOT, "tutorials", "*", "*", "sections", "*.html"))):
            txt = Path(p).read_text(encoding="utf-8", errors="ignore")
            if swap_re.search(txt):
                bad_html.append(os.path.relpath(p, REPO_ROOT))
            for m in head_re.finditer(txt):
                if punct_re.search(m.group(0)):
                    bad_heads.append(os.path.relpath(p, REPO_ROOT))
        self.assertEqual(bad_html, [], f"Broken 'are example' grammar in tutorials: {bad_html}")
        self.assertEqual(bad_heads, [], f"Space before comma/apostrophe in dropdown heads: {bad_heads}")

        bad_tr = []
        for p in sorted(glob.glob(os.path.join(REPO_ROOT, "podcasts", "*-walkthrough-script.json"))):
            d = json.loads(Path(p).read_text(encoding="utf-8"))
            units = list(d.get("units", []))
            for sec in d.get("sections", []):
                units.extend(sec.get("units", []))
            for u in units:
                sp = u.get("spoken") or u.get("text") or ""
                if swap_re.search(sp):
                    bad_tr.append(os.path.relpath(p, REPO_ROOT))
                    break
        self.assertEqual(bad_tr, [], f"Broken 'are example' grammar in transcripts: {bad_tr}")

        # 3. Zero SIDECAR-KIND-1 errors or warnings across all sidecars
        sc_kind_hits = []
        for p in sorted(glob.glob(os.path.join(REPO_ROOT, "podcasts", "*-walkthrough-sidecar.json"))):
            slug = os.path.basename(p).replace("-walkthrough-sidecar.json", "")
            errs, warns = check_markers.validate_sidecar_schema(p, slug)
            for m in errs + warns:
                if "SIDECAR-KIND-1" in m:
                    sc_kind_hits.append(m)
        self.assertEqual(sc_kind_hits, [], f"SIDECAR-KIND-1 regressions: {sc_kind_hits[:5]}")


if __name__ == "__main__":
    unittest.main()
