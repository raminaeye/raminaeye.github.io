# Audio Walkthrough


## Single homes
- Marker and second narrator: local-audio-walkthrough references/marker.md and references/second-narrator.md, mandatory when narration or markers are in scope.
- Equation and figure dropdowns and teaching order: local-tutorial-writing references/dropdowns.md and references/teaching-order.md, mandatory when equations, figures, or order are in scope.

## Purpose
Full text: references/purpose-detail.md. Read it when this section applies, mandatory for routes naming it.
## Stop-checks

- The page must be final before its transcript is written. If the website side has not confirmed the page final with its live md5, stop.
- NotebookLM work is stopped. This skill never builds a NotebookLM episode.
- Never regenerate a finished Space episode without asking. Never regenerate notebook 20 or podcast 1793.
- Do not touch notebooks 19 to 27 except authorized remakes.
- If the live page md5 moves during a build, stop and tell the website side at once, then apply gate 3 (references/gates-and-plan-the-five-gates-no-exceptions.md, gates-and-plan-plan-gate-check-the-plan-against-eve.md): a link-only move continues after the fingerprint refresh; a diagram or tool change needs the targeted redo and re-verification; a prose change needs a full rewrite plus a fresh cold audit.

## Routes
Full text: references/routes-detail.md. Read it when this section applies, mandatory for routes naming it.
## Always apply

Full text moved verbatim: references/always-apply-opening.md, always-apply-middle.md, always-apply-closing.md, references/always-apply-opening-detail.md. Read every part before acting on this section.
## How the audio sounds natural and conversational
Moved to references/how-the-audio-sounds-natural-and-conversational.md. Read it when your task touches how the audio sounds natural and conversational, mandatory for routes naming it.
## Where things live

- Research Notebook Space: slug research-notebook, space_id 70ea8d05-2843-4eda-bba2-b7de8a0043f9; walkthroughs load into notebook 32.
- Work directory: ~/workspace/goals/tutorial-podcasts-in-the-research-notebook/hidden_files/work/
- Inbox: ~/workspace/tutorial-podcasts/inbox/
- Transcripts output: ~/workspace/transcripts/
- Whisper model: ~/workspace/models/whisper-small/; helper /opt/muse/assets/audio/transcribe_chunks.py
- Walkthrough program plan: ~/workspace/tutorial-podcasts/walkthrough/WALKTHROUGH-PROGRAM-PLAN.md
- Player: walkthrough-player.js on the tutorial site.
- Audio storage going forward: Cloudflare R2, bucket raminaeye-audio. Walkthrough mp3s live in R2 and the player loads them from the R2 public URL, not from the repo. The repo must stay under the 1 GB GitHub Pages artifact limit; audio is the first thing out when it approaches the limit. Full text: references/placement-audio-storage-cloudflare-r2-not-the.md, placement-placement-guard-an-ingest-must-never.md, "Audio storage: Cloudflare R2, not the repo."
- Drive backup folder: 0AH5b9Qrvopn6Uk9PVA; CLI /opt/hatch/bin/hatch_gws_cli drive.
- Caps live in ~/workspace/tutorial-podcasts/ingest.py: PER_FILE_CAP 60 MiB, TOTAL_CAP 900 MiB, TOTAL_WARN 810 MiB.
- Related skills: local-tutorial-writing (writing standard), local-tutorial-pipeline (page final, placement), local-notebooklm-episodes (NotebookLM episodes), local-testing-craft (verification method), local-parallel-load (subagent caps).

## Pointer list

- references/rules-evidence.md: read this when your task touches its topic, in full, before acting.
- references/transcript-checks-units-over-200-words-evidence-and-sp.md, transcript-checks-hyphen-scan-mechanics.md: read this when your task touches its topic, in full, before acting.
- references/transcript-precedents-subscript-and-superscript-precedents.md, transcript-precedents-numbers-and-code-names-instance-and.md: read this when your task touches its topic, in full, before acting.
- references/transcript-values.md: read this when your task touches its topic, in full, before acting.

- references/always-apply-opening.md, always-apply-middle.md, always-apply-closing.md: read this when your task touches the section it carries, in full, before acting.
- references/always-apply-opening-detail.md: read this when your task touches the section it carries, in full, before acting.

- references/how-the-audio-sounds-natural-and-conversational-opening.md, how-the-audio-sounds-natural-and-conversational-middle.md: read this when your task touches the section it carries, in full, before acting.
- references/how-the-audio-sounds-natural-and-conversational-opening-detail.md: read this when your task touches the section it carries, in full, before acting.
- references/how-the-audio-sounds-natural-and-conversational-opening-rules.md, how-the-audio-sounds-natural-and-conversational-middle-detail.md: read this when your task touches the section it carries, in full, before acting.


- references/gates-and-plan-the-five-gates-no-exceptions.md, gates-and-plan-plan-gate-check-the-plan-against-eve.md: read this when you start a walkthrough, or when you must decide whether a page is final.
- references/transcript-order-and-coverage.md, transcript-figures-tools-and-plots.md: read this when you write or check a walkthrough transcript.
- references/load-load-copy-lessons-each-proven-by-a-r-opening.md, load-load-copy-lessons-each-proven-by-a-r-middle.md, load-duplicate-id-collision-known-defect.md: read this when you load a transcript into the Space.
- references/synthesis-no-duplicated-paragraphid-without-di.md, synthesis-step-list-segments-carry-their-manif.md, synthesis-the-sidecar-sourcefingerprint-is-the.md: read this when you synthesize, finalize, export, normalize, or back up audio.
- references/verification-audio-artifact-check-opening.md, verification-audio-artifact-check-middle.md, verification-audio-artifact-check-closing.md, verification-play-never-dims-the-diagram-unreadab.md: read this when you verify a built walkthrough.
- references/placement-audio-storage-cloudflare-r2-not-the.md, placement-placement-guard-an-ingest-must-never.md: read this when you hand a walkthrough to the website side for placement.
- references/player-play-bar-ramin.md, player-back-equation-visibility-and-the-mar.md, player-offline-playback.md: read this when you change or fix the walkthrough player.
- references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md: read this when you repair a live walkthrough, or when a verification finds a defect.
- references/token-efficiency.md: read this when you plan a walkthrough build, or when you must decide whether a regeneration, a retry, or a re-synthesis is worth the tokens.
- references/rules-opening.md, rules-middle.md: read this when you need a numbered content rule; read the range your route names.
- references/standing-rules.md: read this when you need the rules that bind every phase.
- references/constants.md: read this when you need a number, threshold, cap, or exact string and its single home.

## Failure rules

- If the live page md5 moves during a build, stop. Tell the website side at once. Do not keep synthesizing against a moved page. Then apply gate 3 (references/gates-and-plan-the-five-gates-no-exceptions.md, gates-and-plan-plan-gate-check-the-plan-against-eve.md): a link-only move continues after the fingerprint refresh; a diagram or tool change needs the targeted redo and re-verification; a prose change needs a full rewrite plus a fresh cold audit.
- If a load fails, do not change the transcript to fit the load. Fix the load-copy mapping.
- If re-synthesis returns the same defect, cut the defective audio out instead of re-synthesizing again.
- If an ingest drops a live walkthrough audio, restore it from the previous commit before pushing to main.
- If verification finds a real deviation that is not trivial and meaning-preserving, fix it. Do not ship it.
- If a check cannot prove a claim, name it UNTESTED. Never round it up to a pass.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results
Moved to references/alternatives-for-better-results.md. Read it when your task touches alternatives for better results, mandatory for routes naming it.

## Route selection and conflicts
- Task spanning routes: union of mandatory reads, in stage order.
- No route fits: fallback to index, always-apply, nearest route. More, not less.
- Review becoming a change: switch to the change route, end in verify.
- A route naming a foreign skill home makes that home a mandatory read, in the order stated.
- Conflicts: newest Ramin order, then single-home text, then records, then live evidence.
- New rule arriving mid-task: record it for the ledger queue. Never append a dated top-rules section.
- Stop-checks name trigger, evidence, who clears, what continues, escalation.
