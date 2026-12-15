# Walkthrough Rule Evidence and Dated Cases

Open this file only when a numbered rule in `references/rules-opening.md, rules-middle.md` needs its precedent, measurement, or dated exception. Current behavior lives in `rules-opening.md, rules-middle.md` and the route reference it names. Cases below explain why a rule exists and are not current status claims.

## Load and synthesis evidence

- Item 6: 88,300 compact UTF-8 bytes passed for reduced GRPO args. 96,710 compact UTF-8 bytes failed for full AlphaZero args. The safe threshold sits between those measurements.
- Item 17: the old Nov 30 date gate passed when tokens reset on 2026-11-30 03:39 CET. It no longer blocks a quality redo.
- Item 41: kvTool measured 0.9 seconds per step on 2026-11-28, with a first tick at 400 ms and later ticks at 900 ms. It is a class C2 reference case that passes the 800 ms bar, not a universal minimum.
- Item 42: 72 kbps is not a valid MP3 bitrate and rounds to 64k. At 64k, encode overshoot kept decoded peaks around -0.8 dBTP in the SAC trials. The SAC 80k re-encode measured -16.92 LUFS, -1.94 dBTP, similarity 0.9628, and 39,205,485 bytes on 2026-11-28. On the GitHub API route, 39.2 MB was accepted and 42.4 MB was rejected.
- Item 60: the 60-minute split rule and 72-minute per-part bound are superseded by the 10-minute target and 12-minute hard cap. SAC shipped on 2026-11-28 before the split rule and stays grandfathered until Ramin calls for a split. Multi-Agent RL stays in two parts on one page under the old split. MuZero, RL Methods, and SAC finish under the old rule. Existing audio is not regenerated only to meet the chunk rule.
- Item 62: RL Alignment section 3 unit 26 was one 280-word table read and timed out nine times in 30 seconds on 2026-11-30. Splitting it into 148-word and 132-word units fixed the build. A 198-word prose unit worked. Those measurements support the 200-word flag line.
- Item 64: the Reward Models unit 93 splice repair added a net 0.32 seconds. Later tryIt ends shifted by the same amount, which is why the assertion must include each unit's start shift.
- Item 66: reusing shipped loudnorm values on repaired Reward Models audio measured -0.35 dBTP, above the -1.0 bar. A fresh two-pass loudnorm at true peak -2.0 with the repaired file's own values measured -16.86 LUFS and -1.16 dBTP.

## Transcript precedents

- Item 19: MuZero unit 69 reads "+1 for a win, 0 for a draw and -1 for a loss". It shows signed values as numerals in a value list.
- Item 50: when the gist check was written, reward-models gist 35 failed as a transcript echo and RLHF gist 68 failed as a page-verbatim echo. The RLHF shape needs a page reword or an accepted exception from Ramin, not a transcript-only change, and it did not block synthesis. Re-run the checker before treating either case as current.
- Item 57: the PPO transcript unit 150 uses the words form for scientific notation. The digits form also passes when it keeps the one-phrase shape.

## Fingerprint history

- Item 61: the REINFORCE pre-move sidecar fingerprint prefix `6278f05c` is superseded history. After the page move, the inbox sidecar, manifest, and registry agreed on the then-live page SHA-256. Re-derive the current value from the live page before use.
- Item 61: the PPO sidecar once carried the page md5 instead of the live page SHA-256. The field was corrected and the positive control passed end to end. Re-derive the current value from the live page before use.
- Item 67: RL Alignment subhead fingerprints are glued because its h3 source has no space after the section-number span. rl-continuous-actions fingerprints are spaced because that page's h3 source has a space. Copy each page's own form.

## Storage and player changes

- Item 9 and item 24: walkthrough audio moved to Cloudflare R2 bucket `raminaeye-audio` under Ramin's order on 2026-12-09. New audio loads from R2, not the repo. Sidecars, scripts, and the manifest stay in the repo. The old tree check still matters for legacy audio that remains in the tree.
- Item 40: background music has a volume option only. The mute and unmute option was removed under Ramin's order on 2026-12-13 and the removal was reported on the site that evening. A stored legacy muted flag must not bring the control back.

## Procedure details

- Item 37: Paris and "The" are important names in the Policy Gradients figure 6 example because they are tokens in the worked example.
- Item 40: `MUSIC_VOLUME` is the default-volume constant. `syncMusic` applies the saved volume on every sync. The stored `wt:music` value has carried track, muted, and volume fields.
- Item 44: the scripts are `~/workspace/tutorial-podcasts/walkthrough/resolve-dump.py` and `~/workspace/tutorial-podcasts/walkthrough/verify-fix.py`. The staged trio directory carries `podcast-player.js`, `walkthrough-player.js`, `tutorial-nav.js`, `site.css`, `site-math.js`, the candidate page, `podcasts/manifest.json`, the candidate mp3, sidecar, and script.
- Item 59: cross-check a step_list run fingerprint on its first unit only, using the first 12 characters after stripping the list number and leading digits and normalizing curly apostrophes. Flat segment positions are 0-based array indices, not unit numbers.
