# Audio Architecture, Musical Quality, and Scene Sound Design

## Contents

- [Separate Stems and Transition Sync](#separate-stems-and-transition-sync)
- [Musical Quality Pass vs Loudness Gate](#musical-quality-pass-vs-loudness-gate)
- [Scene Sound Map and Layered Foley Principles](#scene-sound-map-and-layered-foley-principles)
- [Eyes-Closed Test, Density Gate, and Measured Cue Margins](#eyes-closed-test-density-gate-and-measured-cue-margins)

## Separate Stems and Transition Sync

- **Separate stems from beat 0:** Store music per world (`music_world_a.wav`, `music_world_b.wav`), sound effects (`sfx.wav`), story-critical cues (`cues.wav`), and room ambience (`ambience.wav`) as separate uncompressed stems in the project folder—never baked into one unseparated mix.
  - *Why this is non-negotiable:* Baking music and effects together forces a later soundtrack swap to erase meows, purring, feeder beeps, phone rings, and room ambience. With separate stems, any world score swaps cleanly via `-c:v copy` (`references/templates-and-ffmpeg.md`) while `100%` of approved effects survive. If an inherited cut baked its stems and lost effects, state that loss plainly and rebuild the effects stem before delivery.
- **Measured world-transition audio sync:** Assign every world transition an exact plan timestamp.
  - Reserve `1` hard cut solely for the single sudden story shift / punchline.
  - Bridge all other world transitions on musical downbeats with a brief centered audio crossfade and reverb tail overlapping the visual motion bridge.
  - Verify every transition joint by **waveform/loudness sampling around the timestamp plus listening**—diagnose and fix root causes of any gap or lag (late crossfade, clipped tail, inter-clip silence, or late cue) rather than nudging blindly by ear.

## Musical Quality Pass vs Loudness Gate

- **Measured level gate:** Probe and report integrated loudness (`LUFS`) and true peak (`dBTP`) on the delivered file. The driving action score sits clearly above effects, the quieter reality world sits clearly below it, `0` samples clip, and story cues duck or cut the score deliberately.
- **Loudness is NOT musical quality (calibration proof):** In a real production cut whose animation was approved as top-notch, the mix measured an ideal **`-16.01 LUFS` integrated and `-0.38 dBTP` true peak** while the soundtrack itself sounded terrible. Passing `LUFS`/`dBTP` never passes a score.
- **Mandatory 3-direction musical listening pass:**
  1. Brainstorm `>= 3` distinct score directions and sketch/generate candidates before choosing.
  2. Audition candidates **against the moving picture** for: a hummable motif, purposeful harmonic movement, driving rhythm, authentic instrument timbre, rising dynamic arc across each set piece with punctuated climaxes/impacts/jokes, and a clear simple melody with breathing room (never aimless note noodling) in quiet reality scenes.
  3. **Hard musical rejections:** Reject generic stock loops, cheap synth imitations of acoustic instruments, random motif-less notes, and flat single-intensity walls of sound.
- **Concrete instrumentation (never bare genre labels):** Specify exact instruments and energy curves, and generate original scores (never copyrighted tracks). For high-intensity anime/action battle scenes, **electric guitar and driving bass** carry fight intensity alongside tradition-specific instruments (such as taiko drums, shamisen, shakuhachi, koto, and choir).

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
