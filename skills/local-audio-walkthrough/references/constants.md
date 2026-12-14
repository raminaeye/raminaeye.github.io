# Constants

One definitional home per constant. Other files state a value where the rule uses it; this table is the single home for lookup. If a value here and a value in a rule disagree, this table governs and the rule file is fixed to match.

| Constant | Value | Home |
| --- | --- | --- |
| Pace calibration target | 175 wpm | references/transcript.md |
| Narrator | male, Helio (avocado_v2:MAI_03) | references/transcript.md |
| Questioner | female, Lily (avocado_v2:Lily), mean F0 222.3 Hz | references/synthesis.md |
| Term-walk sentence | retired, the per-term form governs: one term at a time, in the order the equation gives them, a pause after each term | references/transcript.md |
| Relation clause | at most 25 words each | references/transcript.md |
| Subhead max length | 64 chars (manifest fingerprint truncation) | references/transcript.md |
| Load manifest threshold | 101 paragraphs, 21,457 bytes, passes; 115 paragraphs, 25,646 bytes, fails | references/load.md |
| Load transport threshold | 88,300 bytes compact (GRPO reduced args, passed); 96,710 bytes compact (AlphaZero full args, failed), both compact UTF-8 bytes | references/load.md |
| Single-read limit for args files | 50KB | references/load.md |
| synthesizeWalkthroughSection sectionIndex | integer 0-60 | references/load.md |
| Finalize tolerance | joined duration equals sum of durationsSec within 0.25 s | references/synthesis.md |
| Normalize target | minus 16 LUFS, true peak ceiling minus 1.5, LRA 11 at 96k (except an item 42 re-encode: 80k) | references/synthesis.md |
| Normalize acceptance | loudness within plus or minus 1 LU of minus 16; true peak at or below minus 1.0 dBTP | references/synthesis.md |
| Marginal true-peak band | 0.06 to 0.10 dB above the minus 1.0 bar, accepted as-is | references/synthesis.md |
| Re-normalize targets | TP minus 2.0, or TP minus 1.75 as a middle point | references/synthesis.md |
| Loudnorm prediction gap | encode-pass true peak prediction differs from re-measurement by about 0.7 to 1.0 dB | references/synthesis.md |
| Audio build | 96 kbps mono 24 kHz | references/synthesis.md |
| Re-encode floor | 80 kbps; 72 kbps is not a valid MP3 bitrate (rounds to 64k) | references/synthesis.md |
| GitHub blob API limit | between 39.2 MB (accepted) and 42.4 MB (rejected) | references/synthesis.md |
| PER_FILE_CAP | 60 MiB | references/synthesis.md |
| TOTAL_CAP | 900 MiB | references/synthesis.md |
| TOTAL_WARN | 810 MiB | references/synthesis.md |
| Build fail | a chunk mp3 exceeds 12 minutes (720 s) | references/synthesis.md |
| Split trigger | walkthrough audio is generated in chunks of at most 10 minutes, target 10, hard cap 12, estimated at 150 wpm (the planning estimate rate) | references/synthesis.md |
| Sync re-check bound | 30 s per section | references/verification.md |
| Live check baseline | rl-methods 50 of 56 at the last adjudication. The 52 baseline applies after the harness items and the bar wrap are both fixed, and the wrap fix has landed, so the 50 baseline for a wrapping-bar page no longer applies. The bar stays one line at 360, 390 and 1280 px after the plan section 12 time-text removal, P34 passes on the RL Basics parts, and P35's minimized-play-button failure is a separate open defect. Most other pages sit at 52 where the bar stays one line. At the 2026-11-28 adjudication the exceptions were grpo at 48, ppo, reinforce, reward-models and multi-agent-rl at 49 with P11 also failing, and rlhf at 45 with P11 failing and 8 skips, with dqn and rl-policy-gradients at 50 with 6 skips and rl-continuous-actions at 49 | references/placement.md |
| Drive backup folder | 0AH5b9Qrvopn6Uk9PVA | references/synthesis.md |
| Walkthrough notebook | 32, Research Notebook Space (research-notebook) | references/load.md |
| Parallel load caps | 6 total, 3 heavy, 2 heavy per session | references/standing-rules.md |
| Load gates | CPU 90 percent busy sustained over 5 minutes, main pauses one session only | references/standing-rules.md |
| Whisper check | faster-whisper small, 1 thread | references/verification.md |
| Taught-in cleanup scope | 3 placed walkthroughs cut (49 instances) plus Q-learning rebuilt (16 instances); 65 instances in total (71 across 10 was the 2026-11-27 scope) | references/cleanup-and-repair.md |
| CAI segment 72 defect | about 68 s unscripted audio; walkthrough now 24 minutes, was 25.48 | references/cleanup-and-repair.md |
| Music volume | 0.1 of the walkthrough audio volume, default, user control, slider range 0 to 0.2 | references/player.md |
| Calibration speeds | 100 and 108 | references/token-efficiency.md |
| Pacing speeds | 101 across sections, the Policy Gradients validated standard | references/load.md |
| Speed dropdown | 1.0x, 1.1x, 1.2x, default 1.0x, persisted | references/player.md |
| Music choice storage | localStorage key wt:music as {t: track index, m: muted, v: volume}; track index -1 is 'No music' | references/player.md |
| Offline cache cap | No limit. The browser's own storage quota is the only limit. A saved download is never deleted by the app. If a numeric cap is technically required, it is 10 GB. The 10 GB cap governs files the user explicitly saved. A cap on opportunistic caching is allowed only with a saved-file exemption in the worker, so it never applies to an explicitly saved file. | references/player.md |
