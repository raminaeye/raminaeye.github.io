---
name: making-videos-that-hold-together
description: Plan, generate, review, and repair AI videos so characters, scale, rooms, objects, eyelines, action, music, sound effects, and story stay continuous and engaging. Use for any multi-scene or multi-clip AI video, animated short, fight, story video, or revision where continuity defects would be visible to a viewer.
---

# Making Videos That Hold Together

## Always Apply (Core Non-Negotiables)
- **One continuous piece, never a pile of clips:** Continuity of character, scale, place, props, damage, eyelines, and story outranks any single pretty frame. A defect visible in one viewing blocks delivery.
- **Plan → adversarial review → stage-by-stage generation:** Anchor every stage to references and actual prior frames, never text alone.
- **Interesting is mandatory & never regresses:** Correctness must never trade away motion, timing, humor, details, or soundtrack energy. Compare every revision in motion side by side against the best earlier cut (your quality floor).
- **Measure, don't assume:** Measure character scale in frame against furniture/props; measure transition sync by timestamp/waveform; measure story-critical cue audibility (dB margin) against the music bed; count SFX events, whooshes, and bangs.
- **Loudness ≠ quality:** A soundtrack or effects track can pass every level measurement and still be terrible. Both music and SFX get dedicated listening quality passes (Section 9).
- **Separate audio stems from the start:** Keep music per world, SFX, story cues, and ambience as separate tracks so a soundtrack swap never destroys effects.
- **Zero world-transition residue & exact character counts:** Fantasy enemies, aura, costume, and clones never leak into reality (and vice versa); character count is exact on both sides.
- **Audit endings specifically:** Endings drift in character identity and art style; one drifted segment triggers a whole-cut sweep.

## Route by Task
- **New multi-scene video:** Sections 1–11 in order.
- **Revision / repair of an existing cut:** Section 7 audit → Section 8 repair → recheck both joints → Section 11 delivery. Reuse existing plan, locks, and defect log.
- **Single clip:** Sections 1, 2, 4, 6, 7, 10, 11 (scaled down); still lock style, subject, and end frame.
- **Review only:** Section 7 — report defects by stage with frame/timestamp evidence; fix nothing unless asked.
- **Exact counts, exact text, or beat-synced motion:** Render programmatically or composite; never trust raw video generation to hold exact text/counts.

---

## 1. Intake Before Generation
Write in the project folder before generating anything:
- Story beats in order with the ending known, and what must read visually without dialogue.
- Duration target and per-beat time allocation. Extra time means new beats or action — never loops, slow-motion filler, repeated footage, or held frames.
- Concrete style lock: medium, shading, linework, lighting, camera language, and what the style is *not*.
- Audio plan per world/mood, exact cue points, separate stem layout (music per world, SFX, cues, ambience), and initial scene sound map (completed in Section 5 before generating SFX).
- Quoted user constraints and standing rules.

## 2. Reference & Scale Lock
When real people, pets, places, or products appear, collect reference photos first and write a design lock:
- **Character lock:** Face shape, eyes/color, nose, ears, markings, fur/hair, build, allowed clothing/accessories, and banned items.
- **Measured scale chart:** Built from reference photos at the same depth, comparing shoulder height, head height, and body length against every other character and against furniture/props.
- **Scale-protecting camera rules:** Default to wide/medium-wide shots; ban foreground hero framing or low close angles that inflate one character. Opponents/set pieces may be huge; the hero never grows to meet them.
- **World-state lock:** List every allowed state (normal vs. transformed) and the exact ordinary reality counterpart of every fantasy enemy, prop, and effect so return transitions have a concrete target.
- Build and verify a character sheet image against photos before any video generation.

## 3. Geography & Object Ledger
Lock one spatial map of the location before generating:
- Room layout, camera-safe angles, doors, windows, lighting direction, and home position of each major object. Keep the room recognizably the same across angles.
- **Fixture & prop integrity:** One instance per fixture (no multiplying fixtures or teleporting objects). Every story-critical prop must match its real physical form and operate the way the real object works, with its exact sound triggering the character's reaction beat.
- **Cumulative damage/state ledger:** Broken, spilled, torn, tilted, opened, emptied, and moved items persist across all later stages and match the final wide shot.
- **Readable surfaces:** Check screens, clocks, signs, and text for physical plausibility (e.g., numbers appear on a front touchscreen, never printed on the back of a device).

## 4. Eyelines, Action & Contrast
- **Eyelines:** Characters fighting, talking to, chasing, or watching a subject must face it (brief dodge/turn/reveal must resolve immediately). Preserve screen direction across cuts unless a visible turn occurs.
- **Readable action chains:** Intention → action → contact/effect → reaction → new position. Poses and standoffs are not action; opponents must act back.
- **Instant world contrast:** When humor or meaning rests on fantasy vs. reality, match pose and position across the cut so the contrast reads instantly (complete chaos on one side, one goofy ordinary character in the exact same pose on the other) with zero residue.

## 5. Stage Plan & Adversarial Review
Write the stage plan (beats, start/end frames, characters/states, angle, objects/damage added, eyelines, music cue, transition timestamps), then run **9 focused adversarial passes** before generating:
1. **Continuity:** Scale drift, room shifts, object multiplication, damage resets, costume/state leaks, clock/time errors.
2. **Character:** Face/body/marking drift, relative size, missing or extra characters.
3. **Action:** Facing away, unreadable choreography, missing contact/reaction, reversed screen direction.
4. **Story:** Beat order, cause/effect, ending setup, visual jokes landing without dialogue.
5. **Motion:** Anticipation, follow-through, strike/block/counter chains, dynamic camera (whip pans, push-ins, parallax), impact frames, speed variation. Reject static profile staging, painterly morphing, and still-image zoom-pans.
6. **Set-piece variety:** Brainstorm `>= 3` concepts per fight/set piece; chosen pieces must differ in mechanics, rhythm, camera, and silhouette (if two pieces can swap opponents unchanged, redesign one).
7. **Transitions & residue:** Hard cuts serve one sudden story shift; all other transitions use motion + sound bridges (scene-material wipe, whip pan, matched pose, brief video/audio crossfade + reverb tail) with explicit timestamps. Audit zero residue in both directions and exact character counts on both sides.
8. **Physical plausibility:** Props, hands/paws, gravity, liquids, screens, text, and prop-triggered reaction beats.
9. **Sound & scene sound map:** Review the second-by-second scene sound map (timestamp, world, characters, objects, visible action, material struck/moved, chosen sound, layers, relative level, rationale) and cap planned events, whooshes, and bangs before generating any SFX.

Fix every plan defect before generating and log what each pass changed.

## 6. Stage-by-Stage Generation
- Anchor every stage to the master keyframe, character sheet, or previous stage's actual final frame.
- Describe only what changes in the stage while restating locks it could break (scale, state, room, props, eyelines).
- Keep stages short enough to inspect; extract and review frame sheets across each stage (plus start/end joints) before generating the next.

## 7. Viewer & Auditor Review
Watch the stitched cut in motion at viewing size first (never judge motion from stills alone), comparing side by side against the best earlier cut. Then run frame-sheet and audio audits:
- **Visual continuity:** Character identity/markings, measured in-frame scale against furniture/props, ending-segment identity/style audit (one drifted segment → sweep whole cut), room geography, fixture/prop counts, eyelines, costume/state ledger, damage ledger vs. final wide shot, readable text/clocks.
- **Motion & variety:** Anticipation, follow-through, camera movement, and distinct set-piece mechanics/silhouettes.
- **Joints & transitions:** Check both sides of every world transition with frame sheets for zero residue, exact character count, pose match, lighting, and audio sync (waveform/loudness sampling around each timestamp + listening).
- **Audio & effects audit:** Run all Section 9 gates (musical quality, per-effect eyes-closed audit with keep/replace/remove log, event/whoosh/bang density counts, and measured dB margin of every story-critical cue against the music bed).

Fix viewer-obvious defects first; never ship a cut with a known obvious defect labeled "minor."

## 8. Repair
- Regenerate only the broken stage from its anchor (plus character references for ending drift — never patch identity drift with color/crop), stating the fix as a positive instruction. Sweep the whole cut for the same defect class and recheck both neighboring joints.
- Restore the best earlier cut's motion, timing, humor, details, and energy with the fixes on top.
- **Audio-only repair:** When picture is approved, copy the video stream untouched (verify by stream hash or frame compare) and remix from separate stems so SFX, cues, and ambience survive. If stems were baked and effects were lost, state it plainly and rebuild the effects track.
- If a generator repeatedly fails a shot type, redesign that beat into a shot it can hold. Maintain a defect/repair log in the project folder.

## 9. Music & Sound Design
### Music Quality & Level Gates
- **Distinct world identities:** Hard cut only for the one sudden story shift; bridge other world changes on downbeats with brief crossfade + reverb tail.
- **Measured level gate:** Report integrated loudness (LUFS) and true peak (dBTP). Driving score sits clearly above effects, quieter world sits clearly below it, nothing clips, and story cues duck/cut the score deliberately.
- **Musical quality pass (separate from loudness):** Brainstorm `>= 3` score directions, sketch candidates, and select by listening against picture for: a hummable motif, purposeful harmony, driving rhythm, authentic instrumentation, dynamic arc rising across each set piece with punctuated climaxes/jokes, and a clean simple melody (not aimless noodling) in quieter scenes. Reject generic loops, cheap synth imitations, random motif-less notes, and flat intensity walls.
- **Concrete instrumentation:** Name instruments and energy, not just genre. For high-intensity battle/action scenes, electric guitar and bass carry fight intensity alongside tradition-specific instruments (e.g., taiko, shamisen, shakuhachi, koto, choir for anime battle scores). Generate original scores — never copyrighted tracks.

### Effects, Scene Sound Map & Cue Audibility
- **Written scene sound map first:** Every generated SFX requires a map row (timestamp, world, visible action, material struck/moved, sound layers, relative level, rationale); unmapped actions are deliberate silences.
- **Cinematic, layered, material-varied — never Atari:** Study reference sound design principles only (never copyrighted audio): layer transient + body + tail, dip/silence before impact, charge-and-release on powered moves, dry small reality sounds vs. scaled fantasy hits. Fight sounds must be cinematic and layered — never retro Atari/arcade beeps or one repeated thud pasted across different targets. Vary impacts by material (body, wood, fabric, floor, wall) and force.
- **Eyes-closed test & sparse default:** Heard alone with eyes closed, every effect must identify its visible cause and material; otherwise remove it. Fewer unmistakable story sounds beat a dense layer of generic hits, boings, or chatter.
- **Density & repetition gate:** Count total events, whooshes, and bangs in both the map and finished stem. Cap hero impacts to true story moments, reserve whooshes for visible dashes, let music/silence carry fast exchanges, and ban identical repeated hits.
- **Measured story-cue audibility:** Sample each story-critical cue against the music bed at its exact timestamp and report the dB margin plus sub-event timestamps (e.g., trigger, action, settle, reaction). A cue that vanishes under the score fails even if it measures cleanly in isolation.
- **Per-effect audit & speech check:** Log keep/replace/remove with reasons for every effect; verify any speech by transcription; include zero unrequested narration or dialogue.

## 10. Make It Interesting
- Open on the strongest readable image or question in the first seconds; cut pure-explanation setup.
- Every beat must change position, knowledge, stakes, mood, or advantage; cut filler beats.
- Vary shot sizes intentionally (wide to establish, close for reaction, wide to re-read geography/damage).
- Use contrast (quiet/loud, still/fast, chaos/goofy reality) and end cleanly on the opening payoff — then stop.

## 11. Delivery & Hygiene
- Normalize to target delivery format; probe exact output file for size, codec, pixel format, audio streams, `faststart`, duration, LUFS, and dBTP. Use a new filename for every re-encode.
- Delivery report states exact duration, loudness/true peak, kept effects list, event/whoosh/bang counts, story-cue dB margins + part timestamps, any reused footage, and any known defects/missing beats.
- **Cleanup only after explicit approval:** List superseded clips/cuts with sizes first; keep the previous final until the new cut is approved; on final approval keep only the approved final, its soundtrack, and project artifacts (plan, references, stage map, scene sound map, frame sheets, defect log, assembly script, and separate audio stems).
