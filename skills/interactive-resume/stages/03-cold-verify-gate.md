# Stage 03: Automated Audit and Three-Agent Cold Verification Gate

- **Read first:** `contracts/copy-and-structure.md`, `contracts/plates-and-motion.md`, `../../skill-authoring-and-testing/references/rendered-testing-craft.md`
- **Input:** Candidate `cv.html` + claim ledger from Stage 02.
- **Output:** Exit-`0` `audit_resume.py` proof + `>= 3` consecutive post-build cold-review rounds passing all 3 independent reviewer roles.

## 1. Run `audit_resume.py` First (Hard Pre-Gate)

```bash
python3 skills/interactive-resume/tools/audit_resume.py --html cv.html
```

Never dispatch human or subagent reviewers while `audit_resume.py` reports any error. If Chrome is unavailable in the current sandbox, report rendered checks as `UNTESTED` plainly—never mark them `VERIFIED`.

## 2. Three Independent Cold Reviewer Roles (`>= 3` Post-Build Waves)

Spawn 3 fresh cold reviewers with zero shared build context (`../../feedback-and-governance/references/default-review-and-safety.md`):

| Cold Reviewer | Scope & Required Checks | Blocking Failure Trigger |
|---|---|---|
| **1. Recruiter & Record-Truth Cold Reader** | Reads `cv.html` at `1280px` and `390px` (closed default, all reveals open, and 3-page PDF) against verified record files | Screen 1 lacks clear Name/Role/Span/Contact; any unverified number or lost record verb; repeated opening verb in a role; `>= 7`-word Summary overlap; any match in the 15-item Banned UI/Copy Table; print PDF `!= 3` pages or missing/duplicated fact |
| **2. Visual Craft, Typography & Geometry Auditor** | Inspects dark and light screenshots + DOM measurements across animation cycles at `1280px` and `390px` | Any font outside the 6-step `Work Sans` / `IBM Plex Mono` scale; border `< 3.34:1`; mid-page body contrast `< 15:1`; any SVG text `< 11.6px` at `390px`; Architecture plate `> 220px` at `390px`; any 6-pair `> 0px` overlap across cycle; `1`-word orphan line; bottom gap outside `24-96px` |
| **3. K-Means, Motion & Accessibility Auditor** | Probes both `Skills` and `Tutorials` k-means plots through convergence + settle, moving gradient, pinned-scene scroll, keyboard, reduced-motion, and JS-off | **Even `1` circle unannotated at settled state on either plot**; **any k-means label-side flip mid-cycle**; **circles starting in final cluster colors instead of distinct starting colors**; moving gradient calmed/stripped or worst-pixel contrast `< 15:1`; any visible filler instruction/hint text on page; resting label opacity `< 0.55`; cluster-select dim `!= 0.25`; internal plate controls `> 0`; wheel hijack; focus landing in hidden layer; broken reduced-motion or JS-off view |

## Done When

- `tools/audit_resume.py --html cv.html` exits `0`.
- All 3 independent cold reviewers report `0` defects on the **same** fresh build after `>= 3` total review rounds, with desktop/phone dark/light screenshots and 3-page PDF proof recorded.
