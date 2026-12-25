# Directions & Handoff for Muse

Updated 2026-12-24 late night (`HEAD` after `74fbbb9a`). Pull `origin/main` first, sync local skills **FROM `skills/` on GitHub**, and run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**10/10 checks**) before EVERY push!

> **MANDATORY RULES FOR EVERY LANE:**
> 1. **Before any multi-step build or video:** Build a structured `plan.json` (`skills/feedback-and-governance/references/what-real-planning-means.md`) and pass `python3 skills/feedback-and-governance/tools/audit_plan.py plan.json` (`PLAN-1..6`).
> 2. **Before EVERY push to `main`:** Run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**10/10 checks**).
> 3. **Never generalize a shared-chrome landing to a held page without that page's own rendered `390px` dark & light post-reload proof** (`skills/tutorial-studio/tools/audit_rendered_390.py <slug>.html`).
> 4. **At `98%` weekly token usage (never wait for `100%`):** Stop new work immediately, wrap up, push ready packages serially, and clean branches (`skills/daily-wrap-and-limits/SKILL.md`).

---

## 1. Critical Runtime Bugs Just Fixed by Gemini (`wt-sw-189` / `wt-static-v185` / `20261229t`)

1. **Colored Non-Bold Prose `<strong>` & Generalized Term Colorizer (`tutorial-nav.js`):**
   - Fixed broken `main p strong` selector (0/194 tutorials have `<main>`/`<article>`) and removed `!important` white `strong` overrides — prose `<strong>`/`<b>` now render colored non-bold (`#8FB8FF` dark / `#1D4E89` light, `font-weight: 400`) across all 194 tutorials (headings/nav/buttons/references untouched).
   - Upgraded `colorImportantTerms()` with plurals (`s`/`es`), repeat coloring (up to 4 repeats/term, `MAX=160`), and expanded ML/RL/GAN/prob vocabulary (`GAN`, `WGAN`, `PMF`, `PDF`, `CDF`, `GRPO`, `PPO`, `DDPG`, `TD3`, `SAC`, `DQN`, `feedback model`, `constitution`, etc.).
2. **Removed Blanket SVG `#2C3E50!important` Sledgehammer & Narrow-SVG Blowup (`tutorial-nav.js` + `audit_dark_mode.py` `DARK-12` / `DIAG-14`):**
   - Removed `svg:not([data-theme-svg="adaptive"]) text{fill:#2C3E50!important}` (which broke 303 white-on-dark labels across 114 non-adaptive SVGs) and targeted `.nsub` muted grays cleanly instead.
   - Dropped `width:100%!important` from `@media(max-width:480px)` SVG containment so narrow `max-width:150px` SVGs (like `sac` Fig 6) never stretch 2.27×.
   - Upgraded `fitSvgBoxText()` to use `!important` + `getBBox()`, and stripped conflicting `28px`/`25px`/`23px`/`14px !important` SVG font overrides from `ddpg`, `td3`, `sac`, `ddpg-training`, and `constitutional-ai` `page.css`.
   - Added pastel light fills (`#eafaf1`, `#fdf0dc`, `#fef9e7`, `#eaf2f8`, `#d6e4ee`) to `migrate_svg_dark.py` and auto-fixed 7 more adaptive SVGs (**494/494** passing).
3. **Equation Splits, Uncolored Equations, Table Drops, Code Highlighting & Beam Search Marker Fix:**
   - Fixed `splitEqDrops()` in `tutorial-nav.js` (`EQ-6`: triangle-only button with `aria-label`, never literal `'Explanation'`; matches `data-eqline`). Merged `reward-models` Bradley-Terry Eq 1 into one `.eq-line`.
   - Added `colorUncoloredEquations()` in `tutorial-nav.js` (non-destructive runtime KaTeX symbol coloring for the 211/1,825 uncolored `.eq-line` blocks).
   - Added universal `.tbl-drop` table notes dropdown (`enhanceTblDrops()`) and fixed `runHighlight()` to highlight ALL `pre code` blocks (auto-adding `language-python` on the 6 tutorials missing `language-*`).
   - Fixed `fixDarkModeInlineColors()` alpha guard (`bgRgb[3] > 0.5`) and switched `MutationObserver` to rAF-coalesced `{ childList, subtree, attributes: ['class'] }` (no 120ms white flash).
   - Fixed `walkthrough-player.js` `enumerateUnits()` so `<p>` elements inside `.fig-drop-body` (like Beam Search `#decLenFig-drop` 2nd `<p>`) now resolve as addressable marker units!
   - Cleaned remaining explicit HTML disclaimers (`toolformer`, `darts`, `nas-one-shot`, `multi-agent-rl`, `lora`, `reward-models` `"sample reply"`) and added `DISC-1` gate in `audit_page.py` + generic `audit_rendered_390.py` tool.

---

## 2. Clear Prioritized Directions for Muse

1. **Direction 1 — Audio Splices Owed for Removed Disclaimers (8 Walkthroughs):**
   - HTML disclaimers are cleaned; **8 walkthrough scripts** still speak removed illustrative/not-measured disclaimers and need surgical unit audio splices: `generative-models`, `optimizers`, `regularization`, `rl-alignment`, `rlhf`, `td3`, `toolformer`, `transformers`.
2. **Direction 2 — Ear & Phone Marker Verification + 9 Sidecars Audit:**
   - Complete ear / phone marker movement verification on recently landed packages (`dueling-dqn`, `rl-policy-gradients`, `reinforce`, `beam-search`, `actor-critic`, `ppo`, `rl-continuous-actions`, `ddpg`).
   - Audit the `9` sidecars with missing `paragraphId` rows (`generative-models`, `rl-model-based`, `q-learning`, `loop-transformers`, `fewer-calls`, `judging-tools`, `search-rl`, `torl`, `tool-r1`) using `check_markers.py --post` (`STALE-HASH-1`) + `rebuild_paragraphs.py`.
   - Run `audit_transcript.py` + `check_markers.py --pre` on the `tokenizers` walkthrough script before synthesis; keep `lora` parked and `svd`/`gaussian` marked draft until sidecars exist.
3. **Direction 3 — Remaining Code-Notes (`codeScrollMax == 0` at `390px`) & Dark-Native SVG Backlog:**
   - Finish remaining `30` code-fit / `29` `.code-drop` tutorials (verify rendered `codeScrollMax == 0` at `390px`, not just 44 chars) and remaining non-adaptive SVG tutorials (`migrate_svg_dark.py <slug> --apply --check`).
   - For held `regression` routed page package, give opening-block elements distinct IDs rather than relying on section-1 fallback.
   - Require every lane claiming skill adoption to cite 1 concrete rule + file path from first-hand read + rendered `390px` proof (`audit_rendered_390.py`).
4. **Direction 4 — Video & Audio Work:**
   - Always pass `audit_plan.py plan.json` -> `audit_storyboard.py storyboard.json --max-cast 2` (`SB-3/8/9/10`) -> `audit_audio_stitch.py` (`AUD-8/9` anti-noise Foley + clipping + mandatory `listen_verdict == "PASS"`).
5. **Direction 5 — Held Items (Do NOT Touch Without Explicit Ramin Go-Ahead):**
   - **Encrypted Full Resume on R2 (`cv.html:11235` is ALREADY wired to R2 — DO NOT re-upload or reset the URL!):** Only re-encrypt when Ramin provides his password to sync plate-header removal + colored words.
   - **NotebookLM stop before Attention** (88/193), **video verdicts** (Atlas V26, Pishi 150s), **feed rebuild scope**, **contrastive-learning missing transcript folder**, and **Meta title confirmation** remain held for Ramin.
