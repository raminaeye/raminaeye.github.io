# Stage 05: Write and Tag a Walkthrough Transcript

- **Read first:** `contracts/narration-contract.md`, `examples/lily-questions.md`, `examples/spoken-math.md`
- **Input:** Final `<slug>.html` (`audit_page.py` exits 0).
- **Output:** `podcasts/<slug>-walkthrough-script.json` passing `audit_transcript.py` and `check_markers.py --pre`.

## Steps
1. Write the natural two-voice transcript (`Helio` narrator + `Lily` questioner) in `snake_case`, following `narration-contract.md`:
   - Natural spoken math (`TR-8`, `examples/spoken-math.md`)—never subscript soup.
   - Zero figure→prose repetition (`TR-3`) and zero verbatim duplicates (`TR-4`).
   - Equation choreography (`TR-9`): `groupTalk` overview → term walk → Intuition / Mathematics / Example (marker stays on the equation).
   - Interactive tool pacing (`TR-10`): 1 `[[step:N]]` per stage, ending with `tryIt`.
   - High-value Lily questions (`LY-1`..`LY-5`) on **both** complex equations and diagrams—never `"Does that make sense? / Yeah."`.
2. Let the automatic marker syncer tag parts, terms, lines, steps, and Lily `"about"` targets for you (dry-run first):
   ```bash
   python3 skills/tutorial-studio/tools/sync_markers.py <slug>
   ```
3. Only if you want to override an auto-placed tag, edit the `[[part:ID]]` / `[[term:KEY]]` / `[[line:N]]` / `[[step:N]]` tag in `spoken` (manual tags are always preserved by `auto_tag.py`).
4. Run `python3 skills/tutorial-studio/tools/audit_transcript.py <slug>` and fix any listed error until it exits 0.

## Done when
- `audit_transcript.py <slug>` exits 0.
- `sync_markers.py <slug>` exits 0 (0 marker failures in headless Chrome).
- Yes/no check (`LY-3`): Does Helio directly answer the exact question Lily asked?

## Stop and ask the user if
- `sync_markers.py` reports a figure has 0 parts or a card has 0 term keys (run `autofix_page.py <slug> --apply` first).
