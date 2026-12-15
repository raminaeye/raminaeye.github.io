# Example: Interactive Tool Walkthrough (`[[step:N]]` + `tryIt`)

### Good
```json
{
  "section_index": 8,
  "kind": "tool",
  "element": "acWalk",
  "speaker": "narrator",
  "spoken": "[[step:0]]First the agent sees the current Pong frame and picks a move. [[step:1]]Next the world returns a reward and the next frame. [[step:2]]Now the critic compares what happened against its guess to compute the surprise."
}
```
Followed by a `tryIt` entry in the sidecar so the player pauses and invites the learner to step through the widget on their own.

### Bad
- Packing two stages into one untagged unit (*"Stage one shows... stage two adds..."*) with no `[[step:N]]` tags.
- Implementing `wtStep()` as `stage++` instead of idempotent `renderStage(ordinal)` (breaks on seeking).
