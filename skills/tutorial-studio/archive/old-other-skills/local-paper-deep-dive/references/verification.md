# Verification

Every rule here was paid for by a defect that reached the reader during the LeWM repair loop (October 2026). Follow this skill and those defects do not repeat.

## Verification

Verify on rendered output, never on stored data or grep alone. Method per the `testing-craft` skill: fresh render of the live space in a real browser at desktop width and 390x844, screenshots the verifier views personally, visibility-aware visible-text extraction (default state and expanders open), all controls exercised. Grep is a secondary sweep on the extracted visible text, after the cold read.

The checklist (D1 to D9; every item pass/fail, one FAIL blocks convergence): A verification check verifies each claim's facts against the paper itself, not only that the words are present and well formed. A claim whose facts contradict the paper fails even if it reads smoothly.

- **D1, no broken math:** zero backslash commands, `$`, `_{`, `zhat`, `enc_theta`, `pred_phi`, `fig:` labels, `||`, or combining-character artifacts in the visible text at both widths; every symbol defined in plain words near where it appears; the predicted quantity renders as its proper Unicode form with its plain label.
- **D2, figures:** 4 to 6 real figures, all loading at both widths, no broken image or caption-only fallback; captions checked against the paper's compiled captions (at minimum the first and the main results figure); each figure shows its number, teaching reason, attribution, arXiv link, license note; page references are real page numbers or absent.
- **D3, nothing truncated:** the visible text equals the full stored string for every field; rendered item counts equal stored counts; setup is readable before evidence.
- **D4, diagrams teach:** every stage shows its computation diagram legibly at both widths, and the teaching diagrams render in their placements; cold-use test: from the diagrams alone the verifier states the end-to-end computation in one sentence. Probe the DOM at each width: exactly one layout variant of each teaching diagram is visible per width (the wide and narrow variants must never both show; a component that renders both is a defect the fixture render cannot catch, so this probe is mandatory on the shipped component, not on any stand-in renderer).
- **D5, newcomer comprehension:** cold read, no prior knowledge assumed; the verifier answers from the page alone, one sentence each: what does this paper do, why does it matter practically, what is the strongest evidence, what does it not prove. Every heading states its section's point in plain words and could not move unchanged onto another paper's edition.
- **D6, accuracy:** headline numbers checked against the paper itself (PDF text and tables), not against stored data; no claim stronger than the paper's; weak spots with numbers in the limitations; the simulation-vs-real statement present.
- **D7, software and UX health:** zero console errors on load and full scroll at both widths; no horizontal overflow at 390px; no clipped figure; expander, feedback buttons, refresh, and question box each exercised once; cadence copy true (exact strings: references/operations.md, Cadence).
- **D8, process close-out:** for a repair loop, reader, implementer, planner, and verifier each give an explicit thumbs up on the final rendered edition; docs updated in the same pass (this skill, DATA-PLAN, memory) with superseded text deleted; anything unverifiable in the environment is named UNTESTED, never passed.
- **D9, term sweep:** rebuild the term inventory from scratch from the current visible text; never reuse a prior round's list. Every technical term, acronym, and named method is checked for a plain-words explanation at or before first use; glossary-only counts as FAIL; each failure is listed individually. Judge borderline cases openly: a term passes when its sentence's point survives and the reader learns what it does at first use, even if its letters are never expanded.

Standing suites from the space root, all must pass after any save-path, prompt, or notation change: `bun run test:notation` (tests/notation.check.mjs), `bun run test:figure-gate` (tests/figure-gate.check.mjs), `bun run test:repair-gate` (tests/repair-gate.check.mjs), plus typecheck. The suites grow as defects are found; a new defect class gets a regression check in the same pass.

Also run `feed_check.py` on the current run (freshness, figure count and metadata, caption cleanliness, notation and truncation scans, section completeness) and `fig_legibility.py` on any borderline figure, resolving a WARN by viewing the rendered card. Diff stored content against rendered visible text; a value correct in one surface and wrong in the other is a defect in the surface that disagrees.

Serving path for audits: the space's API listens on a unix socket in the sandbox; bridge it to `127.0.0.1:8931` and render against that address (the prior rounds' render scripts in the repair directory show the exact bridge). Confirm the assets you render are the stored ones by matching figure blob hashes before trusting a screenshot.

Known untested items, named every time until closed: the question box's answer flow (submission spawns a feed task, so verifiers type but do not submit) and live-site serving (audits render through the sandbox with hash-verified assets).

**Convergence means:** every D item passes on a fresh render in the same round. A pass assembled from different rounds, or from data checks instead of rendered evidence, does not count.
