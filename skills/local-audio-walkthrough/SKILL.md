# Audio Walkthrough

## Purpose

Build one audio walkthrough per tutorial, generated once, from a transcript that matches the final page (item 60 generates the walkthrough audio in chunks of at most 10 minutes, target 10, hard cap 12). The walkthrough is the audio with speed control and paragraph pointing on the tutorial page. It is not the NotebookLM episode; that is the local-notebooklm-episodes skill.

Provenance: the walkthrough program plan and the podcast session inventory, built from 28 placed walkthroughs and the failures that paid for each rule. A walkthrough counts as live when its mp3 is in the repo tree and placed and visible on its page. A walkthrough whose mp3 is in the tree but hidden on its page is not live; it is counted separately as hidden-but-present. Q-learning's mp3 is in the tree but hidden on its page pending rebuild, so it is hidden-but-present, not live. Canonical counts: 28 walkthroughs per page (27 single plus Multi-Agent RL as one walkthrough in two parts); 29 parts in the tree (27 single parts plus Multi-Agent RL's two parts); the manifest carries 28 entries, one per page; the inbox holds 29 canonical sidecars, one per part; 5 entries are visible on their pages (4 single: ppo, reinforce, reward-models, rl-alignment, plus Multi-Agent RL in two parts), 23 hidden-but-present, measured 2026-11-30; Q-learning is one of the 27 singles, hidden-but-present, in the tree and in the manifest but not visible on its page. Re-derive the visible count fresh whenever a page moves: fetch the live manifest, compare each entry's source_fingerprint against the SHA-256 of its live page, and restate the clause from that measurement (Multi-Agent RL's manifest entry carries no source_fingerprint; use the shared fingerprint from the player registry). Multi-Agent RL went live 2026-11-30 as main 23013b02, the 28th walkthrough placed (Q-learning hidden-but-present), two entries on the one page (part 1 registry 1ddf1168, part 2 registry a91ce698). Placed means in the tree and placed, visible or hidden; live means placed and visible. The placement guard still covers a hidden-but-present walkthrough: its mp3 must stay in the tree.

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

1. Five gates, no exceptions. (full text: references/gates-and-plan.md)
2. Generate once only; a single-segment repair is not a regeneration. (full text: references/cleanup-and-repair.md)
3. Transcript written from the final page and checked before any synthesis; nothing is generated until the tutorial and the transcript are both perfect and ready. (full text: references/transcript.md)
10. Drive backup: once live, upload the audio to Google Drive folder 0AH5b9Qrvopn6Uk9PVA, confirm by reading it back and comparing SHA-256, then remove the local audio. (full text: references/synthesis.md)
11. One walkthrough at a time; loads and syntheses one at a time; parallel load caps 6 total, 3 heavy, 2 heavy per session; load gates under 7 green, 7 to 8 hold, over 8 cut to 2 to 3. (full text: references/standing-rules.md)
12. No em dashes anywhere; short plain sentences; no label-and-colon lead-ins; default to less; verify on live data before announcing; few permission prompts; no internal jargon. (full text: references/standing-rules.md)
14. Token efficiency: generate each walkthrough only once because tokens are limited; the transcript is checked perfect before any synthesis, nothing is generated until the tutorial and the transcript are both perfect and ready, retries resume from done groups and steps, verification is local with faster-whisper, every repair is cut or splice, never a re-synthesis. (full text: references/token-efficiency.md)
21. Read naturally: every rule in this skill serves natural speech. Apply each rule with judgment so the narration flows like a teacher talking, not like a checklist being ticked off. Where a rule applied literally would make a sentence stilted or awkward, the natural phrasing wins while keeping the rule's point. (full text: references/standing-rules.md)
45. No invented closing on an equation unit: an equation unit ends with the page's equation-closing prose unit and adds no closing sentence of its own. A closing sentence that restates the claim the unit already stated, in any words, is a defect, and the Gate 2 transcript check flags any equation unit whose closing sentence has no matching page prose unit. (full text: references/rules.md, item 45)
- Reduced-set completion: when the transport threshold forces a reduced manifest set, finish it with a mechanical completion step. Every distinct paragraph_id in the chunk script must have a row in the reduced set, whatever its kind: prose, section_title, figure, table, tool, code, subhead, step_list, term, intuition, example, eqwhy, and any other kind the script carries. A row is appended from the full manifest in manifest order for any id still missing, including every row sharing a duplicated id. The only exclusion is a row no unit references, such as the References title. The self-check asserts every unit's paragraph_id, any kind, is in the reduced set, and the load simulation models every kind the same way: a non-prose segment carrying a string paragraph_id fails the load when the id has no row. Lesson (e) in references/load.md, which lists only the kinds the adapter looks up, is superseded by this rule and must not be followed as the row-selection rule. (Proven 2026-12-05 by the DDPG Part 1 load failure: the reduced set dropped 6 paragraph_ids, the load failed with "Subhead segment 8 names no manifest unit" and 0 segments loaded; across all five parts 34 ids were missing, and the corrected simulation fails 82 of 232 units against the old files while the completed files resolve 232 of 232.)
Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.
Content rules, items 4 to 10, 13, 15 to 20, and 22 to 76: read the range your route names in references/rules.md. (full text: references/rules.md)

## Where things live

- Research Notebook Space: slug research-notebook, space_id 70ea8d05-2843-4eda-bba2-b7de8a0043f9; walkthroughs load into notebook 32.
- Work directory: ~/workspace/goals/tutorial-podcasts-in-the-research-notebook/hidden_files/work/
- Inbox: ~/workspace/tutorial-podcasts/inbox/
- Transcripts output: ~/workspace/transcripts/
- Whisper model: ~/workspace/models/whisper-small/; helper /opt/muse/assets/audio/transcribe_chunks.py
- Walkthrough program plan: ~/workspace/tutorial-podcasts/walkthrough/WALKTHROUGH-PROGRAM-PLAN.md
- Player: walkthrough-player.js on the tutorial site.
- Drive backup folder: 0AH5b9Qrvopn6Uk9PVA; CLI /opt/hatch/bin/hatch_gws_cli drive.
- Caps live in ~/workspace/tutorial-podcasts/ingest.py: PER_FILE_CAP 60 MiB, TOTAL_CAP 900 MiB, TOTAL_WARN 810 MiB.
- Related skills: local-tutorial-writing (writing standard), local-tutorial-pipeline (page final, placement), local-notebooklm-episodes (NotebookLM episodes), local-testing-craft (verification method), local-parallel-load (subagent caps).

## Pointer list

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
