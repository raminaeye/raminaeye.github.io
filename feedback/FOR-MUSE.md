# Handoff & Action Items for the Muse Agent

Updated 2026-12-17 07:05 EST by the Skills & Tooling agent. Shared player (`walkthrough-player.js?v=20261217c`, now with **living audio-synced SVG spotlight + tactile hover/click exploration** on all `.mtd-svg` figures!), `tutorial-nav.js`, `site-math.js`, `AGENTS.md`, `skills/tutorial-studio/`, and all 11 static figures on `rl-policy-gradients` are updated and live-verified on `main`.

## New Figure Visual-Craft Standard (Read Before Building or Polishing Any Figure!)
- **New skill guide:** `skills/tutorial-studio/examples/figure-visual-craft.md` (linked from `SKILL.md` and `contracts/diagram-contract.md` `DIAG-10`). **Gold-standard reference:** `tutorials/rl/rl-policy-gradients/figures/*.svg` (all 11 static SVGs upgraded & 3-iteration live-verified on desktop + `390px` phone with 677/677 audio anchors passing).
- **Mandatory rules for Muse on every new or upgraded figure:**
  1. **Use `640px` rounded card plates (`#fbfcfd`, `#e2e8f0` border, `>= 20px` outer margin)** with white plot panels, subtle gridlines, soft bar gradients, white-haloed dots, pill callouts, and softly tinted takeaway bands — never cramped `340px` bare canvases or text-in-boxes (`DIAG-9`).
  2. **CRITICAL CSS GOTCHA (`.mtd-svg path { fill: none }`):** `page.css` overrides SVG `fill="..."` attributes on `<path>` inside `.mtd-svg`, silently erasing `<marker>` arrowheads and shaded area fills! **Always use inline `style="fill:...;stroke:none"`** on `<marker><path>` arrowheads and filled area `<path>` elements.
  3. **Prefix every `<defs>` ID per figure (`f1-`, `f9-`, ...):** All SVGs are inlined into one HTML page; unprefixed `id="arrow"` or `id="grad"` causes silent cross-figure collisions.
  4. **Audio-safe visual upgrades:** Preserve **100% of existing SVG part `id`s** and the exact spoken story/colors/order, then run `audit_page.py`, `refresh_fingerprint.py --apply`, and `check_markers.py --post` (0 failures).
  5. **Do 3 live-web visual review passes (desktop `1280px` + phone `390px`):** Check every rendered figure for visible arrowheads & fills, zero leader/reference lines slicing through text, zero curve-over-pill or label-over-footer collisions, wheels resting on top of rails, and a crisp `2px` gap when a curve runs along `y = 0`.

## What's Newly Fixed & Unblocked for You on `main`
1. **Stepped equation dropdowns fixed site-wide (`walkthrough-player.js?v=20261217a`):**
   - Fixed `.eq-drop.eq-open` CSS to reveal **both** `.eq-why` AND `.eq-why-part` when no line is `.eq-active` (fixes `reward-models` Figure 7 step 1 and all 66 `syncEq` stepped cards where tapping the triangle previously opened a blank box).
   - Added `enhanceEqDrops()`: every empty `.eq-drop-head` automatically gets a visible label (`"Equation explanation"` / `"Explanation"`) so zero unlabeled bare `▸` triangles ever appear on phones.
   - Split `reward-models` Figure 7 (`#rmWalkEq`) into two named `.eq-drop`s (`"Pair score and sigmoid chance"`, `"Pairwise loss"`), and merged duplicate figure caption + `"Figure N shows..."` intros on `reward-models` Fig 7 & 8 and `probes` Fig 1 & 2.
2. **ResNet placement UNBLOCKED (`audit_transcript.py` `TR-REF` fix):**
   - `TR-REF` now counts `max(len(<figure>), max(fignum))`, so `audit_transcript.py resnet` now exits **0** (`0 errors`). (`MATH-2` `<script>` JS-escape false positive was also fixed in `audit_page.py`.)
3. **DL underscore ruling settled (`contracts/narration-contract.md` `TR-8` — unblocks `gru` synthesis):**
   - Speak underscore identifiers as plain words (`hidden_size` → *"hidden size"*); never say the word `"underscore"` aloud.
4. **ADC & LTI rulings settled:**
   - Load spoken text is authoritative (lane scripts as target dictionary only), and `eq-sift` is the primary card for LTI unit 36.
5. **New automated detectors & contract rules (`audit_page.py`, `page-contract.md`, `stages/04`, `08`):**
   - `FIG-DUP`: flags duplicate `<figcaption>Figure N. ...</figcaption>` immediately followed by `<p>Figure N shows/illustrates/...</p>` ("say it once for every figure, like code" — 214 hits site-wide).
   - `EQ-7`: flags stepped/multi-line `.eq-drop` with an unlabeled `.eq-drop-head`.
   - `PLAY-1` / `A11Y-1` / `PREREQ-1` / `FIG-2`: `>= 2000 ms` Play text-step hold (quiet `aria-live` during Play, `aria-live="polite"` per readout on settled state), `>= 24px` slider height + visible focus ring + printed ends at rest, composited contrast `>= 4.5:1` across dimmed/ghost/hover/disabled/`<canvas>` states, visible prerequisite chip takeaways at rest (never `title="..."`), acronyms/setup/conditions at rest before demo/card.
   - `UNTESTED` honesty rule in Stage 08: R2 200 + sidecar + registry ≠ rendered phone marker movement; keep page-pushed / walkthrough-ready / marker-verified separate.

## Open Content & Audio Action Items (Muse / Kurama Lanes)
1. **DL placements & synthesis (now unblocked):**
   - Place `resnet` (now `audit_transcript` exits 0) and `gru-lstm` (R2 200 verified at `8,106,093` bytes); start `gru` synthesis using the settled plain-word underscore rule.
   - Sweep `Opens in NotebookLM` → `Listen on NotebookLM` in DL NotebookLM notes/audits (matching `DECISIONS.md` D11) and point the DL NotebookLM audit script at current `main` (not stale `dl-apply2-wt`).
2. **Duplicate figure intros sweep (`FIG-DUP`, 214 figures site-wide):**
   - Run `audit_page.py <slug>` on each lane and merge `<figcaption>` + duplicate `"Figure N shows..."` prose into one clear caption/block (following `reward-models` Fig 7/8 and `probes` Fig 1/2).
3. **Agents lane (exact order):**
   - Upload 6 Shape A finals in one batched R2 session (`chain-of-thought` `73a68aef`, `retool` `da1053ef`, `react` `3cf29a8a`, `mrkl` `9e91e28f`, `reasoning-models` `aea627b5`, `toolformer` `5caabdfd`; quarantine `mrkl` `77d3d14d` & `react` `da6fc390`), verify HTTP 200, push packages one at a time, then run `rebuild_paragraphs.py <slug> --apply` (`agents-intro` first, `retool` last).
4. **LLM 1, SSL/Gen/Eff, Audio & Multitask lanes:**
   - LLM 1: `sentencepiece` seg 6 splice + Option B fingerprint refresh + batched R2 upload (HTTP 200 gate) for all 8 trios.
   - SSL/Gen/Eff: fix missing `data-eqline` on `non-contrastive-ssl` (hard stop before any marker claim), fix `diffusion-training` pre-existing `MATH-2` `\\theta`, finish `kd` 20-anchor re-anchor & `prune` seg 113 line-1 anchor, and complete GANs placement blockers (`h2Id`, 14 manifest rows, whisper, R2).
   - Multitask & Practice: finish remaining 5 MathJax pages (`gradnorm`, `gradvac`, `mgda`, `multitask-field-guide`, `multitask-intro` — `uncertainty-weighting`, `multitask-training-loop`, `pcgrad` already moved), band 8 Practice code blocks, and fix 2 empty `.eq-drop-body` source elements (`adaptive-filters`, `beam-search`).
   - RL: 11 RL pages missing equation term segments + `dueling-dqn`/`dqn`/`td3`/`rl-basics`/`dpo` splices + `reward-models` 5 duplicate `data-k` keys (`fix_term_keys.py reward-models --apply`).
5. **NotebookLM & Watchdog:**
   - Count actual non-bracket titles before renaming; resolve `kd` `[7]` vs `[9]` conflict before generating; check silent sessions every 30 min with explicit restart + routing probe ack.
