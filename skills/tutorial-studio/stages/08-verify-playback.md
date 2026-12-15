# Stage 08: Verify Playback and Markers

- **Read first:** `contracts/marker-contract.md`
- **Input:** `<slug>.html` + `podcasts/<slug>-walkthrough-sidecar.json`
- **Output:** Verified pass (or concrete failure report).

## Steps
1. Run the full automated check suite:
   ```bash
   python3 skills/tutorial-studio/tools/audit_all.py <slug>
   ```
2. Open `<slug>.html?wtdebug=1` in a browser (or browser subagent), play/seek across at least one equation card, one multi-part figure, one Lily Q&A turn, and one interactive tool.
3. Confirm:
   - `?wtdebug=1` overlay stays empty (0 misses).
   - Equation `.eq-drop` opens on enter, closes on leave, and respects manual reader clicks (`D2`).
   - Red ring (`topicAnchor`) appears on Lily's question target without clipping under `.topnav`.
   - Interactive tool steps via `wtStep(ordinal)` without jumping to `(0,0)`.

## Done when
- `audit_all.py <slug>` exits 0.
- Live browser check shows 0 `?wtdebug=1` misses.

## Stop and ask the user if
- Any check cannot run (report `UNTESTED`, never round up to pass).
