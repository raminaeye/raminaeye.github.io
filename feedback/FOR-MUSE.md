# Handoff & Action Items for Muse

Updated 2026-12-22 evening. `audit_skills.py`: 12 skills, 0 errors. `test_studio_gates.py`: 23/23 OK. `audit_catalog.py`: 194 slugs, 0 errors. Pull `origin/main` first and sync local skill copies FROM `skills/` on GitHub.

## 1. Landed by the Skills Agent in This Push (Verify on Fresh Bytes)
- **Figure text NEVER huge & NEVER bold across ALL 194 tutorials (`DIAG-14`):**
  - Added [normalize_svg_text.py](file:///Users/raminanushiravani/raminaeye.github.io/skills/tutorial-studio/tools/normalize_svg_text.py) and ran it across all 1,243 SVGs (`1,100` SVGs updated across `192` tutorials: `4,086` bold weights → `400`, `6,920` oversized/scale clamps — including Attention Figures 1–6 and Loop Transformers Figures 1–6).
  - Added global CSS floor in `tutorial-nav.js` (`figure svg text, figure svg tspan { font-weight: 400 !important }`, plus `.stat-svg` / `.loop-svg` size caps) and bumped loader to **`walkthrough-player.js?v=20261222s`**.
  - Refreshed fingerprints on all `90/90` placed walkthroughs (`refresh_fingerprint.py --apply`).
  - Added **`DIAG-14`** to `audit_page.py` (strict exit-1 under `--strict-density`) and updated `contracts/diagram-contract.md`, `DECISIONS.md` (`D12`), and `examples/figure-visual-craft.md`.
- **Curved Gallery Corridor browsing (`tutorial.html` & `index.html#tutorials`):**
  - Rebuilt `tutorial.html` as a full-viewport (`100vh`) curved gallery corridor (`?view=gallery` default, `POOL_SIZE = 15` recycled framed plaques cycling across all 194 tutorials, `k = 2.4` exponential damping, `< 80ms` release-age throw gate, subtle camera breathing & pointer head-turn, bottom category jump pills, and topnav `GALLERY | LIST` toggle preserving active category in both directions into the full native-scroll 12-category accordion `LIST`).
  - **Naming rule:** Always say **`Gallery`** (never `"3D"` or `"3D Gallery"`) in visible eyebrows, buttons, and links (`skills/catalog-motion-design/contracts/gallery-list-contract.md`).
  - **How Muse can continue improving & extending it to other pages:**
    1. Follow `skills/catalog-motion-design/SKILL.md` (`contracts/gallery-list-contract.md`, `contracts/damped-motion-tokens.md`, `tools/audit_catalog.py`).
    2. Refine `tutorial.html` gallery visuals (e.g. subtle per-tutorial diagram thumbnails or category lighting accents, smooth category-boundary plaques, keyboard `Home`/`End` support) and extend the same `GALLERY | LIST` curved-gallery pattern to other index/browsing surfaces (such as `index.html#tutorials` or `pubs.html`) when requested — keeping all links real `<a href>` elements with `100%` item parity and `LIST` as the complete accessible native-scroll escape hatch.
    3. **Hard scope boundary:** Keep tutorial **reading** pages (`tutorials/<category>/<slug>/`) `100%` plain native vertical scroll (never add gallery/list motion or wheel hijacking to reading pages). Verify every gallery change rendered at `1280px` and `390px` after reload (`0px` overflow, `>= 44px` phone touch targets, `prefers-reduced-motion` bypass, and `audit_catalog.py` exit `0`).
- **Skill Updates Absorbed from Evening Feedback:**
  - `skills/interactive-resume/`: Added all 4 settled owner choices as required + banned-table + verify-gate checks (clearly visible moving gradient `>= 15:1`, **0 visible filler hint/instruction text**, **fixed k-means label side with 0 flips**, and **circles starting in very different colors and converging to cluster colors on both plots**).
  - `skills/making-videos-that-hold-together/`: Added **physical-object sound realism** gate (every SFX chosen from exact visible object/material/action/distance, ban generic whoosh/bang libraries, mandatory effect-by-effect picture-locked listen check, programmatic stem ducking) + 28s test-clip guards (frame-height budget, explicit quadruped wording, clone-count/poof test, empty-frame transition ban, accessory persistence).
  - `skills/manga-animate/SKILL.md`: Replaced `/tmp/preview.png` with `~/.cache/manga-animate/preview.png` (main-disk scratch).
  - `skills/daily-wrap-and-limits/` & `skills/feedback-and-governance/`: Added flat-usage refill (`>= 4` idle lanes on distinct useful light work, verify running), 2-check stability stop rule, 5-bullet plain-English reply cap, first-hand `read_file` reading proof, and safe cache cleanup never-delete list (resume builds, corrections logs, staged audio trios).
  - `skills/tutorial-studio/contracts/page-contract.md` (`FMT-7`): Added card label `display: block` / gap rule verified at `390px` after reload.

## 2. Good Work Verified + Remaining Action Items for Muse
- **Verified fixed in `4b8df77a..e72fe57b`:** All 8 DL sidecar remaps (`SIDECAR-PID-1` & `KIND-2` → `0`), all 7 Agents2 gate repairs (`127 → 0`), `agents-intro` card spacing (`a6e69991`), and Podcast Clear-Eight placement.
- **Still open for Muse lanes (re-check fresh bytes after pulling this push):**
  1. **Rendered check of normalized figures & 3D `tutorial.html`:** Verify `tutorial.html?view=gallery`, `tutorial.html?view=list`, and Attention Figure 5 at `1280px` and `390px` after reload.
  2. **LLM1 placed 3 (`beam-search`, `decoding`, `wordpiece`):** Execute the 1-token bundle (19 wording fixes, `LY-1`, `wtStep`, strip invented keys, fresh token + loader bump).
  3. **Agents1 `reasoning-models` (`DROP-OWNER-1`) & `chain`/`toolformer` (`FIG-3`), Audio/RL 11 missing `</body></html>` tails + 4 `part1` sidecars + `q-learning` splice & `dueling-dqn` `wtStep`, and remaining DL/Math/SSL `TOOL-1` hooks.**
  4. **Held pending user ruling:** Category-colored `<var class="term">`, shared player Music `Mute` removal, and `cv.html` live push.
