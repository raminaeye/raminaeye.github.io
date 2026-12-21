---
name: making-videos-that-hold-together
description: Plan, generate, review, and repair AI videos so characters, scale, rooms, objects, eyelines, action, music, and story stay continuous and interesting. Use for any multi-scene or multi-clip AI video, animated short, fight, story video, or revision where continuity defects would be visible to a viewer.
---

# Making Videos That Hold Together

## Always apply

- One continuous piece, not a pile of clips. Continuity of character, scale, place, objects, damage, eyelines, and story outranks any single pretty frame.
- Plan and adversarially review the plan before generating. Review every stage before generating the next.
- A defect a viewer spots in one viewing blocks delivery. Name known defects plainly, never present a partial cut as complete.
- Anchor generation to references and actual frames, never text alone when continuity matters.
- Interesting is a requirement, not decoration. A correct but dull video also fails.
- Correctness must never trade away motion, timing, humor, details, or soundtrack energy. A repair that fixes continuity but degrades any of those is a regression. The best earlier cut is the floor on those axes, and every revision is compared against it side by side in motion before delivery.
- Scale is measured in frame, not written in a lock. Check characters at the same depth against each other and against furniture and props in every stage.
- Motion quality, set piece variety, transition abruptness, music level and musical quality, and prop function are named review gates, not taste. Sections 5, 7, 9, and 10 define them. Loudness is not quality. A score can pass every level measurement and still be terrible.
- Keep audio stems separate from the start. Music per world, effects, cue sounds, and ambience live as separate tracks, so a soundtrack replacement never costs the effects layer.
- Effects get the same quality pass as music. Fewer correct effects beat a dense layer of nonsense. An effect a viewer cannot identify with eyes closed is removed by default. Effects design starts from a written scene sound map, not a category list, and that map exists before any effect is generated. Effects need not be loud, but they must be audible under the score. Density and repetition are their own gate: count events, whooshes, and bangs, because a complete map can still stack into a nonsense pattern. Story-critical cue audibility is measured against the music bed, never claimed.
- Character identity and style are audited in the final segment specifically, because endings drift. One drifted segment means sweeping the whole cut for identity and style drift.
- World transitions leave no residue. Fantasy enemies, effects, aura, costume, and clones never leak into reality, character count is exact on both sides of every transition, and the contrast reads instantly.

## Route by task

- New multi-scene video: sections 1 to 11 in order.
- Revision or repair of an existing cut: section 7 audit first, then 8 repair, then recheck both joints and redeliver by section 11. Reuse the existing plan, locks, and defect log when they exist.
- Single clip: sections 1, 2, 4, 6, 7, 10, 11, scaled down. Still lock style, subject, and ending frame.
- Review only: section 7, report defects by stage with frame evidence, fix nothing unless asked.
- Exact counts, exact text, or beat-synced motion: do not trust a generator. Render programmatically or composite those elements, and use generation only for what it can hold.

## Core rule

A video is not a pile of good clips. It is one continuous piece that a viewer watches in motion. Every stage must agree with every other stage on who the characters are, how big they are, where they are, what objects exist, what has been damaged, who is looking at whom, and what just happened. If a viewer can spot a defect in one viewing, the cut is not done, however good individual frames look.

## 1. Intake before generation

Write down, in the project folder, before generating anything:

- The story in beats, in order, with the ending known.
- What the viewer must understand without dialogue.
- Duration target and how the time is allocated per beat. Extra time means new action or new beats, never loops, slow motion filler, repeated footage, or held frames.
- Style lock in concrete terms: medium, shading, line, lighting, camera language, what the style is not.
- Music and sound design per world or mood, including exact cue points such as a beep, a door, or a hard music cut. Plan the stems here too: music per world, effects, cue sounds, and ambience as separate tracks in the project folder, never baked into one mix. Start the scene sound map here and finish it from the stage plan in section 5 before generating effects. Section 9 defines its fields.
- Hard constraints from the user, quoted, and standing rules that apply.

## 2. Reference lock

When real people, pets, places, or products appear, collect reference photos first and extract a written design lock from them. Do not rely on a generic description when photos exist.

For each character record:

- Face shape, eyes and eye color, nose, ears, markings, fur or hair, build, and distinguishing details.
- Clothing or accessories that are part of the character, and clothing that must never appear.
- Relative scale against every other character and against furniture, doors, and props. State it in plain comparisons a generator can hold, such as head height against a couch arm, body length against the other character, or paw size against a bowl.
- A measured scale chart built from the reference photos, with all characters at the same depth, stating shoulder height, head height, and body length against each other and against furniture and props. A written relative scale lock alone is not enough.
- Camera rules that protect scale. Ban foreground hero framing and low close angles that inflate one character. Default to wide and medium-wide shots. Enemies and set pieces may be huge, the hero never grows to meet them.
- States the character can be in, such as normal versus transformed, and exactly when each state is allowed. A costume, form, or effect that belongs to one world, dream, or imagination must never leak into another. Record the ordinary reality form of every fantasy enemy, object, and effect too, so the return transition has a target: the snake goes back to the ordinary object it came from, aura and effects vanish, and clones collapse to exactly one hero.

Build a character sheet image from the references and check it against the photos before any video work. A wrong adjective in the sheet propagates to every clip.

## 3. Geography and object ledger

Draw or describe one locked map of the location before generating:

- Room layout, camera-safe angles, doors, windows, and where each major object lives.
- One instance of each fixture. One sink has one faucet in one place. Objects do not multiply, move between rooms, or appear from nowhere.
- Props that matter to the story, their exact form, and their home position. A robot vacuum is a round disc with a dock, not an upright vacuum, if that is what the story says.
- Prop function and reaction beats are correctness. A story-critical prop must work the way the real object works, with its exact sound, and the character reaction to that sound is a story beat. A feeder with its bowl attached in front pours kibble from its chute into that front bowl, never a separate bowl, the kibble rattle is audible, and the character drops what they are doing on hearing it. The same class covers one faucet only, a round robot vacuum never upright, and a number shown on the front touchscreen on speakerphone with nothing printed on the back.
- A damage and state ledger that accumulates across stages and never resets. Broken, spilled, torn, tilted, opened, emptied, and moved things stay that way, and the final wide shot must match the ledger.
- Text and screens: what text is allowed, where it appears, and on which surface. A phone number belongs on the front screen a character taps, never printed on the back of the phone. Check every readable surface for physical plausibility.

The room must never become a different room. If a stage needs a new angle, it must still be recognizably the same place with the same furniture, floor, walls, and light direction.

## 4. Eyelines and action geography

- A character fighting, talking to, chasing, or watching something must face it. Head, eyes, and body orientation point at the subject. Backs to the subject are allowed only as a brief dodge, turn, or reveal that immediately resolves.
- Establish who is where before action starts, and keep screen direction consistent across cuts. If a character moves left to right, the next shot does not reverse them without a visible turn.
- Action needs a readable chain: intention, action, contact or effect, reaction, new position. Poses, standoffs, and aftermath do not count as action.
- Opponents and obstacles act back. A fight where only one side does anything reads as posing.
- Fantasy, dream, memory, and reality versions of the same action should match pose and position at the cut when the joke or meaning depends on the contrast. The contrast is the joke and must read instantly: complete chaos on one side, one goofy ordinary character in the same pose and position on the other, bridged in motion and sound with no residue. If a viewer needs a second look to tell which world they are in, the transition fails.

## 5. Plan, then adversarial review of the plan

Write the stage plan before generating: each stage's beats, start frame, end frame, characters and states, location angle, objects and damage added, eyelines, music cue, and transition into the next stage.

Then attack the plan in separate adversarial passes, each pass hunting one class of failure:

- Continuity pass: scale drift, room changes, object multiplication, damage resets, costume or state leaks, clock or time errors.
- Character pass: face and body drift from references, wrong markings, wrong relative size, missing or extra characters.
- Action pass: facing away from the subject, unreadable choreography, no contact, no reaction, screen direction reversals.
- Story pass: beats out of order, unclear cause and effect, ending not set up, jokes that need dialogue to land.
- Sound pass: missing cue sounds, music in the wrong world, music level and musical quality per world, effects quality, dialogue or narration that was not asked for. Check the scene sound map against every stage second by second, so each chosen sound answers to a visible action and a material, not to a category. Count planned events, whooshes, and bangs in the map and cap hero impacts to true story moments before generating anything. Section 9 defines the map, the density gate, the musical quality pass, and the effects quality pass.
- Motion pass: anticipation, follow-through, chained action with strike, block, and counter, camera movement such as whip pans, push-ins, and parallax, impact frames, afterimages, speed variation, and varied angles. Static profile staging that makes eyelines readable but kills movement fails this pass. Painterly morphing and still-image zoompan inserts fail it too.
- Set piece pass: each fight or set piece has at least three brainstormed concepts before choosing, and the chosen set differs by mechanics, rhythm, camera, and silhouette, each with its own win condition and its own reality or reaction joke. If two set pieces could swap opponents without changing the choreography, one gets redesigned.
- Transition pass: abruptness is a dial. Hard cuts serve one sudden story shift. Every other transition needs a motion and sound bridge, such as a wipe made of scene material, a whip pan, a matched pose and position, a brief video crossfade, and a brief music crossfade with a reverb tail. Contrast between worlds stays readable through pose matching while the bridge removes the jolt. Give every world transition a timestamp in the plan, center the audio crossfade on the visual transition with overlap and reverb tail, and name the verification for that joint in section 9. Run a residue audit in both directions for every transition: fantasy elements must not leak into reality, so enemies return to ordinary object form, effects, aura, costume, and clones vanish, and no half-morphed frames linger during the bridge; reality elements must not leak into fantasy either. Character count is a named transition gate: exactly one hero in reality, clones only when clearly intentional inside fantasy or a named dash, and extra duplicates anywhere fail. State the chaos to goofy contrast as a readability test in the plan: complete chaos on one side, one goofy ordinary character in the same pose and position on the other.
- Physical plausibility pass: screens, text, hands and paws, doors, gravity, liquids, and how objects actually work, including prop function and the reaction beat each story-critical prop triggers.

Fix the plan after each pass. Do not generate while a known plan defect is unresolved. Record what each pass found and changed.

## 6. Generate one stage at a time

- Anchor every stage to the master keyframe, character sheet, or the previous stage's actual final frame. Text-only continuation drifts.
- Describe only what changes in this stage. Restate the locks that stage could break: scale, costume state, room, object positions, eyelines.
- Keep stages short enough to review. A stage that cannot be checked cannot be trusted.
- After each stage, extract frames across its duration and review them before generating the next stage. Check the start frame against the previous stage's end frame, and the end frame against the next stage's planned start.

## 7. Review like a viewer, then like an auditor

Watch or sample the stitched cut in motion at the size the viewer will use. Review motion in motion, not from stills alone, and sample frame differences only as supporting evidence, never as the verdict. Compare every revision in motion against the best earlier cut, which is the floor for motion, timing, humor, details, and soundtrack energy. Then audit with frame sheets:

- Every character's face, body, markings, and relative size in every stage. Check head height, shoulder height, and body length against furniture and props in every stage frame sheet, and flag any foreground framing that inflates one character. Audit character identity and style in the final segment specifically against the reference lock, because endings often drift into a different character or a different style. One drifted segment means sweeping the whole cut for identity and style drift, not fixing only the flagged frames.
- Motion quality per stage: anticipation, follow-through, chained action, camera movement, impact, and speed variation. Static staging and still-image inserts fail even when every still is correct.
- Set piece sameness across the cut: mechanics, rhythm, camera, and silhouette differ per set piece, or one gets redesigned.
- Every room angle against the geography map. Flag any frame that could be a different room.
- Every fixture and prop count. Flag duplicates, disappearances, and wrong forms.
- Eyelines in every action frame. Flag any frame where a character faces away from what they are fighting, chasing, or watching without a story reason.
- Costume and state ledger per stage.
- Damage ledger against the final wide shot.
- Clocks, text, screens, and numbers for correctness and physical placement.
- Audio cues at their exact story moments, music world and level per scene, the one sudden story shift landing abruptly, and every other transition bridged in motion and sound. Check every world transition joint for delay or gap by waveform or loudness sampling around its timestamp plus listening, and check effects land on the visible action. Audit the effects stem effect by effect with timestamps against the scene sound map: heard with eyes closed, each effect must identify its visible cause and its material, repeated identical hits across different targets fail, each effect is audible under the score without shouting over it, and each is kept, replaced, or removed with a reason recorded. Synced nonsense still fails. Count total events, whooshes, and bangs in the finished stem and check the pattern, not only each effect alone: repeated whoosh and bang stacks fail even when every row of the map was followed. Measure every story-critical cue against the music bed at its timestamp and report the margin, with each part of the cue timed, such as beeps, pour, settle, and first crunch.
- Joints between stages: position, pose, screen direction, light, and music.
- Every world transition with its timestamp and frame sheets on both sides of the bridge: residue audit in both directions, enemies back in ordinary object form in reality, effects, aura, costume, and clones gone, no half-morphed frames lingering, and character count exact, one hero in reality and duplicates anywhere failing. Sweep the whole cut for count and residue, not only the flagged moment, because one leaked snake or extra cat means the class is broken everywhere it can occur.

A defect anyone can spot in one viewing outranks a defect only a frame audit finds. Fix the obvious first, and never deliver a cut with a known obvious defect described as minor.

## 8. Repair

- Regenerate only the broken stage, from its anchor, with the defect named in the prompt as a positive instruction for what must be true. A drifted ending segment is regenerated from the anchor plus the character references, never patched with color or crop, and the whole cut is swept for the same identity and style drift before redelivery.
- Recheck both joints after any repair. A fix that breaks a neighboring stage is a regression.
- Keep only what a repair actually improved and restore the best earlier cut's motion, timing, humor, details, and soundtrack energy with the defect fixes on top. Never ship a revision that is more correct and less alive.
- When the animation is approved and only the sound fails, replace only the music and mix. Copy the video stream unchanged, never re-encode or regenerate it, and verify the picture is untouched by video stream hash or frame comparison before delivery. Rebuild the mix from the separate stems so effects, cue sounds, and ambience survive. An audio-only repair must never have to choose between a new score and the effects layer. If the stems were baked and effects were lost, say so plainly and rebuild the effects layer as its own track before delivery.
- If the generator repeatedly fails one class of shot, redesign that beat into a shot the generator can hold, and say so. Do not stitch over a known break.
- Keep a defect and repair log in the project folder so later sessions do not reintroduce fixed problems.

## 9. Music and sound

- Give each world, mood, or character a distinct musical identity. Cut hard only for the one sudden story shift. Bridge other world changes with a brief music crossfade and reverb tail, and land world cuts on downbeats where the contrast allows.
- Music level is a measured delivery gate. Report integrated loudness and true peak on the final file. The driving score sits clearly above effects, the quieter world sits clearly below it, and nothing clips. Music hits synchronize with action, and story cue sounds cut or duck the score on purpose.
- Musical quality is a separate pass beside the level gate, and loudness is not quality. A cut measured minus 16.01 LUFS integrated and minus 0.38 dBTP true peak and the soundtrack was still terrible, while the animation was approved as great and top notch. Passing loudness never passes the score.
- Brainstorm at least three score directions before choosing, generate or sketch candidates for each, and listen to the candidates against the picture. Judge by listening criteria named in advance: a memorable motif a listener can hum back, harmony that moves with intent, rhythm that drives the action instead of marking time, instrumentation that sounds like real instruments in the named tradition, dynamics that rise and fall with the stakes, and hits that land on impacts and jokes.
- Reject generic loops, cheap synth imitation of real instruments, random notes with no motif, and flat walls of sound at one intensity. Any of those fails the musical quality pass however clean the mix measures.
- Require structure per set piece: intensity rises across the piece, a returning motif ties the score together, the climax is punctuated, and impacts and jokes get musical punctuation. A score with no arc under a rising fight fails.
- The quieter world gets a simple memorable melody, not noodling. Sparse means clear, a short tune with space around it, never aimless notes filling silence.
- Name instruments and energy, not just genre. For Japanese anime battle music, specify taiko drums, shamisen, shakuhachi, koto, choir, and electric guitar as appropriate, and generate an original score in that spirit rather than using a copyrighted track.
- Story-critical sounds are cues, not decoration: feeder beeps, doors, phones, alarms, and impacts must be audible, correctly timed, and paired with the visual shift they trigger.
- Keep audio stems separate from the start: music per world, effects, cue sounds, and ambience as separate tracks in the project folder. Baking music into a single mix forces a later soundtrack replacement to lose meows, purring, phone sounds, and ambience. With stems kept separate, any world score can be replaced and remixed while the effects layer stays intact.
- Transition synchronization is measured, not assumed. Every world transition gets a timestamp. Center the audio crossfade on the visual transition with overlap and a reverb tail, then verify the joint by waveform or loudness sampling around that timestamp plus listening. A delay or gap at a joint is a defect with a cause to diagnose: late crossfade, a segment ending early, silence between segments, or a cue landing after the picture. Fix the cause and re-measure the joint, never just nudge by ear.
- Effects are a designed synced layer, not decoration added at the end. Each effect lands on the visible action it belongs to, ducked under the score but audible. An effect that cannot be synced confidently is left out and named on delivery rather than placed late.
- Effects design starts from scene analysis, not a category list. Before generating any effect, write the scene sound map second by second. Each row records timestamp, world, characters, objects, visible action, material struck or moved, chosen sound, its layers, relative level, and why it belongs. The map is a required artifact in the project folder. An effect with no map row does not get generated, and a visible action with no row is a deliberate silence, named as such.
- Research reference sound design before choosing sounds, and take principles only, never copyrighted audio. Study how the named tradition builds a hit: layering a transient, a body, and a tail, silence or a dip before impact, charge and release on powered moves, and dry small reality sounds against scaled fantasy sounds. Anime fight scenes such as Naruto are inspiration for those principles, the whoosh into a layered impact, the held breath before a strike lands, the contrast between a quiet room and an enormous fantasy hit. Generate or compose every sound from those principles.
- Hits vary by target material. A strike landing on body, vine, cardboard, cushion, floor, and wall each sounds different, and the map names the material so the variation is designed, not accidental. Hand to hand fighting needs many distinct punching and blocking sounds, varied by target, force, and angle, never one repeated thud pasted across the fight.
- The level target is audible, not loud. Effects sit under the score and remain clearly identifiable, with brief ducking of the score on major impacts so the hit reads. An effect buried under the music fails, and an effect that shouts over the score fails too.
- Effects need the same quality pass as music, and sync alone never passes an effect. Synthesized Foley synced to beats can still be nonsense. Every effect passes the eyes-closed test: heard alone, it identifies its visible cause, so a viewer can name what happened from the sound itself.
- Default to removing. Keep sparse unmistakable story sounds such as feeder beeps, kibble rattle, meow, purring, phone, and faucet, plus a few clear action sounds where the picture demands them. Dense generic hits, boings, chomps, and sighs fail the pass. Fewer correct effects beat a dense layer of nonsense, the same default-to-less pattern as music.
- Density and repetition are their own gate, separate from the map and the eyes-closed test. A scene sound map with 153 events still failed because hero whoosh and bang stacks repeated into a nonsense pattern the viewer could predict. Count events, whooshes, and bangs in the map and again in the finished stem. Cap hero impacts to true story moments. A whoosh belongs only on a visible dash. Most exchanges get soft varied contact under the score, no identical effect repeats, and silence and music carry fast action instead of an effect on every move.
- Story-critical cue audibility is measured against the music bed, not claimed. Sample the cue and the bed at the cue timestamp, report the margin in decibels, and time each part of the cue. Evidence: a kibble pour the viewer could not hear was raised until it measured about 47 dB above the bed, with beeps, pour, settle, and first crunch timestamps reported. A cue that only measures well in its own stem and disappears under the score fails.
- Audit the effects stem with timestamps before delivery. Mark each effect keep, replace, or remove with a reason, and report the kept list on delivery.
- Verify the final audio by listening, against the musical quality criteria above and not only the level measurements, and by transcription where speech exists. No narration or dialogue unless the user asked for it.

## 10. Make it interesting

- Open on the strongest readable image or question in the first seconds. Setup that only explains is cut or shown in action.
- Every beat changes something: position, knowledge, stakes, mood, or who is winning. A beat that changes nothing is filler.
- Vary shot size and angle on purpose, wide to establish, close for reaction, and return wide so the viewer re-reads the geography and the damage ledger.
- Contrast carries interest: quiet against loud, still against fast, reality against imagination, with one hard cut where the sudden shift is the joke or the point and bridged transitions elsewhere. Fight to no-fight transitions land the joke by contrast alone: complete chaos, then one goofy ordinary character in the same pose and position, no enemy, effect, costume, or clone residue left behind to blur which world the viewer is in.
- Brainstorm at least three concepts for each fight or set piece before choosing, then run the sameness test on mechanics, rhythm, camera, and silhouette. A set piece that could swap opponents with another without changing choreography gets redesigned. Name any reused footage plainly on delivery.
- End on a payoff the opening set up, then stop. No trailing loops or repeated final beats to fill duration.

## 11. Delivery

- Normalize to the delivery format the viewer needs, probe the exact file being sent for size, codec, pixel format, audio, faststart, duration, integrated loudness, and true peak, and use a new filename for every re-encode so a cached broken copy is never served.
- Report exact duration and what was verified, including loudness, true peak, the kept effects list from the effects audit, the event, whoosh, and bang counts, and each story-critical cue margin against the music bed with its part timestamps. Name missing beats, reused footage, and known defects plainly. Never present a partial or defective cut as complete.
- Cleanup after approval only. List old stage clips and superseded cuts with sizes first, delete only on approval after the new cut is delivered and verified, keep the previous final until the new cut is approved, and verify deletions are gone. On final approval, delete all other video copies and keep only the approved final and its soundtrack, with stems and project evidence kept per the next rule.
- Keep the plan, references, stage map, scene sound map, frame sheets, defect log, assembly script, and separate audio stems together in the project folder so the next revision starts from evidence, not memory, and a later soundtrack replacement never costs the effects.
