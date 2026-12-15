# Stage 05: Write and Tag a Walkthrough Transcript

- **Read first:** `contracts/narration-contract.md`, `contracts/marker-contract.md`, `examples/equation-walkthrough.md`, `examples/figure-walkthrough.md`, `examples/lily-questions.md`
- **Input:** Final `<slug>.html` (`audit_page.py` exits 0).
- **Output:** Tagged `podcasts/<slug>-walkthrough-script.json` passing `audit_transcript.py` and `check_markers.py --pre`.

## Steps
1. Confirm the page passes and dump the exact marker target menu from the live player:
   ```bash
   python3 skills/tutorial-studio/tools/audit_page.py <slug>
   python3 skills/tutorial-studio/tools/wt_targets.py <slug> --out /tmp/<slug>-targets.json
   ```
2. Write the transcript in `snake_case` (`paragraph_id`, `section_index`, `speaker: "narrator" | "questioner"`, `spoken`, `kind`, `element`, `elementRef`, `about`), walking strictly top-to-bottom.
3. Copy target IDs **directly from `/tmp/<slug>-targets.json`** into inline tags right before the spoken word:
   - Figure parts: `[[part:ID]]`
   - Equation lines: `[[line:N]]` (1-based)
   - Equation terms: `[[term:KEY]]`
   - Interactive tool steps: `[[step:N]]` (0-based)
   - Verbatim prose: **no tags needed** (compiler generates `sentenceAnchors` automatically).
4. Add real **Lily** (`speaker: "questioner"`) questions on complex equations **and** complex figures, each with `"about": "term:KEY"` or `"about": "part:ID"`. Never use `"Does that make sense? / Yeah."` (`LY-2`).
5. Run both pre-synthesis checks and fix every error until both exit 0:
   ```bash
   python3 skills/tutorial-studio/tools/audit_transcript.py <slug>
   python3 skills/tutorial-studio/tools/check_markers.py --pre <slug> --targets /tmp/<slug>-targets.json
   ```

## Done when
- `audit_transcript.py <slug>` exits 0.
- `check_markers.py --pre <slug>` exits 0.
- Yes/no check (`LY-3`): Does Helio's next unit directly answer the exact question Lily asked?

## Stop and ask Ramin if
- `wt_targets.py` shows a figure has 0 parts or a card has 0 term keys (go back to Stage 03 first).
