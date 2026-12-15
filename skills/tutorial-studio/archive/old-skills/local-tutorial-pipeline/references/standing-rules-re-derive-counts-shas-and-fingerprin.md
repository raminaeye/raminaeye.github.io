## Re-derive counts, SHAs and fingerprints at each step

Full text: walkthrough references/verification.md, item 55 (the canonical home for this rule).

## Re-inventory every sweep fresh from live

A sweep plan re-inventories fresh from the live site when the sweep is planned, never trusts the old list. An inventory written from an earlier measurement goes stale as fixes land: pages lose their labels, counts move, and a page the old list never named carries the pattern. The planner measures the pattern on the live pages first hand, with the sweep's own stated method, and writes the fresh counts into the plan and the skill text. A stale figure kept as a live assertion is a defect in the plan, not a rounding error. Dated round history stays as history; only live assertions are corrected.

Ramin's flag of 2026-11-28, from live rl-alignment: the deferred What/Why/How label sweep inventory (7 pages, 45 units, 135 labels) missed PPO's 15 labels and rl-alignment entirely. The fresh re-inventory of 2026-11-28 measured the labels on live with the strong-label pattern (`<strong>What.</strong>`, `<strong>How.</strong>`, `<strong>Why.</strong>`) after removing script, style and SVG blocks: the sweep is 6 pages, 40 units, 120 labels (rl 10 units, 30 labels; q-learning, sarsa, dqn, double-dqn, dueling-dqn 6 units, 18 labels each); rl-alignment carries 8 units, 24 labels and gets a full fix with all the latest skills, not the sweep; PPO and REINFORCE carry 0; Reward Models carried 21 live and is fixed, live 2026-11-28 10:53 CET, 0 labels; RLHF carries 18 and GRPO 24 and both lose their labels in their GRPO fixes; rl-methods carries 51 in its own fix.

Canonical home: the pipeline skill (this file).

## Three-part equation structure, whole first then term by term

See the tutorial-writing skill rule 20. Canonical home: ~/workspace/custom-skills/local-tutorial-writing/SKILL.md. Superseded in part 2026-11-27 by the whole-first rule: the full equation is displayed first, then the Mathematics part breaks it down term by term; the "never open with the whole equation at once" part of term-first no longer governs. Always-apply item 15 and references/build-the-writing-standard-lives-elsewhere.md, build-a-stale-render-server-invalidates-re.md ("Whole first, then the breakdown") govern.

## Figure legend rule

See the tutorial-writing skill rules 13 and 19. Canonical home: ~/workspace/custom-skills/local-tutorial-writing/SKILL.md.

## KaTeX equation standard

See the tutorial-writing skill. Canonical home: ~/workspace/custom-skills/local-tutorial-writing/references/equations-and-code.md item 1.

## Tool rules

See the tutorial-writing skill rule 8. Canonical home: ~/workspace/custom-skills/local-tutorial-writing/SKILL.md.

## Render-based verification

Verify by rendering in a real browser at 1280, 390 and 360 px, reading visible text cold and viewing screenshots; grep is a secondary sweep only, after the read. A report without rendered evidence is invalid. Canonical home: `~/workspace/custom-skills/local-testing-craft/SKILL.md` and `~/AGENTS.md` ("Render-based verification, never grep-based").

## No em dashes

No em dashes anywhere, in the page, the plan, the notes, or any message to Ramin.

## Six gates

First-use, examples, concept-before-algorithm, intuition, visual organization, restate. Each gate passes or fails as follows (from the RL plan section 3.1, which is the source; the definitions below govern in this skill).

- First-use: every named method, game, acronym, product and term has its introducing sentence in plain words. It fails one step early, not only one section early: a word named in a lead line, a figure paragraph, a caption or a why needs its gloss in that same line, or the line must not name it. The check covers lead lines, figure paragraphs and why text, not only section prose and tables.
- Examples: every example traces to the page's running example or is introduced in plain words. An example that does neither fails.
- Concept-before-algorithm (P93): the concept is taught before the algorithm that uses it. An algorithm introduced before its concept fails.
- Intuition: every method explanation opens with a picture sentence, states what the method does, the problem it solves and why it matters, gives the mechanism in one sentence, and states what the reader should expect to see when it works. A unit whose opening is only a concept sentence, or whose explanation never says what to expect when it works, fails. The what, the why and the how live in flowing prose, with no labels (item 19).
- Visual organization: subheads in order, one unit per method, each unit fits one phone screen at 390 px, and headings and name lines pass a cold-reader test. A unit that overflows one phone screen or a heading that needs its section to decode it fails.
- Restate: no "Equation N, line M" pointer survives in any why or prose on the page; each pointer is replaced by a restatement of what that line says, in words and math, right there, and the build shows zero instances by rendered check before it clears review.

The RL plan's section 12 says "five gates" (line 177), and the phrase also appears in `PLAN-GRPO-ORDER.md` line 157. The "five" is stale; restate is the sixth.

## No-questions order

Ramin's order of 2026-11-25 23:24 CET, "I told you no more asking questions from me keep going". Decide and proceed; report what was decided. Do not put decisions to him as options. Canonical home: `~/MEMORY.md`.

## Generic-fix rule

When he flags one instance, fix the whole class everywhere and add the pattern with his words, date and a test. A fix that covers only the instance that failed is a patch and will fail again at the next boundary. Canonical home: `~/AGENTS.md` ("Generic fix over patch fix") and the tutorial-writing skill rule 12. The walkthrough version of it, ordered 2026-11-26: build one generalized path callable for any tutorial, not something that just works for one tutorial.

## Less is more

See the tutorial-writing skill rules 1 and 2. Canonical home: ~/workspace/custom-skills/local-tutorial-writing/SKILL.md.
