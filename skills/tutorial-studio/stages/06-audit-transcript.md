# Stage 06: Audit a Transcript (Read-Only)

- **Read first:** `contracts/narration-contract.md`, `contracts/marker-contract.md`
- **Input:** `podcasts/<slug>-walkthrough-script.json`
- **Output:** Defect report (make **no edits** during an audit).

## Steps
1. Run:
   ```bash
   python3 skills/tutorial-studio/tools/audit_transcript.py <slug>
   python3 skills/tutorial-studio/tools/check_markers.py --pre <slug>
   ```
2. Spot-check every Lily (`questioner`) turn for `LY-3` (does Helio answer the exact question she asked?) and `LY-4` (are both equations and diagrams covered?).
3. Spot-check spoken math for awkward subscript chains or missing verbs (`TR-6`), and verify `TR-8a/b/c` per-page counts (raw `_`, spoken `"underscore"`, and bracket-quoted keys) by reading the actual **`spoken`** field (never `text`), joining on `segmentIndex` (never per-section `unitIndex`), and checking identifier/reference lists against the actual page HTML/code/tables (never memory).

## Done when
- Report lists every script error/warning plus any `LY-3`/`TR-6` issues with exact unit indices.

## Stop and ask the user if
- Audio is already synthesized and fixing the transcript requires re-synthesis.
