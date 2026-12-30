# ASD-STE100 Small-LLM Authoring, Fleet Gates, and No-Loss Refactor

## Contents

- [ASD-STE100 Controlled-English Rules for Small LLMs](#asd-ste100-controlled-english-rules-for-small-llms)
- [When to Split vs Keep Whole](#when-to-split-vs-keep-whole)
- [Slim Index Anatomy and Single-Home Constants](#slim-index-anatomy-and-single-home-constants)
- [Fleet-Gate Invariants (SK-1 to SK-13)](#fleet-gate-invariants-sk-1-to-sk-13)
- [No-Loss Refactor Roles, Tiers, and Two-Pass Diff](#no-loss-refactor-roles-tiers-and-two-pass-diff)
- [New-Skill Creation Path and Fresh-Agent Tests](#new-skill-creation-path-and-fresh-agent-tests)

## ASD-STE100 Controlled-English Rules for Small LLMs

Ambiguity causes small or cold-context models to guess wrong. Write every skill instruction, system prompt, and subagent brief using Simplified Technical English (ASD-STE100) controls. Leave verbatim code, CLI commands, file paths, and verbatim user quotes untouched (paper figure captions in `paper-deep-dive` follow `../paper-deep-dive/references/figures-and-diagrams.md`: cleaned of TeX residue and never claimed verbatim):

1. **Sentence length caps:** Keep procedural instructions to **`<= 20` words** per sentence (`1` action per sentence or bullet). Keep descriptive context sentences to **`<= 25` words** (`<= 6` sentences and `<= 100` words per bullet or paragraph).
2. **Imperative mood with named actor:** Start procedural steps with a direct imperative verb and name who performs the action (`"Run preflight.py"` or `"The coordinator pauses 1 session"`, never `"Tests should be run"`).
3. **Approved verb forms only:** Use infinitive, imperative, simple present, simple past, simple future, or past participle as an adjective. Use `-ing` forms only as technical nouns or technical modifiers.
4. **One word per meaning and part of speech:** Define each domain term on first use and reuse the exact same noun or verb everywhere (`use` not `utilize`, `start` not `commence`, `stop` not `terminate`). Keep noun clusters to **`<= 3` words** (rewrite longer clusters with prepositions).
5. **Condition vs time:** Use `"if"` strictly for conditions and `"when"` strictly for points in time. Place safety-critical warnings immediately before the step they guard, stating the exact failure consequence.
6. **Tables over prose walls:** Convert multi-branch rules, thresholds, role splits, and audit checks into Markdown tables rather than multi-clause paragraphs.
7. **Zero vague quantifiers, hedging, or filler:** Ban vague words (`some`, `several`, `many`, `appropriately`, `if possible`, `maybe`, `when convenient`), contractions, idioms, em dashes, en dashes, emojis, and throat-clearing preambles. State exact numeric values and direct prohibitions (`"Do not bypass gates"`).

| Defective Prose | ASD-STE100 Rewrite |
|---|---|
| `Please kindly make sure the repo is clean before commencing builds, and update logs as appropriate.` | `1. Verify git status is clean. 2. Run the test suite. 3. If all tests exit 0, append one run-log row.` |

## When to Split vs Keep Whole

Measure skill size mechanically in words and lines, never by eyeball projections:

- **Split test:** Split a skill into a `SKILL.md` routing hub plus `references/*.md` when it serves **`>= 3` distinct task types** with materially different rule subsets. Investigate splitting whenever any two triggers fire: (a) one file exceeds `2,500` words across distinct tasks, (b) a common task needs `< 50%` of the file, (c) a topic applies to only one route, or (d) edits keep colliding across unrelated sections.
- **Keep whole:** Leave a cohesive single-flow skill under `~2,000` words in one file when partial loading would let an agent skip mandatory checks. Set boundaries by co-reading: merge files always opened together and separate disjoint audiences.

## Slim Index Anatomy and Single-Home Constants

`SKILL.md` is a routing hub (`<= 110` lines, `< 120` hard ceiling, `<= 1,000` words), structured in this fixed order:

1. **YAML Frontmatter:** `name` matching the exact folder name; single-line `description` (`30–350` chars, hard ceiling `1,024` chars) stating what the skill does and specific trigger phrases, with **zero dates and zero `.md` paths**. Never rewrite a working description during a refactor (byte-identity is an audit gate).
2. **Purpose:** One or two crisp sentences stating the outcome, with zero dates or time-sensitive framing.
3. **Stop Checks:** Global preconditions and hard locks printed before all routes in imperative form.
4. **Routing Table:** One ordered read list per task type, naming exact `references/*.md` paths, the failure prevented, and chaining any edit route into verification.
5. **Always Apply (`8–14` items):** Rules binding every route. Each one-liner must pass the **strict compression test**: drop **zero numbers, zero comparators, zero exceptions, and zero scope words** from its full-text home, and cite that home first.
6. **Where Things Live & Pointer List:** Exact tool/cross-skill paths plus every file in `references/` or `templates/` listed with a `"Read when..."` trigger. References sit **strictly `1` level deep** (`# Title`, blank line, `## Contents` if `> 100` lines, then content) and never instruct onward reads to other references.
7. **Failure Rules:** Full-text recovery and rollback rules closing `SKILL.md`.
8. **Single-Home Constants:** Build a constants table (`value`, `comparator`, `unit`, `role`, `single home`). Define each threshold or cadence in **one definitional home**; every other mention points to that home so copies never drift.

## Fleet-Gate Invariants (SK-1 to SK-13)

Run `python3 skills/tutorial-studio/tools/audit_skills.py` alongside mechanical line, word, bullet, and link checks. Every skill must pass `100%` of `SK-1..SK-13`:

| Gate | Requirement | Pass Criterion |
|---|---|---|
| `SK-1` | Valid YAML frontmatter | `name` matches exact folder name; single-line `description` is `30–350` chars with `0` dates and `0` `.md` file paths |
| `SK-2` | Impersonal role wording | `0` personal names, agent nicknames, or third-person chat-history pronouns; use `"the user"`, `"the coordinator (main)"`, `"worker sessions"`, `"the Content & Audio agent"`, `"the Skills & Tooling agent"` |
| `SK-3` | Zero incident or run tags | `0` historical filing numbers, message handles, or automated run identifiers anywhere in active skill files |
| `SK-4` | Zero dead host paths | `0` legacy machine directories, placeholder path tokens, or deprecated connector calls |
| `SK-5` | Zero lock residue | `0` leftover `.write-lock` files in any skill directory |
| `SK-6` | Zero orphan files | `100%` of files under `references/` and `templates/` appear by relative path in that skill's `SKILL.md` (`0` numbered `-1.md` fragments) |
| `SK-7` | Verified 1-level links | Every relative path (`references/...` or `../<skill>/SKILL.md`) resolves on disk; `0` reference-to-reference read chains |
| `SK-8` | File size & ToC budgets | `SKILL.md` `<= 110` lines and `<= 1,000` words; `references/*.md` `<= 2,200` words, with `## Contents` in lines `1–25` matching headings in order whenever `> 100` lines |
| `SK-9` | Scannable unit budget | Every bullet and paragraph outside fenced code blocks and Markdown tables is `<= 100` words |
| `SK-10` | Clean rule reconciliation | `0` dated top-rules sections and `0` inline override notes; delete superseded text in the same pass |
| `SK-11` | Single-home & compression | Every constant has `1` definitional home; always-apply one-liners preserve `100%` of numbers, comparators, exceptions, and scope words |
| `SK-12` | Fresh-agent route proof | Fresh test agents open every routed reference before executing its governed step (verified from tool-call logs) |
| `SK-13` | Executable skill steps | Every skill has `steps.json` and the `skill_guard.py` Quick Start contract |

## No-Loss Refactor Roles, Tiers, and Two-Pass Diff

1. **Separated roles (no agent holds `2` roles):**
   - **Implementer:** Snapshots original folder twice with SHA-256 checksums in `audit/`, builds mechanically counted rule/constant/identifier inventories, and extracts rule text verbatim by heading/sentence anchors into an external staging tree (line numbers are cross-checks only; run a blank-stripped completeness diff against snapshot).
   - **Cold Auditor (mandatory gate):** Receives **only** the rule inventory, verbatim approved-changes list, and new staged tree (never the original snapshot).
   - **Side-by-Side Auditor (Tier L):** Compares original snapshot and new tree directly.
   - **Test Runner & Judge:** Separate agents who run fixture tests from tool-call records and score transcripts without coaching.
2. **Refactor tiers (by mechanical rule count):** **Tier L** (`>= 60` rules or live-system multi-route skill: full 5-role protocol + full control); **Tier M** (`20–59` rules: implementer Pass 1 + cold Pass 2 + reduced 1-brief recall control); **Tier S** (`< 20` rules: cold audit + 1 route test, staging required whenever splitting files).
3. **Two-pass no-loss inventory diff (gate):** Compare modal strength, comparators, numbers, units, scope words, and operative examples row by row:
   - `SAME`: Full prescriptive strength preserved verbatim.
   - `APPROVED-DIFF`: Matches a pre-approved transform ID (e.g., prose-to-table with sorted value/comparator/unit diff empty, or duplicate constant turned into a pointer).
   - `WEAKENED`: Dropped qualifier, changed comparator (`>` vs `>=`), or shortened shared clause (blocks swap; restore verbatim).
   - `MOVED-ONLY`: Full strength placed in the wrong file (routing defect; move rule to true home).
   - `NOT-FOUND`: Rule or semicolon-joined second clause missing (blocks swap).
   - `STRENGTH-UNVERIFIED`: Targeted side-by-side reconciliation check; disagreements take the worse verdict.
   - **Load plausibility (`YES` / `NO`):** Cold auditor judges from `SKILL.md` alone whether an agent on that task route is instructed to open the file holding the rule. Any `NO` fails routing.
4. **Numeric, identifier, swap, and collateral gates:** Verify every constant (`value + comparator + unit`) and exact case-sensitive identifier count; verify every command and path on the live system; sweep workspace collateral (`EDIT`, `VALUES-CHECK`, `CONFIRM-ONLY`, `RECORD`, `0` `STALE`); swap atomically by copying `references/` first and writing `SKILL.md` last; retain snapshots past one production cycle.

## New-Skill Creation Path and Fresh-Agent Tests

1. Evaluate representative tasks without the skill first, then build a **sourced requirements inventory** (`INVENTED` unsourced rows are cut or confirmed before drafting) and design the routing table before writing prose.
2. Run a **forward and backward coverage diff** (`PRESENT` / `WEAKENED` / `NOT-FOUND` forward; every normative sentence traced to an inventory row or marked `DELIBERATE` backward).
3. **Fresh-agent harness rules:** Use isolated fixtures only (verify-type fixtures carry individually detectable seeded failures); answer agent questions solely with `"use the skill"` (coaching voids the run); log opened files strictly from **tool-call records**, never agent self-reports.
4. **Hard unopened-reference fail:** Any required reference left unopened or opened *after* the step it governs fails the skill's routing. For new skills, with-skill runs must beat the no-skill baseline and pass both positive and near-miss trigger briefs before activating pointers.
