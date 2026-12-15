# Example: Good vs. Banned Lily (Second Narrator) Questions

### Good (`LY-1`, `LY-3`, `LY-4`)
- **Sign-flip / edge case (equation):** `"about": "term:rmPpoEq-clip-eps-1"` → *"What happens if the advantage is negative and the ratio drops below one minus epsilon?"*
- **Why this math (equation):** `"about": "term:rpgLogEq-log-push-logpush-1"` → *"Why do we take the log of a chance instead of pushing the chance directly?"*
- **Visual reading (diagram):** `"about": "part:fig9-delta-loop"` → *"Why does the same surprise arrow feed back into both the actor and the critic?"*
- **Repeat on hard mechanism:** `"about": "line:3"` → *"Wait, can you walk through how the clip band stops a giant update one more time?"*

### Banned (`LY-2`)
- *"Does that make sense?"* → *"Yeah."* → *"Good, let's move on."*
- Literal echo: *"So above 1 means the new policy likes the move more?"* → *"Yes, above 1 means the new policy likes the move more."*
- Missing `"about"` field (leaves the red ring unplaced).
