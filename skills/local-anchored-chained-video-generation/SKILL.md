

# Anchored Chained Video Generation

## Purpose
Multi-clip AI video fails in a repeatable way when each clip is generated from text alone: the generator reinvents the characters, the place, and the action on every clip, so the stitched result reads as disjoint clips with drifting designs, recycled footage passed off as new, and action that never connects. This skill makes one continuous piece instead: designs are locked to one master keyframe, each segment starts from the previous segment's actual end frame, and the finished cut is judged in motion, at the joints, the way the viewer will watch it.

## Workflow
Moved to references/workflow.md. Read it when your task touches workflow, mandatory for routes naming it.
## Output Contract
Deliver one stitched video file that has passed the joint check, the motion sampling, and the format probe, plus a short segment map naming, for each segment: its anchor source (master keyframe or the previous segment it chained from), the roster members present, and the visible effect each side lands. Any segment that is reused, untested in motion, or known to break a roster rule is named as such, never folded silently into the cut. If the requested content could not be generated, the deliverable is the honest record (designs, segment map, refusal list, what does exist) with the gap stated plainly; never present an establishing, patrol, or aftermath clip as the action piece that was asked for.

## Operating Rules
Moved to references/operating-rules.md. Read it when your task touches operating rules, mandatory for routes naming it.
## Available connectors

Use `muse.connector_search` to find the current connector docs before following
recovered instructions.

## Route selection and conflicts
- Task spanning routes: union of mandatory reads, in stage order.
- No route fits: fallback to index, always-apply, nearest route. More, not less.
- Review becoming a change: switch to the change route, end in verify.
- A route naming a foreign skill home makes that home a mandatory read, in the order stated.
- Conflicts: newest Ramin order, then single-home text, then records, then live evidence.
- New rule arriving mid-task: record it for the ledger queue. Never append a dated top-rules section.
- Stop-checks name trigger, evidence, who clears, what continues, escalation.

## Always apply
- Anchor every segment to the master keyframe. Chain from extracted frames, never text alone.
- Characters, roster, and setting stay consistent across segments. A shrinking roster is a defect.
- Joint checks between segments: continuity, action, and who prevails must read across the cut.
- Deliver 1280x720, H.264 High, yuv420p, AAC stereo, faststart. Probe the delivered file before sending.
- One continuous piece, not disjoint clips. If a segment breaks continuity, regenerate that segment from its anchor.
- Verify on extracted frames before delivery. A prompt that reads well is not proof.
- New filename for a re-encode, so a cached broken copy is never served.
- Failure exit: name the segment and the continuity break, stop, do not stitch over it.

## Routes
- BUILD: master keyframe first, then chained segments, joint checks, stitch, probe, deliver.
- FIX: regenerate the broken segment from its anchor, recheck joints on both sides, re-probe.
- REVIEW: extracted frames per segment, continuity and roster check, delivery format probe.
