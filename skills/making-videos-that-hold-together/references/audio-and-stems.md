# Audio Architecture, Musical Quality, and Scene Sound Design

## Contents

- [Separate Stems and Transition Sync](#separate-stems-and-transition-sync)
- [Scene-Relevant Soundtrack and Musical Quality](#scene-relevant-soundtrack-and-musical-quality)
- [Scene Sound Map and Physical-Cause Sound Realism](#scene-sound-map-and-physical-cause-sound-realism)
- [Eyes-Closed Test, Density Gate, and Measured Cue Margins](#eyes-closed-test-density-gate-and-measured-cue-margins)

## Separate Stems and Transition Sync

- **Separate stems from beat 0:** Store music per world (`music_world_a.wav`, `music_world_b.wav`), sound effects (`sfx.wav`), story-critical cues (`cues.wav`), and room ambience (`ambience.wav`) as separate uncompressed stems in the project folder—never baked into one unseparated mix.
  - *Why this is non-negotiable:* Baking music and effects together forces a later soundtrack swap to erase meows, purring, feeder beeps, phone rings, and room ambience. With separate stems, any world score swaps cleanly via `-c:v copy` (`references/templates-and-ffmpeg.md`) while `100%` of approved effects survive. If an inherited cut baked its stems and lost effects, state that loss plainly and rebuild the effects stem before delivery.
- **Measured world-transition audio sync:** Assign every world transition an exact plan timestamp.
  - Reserve `1` hard cut solely for the single sudden story shift / punchline.
  - Bridge all other world transitions on musical downbeats with a brief centered audio crossfade and reverb tail overlapping the visual motion bridge.
  - Verify every transition joint by **waveform/loudness sampling around the timestamp plus listening**—diagnose and fix root causes of any gap or lag (late crossfade, clipped tail, inter-clip silence, or late cue) rather than nudging blindly by ear.

## Scene-Relevant Soundtrack and Musical Quality

Music is storytelling, not background filler. **Scene fit and genuine musical quality always come BEFORE loudness or technical mixing:**

1. **Write a beat-by-beat Scene Music Map before generating any track:** For every scene/beat, lock four answers:
   - **Emotional & narrative mood:** What should the viewer *feel* here (cozy domestic calm, escalating mythic tension, deadpan visual comedy, triumphant payoff)?
   - **Relevant musical world & concrete instrumentation:** Pick music that genuinely belongs to that world—never bare genre labels or mismatched stock tracks (e.g., for high-intensity anime/action fights, **electric guitar and driving bass** carry fight intensity alongside tradition-specific instruments like taiko drums, shamisen, shakuhachi, koto, and choir; for a quiet ordinary room, a clean, simple, memorable acoustic/plucked melody with breathing room—never epic orchestra over a mundane moment or aimless noodling).
   - **Visual beat reaction (arc & phrasing):** Music must react to what happens on screen—build tension into the setup, dip/hold breath before a major impact, hit on climaxes and visual jokes, shift cleanly at world cuts, and resolve on the ending payoff (never one flat loop pasted unchanged across shifting beats).
   - **Real-track craft:** Require a hummable returning motif that unifies the video, purposeful harmonic movement, driving groove, and authentic instrument timbre. Generate original scores (never copyrighted tracks).
2. **Mandatory 3-direction brainstorm & picture-locked taste check:**
   - Brainstorm `>= 3` distinct soundtrack directions, audition candidates **against the moving picture**, and ask scene by scene: *"Does this music belong to this exact scene and make it more exciting, funnier, or more alive?"*
   - **Hard musical rejections:** Reject any track that feels disconnected from the on-screen world, generic stock loops, cheap synth imitations of real instruments, random motif-less notes, or flat single-intensity walls of sound.
3. **Technical level gate (checked AFTER musical relevance passes):** Probe integrated loudness (`LUFS`) and true peak (`dBTP`) so driving action sits clearly above effects, quieter worlds sit clearly below it, `0` samples clip, and cues duck the score cleanly. *Calibration proof:* A cut measured an ideal **`-16.01 LUFS` / `-0.38 dBTP`** while the soundtrack was still terrible—clean levels never excuse a boring or scene-mismatched track.

## Scene Sound Map and Physical-Cause Sound Realism

- **Real physical-object sound realism (Hard Gate):** Every sound effect must be chosen strictly from **what is visibly happening on screen at that exact millisecond** — the specific **object, material, physical action, and camera distance** — and must sound like what that real physical object would actually make.
  - **Ban generic whoosh/bang libraries pasted over action:** Never paste stock whooshes, generic thuds, or retro arcade/Atari beeps over movement.
  - **Mandatory picture-locked listen check before delivery:** Watch the cut with audio and audit **effect by effect against the moving picture**, writing down the exact visible physical cause for every kept sound. Remove any sound that lacks a visible cause or does not sound like the real on-screen object.
- **Written Scene Sound Map before generating any SFX:** Complete the second-by-second Scene Sound Map (`references/templates-and-ffmpeg.md`) recording `timestamp`, `world`, `characters`, `objects`, `visible action`, `material struck/moved`, `camera distance`, `chosen sound`, `layers`, `relative level`, and `rationale`.
  - Any sound without a map row is **not generated**; any visible action without a map row is a **deliberate silence**.
  - **Programmatic stem ducking:** Music generators do not reliably honor timed cut-to-silence instructions—always automate score ducking/cuts programmatically on the separate music stem in `ffmpeg` around story-critical cues.
- **Layered, material-varied hits—never Atari:** Study reference sound-design principles only (brief pre-impact dip, `transient + body + tail` impact, charge-and-release on powered moves, dry small room Foley vs scaled fantasy hits; never copyrighted audio). Vary strikes across body, vine, wood, cardboard, cushion, fabric, floor, and wall by material, force, and distance.

## Eyes-Closed Test, Density Gate, and Measured Cue Margins

1. **Eyes-closed test & sparse default:** Audition the effects stem solo with eyes closed, timestamp by timestamp:
   - Every sound must let a listener name its **visible physical cause and material** from the audio alone; synced Foley nonsense still fails.
   - **Default to removing:** Keep sparse, unmistakable story sounds (feeder beeps, kibble rattle, meow, purring, phone, faucet) plus essential action impacts; strip dense generic hits, cartoon boings, chomps, and sighs. Log `keep`, `replace`, or `remove` with a written reason for every candidate effect.
2. **Density & repetition gate (`153`-event calibration proof):** A complete, row-verified Scene Sound Map with **`153` mapped events** still failed in viewing because repeated hero `whoosh + bang` stacks formed a predictable mechanical pattern!
   - Count **total SFX events, total whooshes, and total bangs** both in the planned map and in the finished `sfx.wav` stem.
   - Cap hero heavy bangs strictly to true story turning points; place whooshes **only** on visible dashes; use soft varied contact or let music and silence carry rapid exchanges; allow **`0` identical back-to-back repeated hit samples**.
3. **Measured story-cue audibility (`~47 dB` calibration proof):** Never claim a story cue is audible from its solo stem alone.
   - Sample RMS/peak level of the cue stem against the active music bed at the exact cue timestamp (ducking/cutting the bed deliberately) and report the **measured dB margin** plus **sub-event timestamps**.
   - *Calibration proof:* An inaudible kibble-pour story cue had to be raised and the bed ducked until the cue measured **`~47 dB` above the music bed** at its window, reporting exact sub-event timestamps for `feeder beeps -> kibble pour -> bowl settle -> first crunch` paired with the hero's head-turn reaction.
4. **Speech & dialogue gate:** Transcribe final mixed audio whenever vocalizations exist to verify **`0` unrequested narration, speech, or gibberish dialogue**.
