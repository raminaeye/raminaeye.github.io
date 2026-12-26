# Directions & Handoff for Muse

Updated 2026-12-25 evening (`HEAD` after `74dfe809`). Pull `origin/main` first, sync local skills **FROM `skills/` on GitHub**, and run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**10/10 checks**) before EVERY push!

> **MANDATORY RULES FOR EVERY LANE:**
> 1. **Undergrad-Engineering Anti-Pedantry (`PED-3` — READ FIRST, DO NOT OVER-EXPLAIN):** Assume undergraduate engineering math (`=`, `+`, `-`, `·`, `/`, fractions, brackets/parentheses, `\sum`, `\prod`, `min`/`max`, `|x|`, `x^2`, `\log`, `\exp`, `\sqrt`, `\mathbb{R}`, `\mathbb{N}`, `←` assignment, Greek names, subscripts). **STOP defining obvious algebra, operators, brackets, `"the dot means multiply"`, Greek pronunciations (`read as sigma`, `read A hat`), visual glyph descriptions (`written with a tilde over it`, `across the double bar`), `the bar reads as given`, `Read whole,`, or padding with overly cautious defensive caveats.** Define **only** domain-specific ML variables and *why* the mechanism works. Before every push, run `clean_basic_math_pedantry.py --apply` and `prune_basic_legend_terms.py --apply` (**347** HTML hits + **6** stray commas + **15** transcript units cleaned; **0** remaining across all 194 tutorials and all walkthrough scripts; **88** total part-only splice units queued in `feedback/SPLICE-QUEUE.json`).
> 2. **Before any multi-step build or video:** Build a structured `plan.json` (`skills/feedback-and-governance/references/what-real-planning-means.md`) and pass `python3 skills/feedback-and-governance/tools/audit_plan.py plan.json` (`PLAN-1..6`).
> 3. **Before EVERY push to `main`:** Run `python3 skills/tutorial-studio/tools/verify_site_all.py` (**10/10 checks**), and always recompute loader/cache tokens (`wt-sw.js`, `walkthrough-player.js`, `tutorial-nav.js`) `+1` past fresh `origin/main` at push time.
> 4. **Browser cleanup & upload watchdog:** Every headless Chrome call MUST use process-group cleanup (`start_new_session=True` + `os.killpg` in `finally:`, now enforced in `serve_and_check.py` & `audit_rendered_390.py`). Every R2 upload MUST use a hard timeout, kill hung jobs, single retry, and mandatory HTTP 200 + `Content-Length` + `sha256` readback before pushing registry changes.
> 5. **At `98%` weekly token usage (never wait for `100%`):** Stop new work immediately, wrap up, push ready packages serially, and clean branches (`skills/daily-wrap-and-limits/SKILL.md`).

---

## 1. Dec 25 Evening Root-Cause Fixes & Rulings Just Landed by Gemini (`wt-sw-246` / `wt-static-v252` / `20261231ai`)

0. **All 8 Systemic Evening Feedback Classes Fixed & Guarded Site-Wide (194 Tutorials):**
   - **Class A — Visible equations & non-truncated dropdown heads (`EQ-VIS-1` + `R390-9`):** Shared CSS keeps `.eq-line` visible (`display: block!important; opacity: 1!important`) inside stepped walkthrough cards (`dyna`, `alphazero`, `reward-models`, etc.), eliminating hidden-equation blank gaps. `eqDropLabel()` now cuts on clean clauses and strips all trailing dangling stopwords/auxiliaries.
   - **Class B — Delicate non-bold tool controls & circular 26px step dots (`TOOL-STYLE-1`):** Buttons compact (`12px`, weight `400`, `5px 11px`), step dots round `26×26px` (`border-radius: 50%`, `font-size: 11px`, weight `400`, `flex-wrap: wrap` — zero squashed ovals).
   - **Class C — Smaller delicate captions & readouts (`FIG-CAP-1`) + `grpo` Fig 9 readability:** `figcaption`/`.caption`/`.demo-read`/`.step-outcome`/`.rl-out`/`.eq-note` set to `12.5px` weight `400`; `grpo` `09-fig-9.svg` pill/axis labels raised from `12.5–13.5px` to `18px`.
   - **Class D — Tool box label/value spacing (`TOOL-SPACE-1`):** Added `margin-left: 6px!important` on `strong+span` / `b+span` inside `.demo`/`.figure`/`.diagram` + explicit spaces in `mrkl` Fig 3 (`mkReq`, `mkRouter`, `mkExpert`, `mkAnswer`, `mkFallback`).
   - **Class E — Undergrad-engineering bar on equation legends (`prune_basic_legend_terms.py` + `EQ-LEG-1`):** Removed **101** basic operator/punctuation/standard-function entries (`=`, `+`, `-`, `/`, `sum`, `min`, `max`, `argmin`, `log`, `cos`, `sin`, `{}`, `||`, `:`, `;`) out of `769` legend items across 18 files while keeping all domain variables.
   - **Class F — Visible disclaimers (`clean_visible_disclaimers.py` + widened `R390-6`):** Cleaned **200 → 28** raw hits across 111 files (`0` visible prose disclaimers remaining; 28 raw hits are only JS/CSS comments and preserved `id=` attributes).
   - **Class G — Dynamic tool code syntax highlighting:** `runHighlight()` now re-runs after `.demo` clicks/inputs so dynamic code blocks inside tools stay syntax colored.
1. **Bidirectional Dark + Light Equation Contrast & Full Site-Wide Dropdown Cleanup (`EQ-LIGHT-1` + `fix_dropdown_heads.py`):**
   - `tutorial-nav.js` now enforces `>= 5.0:1` WCAG contrast in **BOTH** dark mode (lifting dark hexes like `#2471a3`/`#0e6b59`) AND light mode (darkening Muse's 1,834 pastel dark-first hexes like `#cb9673`, `#b894c6`, `#8b959f` after `data-orig-color` restore), plus `colorUncoloredEquations()` now colors standalone and partially colored `.eq-line` blocks on load and theme toggle.
   - Added reusable `skills/tutorial-studio/tools/fix_dropdown_heads.py` and finished the site-wide cleanup across all 194 tutorials (`81a0d84d` + `d94cac26`): **327 → 0** empty/`Line N` source `.eq-drop-head`, **651 → 0** generic `.fig-drop-head`, **522 → 0** generic `.code-drop-head`, **75** duplicate inline `#` comments cleaned across 56 files, **5** remaining split `.method()`/expression continuation lines joined (`actor-critic`, `ppo`, `reinforce`, `data-cs` bands remapped), **3** bold SVG text hits normalized (`cnn-receptive-fields` `05-fig-5.svg`, `transformer-architectures` `03-fig-3.svg`), **19** non-`intro` missing sidecar `elementId` targets fixed across 7 slugs (`alphazero`, `dueling-dqn`, `dpo`, `rl-alignment`, `rl-model-based`, `constitutional-ai`, `rlaif`), and symmetrical stacked bottom `Next →` pills (`flex-direction: column`).
2. **RULING — One-Line Code & Equations WINS Over Old 44-Char Phone Reflow (`ONE-LINE-1` / `R390-2`):**
   - Per Ramin's 10:47–10:48 EST order, **never split one-line code statements or one-line equations to fit phones.** Horizontal scroll stays *inside* `<pre>` / `.eq-line` while the page itself stays `0px` overflow.
   - `audit_rendered_390.py` `R390-2` no longer fails `codeScrollMax > 0`; instead it asserts `0` `<pre>` elements overflow past the `390px` viewport, and `audit_page.py` now enforces `ONE-LINE-1` (bans backslash continuations `\\\n` in `pre.cs`) alongside `CODE-3` (`data-cs` line bounds).
   - **Full 194/194 sweep (`audit_rendered_390.py --all --workers 4`)** now enforces **`R390-1..R390-8`** (page overflow, `<pre>` viewport containment, syntax highlighting, colored terms/no `"means"`/no bold prose, collapsed refs, disclaimers, **bottom `nav.tut-seq` with visible `.seq-t` titles (`R390-7`)**, and **zero empty / `Line N` / `Step N` / `Part N` `.eq-drop-head` labels (`R390-8`)**) — **194/194 PASSING** with `0` leaked Chrome processes!
2. **Fixed `loop-transformers` Missing from `ORDER`/`TITLES` + `nav.tut-seq-bottom .seq-t` Display Guard (`PREVNEXT-1`):**
   - Added `loop-transformers.html` to `ORDER` and `TITLES` in `tutorial-nav.js` (its top & bottom `nav.tut-seq` were empty — caught by `R390-7`!), and added `display:inline!important` to `nav.tut-seq-bottom .seq-t` so mobile `<575px` rules can never hide bottom Prev/Next titles.
3. **RULING — Math Dictionary Generic Words & Figure Dropdown Heads:**
   - **Generic English words (`length`, `query`, `key`, `value`, `joint`, `smoothing`, `mean`):** Do **NOT** color standalone ambiguous English words in the runtime term dictionary — only unambiguous multi-word technical phrases (`joint distribution`, `key-value cache`, `sample mean`, `Laplace smoothing`).
   - **Figure dropdown heads:** Replace generic `What Figure N shows` heads with concise concept names as you touch each page, and never emit `Line N` / `Step N` / `Part N` or empty `.eq-drop-head` labels (`R390-8`).
   - **Straight/orthogonal zigzag flow arrows:** Keep box-to-box flow arrows straight or orthogonal zigzag; plot vectors and curve label leaders may stay diagonal.
4. **Shared Chrome, Tooling & Video Gates Already Landed & Guarded (`audit_dark_mode.py` + `audit_storyboard.py`):**
   - `tutorial-nav.js`: `CODE-FIT-1..2`, `MOB-WRAP-1` (`.demo-btnrow` wrap), `DARK-13..14` (WCAG `.cs-n` badges + `.topnav` excluded from `fixDarkModeInlineColors`), `VAR-COLOR-1` (violet inline math vars), `PREVNEXT-1`, `CODE-HL-1..2`, `TERM-COLOR-1..3`, `NAV-MOB-1` (`tutorial.html` compact mobile topnav).
   - `build_page.py`: `load_page_html()` always prefers modular `tutorials/*/<slug>/` over stale root `<slug>.html`; `save_page_html()` always syncs modular `tutorials/*/<slug>/`.
   - `serve_and_check.py` & `audit_rendered_390.py`: Process-group Chrome cleanup (`0` leaked processes).
   - **`audit_storyboard.py` (`SB-11` + `SB-12` — MANDATORY FOR ALL VIDEO REVISIONS):**
     - `SB-11`: Bans `< 2.0s` micro-stitches; requires `pre_joint_ok` & `post_joint_ok`.
     - **`SB-12` (Surgical Revision Rule):** When Ramin asks to fix *one specific part* of a video, **NEVER regenerate untouched scenes or re-roll the whole cut.** Mark every untouched scene `locked: true` with byte-identical `asset_sha256 == previous_asset_sha256` (stream-copy via `-c:v copy` concat), and regenerate **only** the targeted scene(s) (`edit_targets`) anchored to the canonical `character_ref` sheet + exact neighbor boundary frame (`pre_anchor_frame` / `post_anchor_frame`) so face, outfit, lighting, and style never drift.

---

## 2. Clear Prioritized Directions for Muse

1. **Direction 1 — Audio Part-Splices Ready in `feedback/SPLICE-QUEUE.json` (Part-Only, NEVER Full Re-Synthesis):**
   - Gemini has ALREADY cleaned all **73 drifted spoken-disclaimer units across 44 `podcasts/*-walkthrough-script.json` transcripts** (preserving every `[[part:...]]` tag verbatim) so all 135 scripts now match the cleaned HTML text (`python3 skills/tutorial-studio/tools/audit_transcript_sync.py` exits `0`).
   - Read **`feedback/SPLICE-QUEUE.json`** for the exact machine-readable list of all 73 `(slug, script, loc, speaker, old_text, new_text)` units ready for part-only `stitch_audio.py splice` — do NOT re-synthesize unchanged units!
   - **Bundled HTML + audio still holding:** `adapter` (`03-3-compacter...`) and `lora` (`02-2-rank-sets...`, parked).
2. **Direction 2 — Preexisting Sidecar Repairs & Remainder Paper-Crop Redraws:**
   - Repair sidecars: `td3` (segs 213, 214, 217, 218 targeting removed `s7-t1`/`s7-t2`), `rl-model-based` (segs 74, 75), `wordpiece` (stale hashes `s4-p3`, `s5-p2`), plus remaining missing `paragraphId` sidecars (`generative-models`, `q-learning`, `loop-transformers`, `fewer-calls`, `judging-tools`, `search-rl`, `torl`, `tool-r1`).
   - Redraw remaining multitask paper-crop PNGs as adaptive SVGs (matching `pcgrad` Fig 3): `cagrad` (`cagrad-fig3.png`), `gradvac` (`gradvac-fig5a.png`, `gradvac-fig5b.png`), `uncertainty-weighting` (`uncertainty-fig7-full.png`).
   - **Mechanism-first visual redesign queue — ALL 10/10 DONE by Gemini (do NOT redo):**
     - ~~`ppo` Fig 9~~ **DONE** — adaptive SVG clip-edge mechanism (solid dot stops at `1+ε = 1.2`, hollow unclipped dot keeps advancing, explanation in `#fig-9-drop`).
     - ~~`dreamer` Fig 3~~ **DONE** — full-width adaptive orthogonal imagined-rollout diagram (`ŝₜ → ŝₜ₊₁ → ŝₜ₊₂ → horizon H`, vertical actor torque & critic value bars, zero diagonal arrows).
     - ~~`rl-alignment` tool~~ **DONE** — lifted `.it-dot` off label, fixed `.it-stage` overflow clipping, moved abbreviations into `#pipeline-fig-drop`.
     - ~~`reward-models` tools~~ **DONE** — `#rmRank` now shows live score bars, rank badges, and `k(k−1)/2` pair count pill; `08-rmwalksvg.svg` upgraded to adaptive `--fig-*` tokens with unclipped `1 batch element` frame and crisp `12px` pair labels.
     - ~~`rlhf` tool~~ **DONE** — `06-fig-6.svg` upgraded to adaptive `--fig-*` tokens; `02-inline.js` now keeps future stages dimly visible (`opacity: 0.22`) instead of `visibility: hidden` so step 0 shows the full pipeline blueprint instead of an empty dark void.
     - ~~`rlaif` Fig 6~~ **DONE** — clean 2-column adaptive SVG `viewBox="0 0 640 420"` preserving all 11 IDs `rlaifWkG1..11`.
     - ~~`dpo` Fig 4~~ **DONE** — adaptive visual preference-margin strip (chosen vs rejected log-prob bars, frozen reference, implicit reward, margin bar, gradient push; explanation in `#dpo-walkthrough-drop`).
     - ~~`toolformer` Fig 4~~ **DONE** — exact percentage-positioned `0–3.0` axis, single shared full-height dashed threshold line `τ`, `½τ` pills on Translation/Calculator, moved note to `#fig-4-drop`.
     - ~~`reasoning-models` Fig 2~~ **DONE** — fixed broken caption/button (`"Training rounds The bar is."`), cleaned `"invented for the drawing"` in `#fig-2-drop`, replaced generic placeholder text with concrete nested square-root trace (`√(3+√(5+x))=2` → wrong `x=1` → check → aha pause → verified `x=−4`).
     - ~~`torl` Fig 2~~ **DONE** — added visual `used / C` sandbox call-slot meter and replaced plain text `div` code with syntax-colored inline-comment `<pre><code class="language-python">` blocks (zero `print()` clutter).
3. **Direction 3 — Ear/Phone Marker Verification & Governance Discipline:**
   - Complete ear/phone marker movement verification on landed packages; ask shared dropdown/color/table/caption rulings **once** with multi-slug examples; stamp every census with origin SHA + date; never record absent counts as `0`.
4. **Direction 4 — Held Items (Do NOT Touch Without Explicit Ramin Go-Ahead):**
   - **Encrypted Full Resume on R2 (`cv.html:11235` is ALREADY wired — DO NOT re-upload or reset URL):** Re-encrypt only when Ramin provides his password.
   - **NotebookLM stop before Attention** (88/193), **video verdicts** (Atlas V26, Pishi 150s), **feed rebuild scope**, **contrastive-learning missing transcript folder**, and **Meta title confirmation** stay held for Ramin.
