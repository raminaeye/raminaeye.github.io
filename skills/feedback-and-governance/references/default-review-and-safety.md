# Default Multi-Agent Review Process and Irreversible Action Guard

## Contents

- [When First-Time Multi-Agent Process Applies](#when-first-time-multi-agent-process-applies)
- [Three-Stage Default Process (Search, Plan, Implement)](#three-stage-default-process-search-plan-implement)
- [Round Floors, Caps, and Reasoning Effort](#round-floors-caps-and-reasoning-effort)
- [Four-Step Irreversible Destructive-Action Guard](#four-step-irreversible-destructive-action-guard)

## When First-Time Multi-Agent Process Applies

Follow the three-stage multi-agent review process automatically whenever any of these conditions hold, unless the user explicitly specifies a different workflow for that task:

1. **First-time task type:** No prior completed (`landed` or `verified`) run of the governing skill on this task type exists in the workspace run logs or persistent memory record. Failed, partial, or unrecorded runs do not count as completed runs. **When in doubt, treat the work as first-time.**
2. **User design question or correction:** Any architecture question, repeated defect class, or structural change across shared files or skills.
3. **User overrides:** When the user gives a task-specific process instruction, record the verbatim words and timestamp and follow them for that task without altering standing defaults. Note that `"wrap up"` in a build instruction means finish cleanly to completion (except during an explicit `98%` token limit stop or `3:00 AM ET` fleet wrap order under `../daily-wrap-and-limits/SKILL.md`).

Record every completed first-time run in the run log under `First-time runs` using the four-field entry: `First-time run: <skill-name>, <lowercase-verb-first-task-type>, <YYYY-MM-DD>, <landed|verified>`.

## Three-Stage Default Process (Search, Plan, Implement)

Check VM CPU, RAM, and stagger gates in `../daily-wrap-and-limits/references/vm-parallel-load.md` before spawning subagents at any stage.

1. **Stage 1 — Multi-Agent Live-Source Search (`>= 2` agents):**
   - Check persistent rules and run logs with `2` to `3` search phrasings first so no plan contradicts a standing rule.
   - Launch **at least `2` independent search agents** exploring distinct angles.
   - Open live primary sources directly (full papers, figures, verbatim captions, library docs, and actual repository files with line numbers) — never plan from search snippets alone.
2. **Stage 2 — Multi-Agent Plan + Adversarial Review (first-time architecture plans: default `10` rounds, cap `15`; tutorials & audio walkthroughs: stop at `3` proven reviews):**
   - Draft the plan item-by-item with **`>= 2` agents** and run a source coverage check against every user requirement and standing rule.
   - Reconcile every new rule against existing rules on the same topic in the same edit, and verify every named file path, selector, and command exists on disk.
   - For **first-time architecture plans**, run cold independent adversarial reviewers (never the plan author) for a **default of `10` fix rounds**, **capped at `15` rounds**, **stopping early when a complete round covering all plan sections finds `0` issues**. For **tutorial pages and audio walkthroughs**, stop at **`3` proven reviews** on settled bytes (do not wait for `10`).
   - After each fix round, sweep the whole plan for old wording and re-verify live base files so concurrent pushes never drift anchors.
   - *Simple-spec shortcut:* When a spec is narrow, unambiguous, and already covered by an approved pattern, skip multi-round plan review: build once, run `1` cold rendered check, and deliver.
3. **Stage 3 — Implement + Cold Review (`3` proven reviews bar for tutorials & audio; cap `15` only for first-time architecture convergence):**
   - Implement the reconciled plan, then run **`3` cold independent review rounds** on the rendered output (self-review by the builder never counts).
   - For standard tutorial fixes and audio walkthroughs, **stop at `3` proven reviews** once settled bytes pass cleanly (do not stall waiting for `10` rounds).
   - For first-time flagship/architecture builds requiring full convergence, run all `7` cold reviewer personas independently (`../skill-authoring-and-testing/references/reviewer-role-cards.md`), iterating up to **cap `15`** until a complete round returns `0` defects across all `7` personas.

## Round Floors, Caps, and Reasoning Effort

| Gate or Cap | Exact Value | Rule |
|---|---|---|
| Live-source search agents | `>= 2` agents | Must open primary sources, never snippets alone |
| Tutorial & audio walkthrough review bar | Stop at `3` proven reviews | Standing bar for tutorial pages and audio walkthroughs (`3` reviews, not `10`); smallest touch-up only for stale audio |
| Adversarial plan review (first-time architecture) | Default `10`, cap `15` | Early stop allowed on a complete `0`-issue round |
| Cold implementation review | Floor `>= 3`, cap `15` | Run all `3` rounds even if round `1` is clean; hold for user call if unresolved after round `15` |
| Live-not-converged ship status | `>= 3` rounds + fixwave + re-check | Page shipped before a full `0`-defect `7`-persona round must be reported honestly as `"live, not converged"` |
| NotebookLM episode retries | Cap `3` (`2` for duration miss) | Generation-attempt cap only; untouched by review-round floors |
| Reasoning effort | Maximum on major tasks | Handle major architectural/complex tasks directly at maximum reasoning effort; delegate only bounded subtasks at matching thinking level |

## Four-Step Irreversible Destructive-Action Guard

Apply all four steps before executing any deletion, overwrite, truncation, cache/disk purge, list emptying, or unrecallable external publication:

1. **Step 1 — Classify reversibility:**
   - Check whether a concrete, verified restore path exists right now (git commit history on tracked files, named trash folder, verified backup file, or same-tool undo) and name that restore path explicitly.
   - Treat file deletion, permanent removal, overwriting the only copy, emptying a curated folder/notebook/collection, deleting generated media or disk caches, and unrecallable sending/publishing as **irreversible** whenever no verified restore path can be named.
2. **Step 2 — Read the user's instruction literally:**
   - Match the exact verb the user spoke to the exact object named, and execute nothing broader than that pair.
   - Treat short phrases such as **`"clean up"`**, **`"tidy"`**, **`"clear"`**, **`"sort out"`**, or **`"get rid of the mess"`** as **ambiguous** — they can mean organizing, archiving, renaming, or hiding, and **never** authorize deleting created files, videos, notebooks, records, drafts, or caches.
   - Obey `"do not regenerate"` or `"do not replace"` literally (leave empty rather than refilling), and carry prior clarifications forward across the workstream.
3. **Step 3 — Stop, show exact targets + safer alternative, and wait:**
   - Stop before touching any target. List the **exact paths or item names, exact item counts, and byte sizes** that the destructive action would remove.
   - State the safer reversible alternative alongside deletion (archiving, moving to trash, hiding, renaming, or testing one small reversible batch first).
   - Perform only safe non-destructive preparation while waiting (organizing, labeling, or writing a candidate list the user can strike items from).
   - Wait for an explicit user reply confirming the action and targets. A short `"yes"` or `"keep going"` counts as approval **only** when your immediately preceding prompt named the exact destructive action and exact target list.
4. **Step 4 — Act narrowly and read back the surface:**
   - Remove only the exact confirmed targets, leaving all similar unlisted items untouched (preferring a reversible trash/archive route whenever available).
   - Immediately probe and read back the live surface: report what was removed, what remains, free disk space / write-probe status if applicable, and whether a restore path still exists.
   - Halt at the first sign that impact exceeded the confirmed list, report exact scope immediately, and never disguise an unintended deletion as requested cleanup.
