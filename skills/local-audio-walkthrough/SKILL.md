# Audio Walkthrough


## Top rules (Ramin, 2026-12-14)

- Marker never passes text while a previous sentence is being read.
- Marker follows sentence start, commas, semicolons, colons.
- Marker works with figures and equations. Each equation term explained separately. Figures explained.
- Marker moves with audio carefully, never jumps around. Chronological order only.
- Sentence highlight runs from current marker to next marker. Triangle marker stays.
- Second narrator: real conversation by topic and complexity, never yes or no check-ins.
- Second narrator marker makes clear what the question is about.
- Music: volume only, no mute. Minimizing play bar closes the music picker.
## Purpose

Build one audio walkthrough per tutorial, generated once, from a transcript that matches the final page (item 60 generates the walkthrough audio in chunks of at most 10 minutes, target 10, hard cap 12). The walkthrough is the audio with speed control and paragraph pointing on the tutorial page. It is not the NotebookLM episode; that is the local-notebooklm-episodes skill.

Provenance: the walkthrough program plan and the podcast session inventory, built from 28 placed walkthroughs and the failures that paid for each rule. A walkthrough counts as live when its mp3 is in its audio store (Cloudflare R2, bucket raminaeye-audio; the repo tree during the transition) and placed and visible on its page. A walkthrough whose mp3 is in the store but hidden on its page is not live; it is counted separately as hidden-but-present. Q-learning's mp3 is in the tree but hidden on its page pending rebuild, so it is hidden-but-present, not live. Canonical counts: 28 walkthroughs per page (27 single plus Multi-Agent RL as one walkthrough in two parts); 29 parts in the tree (27 single parts plus Multi-Agent RL's two parts); the manifest carries 28 entries, one per page; the inbox holds 29 canonical sidecars, one per part; 5 entries are visible on their pages (4 single: ppo, reinforce, reward-models, rl-alignment, plus Multi-Agent RL in two parts), 23 hidden-but-present, measured 2026-11-30; Q-learning is one of the 27 singles, hidden-but-present, in the tree and in the manifest but not visible on its page. Re-derive the visible count fresh whenever a page moves: fetch the live manifest, compare each entry's source_fingerprint against the SHA-256 of its live page, and restate the clause from that measurement (Multi-Agent RL's manifest entry carries no source_fingerprint; use the shared fingerprint from the player registry). Multi-Agent RL went live 2026-11-30 as main 23013b02, the 28th walkthrough placed (Q-learning hidden-but-present), two entries on the one page (part 1 registry 1ddf1168, part 2 registry a91ce698). Placed means in the tree and placed, visible or hidden; live means placed and visible. The placement guard still covers a hidden-but-present walkthrough: its mp3 must stay in the tree.

## Stop-checks

- The page must be final before its transcript is written. If the website side has not confirmed the page final with its live md5, stop.
- NotebookLM work is stopped. This skill never builds a NotebookLM episode.
- Never regenerate a finished Space episode without asking. Never regenerate notebook 20 or podcast 1793.
- Do not touch notebooks 19 to 27 except authorized remakes.
- If the live page md5 moves during a build, stop and tell the website side at once, then apply gate 3 (references/gates-and-plan.md): a link-only move continues after the fingerprint refresh; a diagram or tool change needs the targeted redo and re-verification; a prose change needs a full rewrite plus a fresh cold audit.

## Routes

Every route reads references/standing-rules.md first; its rules bind every phase.

- PLAN: read references/standing-rules.md first, then references/gates-and-plan.md in full, then references/constants.md. This stops transcript work starting on a plan that does not carry all of Ramin's feedback, or on a page that is not final. Items 1, 2, 3, 11, 12, 14, 21, 55 only.
- TRANSCRIPT: read references/standing-rules.md first, then references/transcript.md in full, then references/load.md lessons (a), (b) and (u) for the equation-closing prose unit and the split-table Route A mapping, then references/gates-and-plan.md. This stops a transcript that drops inline variables, names things without explaining them, or points at earlier equations by number. Items 1, 2, 3, 11, 12, 14, 21, plus items 4, 5, 15, 16, 19, 22, 25, 26, 30, 31, 32, 33, 34, 35, 37, 38, 39, 41, 49, 50, 51, 56, 57, 60, 62, 67.
- LOAD: read references/standing-rules.md first, then references/load.md in full, which carries the load-copy mapping in lessons (a) to (u). This stops a load that fails on eq-closing ids, generic equation ids, or a payload over the transport threshold. Build the reduced set with the mechanical completion step below: every distinct paragraph_id in the chunk script must have a row in the reduced set, whatever its kind. Items 1, 2, 3, 11, 12, 14, 21, plus items 6, 52, 54, 63, 70, 71.
- SYNTHESIS: read references/standing-rules.md first, then references/synthesis.md in full. This stops unnormalized or non-reproducible audio, and a build that exceeds the file and total caps. Items 1, 2, 3, 11, 12, 14, 21, plus items 7, 10, 18, 42, 43, 53, 59, 60, 61, 64, 65, 66, 69, 70, 72, 73.
- VERIFICATION: read references/standing-rules.md first, then references/verification.md in full, then references/synthesis.md for the per-family checker mapping (item 60), then references/cleanup-and-repair.md when a defect is found. This stops a defect shipping as live, and stops a Whisper artifact being called a real deviation. Items 1, 2, 3, 11, 12, 14, 21, plus items 8, 17, 18, 44, 46, 47, 48, 55, 51, 57, 59, 60, 61, 68, 73, 74.
- PLACEMENT: read references/standing-rules.md first, then references/placement.md in full. This stops an ingest that drops a live walkthrough audio. Items 1, 2, 3, 11, 12, 14, 21, plus item 9.
- PLAYER: read references/standing-rules.md first, then references/player.md in full. This stops a player change that breaks the marker or the simplified bar. Items 1, 2, 3, 11, 12, 14, 21, plus items 20, 23, 24, 27, 28, 29, 36, 40.
- CLEANUP: read references/standing-rules.md first, then references/cleanup-and-repair.md in full. This stops re-synthesizing when cutting the audio is the fix, and stops fixing live walkthroughs before the missing ones are built. Items 1, 2, 3, 11, 12, 14, 21, plus items 13, 17, 58, 66, 75, 76.

## Always apply

Full text moved verbatim: references/always-apply-1.md, references/always-apply-2.md. Read every part before acting on this section.
## How the audio sounds natural and conversational

Full text moved verbatim: references/always-apply-1.md, references/always-apply-2.md. Read every part before acting on this section.
## Where things live

- Research Notebook Space: slug research-notebook, space_id 70ea8d05-2843-4eda-bba2-b7de8a0043f9; walkthroughs load into notebook 32.
- Work directory: ~/workspace/goals/tutorial-podcasts-in-the-research-notebook/hidden_files/work/
- Inbox: ~/workspace/tutorial-podcasts/inbox/
- Transcripts output: ~/workspace/transcripts/
- Whisper model: ~/workspace/models/whisper-small/; helper /opt/muse/assets/audio/transcribe_chunks.py
- Walkthrough program plan: ~/workspace/tutorial-podcasts/walkthrough/WALKTHROUGH-PROGRAM-PLAN.md
- Player: walkthrough-player.js on the tutorial site.
- Audio storage going forward: Cloudflare R2, bucket raminaeye-audio. Walkthrough mp3s live in R2 and the player loads them from the R2 public URL, not from the repo. The repo must stay under the 1 GB GitHub Pages artifact limit; audio is the first thing out when it approaches the limit. Full text: references/placement.md, "Audio storage: Cloudflare R2, not the repo."
- Drive backup folder: 0AH5b9Qrvopn6Uk9PVA; CLI /opt/hatch/bin/hatch_gws_cli drive.
- Caps live in ~/workspace/tutorial-podcasts/ingest.py: PER_FILE_CAP 60 MiB, TOTAL_CAP 900 MiB, TOTAL_WARN 810 MiB.
- Related skills: local-tutorial-writing (writing standard), local-tutorial-pipeline (page final, placement), local-notebooklm-episodes (NotebookLM episodes), local-testing-craft (verification method), local-parallel-load (subagent caps).

## Pointer list

- references/rules-evidence.md: read this when your task touches its topic, in full, before acting.
- references/transcript-checks.md: read this when your task touches its topic, in full, before acting.
- references/transcript-precedents.md: read this when your task touches its topic, in full, before acting.
- references/transcript-values.md: read this when your task touches its topic, in full, before acting.

- references/always-apply-1.md: read this when your task touches the section it carries, in full, before acting.
- references/always-apply-2.md: read this when your task touches the section it carries, in full, before acting.

- references/how-the-audio-sounds-natural-and-conversational-1.md: read this when your task touches the section it carries, in full, before acting.
- references/how-the-audio-sounds-natural-and-conversational-2.md: read this when your task touches the section it carries, in full, before acting.
- references/how-the-audio-sounds-natural-and-conversational-3.md: read this when your task touches the section it carries, in full, before acting.


- references/gates-and-plan.md: read this when you start a walkthrough, or when you must decide whether a page is final.
- references/transcript.md: read this when you write or check a walkthrough transcript.
- references/load.md: read this when you load a transcript into the Space.
- references/synthesis.md: read this when you synthesize, finalize, export, normalize, or back up audio.
- references/verification.md: read this when you verify a built walkthrough.
- references/placement.md: read this when you hand a walkthrough to the website side for placement.
- references/player.md: read this when you change or fix the walkthrough player.
- references/cleanup-and-repair.md: read this when you repair a live walkthrough, or when a verification finds a defect.
- references/token-efficiency.md: read this when you plan a walkthrough build, or when you must decide whether a regeneration, a retry, or a re-synthesis is worth the tokens.
- references/rules.md: read this when you need a numbered content rule; read the range your route names.
- references/standing-rules.md: read this when you need the rules that bind every phase.
- references/constants.md: read this when you need a number, threshold, cap, or exact string and its single home.

## Failure rules

- If the live page md5 moves during a build, stop. Tell the website side at once. Do not keep synthesizing against a moved page. Then apply gate 3 (references/gates-and-plan.md): a link-only move continues after the fingerprint refresh; a diagram or tool change needs the targeted redo and re-verification; a prose change needs a full rewrite plus a fresh cold audit.
- If a load fails, do not change the transcript to fit the load. Fix the load-copy mapping.
- If re-synthesis returns the same defect, cut the defective audio out instead of re-synthesizing again.
- If an ingest drops a live walkthrough audio, restore it from the previous commit before pushing to main.
- If verification finds a real deviation that is not trivial and meaning-preserving, fix it. Do not ship it.
- If a check cannot prove a claim, name it UNTESTED. Never round it up to a pass.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Cut and splice only the changed subsection when a repair touches part of a walkthrough instead of re-synthesizing the whole audio.
