## Plan gate: check the plan against every piece of feedback first

Before the fixed plan comes back, check it against every piece of feedback given so far. The plan gets fixed first, then the first tutorial starts. The audio walkthrough must carry all of Ramin's feedback so far. A plan that has not been checked against every piece of feedback is unfinished, and no transcript work starts from it.

## The foundation proof

The rl-methods re-voice is the foundation proof. It is built from the transcript verified against the final page. It is the one generation for rl-methods. Before any next walkthrough is generated, the foundation must pass end to end: audio at 96k, Helio, with the sidecar carrying the measured timings; the marker on the correct paragraph for every segment, verified directly by reading the marker position, not just by the check sweep (the sweep does not verify the marker is on the correct paragraph for prose); live player checks at or above the live baseline (rl-methods 52 of 56, 0 failed, after the harness items and the bar wrap are both fixed; the dated 2026-11-28 re-run is 50 of 56, the bar wrap fix not yet landed); the equation segments from the reviewed equation plan, term by term, then the gist, then the Intuition, Mathematics and Example blocks, read verbatim as written.

The player fixes are part of the foundation, not separate work. The row box, the P37 step-back fix, and the section 3 marker off-by-one fix all land and are verified before the next walkthrough is generated, because the same resolution code serves every tutorial. A player defect found later would force a re-check of every placed walkthrough, so the player is proven first.

## Why one generation saves tokens

One generation per tutorial, no redo. The foundation proof absorbs the iteration. Later tutorials follow the proven process instead of repeating it. Plan carefully first. Every build is planned, reviewed with adversarial reviews for a default of 10 rounds, capped at 15 rounds, then implemented, so the build is right the first time. No NotebookLM work. It is stopped by Ramin's order, so no tokens go to episodes that will be replaced. The player is proven once, on the foundation, instead of being fixed per tutorial.

## Stale in the program plan, do not read as current

- "What is live now" lists only the rl-methods and Policy Gradients walkthroughs. Canonical counts: 28 walkthroughs per page (27 single plus Multi-Agent RL as one walkthrough in two parts); 29 parts in the tree (27 single parts plus Multi-Agent RL's two parts); the manifest carries 28 entries, one per page; the inbox holds 29 canonical sidecars, one per part; 5 entries are visible on their pages (4 single: ppo, reinforce, reward-models, rl-alignment, plus Multi-Agent RL in two parts), 23 hidden-but-present, measured 2026-11-30; Q-learning is one of the 27 singles, hidden-but-present, in the tree and in the manifest but not visible on its page. Re-derive the visible count fresh whenever a page moves: fetch the live manifest, compare each entry's source_fingerprint against the SHA-256 of its live page, and restate the clause from that measurement (Multi-Agent RL's manifest entry carries no source_fingerprint; use the shared fingerprint from the player registry). Multi-Agent RL went live 2026-11-30 as main 23013b02, the 28th walkthrough placed (Q-learning hidden-but-present).
- "The order" lists the GRPO chain order. Scope is now also RLAIF and Constitutional AI, the six after rl-alignment.
- The foundation section describes the rl-methods re-voice as in progress. It is done and live since 2026-11-26.
- The transcript rewrite program names Double DQN, Dueling DQN, REINFORCE, Actor-Critic, PPO as without audio yet. All five are live now. The rewrite program itself is parked, not cancelled. Related: references/cleanup-and-repair-generate-once-only.md, cleanup-and-repair-rlaif-repair-refinements.md (the deferred transcript rewrite program).
