# Stale and Missing

## Stale lines, do not carry forward as written

- `COLD-AGENT-BRIEF.md`: pattern appendix P1 to P82 (now P101); says 63 pages and 55 tutorials (now 193); says the main worktree is `site` (now site-concepts-wt, site must not be used for builds); says no GitHub token is stored (the token is in the Secure Vault as custom.github-pat); section 12 step 3 points at `convergence/phase-b/`, which does not exist. It needs a re-sync, not a patch to one line.
- Tutorial-writing `references/process.md` "Build reviews and convergence" item 1 (four hats) and item 5 (P1 to P82): seven personas and P101 govern.
- P49 rule 3 formerly prescribed that the mathematics part opens with the literal reading, and the 2026-11-29 reconciliation formerly prescribed that the first why opens with the literal reading; Rule 20 and `references/equations-and-code.md` item 2 always prescribed term-first opening and still do (Rule 20 governs, batch 4); the term-first order is the 2026-11-23 order, whose "never open with the whole equation at once" part is itself superseded 2026-11-27 by the whole-first rule (always-apply item 15, references/build-the-writing-standard-lives-elsewhere.md, build-a-stale-render-server-invalidates-re.md).
- `PLAN-GRPO-ORDER.md` still says "5-round cap". The fifteen-round cap governs. The RL plan section 8 also has a round-2 hold line. Fifteen governs. The RL plan section 12 says "five gates"; six govern.
- RL plan section 5 line 84 says the build order is G1 to G7; G1 to G6 governs.
- The patterns file carries two P88 blocks (lines 853 and 858); the later block governs, and the file needs a dedup. P86 has no `##` heading (unheaded paragraph, line 844); P1 to P39 are bullets under `###` group headings.
- Component files under `apply-standard-2026-11-02/` (PREREQ-ROW.md, NUMBERING.md, CODE-SECTIONS.md) do not exist; neither does that directory. `prevnext_check.py` fails without PREREQ-ROW.md.
- Master plan line 62 writes "Audio and Signals"; the live spelling is "Audio & Signals".
- Section PDF plan: title says rev 7, fix logs run through rev 8, the 2026-11-23 daily log says rev 8, FROZEN-CATEGORIES cites rev 6; cite as rev 8 by fix logs. The plan says 190 pages; the catalog is now 193.
- Walkthrough plan line 121 says the player bar names the narrator; the player plan governs (no narrator on the bar). Walkthrough README line 43 and the generalization note say checks P1 to P33; the check file governs at P1 to P45. Walkthrough equation amendment item 7 describes the provisional staged transcript; historical, the final transcript governs.
- The `tutorial-nav.js` manifest header prose says prev-next; the table row says concepts-sweep; the table governs. The nav hold stands (the Transformers retitle ships only with the prev-next psv update).
- The 2h push cron steps 1 and 2 name `site` as the repo; stale. `push2h-api-push.py` ROWS is hardcoded to six files; it is not a generic push path.
- The notebook sync state file rl-methods entry now says live false, with removed_at 2026-11-26T11:09+01:00 and a full removal_note citing push 37cb5e6; the 2026-11-26 removal is recorded there, so the entry needs no correction.
- The 2026-10-30 "I dont mind the length" stance is superseded; high level and not verbose governs.
- The freeze guard's own docstring still cites the PDF plan as rev 6, as does `FROZEN-CATEGORIES.md` line 3; both are part of the stage 10 revision muddle.

## Missing pieces, named plainly

- There is no canonical word budget rule for a new page. The RL budget rule (ceiling equals current body prose plus 40 words per restructured unit, gap pages plus 100) covers only the 29 RL pages. A new page's plan derives its ceiling from the closest comparable finished page, states the derivation, measures the draft with `measure_prose.py`, and the ceiling is approved with the plan (stage 2). This is a proposal method, not a rule.
- There is no single topic-intake checklist file. Intake is spread across the tutorial-writing skill, the master plan, and the paper-deep-dive skill (stage 1).
- There is no website-side canonical source for NotebookLM generation rules. Generation is the podcast session's work; its plans live in its work directory (stage 9).
- The component files the tutorial-writing references cite under `~/workspace/website-fix/apply-standard-2026-11-02/` (PREREQ-ROW.md, NUMBERING.md, CODE-SECTIONS.md) do not exist; the directory does not exist. The rules in the references themselves govern (stage 4). `prevnext_check.py` in the testing-craft standard tools is blocked by the missing PREREQ-ROW.md; `numbering_check.py` is not blocked by the missing spec files.
- The sync state file's rl-methods entry now says "live": false after the episode removal of 2026-11-26, with removed_at 2026-11-26T11:09+01:00 and a full removal_note citing push 37cb5e6; the removal is recorded in the sync file as well as in PUSH-LOG.md, so the entry needs no correction (stage 9).
- The Drive fallback copy of the rl-methods walkthrough audio has no recorded link or file ID in any linked file; PUSH-LOG records only that it was replaced at the same link (stage 9).
- The PDF plan's revision number is muddled across sources (title rev 7, fix logs through rev 8, the 2026-11-23 daily log rev 8, FROZEN-CATEGORIES.md rev 6) and it says 190 pages against a 193 page catalog (stage 10).
- The patterns file carries two P88 blocks (lines 853 and 858) and needs a dedup; the later block governs until then (stage 4).
- The DPO ingest deletion mechanism (AlphaZero audio dropped with no delete step in the script) is unexplained; the placement guard is the standing mitigation.

## Related lanes, not stages

These are real programs that share pages with the pipeline. A cold agent does not run them as part of building one tutorial, but must know they exist so it does not collide with them or duplicate them.

- Taught-in and line-reference sweep: `~/workspace/website-fix/taught-in-sweep/PLAN.md` (673 "taught in" occurrences across 140 pages, 328 "Equation N, line M" pointers across 27 RL pages; batches N1 done and live, N2 stopped, N3 pending, RL batches R1 to R3 after each restructure).
- Site-wide code highlighting fix: `~/workspace/website-fix/code-highlight-fix/PLAN.md` (vendor highlight.min.js and github-dark.min.css locally, point all 178 pages at the local copies).
- Contrast lane: site-wide chrome contrast fixes, own lane, gates nothing, and the standing named exception for the LLMs and Transformers freezes.
- MathJax-to-KaTeX migration: 8 Multitask pages still load MathJax 2.7.7; separate job, blocks no freeze.
- Tool-depth lane: every page carries at least one substantial tool (P86); the coordinator audits all pages, then plans and builds.
- NotebookLM batches after the RL redo: the Agents batch (0 of 14 placed, paused), SSL queued behind Agents, Generative queued behind SSL. Generation is the podcast session's work.
