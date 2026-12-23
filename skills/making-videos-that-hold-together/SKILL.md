---
name: making-videos-that-hold-together
description: Plan, generate, review, and repair AI videos so characters, scale, rooms, objects, eyelines, action, music, sound effects, and story stay continuous and engaging. Use for any multi-scene or multi-clip AI video, animated short, fight, story video, or revision where continuity defects would be visible to a viewer.
---

# Making Videos That Hold Together

**Canonical Home:** `skills/making-videos-that-hold-together/` on GitHub `main` is the single canonical copy, unifying full continuity, music/SFX empirical gates, and chained-anchor generation rules.

## Stop Checks

1. **Never start generation without a real item-by-item plan (summary plans are banned):** Every multi-scene video plan must contain exact cast locks with scale budgets, set lock, beat sheet with exact timestamps, stage list with anchors, joint list, timed music map, second-by-second sound map with counts and distances, damage ledger, and exact text spec — refined through **`>= 5` iterative adversarial review rounds** (each round attacking the newly revised plan, never folded into a summary) plus a **coverage check** mapping every quoted ask and standing rule with zero unmapped gaps, approved by the user before generation starts.
2. **Never generate a continuation clip from text alone:** Every stage must carry an image anchor (master keyframe, character sheet, or previous stage's actual final frame).
2. **Never use violence/harm prompt vocabulary:** Frame action prompts strictly as stylized choreography and spectacle (`references/continuity-and-action.md`); never repeat a refused design during generator refusal waves.
3. **Never bake audio into one track or judge quality by LUFS alone:** Keep music per world, SFX, story cues, and ambience as separate stems (`references/audio-and-stems.md`).
4. **Never delete superseded cuts without explicit user approval:** List superseded files with sizes first and retain the previous final until the new cut is approved (`references/templates-and-ffmpeg.md`).

## Route by Task

| Route | Ordered Read List | Done When |
|---|---|---|
| **New multi-scene video** | `references/continuity-and-action.md`, `references/audio-and-stems.md`, `references/templates-and-ffmpeg.md` | All 9 plan passes logged, stages generated from anchors, motion + stem audits pass, `ffprobe` + loudness verified |
| **Revision or repair of a cut** | `references/continuity-and-action.md` (Audit & Repair), `references/audio-and-stems.md`, `references/templates-and-ffmpeg.md` | Broken stage regenerated from anchor (or `-c:v copy` audio remix), both joints rechecked, best earlier cut floor preserved |
| **Single clip** | `references/continuity-and-action.md` (Intake, Lock, Eyelines, Generation), `references/templates-and-ffmpeg.md` | Style, subject, scale, and end frame locked; sampled at `2s, 5s, 8s` in motion; normalized & probed |
| **Audit / review only** | `references/continuity-and-action.md` (Viewer & Auditor Review), `references/audio-and-stems.md` | Defects reported by stage with frame/timestamp/dB evidence; `0` files modified |
| **Exact text, counts, or beat-sync** | `references/continuity-and-action.md`, `references/templates-and-ffmpeg.md` | Programmatically rendered or composited; `0` unverified generator counts claimed |

## Always Apply

1. **One continuous piece:** Continuity of character, measured in-frame scale, room geography, prop count/form, cumulative damage, eyelines, and story outranks any single pretty frame. Any defect visible in one viewing blocks delivery (`references/continuity-and-action.md`).
2. **Interesting is mandatory and never regresses:** Repairs must never trade away motion, timing, humor, details, or soundtrack energy; compare every revision side by side in motion against the best earlier cut (`references/continuity-and-action.md`).
3. **Real contest & no weaker-neighbor substitution:** Both sides act and land visible effects; never substitute a dive for flight, a single hit for a sustained exchange, or chapter-chopped clips for separate multi-video deliverables (`references/continuity-and-action.md`).
4. **Zero transition residue & exact character counts:** Fantasy enemies return to their ordinary object counterparts (e.g., snake back to household object), aura/costume/clones vanish (`1` hero in reality, `0` half-morphed bridge frames), and pose-matched chaos-to-goofy contrast reads instantly (`references/continuity-and-action.md`).
5. **Audit endings specifically:** Endings drift in character identity and art style; `1` drifted segment triggers a whole-cut sweep (`references/continuity-and-action.md`).
6. **Storyboard-before-video & `<= 2` characters per diffusion scene (`tools/audit_storyboard.py`):** Before generating video clips, build a numbered storyboard with **1 dedicated picture + description per scene** (contact sheets banned) and pass `python3 skills/making-videos-that-hold-together/tools/audit_storyboard.py storyboard.json --max-cast 2` (verifies `expected_count == visible_count`, `duplicates == 0`, `missing == 0`, `costume_match`, `prop_match`, `<= 2` racers/characters per shot, and carried scenes re-checked). Let diffusion handle small action/beauty clips anchored to the identity sheet + approved board (never full-video regen for 1 defect); let deterministic code/ffmpeg handle stitching, timing, music, SFX, names, and scale. Verify background & hazard motion in every clip (zero frozen background characters or static hazards).
7. **Music leads & SFX are physical-cause accents (never buried, never drowning music, zero pure sine beeps):** Actual music leads (character leitmotifs blending naturally, warm and cohesive — never generic or cartoonish); SFX are balanced accents (measured RMS/peak margin per section so cues are neither buried `-18 dB` under music nor drowning out music, and zero pure synthetic chirp/ping beeps without a visible physical source; `references/audio-and-stems.md`).
8. **Measured story-cue margin (`~47 dB` calibration proof):** Measure every story-critical cue against the music bed at its exact timestamp with sub-event timestamps (e.g., beeps, pour, settle, first crunch; `references/audio-and-stems.md`).
9. **Independent parent verification on delegated builds:** Pass cold subagents a self-contained brief (locks, budget, `do-not-repeat` ledger), propagate mid-build user corrections to governing docs the same turn, and independently `ffprobe` and motion-sample (`2s, 5s, 8s`) before delivery (`references/continuity-and-action.md`).

## Pointer List

- `references/continuity-and-action.md` - Intake, photo-measured scale locks, room/prop/damage ledgers, choreography prompt vocabulary, 9 adversarial plan passes, stage chaining, refusal-wave ledger, `2s/5s/8s` action clarity test, repair, and subagent rules.
- `references/audio-and-stems.md` - Separate stem architecture, musical quality gates, concrete instrumentation (electric guitar + bass + tradition instruments), Scene Sound Map rules, eyes-closed test, density/repetition gates, and measured cue margins.
- `references/templates-and-ffmpeg.md` - Copy-paste Stage & Damage Ledger, Scene Sound Map table, `1280x720` / `720x1280` H.264 `+faststart` `ffmpeg` normalization, `-c:v copy` audio stem remix, `ebur128` loudness probe, and delivery report template.
