# Example: Good vs. Banned Lily (Second Narrator) Questions

### Good (`LY-1`, `LY-3`, `LY-4`)
- **Sign-flip / edge case (equation):** `"about": "term:rmPpoEq-clip-eps-1"` → *"What happens if the advantage is negative and the ratio drops below one minus epsilon?"*
- **Why this math (equation):** `"about": "term:rpgLogEq-log-push-logpush-1"` → *"Why do we take the log of a chance instead of pushing the chance directly?"*
- **Visual reading (diagram):** `"about": "part:fig9-delta-loop"` → *"Why does the same surprise arrow feed back into both the actor and the critic?"*
- **Repeat on hard mechanism:** `"about": "line:3"` → *"Wait, can you walk through how the clip band stops a giant update one more time?"*

### Banned (`LY-1`, `LY-2`, `LY-3`, `LY-5`)
- **Missing `"about"` (`LY-1` error):** Any Lily turn without `"about"` (leaves the purple ring unplaced).
- **Bare check-ins across ALL speakers (`LY-2` error):** Narrator *"Does that make sense?"* → Lily *"Yeah, that makes sense."* / *"Got it."*
- **Literal echo (`LY-2`):** *"So above 1 means the new policy likes the move more?"* → *"Yes, above 1 means the new policy likes the move more."*
- **Answer leak (`LY-3`):** Helio explains *"We take the log so probabilities turn into sums"* in unit 12, and then Lily asks *"Why do we take the log?"* in unit 13. Delete the leaking clause from unit 12 or ask a deeper question!
- **Post-Q&A redundancy (`LY-5`):** Repeating the exact explanation in unit 15 that Helio just answered for Lily in unit 14.
