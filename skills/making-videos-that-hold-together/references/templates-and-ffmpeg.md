# Copy-Paste Ledgers, Scene Sound Map, and FFmpeg Recipes

## Contents

- [Stage, Anchor, and Cumulative Damage Ledger](#stage-anchor-and-cumulative-damage-ledger)
- [Second-by-Second Scene Sound Map Template](#second-by-second-scene-sound-map-template)
- [Canonical FFmpeg Delivery, Stem Remix, and Probe Commands](#canonical-ffmpeg-delivery-stem-remix-and-probe-commands)
- [Delivery Report and Post-Approval Cleanup Protocol](#delivery-report-and-post-approval-cleanup-protocol)

## Stage, Anchor, and Cumulative Damage Ledger

Save as `stage-ledger.md` in the project directory and update after every generated or refused stage:

```markdown
# Stage & Damage Ledger — <project-slug>

## Do-Not-Repeat Refusal Ledger
| Attempt Timestamp | Stage | Refused Prompt / Choreography Class | Generator State / Blocker Note |
|---|---|---|---|
| 2026-12-22T10:00Z | S03 | <exact framing refused> | Refusal wave on <class>; do not reword or retry in this session |

## Chained Stage Map
| Stage | Time (s) | Start Anchor File | End Frame File | Cast & World State | Angle & Eyeline Target | Cumulative Props / Damage Inherited + Added | `2s/5s/8s` Clarity Pass |
|---|---|---|---|---|---|---|---|
| S01 | 0.0-8.0 | `master-keyframe.png` | `s01-end.png` | Hero (normal, `1` count) | Wide; faces feeder | Room intact; feeder closed | PASS (`who/took/cost`) |
| S02 | 8.0-16.0 | `s01-end.png` | `s02-end.png` | Hero + Rival (fantasy) | Medium-wide; L->R | Cushion knocked left (persists S03-end) | PASS (`who/took/cost`) |
```

## Second-by-Second Scene Sound Map Template

Save as `scene-sound-map.md` **before** generating any sound effect (`planned totals` and `final stem totals` must both be filled):

```markdown
# Scene Sound Map — <project-slug>
- Planned counts: `events = __`, `whooshes = __`, `bangs = __`
- Final stem counts: `events = __`, `whooshes = __`, `bangs = __` (`0` identical consecutive hits)

| Timestamp (s) | World | Characters & Objects | Visible Action | Material Struck / Moved | Chosen Sound & Layers (`transient + body + tail`) | Rel. Level / Ducking | Eyes-Closed Audit (`KEEP`/`REPLACE`/`REMOVE` + Reason) |
|---|---|---|---|---|---|---|---|
| 04.20-05.85 | Reality | Hero, attached-bowl feeder | Chute opens, kibble pours, hero turns | Plastic chute + dry kibble on plastic bowl | 2 electronic beeps (`04.20s`), dry rattle pour (`04.55s`), settle (`05.40s`), crunch (`05.85s`) | Music cut/ducked; cue `+47 dB` over bed | `KEEP` — unmistakable cause & triggers turn |
| 08.10-09.40 | Fantasy | Hero vs Rival | Fast mid-air exchange | Cloth / light paw parries | Deliberate silence (carried by guitar/taiko score) | — | `KEEP` — prevents whoosh/bang fatigue |
```

## Canonical FFmpeg Delivery, Stem Remix, and Probe Commands

### 1. Delivery Normalization (`1280x720` Landscape or `720x1280` Vertical Phone)
Always output to a **new versioned filename** (`cut-v02.mp4`, never overwriting `cut-v01.mp4`) with `H.264 High`, `yuv420p`, `AAC stereo`, and `-movflags +faststart`:

```bash
# Landscape 16:9 (1280x720) — swap 1280:720 -> 720:1280 for 9:16 vertical phone deliverables
ffmpeg -y -i raw_stitched.mp4 \
  -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:black,setsar=1" \
  -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 18 -preset slow \
  -c:a aac -ac 2 -ar 48000 -b:a 192k \
  -movflags +faststart \
  deliverable_v01.mp4
```

### 2. Audio-Only Stem Remix (`-c:v copy` — Zero Picture Re-Encode)
When animation is approved and music/SFX are remixed from separate stems, copy the video stream untouched and verify video stream hash parity:

```bash
# Mix separate stems (music_world_a, music_world_b, sfx, cues, ambience) and copy approved picture stream bit-for-bit
ffmpeg -y -i approved_picture.mp4 \
  -i stems/music_master.wav -i stems/sfx.wav -i stems/cues.wav -i stems/ambience.wav \
  -filter_complex "[1:a][2:a][3:a][4:a]amix=inputs=4:duration=first:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11[aout]" \
  -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -ac 2 -ar 48000 -b:a 192k -movflags +faststart \
  deliverable_v02_audio_fix.mp4

# Verify untouched video stream hash (must match approved_picture.mp4 100%)
ffmpeg -loglevel error -i approved_picture.mp4 -map 0:v:0 -c copy -f md5 -
ffmpeg -loglevel error -i deliverable_v02_audio_fix.mp4 -map 0:v:0 -c copy -f md5 -
```

### 3. Mandatory `ffprobe`, Loudness (`ebur128`), and Motion Frame-Sheet Probes

```bash
# 1. Exact container, codec, profile, pix_fmt, dimensions, faststart, and duration probe
ffprobe -v error -show_format -show_streams -of json deliverable_v01.mp4

# 2. Integrated loudness (LUFS) and True Peak (dBTP) measurement
ffmpeg -nostats -i deliverable_v01.mp4 -filter_complex ebur128=peak=true -f null - 2>&1 | tail -n 18

# 3. Sample cue-vs-bed dB margin around a story-critical cue window (e.g., 4.2s to 6.0s)
ffmpeg -nostats -ss 4.2 -to 6.0 -i stems/cues.wav -af astats=metadata=1:reset=0 -f null - 2>&1 | grep -E "RMS level dB|Peak level dB"
ffmpeg -nostats -ss 4.2 -to 6.0 -i stems/music_ducked.wav -af astats=metadata=1:reset=0 -f null - 2>&1 | grep -E "RMS level dB|Peak level dB"

# 4. Extract 2s, 5s, 8s motion-clarity sample frames from an 8-10s stage clip
for t in 2 5 8; do ffmpeg -y -loglevel error -ss "$t" -i stage_02.mp4 -frames:v 1 "frames/s02_t${t}s.png"; done
```

## Delivery Report and Post-Approval Cleanup Protocol

Include every field below in the delivery message (never present a partial cut as complete):
- **File & format proof:** Exact filename, resolution (`1280x720` or `720x1280`), codec/profile (`H.264 High`, `yuv420p`), `AAC` stereo, `faststart` verified, exact duration (`s`).
- **Measured audio & musical proof:** Integrated `LUFS`, True Peak `dBTP`, score instruments & 3-candidate listening verdict, total `events / whooshes / bangs` counts, kept SFX table, and every story-critical cue's **measured dB margin over the music bed + sub-event timestamps**.
- **Continuity & reuse disclosure:** Any reused footage (must be `0%` for new-work claims and multi-video deliverables), refusal-wave stops, or known open defects.
- **Post-approval cleanup guard:** List superseded stage clips/cuts with exact byte sizes and wait for explicit user approval (`../feedback-and-governance/references/default-review-and-safety.md`). Keep the previous final until the new cut is approved; upon final approval, keep only the approved final video, final soundtrack, separate stems, plan, references, stage/sound maps, frame sheets, assembly script, and defect log.
