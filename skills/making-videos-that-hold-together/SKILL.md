---
name: making-videos-that-hold-together
description: Plan, generate, review, and repair AI videos so characters, scale, rooms, objects, eyelines, action, music, sound effects, and story stay continuous and engaging. Use for any multi-scene or multi-clip AI video, animated short, fight, story video, or revision where continuity defects would be visible to a viewer.
---

# Making Videos That Hold Together

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start making-videos-that-hold-together
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack making-videos-that-hold-together <token>
python3 skills/making-videos-that-hold-together/tools/audit_storyboard.py --template   # or --revision-template
python3 skills/making-videos-that-hold-together/tools/audit_audio_stitch.py --template
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate making-videos-that-hold-together --set plan_json=<plan.json> --set storyboard_json=<storyboard.json> --set audio_plan_json=<audio_plan.json> --set mix_wav=<mix.wav> --set cues_wav=<cues.wav> --set music_wav=<music.wav>
```

**Canonical Home:** `skills/making-videos-that-hold-together/` on GitHub `main` is the single canonical copy, unifying full continuity, music/SFX empirical gates, and chained-anchor generation rules.

## Stop Checks

1. **Never start generation without a validated real plan (summary plans are banned):** Read all sources first-hand (`../feedback-and-governance/references/what-real-planning-means.md`) and pass `python3 skills/feedback-and-governance/tools/audit_plan.py plan.json` (verifies `sources_read`, 100% mapped `user_requirements` + `explicit_rejects`, atomic steps with measurable `audit_check`, `>= 3` pre-build failure risks, real adversarial revision catching `>= 1` flaw, and concrete `post_build_audit`). Include cast/scale locks, set lock, beat sheet, anchors, joints, per-scene music (`1..N`), second-by-second sound map, damage ledger, and exact text spec — refined through `>= 5` adversarial rounds before generation starts.
2. **Never generate a continuation clip from text alone:** Every stage must carry an image anchor (master keyframe, character sheet, or previous stage's actual final frame).
3. **Never use violence/harm prompt vocabulary:** Frame action prompts strictly as stylized choreography and spectacle (`references/continuity-and-action.md`); never repeat a refused design during generator refusal waves.
4. **Never bake audio into one track, reuse 1 song across all scenes, or judge quality by LUFS alone:** Keep separate stems and per-scene/per-beat music tracks (`references/audio-and-stems.md`), and never spit out rapid un-audited cuts — audit every stitch join by join.
5. **Never delete superseded cuts without explicit user approval:** List superseded files with sizes first and retain the previous final until the new cut is approved (`references/templates-and-ffmpeg.md`).
6. **Surgical revisions only — never regenerate untouched scenes (`SB-12`):** When the user asks to fix one specific part of a video, **lock every untouched scene** (`locked: true`, identical `asset_sha256`, stream-copied via `-c:v copy` concat) and regenerate **only** the targeted scene(s), anchored to the canonical `character_ref` sheet + exact boundary frame(s) (`pre_anchor_frame` / `post_anchor_frame`) of the locked neighbors, then audit both joints frame-by-frame (`SB-11`). Never re-roll the whole video or re-generate shots that received no feedback.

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
6. **Reference study + strict storyboard & clip gates (`tools/audit_storyboard.py --strict`):** Study any reference sample read-only (frames + `LUFS`/`LRA`). Start from `--template` (or `--revision-template`) so zero fields are omitted, build a `1..N` storyboard (**1 image/scene**, no contact sheets), and pass `audit_storyboard.py storyboard.json --max-cast 2 --strict` enforcing mandatory `anchor_image`, `duplicates == 0` (`SB-3`), **no facing/staring at the screen** (`SB-8`), **no mid-clip identity drift** across `start/mid/end` frames + **zero physics/story nonsense** + **100% instruction adherence** + concrete `observed_evidence` (`SB-9`), **clear non-neutral facial emotions** (`SB-10`), **stitch-joint continuity** (`SB-11`: `duration_s >= 2.0`, `pre_joint_ok` & `post_joint_ok`), **surgical revision locks** (`SB-12`), `style_purity`, `stationary_props_locked`, and per-scene `music_track_id`.
7. **Per-scene music, anti-noise Foley & strict listen gate (`tools/audit_audio_stitch.py --strict`):** Start from `--template`, audition tracks after storyboard lock, use per-scene tracks with overlapping tails (zero butt joints), and pass `audit_audio_stitch.py --plan audio_plan.json --strict --mix mix.wav --cues cues.wav --music music.wav`: `0` unintended silences, `>= 3 dB` cue margin, `0` repeated SFX, exact AV vocalizer count, mandatory `listen_verdict == "PASS"` + concrete `listen_notes` per join/cue/SFX, **zero white-noise/static/clipping SFX** (`AUD-9`: explicit `source_type` + `recognizable_eyes_closed: true`), and front-of-mix calm/cute interludes.
8. **Measured story-cue margin (`~47 dB` calibration proof):** Measure every story-critical cue against the music bed at its exact timestamp with sub-event timestamps (e.g., beeps, pour, settle, first crunch; `references/audio-and-stems.md`).
9. **Independent parent verification on delegated builds:** Pass cold subagents a self-contained brief (locks, budget, `do-not-repeat` ledger), propagate mid-build user corrections to governing docs the same turn, and independently `ffprobe` and motion-sample (`2s, 5s, 8s`) before delivery (`references/continuity-and-action.md`).
10. **Visual style lock & panel/frame audit discipline:** Keep the established art style while reducing artifact surface (no tiny gibberish text, clean hands/fingers, verified eyelines and speaker/bubble attribution); repair only the failing frame/panel/scene rather than regenerating the whole piece. (For multi-panel Friends strips, also read `../friends-seek-and-find-book/references/comic-panels.md`.)

## Pointer List

- `references/continuity-and-action.md` - Intake, photo-measured scale locks, room/prop/damage ledgers, choreography prompt vocabulary, 9 adversarial plan passes, stage chaining, refusal-wave ledger, `2s/5s/8s` action clarity test, repair, and subagent rules.
- `references/audio-and-stems.md` - Separate stem architecture, musical quality gates, concrete instrumentation (electric guitar + bass + tradition instruments), Scene Sound Map rules, eyes-closed test, density/repetition gates, and measured cue margins.
- `references/templates-and-ffmpeg.md` - Copy-paste Stage & Damage Ledger, Scene Sound Map table, `1280x720` / `720x1280` H.264 `+faststart` `ffmpeg` normalization, `-c:v copy` audio stem remix, `ebur128` loudness probe, and delivery report template.
