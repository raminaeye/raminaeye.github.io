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
2. Check every `[setup unit, Lily question, Helio answer]` triad for `LY-3` (setup withholds answer, question grammar matches answer opening, direct answer with `0` opening hedges) and `LY-4` (coverage across both equations and diagrams).
3. Check spoken math and identifiers (`TR-6`, `TR-8a/b/c`: raw `_`, spoken `"underscore"`, and bracket keys) on the **`spoken`** field joined on `0-based segmentIndex` against live page HTML/code/tables, and run **`TR-11`**:
   - Verify every monotonic/schedule direction (`rises`, `falls`, `faster`, `slower`, `warmer`, `cooler`) against page truth.
   - Whenever any exact number or year is cut or rounded in one unit, sweep **both narrator and questioner units** for dependent arithmetic referencing that number.
   - Check `preflight.py` `READY-1` (`wtStep` hooks) before clearing a transcript for synthesis, and flag any synthesis chunk with `< 30` words of cap headroom before repair splits.

## Done when
- Report lists every script error/warning plus any `LY-3`/`TR-6` issues with exact unit indices.

## Stop and ask the user if
- Audio is already synthesized and fixing the transcript requires re-synthesis.
