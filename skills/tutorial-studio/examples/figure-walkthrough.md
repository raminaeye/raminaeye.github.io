# Example: Figure Walkthrough (`partAnchors` + Lily)

### Good (every ID copied from `wt_targets.py`)
```json
{
  "section_index": 1,
  "kind": "figure",
  "element": "rpgTokFig",
  "speaker": "narrator",
  "spoken": "Let's take a look at figure 1. Three first tokens, [[part:tok-paris-bar]]Paris, [[part:tok-the-bar]]The and [[part:tok-london-bar]]London, each shows its chance in the top bars. Under the bars, [[part:tok-zero-line]]a green plus above the line pushes a token's chance up, and a red minus pushes it down. The [[part:tok-avg-row]]bottom row is the average push over the three draws."
}
```
```json
{
  "section_index": 1,
  "kind": "figure",
  "element": "rpgTokFig",
  "speaker": "questioner",
  "about": "part:tok-avg-row",
  "spoken": "Why does the average row point down for The even though its score was not the worst?"
}
```

### Bad
- No `[[part:...]]` tags on a multi-part figure (marker freezes on outer `<figure>`).
- Immediately following `prose` unit re-describes the exact same bars and rows (fails `TR-3`).
- Reading colors/positions verbatim from the caption instead of explaining what each part teaches.
