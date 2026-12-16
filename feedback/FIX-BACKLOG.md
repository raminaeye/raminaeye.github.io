# Tracked Content Fix Backlog (For Next Content Sweep)

Tracked by the Skills & Tooling agent while monitoring content-agent pushes. Do **not** land these while the content agent is actively pushing to the same folders; apply in a clean sweep once paused.

## High-Priority Quick Fixes (1-Command `autofix_page.py --apply`)
- **`retool`** (`tutorials/agents/retool/sections/04-4-the-reward-that-teaches-strategy.html:28`): stray `</t>` closing tag (`STRAY-1`) + 5 `<b>` tags (`FMT-3`) + legacy `tutorial-base.css` (`CSS-1`).
- **`toolformer`, `react`, `agents-intro`, `reasoning-models`**: 57 doubled `\htmlClass{eqt}{\htmlClass{eqt}{...}}` wrappers (`EQ-5`: 34 in `toolformer`, 12 in `react`, 7 in `agents-intro`, 4 in `reasoning-models`) + `<b>` tags (`FMT-3`) + legacy `tutorial-base.css` (`CSS-1`).
- **`prune`** (`tutorials/efficiency/prune/`): 7 `audit_page.py` errors (`EQ-2` ×3, `MK-1` ×1, `FIG-1` ×3) + 7 unlabeled SVG figures (`FIG-3`).

## Audio-Readiness & Live Marker Polish
- **`q-learning`** (`tutorials/rl/q-learning/scripts/04-inline.js:91-92`): `#qtWalk` is only created inside `if (lastSegs)` while Play is running, causing the lone live `wtcheck=anchors` miss (seg 165). Fix: always render an empty `<g id="qtWalk">` on initial draw.
- **`dueling-dqn`**: Figure 5 has a plain-text `V` that should be math-formatted with per-term color; large messy figure with buttons everywhere can become a compact horizontal subplot grid.
- **11 RL pages missing equation term segments:** `alphazero`, `constitutional-ai`, `dpo`, `dreamer`, `grpo`, `multi-agent-rl`, `reward-models`, `rl-alignment`, `rl-model-based`, `rlaif`, `rlhf`.
- **7 RL pages needing manifest/sidecar hash refresh (`refresh_fingerprint.py --apply`):** `double-dqn`, `sac`, `grpo`, `reward-models`, `rlaif`, `rlhf`, `muzero`.
- **`agents` (7 pages) + `prune`**: interactive `.demo` tools have no `wtStep(ordinal)` hook yet (`READY-1`). Add before recording audio walkthroughs.
- **`toolformer`**: only 1/44 inline math spans wrapped in `<var>` (`FMT-4`).

## Site-Wide Legacy HTML Sweep (184 / 193 tutorials)
- Remaining legacy tutorials (including 35 of the 37 walkthrough tutorials) still have un-collapsed `.eq-card` blocks (`EQ-2`: 696), blue `<strong>` CSS (`FMT-2`: 159), bare/duplicate `data-k` keys (`MK-1`: 169), `<p class="eq-what">` (`EQ-3`: 64), un-ID'd cards (`EQ-1`: 39), un-ID'd figures (`FIG-1`: 38), and missing `site-math.js` (`SKEL-2`: 8).
- Most can be fixed in one batch via `autofix_page.py <slug> --apply` + `refresh_fingerprint.py <slug> --apply`.
