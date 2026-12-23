# Continuity, Choreography, Chained Generation, and Repair

## Contents

- [Intake and Reference Scale Lock](#intake-and-reference-scale-lock)
- [Geography, Prop Function, and Damage Ledger](#geography-prop-function-and-damage-ledger)
- [Eyelines, Action Clarity, and Prompt Vocabulary](#eyelines-action-clarity-and-prompt-vocabulary)
- [Nine-Pass Adversarial Plan Review](#nine-pass-adversarial-plan-review)
- [Chained Stage Generation and Refusal-Wave Ledger](#chained-stage-generation-and-refusal-wave-ledger)
- [Viewer Audit, Repair, and Subagent Delegation](#viewer-audit-repair-and-subagent-delegation)

## Intake and Reference Scale Lock

Write in the project folder before generating any image or clip:
1. **Ordered story beats with known ending:** State what must read visually without dialogue, the target duration, and per-beat time allocation. Extra duration requires new beats or action—never loops, slow-motion filler, repeated footage, or held frames.
2. **Concrete style lock:** Define medium, shading, linework, lighting, camera language, and what the style is *not*. When video generators morph realistic human faces across motion frames, lock a consistent **flat-2D cartoon / illustrated redraw** from reference photos so identity holds cleanly in motion.
3. **Stem & sound plan:** Define music per world/mood, exact cue points, separate stem files, and initial Scene Sound Map rows (`references/audio-and-stems.md`), plus verbatim user constraints.
4. **Photo-measured character & scale lock:** When real people, pets, places, or products appear, extract locks directly from reference photos:
   - Face shape, eyes/eye color, nose, ears, markings, fur/hair, build (calibrate builds in exact roster terms: e.g., heavy vs. compact/stocky), allowed clothing/accessories, and banned items.
   - **Measured scale chart & frame-height budget:** Measure shoulder height, head height, and body length at equal depth against every other character and against furniture/props, and lock a **numeric frame-height percentage budget per character** for wide vs. action/close shots so close-ups never inflate a small character.
   - **Quadruped & posture lock:** For four-legged characters, state explicit **quadruped stance wording** in every action prompt so generators never drift into brief biped human/ninja stances.
   - **Scale-protecting camera rules:** Default to wide and medium-wide shots. Ban foreground hero framing and low close angles that inflate one character; opponents and set pieces may be huge, while the hero never grows to meet them.
   - **World-state, accessory & return-target lock:** List allowed states (normal vs. transformed), exact accessories (e.g., bow vs. collar, audited specifically in ending/resting poses so accessories never thin or morph), and the exact ordinary reality counterpart of every fantasy enemy, prop, and effect (`0` dual-world object leaks such as an ordinary object appearing beside its fantasy creature counterpart; clones collapse to `1` hero, and clone dashes pass a **clone-count & poof readability test** — a single blur streak is not multiple clones poofing).
   - **Empty-frame ban at transitions:** Ban dead `~1s` empty prop/room frames at transition joints.
   - Generate and verify one **master keyframe / character sheet** showing the cast in the actual location against reference photos before generating any video.

## Geography, Prop Function, and Damage Ledger

Lock one spatial map of the location before generating:
- **Consistent room & fixture count:** Lock room layout, camera-safe angles, doors, windows, floor, walls, lighting direction, and `1` instance per fixture (`1` sink has `1` faucet in `1` place; objects never multiply or teleport).
- **Physical prop function & reaction beats:** Story-critical props must match their real physical form, operate like the real object, and emit the exact sound that triggers the character's reaction beat:
  - *Calibration examples:* An automatic pet feeder with an attached front bowl pours kibble from its chute into that front bowl (never a separate detached bowl), the kibble rattle is audible, and the character drops everything upon hearing it; a robot vacuum is a round disc with a dock (never an upright vacuum); a phone number appears on the front touchscreen on speakerphone (never printed on the back casing).
- **Cumulative damage & state ledger:** Broken, spilled, torn, tilted, opened, emptied, and moved items persist across all later stages and match the final wide shot.
- **Exact counts & text limit:** Treat exact repeated part counts (tails, limbs, clones) and exact text/beat-sync as known generator limits—verify counts on every frame, composite/render programmatically when exactness is required, and never claim a count the frames do not show.

## Eyelines, Action Clarity, and Prompt Vocabulary

- **Choreography prompt vocabulary (ban violence words):** Describe action to generators strictly as stylized cartoon/anime choreography and spectacle (`martial-arts choreography`, `acrobatic exchanges`, `dramatic rivalry`, `impact frames`, `speed lines`, `stronger impacts`, `longer exchanges`, `darker grade`). **Never** use violence or harm vocabulary (`beating`, `brutality`, `injury`, `killing`, `helpless`, `overpowering`) in any prompt, regardless of how the brief phrases intensity—harm words misdescribe cartoon action and trigger generator refusal waves.
- **Eyelines & screen direction:** Characters fighting, chasing, talking to, or watching a subject must orient head, eyes, and body toward it (brief dodges/turns resolve immediately). Preserve left-to-right screen direction across cuts unless a visible turn occurs.
- **Real two-sided contest & no weaker-neighbor substitution:** Follow `intention -> action -> contact/effect -> reaction -> new position`. Both sides must act and land visible effects with shifting advantage (a side that only watches or retreats against the brief fails). Schedule explicit stages for named action types and **never accept a weaker neighbor** (*a dive is not flight; a single hit is not a sustained exchange; poses, standoffs, and aftermath are not action*).
- **Instant world-contrast pose matching:** Match pose and screen position across fantasy-to-reality cuts so contrast lands in `1` frame: complete chaos on one side, `1` goofy ordinary character in the exact same pose on the other, with `0` leaked enemies, aura, costume, clones, or half-morphed bridge frames.

## Nine-Pass Adversarial Plan Review

Write the complete Stage & Damage Ledger (`references/templates-and-ffmpeg.md`), then attack and fix the plan across **9 separate adversarial passes** before generating clip 1:

| Pass | Failure Class Hunted Before Generation |
|---|---|
| 1. Continuity | Scale drift, room changes, fixture multiplication, damage resets, costume/state leaks, clock/time errors |
| 2. Character | Face/body/marking drift from reference photos, wrong build calibration, missing or extra characters |
| 3. Action | Facing away from target, one-sided posing, weaker-neighbor substitution, screen-direction reversals |
| 4. Story | Out-of-order beats, unclear cause/effect, unseeded ending, visual jokes requiring dialogue |
| 5. Motion | Missing anticipation/follow-through, static profile staging, painterly morphing, still-image zoom-pan inserts |
| 6. Set-piece variety | `>= 3` concepts brainstormed per fight; chosen set pieces must differ in mechanics, rhythm, camera, and silhouette (redesign if opponents could swap unchanged) |
| 7. Transitions & residue | `1` hard cut reserved for the sudden story shift; motion + sound bridges with timestamps elsewhere; bidirectional `0`-residue and exact character-count check |
| 8. Physical plausibility | Real prop mechanics (feeder chute, round robot vacuum, front touchscreen), hands/paws, gravity, liquids, reaction beats |
| 9. Sound & Scene Map | Second-by-second Scene Sound Map verified against visible actions/materials; event, whoosh, and bang counts capped |

## Chained Stage Generation and Refusal-Wave Ledger

1. **Image-anchored chaining:** Generate stage 1 from the accepted master keyframe; extract the last clear frame of each finished stage as the start image anchor for the next stage, describing **only what changes** while restating locks at risk. Keep one segment map on disk updated after every stage so interrupted runs resume cleanly.
2. **Multi-video anti-chapter-chopping rule:** Never present recycled clips as new. When asked for multiple separate videos, deliver separate works with distinct arcs and renders—**chopping one continuous cut into chapters and delivering them as separate videos is a recycling defect** (any shared footage must be named explicitly on delivery).
3. **Refusal-wave `do-not-repeat` ledger & budget stop:** Generators refuse action classes in session-wide waves (even designs that passed earlier).
   - Record every refused design in the project `do-not-repeat` ledger in enough detail that future sessions recognize it; **never repeat a refused design** (even reworded, renamed, or via another subagent).
   - When multiple distinct designs in one class hit a refusal wave, **stop immediately**: preserve budget, deliver verified stages honestly, name generator state (not design quality) as the blocker, and stage the retry from the last verified end frame.

## Viewer Audit, Repair, and Subagent Delegation

1. **Watch in motion + `2s, 5s, 8s` 3-question action clarity test:** Watch the stitched cut at viewing size side by side against the best earlier cut. Sample every `8-10s` stage at multiple timestamps (e.g., `2s`, `5s`, `8s`) plus start/end joints. On every action sample, a viewer must immediately answer **3 questions**: *(a) who acted, (b) who blocked, dodged, or took it, and (c) what it cost*. Redesign any stage that fails in motion even if individual stills look pretty.
2. **Specific ending-drift & whole-cut sweep:** Audit final-segment character identity and art style directly against reference photos; `1` drifted segment or `1` leaked world-transition clone/object triggers a sweep across the entire cut.
3. **Targeted positive repair & `-c:v copy` audio safety:** Regenerate only broken stages from their image anchor (+ character references for ending drift; never patch identity drift with color/crop), rechecking both neighboring joints. When animation is approved and only audio needs repair, copy the video stream untouched (`-c:v copy`, verified by stream hash) and remix from separate stems (`references/templates-and-ffmpeg.md`).
4. **Interestingness & pacing check:** Open on the strongest readable image/question in the first seconds (cut pure-explanation setup); ensure every beat changes position, knowledge, stakes, mood, or advantage; vary shot sizes deliberately (wide to establish, close for reaction, return wide to re-read geography and damage); and stop cleanly on the opening payoff with `0` trailing loops.
5. **Cold-subagent delegation & same-turn doc propagation:** Pass long-build subagents a self-contained brief (governing doc paths, locked roster/scale chart, budget, `do-not-repeat` ledger, and duty to self-report defects). Propagate mid-build user corrections to the running agent **and** into every governing document on disk in the **same turn** (verified by search). Independently `ffprobe` and motion-sample (`2s, 5s, 8s`) every subagent deliverable before reporting to the user.
