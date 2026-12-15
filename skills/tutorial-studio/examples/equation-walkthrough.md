# Example: Equation Walkthrough (`groupTalk` → `line` → `term` → `I/M/E` + Lily)

### Good (tagged for `build_sidecar.py`)
```json
{
  "section_index": 1,
  "kind": "intuition",
  "groupTalk": true,
  "elementRef": {"card": "rpgLogEq", "line": 1},
  "speaker": "narrator",
  "spoken": "[[line:1]]The softmax turns raw scores into [[term:rpgLogEq-softmax-pi-1]]chances. [[line:2]]The average score is the chance-weighted average of the scores. [[line:3]]The [[term:rpgLogEq-log-push-logpush-1]]log turns a push on a chance into a push one drawn token can carry."
}
```
```json
{
  "section_index": 1,
  "kind": "intuition",
  "elementRef": {"card": "rpgLogEq", "line": 3},
  "speaker": "questioner",
  "about": "term:rpgLogEq-log-push-logpush-1",
  "spoken": "Why do we take the log of a chance instead of pushing the chance directly?"
}
```

### Bad (caught by `check_markers.py --pre` & `audit_transcript.py`)
- No `[[line:...]]` or `[[term:...]]` tags (marker never moves across terms).
- Lily asks *"Does that make sense? Yeah."* (fails `LY-2`).
- Lily asks about `old policy's chance` and Helio answers about `ratio > 1` (fails `LY-3`).
- Copying the `term` unit verbatim into `The mathematics.` (fails `TR-4`).
