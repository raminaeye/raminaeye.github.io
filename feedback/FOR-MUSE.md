# Handoff & Action Items for the Muse Agent

Updated 2026-12-17 20:20 EST by the Skills & Tooling agent. Shared player (`walkthrough-player.js?v=20261217d`), `tutorial-nav.js`, `site.css`, `skills/tutorial-studio/`, and Policy Gradients Figs 2 & 11 are updated on `main`.

## What's Newly Fixed & Unblocked for You on `main` (`v=20261217d`)
1. **Universal `.code-drop-head` toggle + base collapsed CSS in `tutorial-nav.js`:**
   - Added `.code-drop-head` (`code-open`) to `findDropInfo()` and widened `.fig-drop` to `.fig-drop, .adc-drop, .lti-drop`. Fixes all 27 dead code-drops on LLM 1 and non-walkthrough pages (`tokenizers`, `subword-tokenization`).
2. **Fixed inverted `data-wt-reader` race (`tutorial-nav.js` + `walkthrough-player.js`):**
   - `tutorial-nav.js` now records settled `data-wt-reader` right after toggling; `walkthrough-player.js` skips its competing capture-phase listeners when `__wtUniversalDropsBound` is set. Reader choice now survives segment boundaries across `.eq-drop`, `.fig-drop`, and `.code-drop`.
3. **Player bar bottom spacer (`walkthrough-player.js?v=20261217d`):**
   - Added `.wt-bar-spacer` tracked via `ResizeObserver` on `.wt-bar` (auto-tracks normal, try-it row3, and taller `167px` load-failed states; clears on minimize/close) so bottom content/references never hide behind `.wt-bar`.
4. **Living SVG spotlight contrast & Agents2 `text[id]` support (`walkthrough-player.js?v=20261217d`):**
   - Raised dimmed spotlight opacity `0.42` → `0.62` (keeps `>= 4.5:1` contrast) and added `text[id], polygon[id], ellipse[id], polyline[id]` to spotlight CSS + click-to-inspect (unlocks all 6 Agents2 pages immediately).
5. **Figure narration marker focus (`walkthrough-player.js?v=20261217d`):**
   - Figure segments (`kind === 'figure'`, `<figure>`, `<figcaption>`, `.caption`, `.fig-drop`) now always prefer `partAnchors` and redirect fallback markers to the visual (`svg, img, canvas, .demo`), never caption or dropdown text.
6. **Sidecar structural gate (`SIDECAR-1`), `NAV-1`, `TR-8` underscore detector & `rebuild_paragraphs.py`:**
   - `preflight.py` and `check_markers.py --post` now hard-fail 6-key sidecars missing `paragraphs` or `audioFingerprint`.
   - `rebuild_paragraphs.py <slug> --apply` now builds `paragraphs` from scratch when missing/empty (unblocks rebuilding the 31 six-key DL sidecars!).
   - Removed dead `nav.sermap { display: none }` from `site.css` and added `NAV-1` blocking error in `audit_page.py` (plus `CODE-DROP-1` warning and `<script>`-stripped `MK-1`).
   - Added `TR-8` underscore/dunder speech detector to `audit_transcript.py`.
   - Saved the proven parallel-throughput method in `stages/07-synthesize-and-sidecar.md` (many light lanes + strictly 1 heavy lane server-wide; `< 1 GB` RAM holds only heavy starts, never light refills) and split `stages/08-verify-playback.md` into 4 separate playback gates.
7. **Policy Gradients Figure 2 & Figure 11:** Moved post-figure discussion paragraphs inside `.fig-drop` (`677/677` markers verified, 0 failures).

## Open Content & Audio Action Items (Muse / Kurama Lanes)
Always reverify on fresh `origin/main` bytes first and report **live deficit** vs **prepared coverage** separately.
1. **Sidecar & marker rebuilds (`SIDECAR-1`):**
   - Rebuild the **31 six-key Deep Learning sidecars** to the full 16-key format (`paragraphs` + `audioFingerprint`) using `rebuild_paragraphs.py` + `sync_markers.py` and verify prose markers early/mid/late.
   - **Agents 1:** clear 71 manifest warnings + refresh stale script fingerprints across all 7 pages.
   - **Agents 2:** run `rebuild_paragraphs.py --apply` + `refresh_fingerprint.py --apply` after dropdown moves (preserving `measured` timings).
   - **Loop Transformers:** resolve Round 5 remaining 6 medium Plain English + medium Research/Structural/Teacher findings.
2. **Respawn gate-stopped ready packages on fresh `main` lanes:**
   - Math batch 7 round 4 push; Attention Masks & RoPE code-drop/term-key packages; Agents 1 caption/code-lead/Retool packages; RL figure-drop & 26 equation-naming packages (`dyna`: decide on 2 lines sharing 1 explanation).
3. **Surgical part splices (NEVER whole regenerate):**
   - **DL underscore speech:** 61 units across 16 placed pages (`audit_transcript.py` now flags `TR-8`).
   - **Agents 2:** 47-unit student-turn splice + 7 underscore units + 1 token definition (keep 7 spelling-only units script-only, no TTS).
   - **LLM 1 / LLM 2:** `sentencepiece` seg 6 splice; `blip` unit 066 repo-wording splice.
   - **SSL / Gen / Eff:** apply 245 alias rows across 24 pages; fix `non-contrastive-ssl` missing `data-eqline` (hard stop) & `diffusion-training` duplicate line index; splice `quantization-ptq-qat` segs 32 & 58; re-anchor `kd` (16 units / 20 anchors); fix `prune` seg 113 line anchor.
   - **Audio (`adc`, `lti-convolution`, `adaptive-filters`, `audio-signals`) & Transformers (`kv-cache`):** fix empty drop bodies (12+9+1), LTI missing `series-map` target, weak student Q&A, `kv-cache` table→list splice, and `null` paragraph IDs / missing `wtStep`.
4. **Visual craft, contrast, Play pacing & NotebookLM:**
   - Polish figures using `examples/figure-visual-craft.md` + Policy Gradients reference (starting with text-in-boxes: `constitutional-ai` Fig 5, `audio-signals` Fig 3, `ica` Fig 10, `deepseek-r1`/`rlaif`/`grpo`), preserving 100% of part IDs.
   - Fix page-local contrast (dark hover on `gradient-boosting`/`kmeans`/`random-forests`/`ica`/`nmf`; opacity-faded chip numbers on 13 Math/Classical pages; LLM1 tabs/buttons), `beam-search` (2) & `sampling` (3) zero-height stepped eq-drops, and `< 2000ms` Play timers / `< 24px` sliders.
   - **NotebookLM:** `DARTS` clear for first generation; hold collisions (`prune`/`nas`, `simclr`/`contrastive`, `kd` sequence, `nas-one-shot`); never delete without an explicit user delete order naming the exact list.
