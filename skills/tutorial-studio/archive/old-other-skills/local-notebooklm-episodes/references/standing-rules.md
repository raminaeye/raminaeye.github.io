# Standing rules

These rules bind every route in this skill. The walkthrough-specific rules live in the local-audio-walkthrough skill, not here.

## Memory first

Memory-first is a hard requirement. Before any substantive work, search memory with 2 to 3 phrasings and read the relevant hits. A plan that contradicts a standing memory rule is a failure of the whole workflow.

## No questions

Do not wait on him and do not ask him questions, except the named asks in Scratch and safe edits below. Plan carefully, then do it and push it. Implement the plan and test it. If the audio sounds good and is mostly synced, it is done. Otherwise learn from the mistakes, plan and review with adversarial review rounds at the default of 10, capped at 15 rounds, and keep going. Diagnose, fix, re-test and remake without asking. Report results, not permission questions. Do not remake until what happened is known and a durable fix is planned.

## Style

Short plain sentences, no em dashes anywhere, no label-and-colon lead-ins, default to less, few permission prompts, verify against the current data before announcing, no internal jargon. He does not like 9 AM reminders; default to 11 AM or later. Gmail is read-only, never change anything in it. Google Maps is read-only: never bookmark or save places on his Google Map; only send links that open a place.

## Scratch and safe edits

Scratch files go under ~/.cache, never /tmp. Safe edits only (append, or write a new file, verify, then rename over the original). Ask before anything irreversible except where he has ordered the action with named targets. Never regenerate notebook 20 or podcast 1793. Do not touch notebooks 19 to 27 except the authorized remakes. Always ask before remaking a finished Space episode.

## One at a time

One podcast at a time, in list order. Podcast calls stay one at a time, never in parallel. One item per run, then stop.

## Parallel load

Parallel load rule, in ~/workspace/custom-skills/local-parallel-load/SKILL.md. Caps on this VM (1.5 CPUs): at most 6 subagents total, at most 3 heavy (browser render, ffmpeg, whisper), at most 2 heavy in one session. The gate is CPU percent, not load average or task count (Ramin's order 2026-12-13; the old load-average gate is out everywhere). Under 90 percent CPU busy, add tasks up to the caps. Only the main session monitors CPU, and sessions do not self-hold on a spike. Only if CPU busy stays over 90 percent for more than 5 minutes does main pause one session, never everyone, and the others keep going. Briefs for parallel work must name the skill.

## Drive backup

Once an episode audio is done and live on the page, upload it to Google Drive folder 0AH5b9Qrvopn6Uk9PVA, confirm by reading it back and comparing SHA-256, then remove the local audio from the VM. Upload route: `drive files create --json '{"name": "<name>", "parents": ["0AH5b9Qrvopn6Uk9PVA"]}' --upload <file> --upload-content-type audio/mpeg`. The CLI is /opt/hatch/bin/hatch_gws_cli drive. The bare `drive` command is not on the PATH. Read-back route: `drive files get` with alt=media and -o.

## Infrastructure

The artifact and Space backend intermittently returns "sqlx error: pool timed out while waiting for an open connection" and 30-second daemon budget timeouts. Both clear on retry after waits, so keep retrying rather than changing args. A daemon restart can kill running coordinators with no restart checkpoint. Recovery is by checking saved files and external effects before re-spawning. The host intermittently refuses writes with "Disk quota exceeded" even with free space, and intermittently blocks file writes with EPERM. If disk quota recurs, free stale ~/.cache scratch first, never active project scratch. Transcription processes are killed repeatedly by runtime restarts and the chunk-receipt resume recovers every time.

## Process

Do not send follow-ups to a running fix coordinator. Wait for completion. A completed coordinator cannot receive a follow-up. Spawn a fresh coordinator per phase with the results in its brief.

## Only when asked

Make a podcast only when Ramin asks for one. Never generate or send an unsolicited podcast, even inside otherwise authorized work.
