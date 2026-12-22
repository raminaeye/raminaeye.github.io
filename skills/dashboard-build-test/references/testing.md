# Testing and Reporting

## Contents
- [Layered Verification Rules](#layered-verification-rules)
- [Do and Do Not](#do-and-do-not)
- [Output Contract](#output-contract)

## Layered Verification Rules
1. **Environment-matched claims:** a test proves only what its environment can produce (for example, an isolated sandbox blocking external map tiles or GPS proves fallbacks and state logic, never live tiles or device GPS). Name the environment behind every claim.
2. **Verify in layers, strongest claim last:**
   - **(a) Real-world ground truth:** live provider listing or paired physical device state.
   - **(b) App self-diagnostics:** server-recorded telemetry read back after real interaction.
   - **(c) Rendered UI behavior probes:** real browser interaction with visual snapshots at desktop and mobile widths.
   - **(d) Data and action calls:** necessary foundation, never sufficient for a UI claim.
3. **Visual snapshot proof:** capture the actual rendered screen in the exact state claimed (autocomplete mid-typing, detail sheet post-selection, populated feed cards) and inspect captures visually for overlaps, wrong-context leakage, stale items, or template text.
4. **Test the class across contexts:** execute the matrix across multiple cities/accounts, every tab, and every query class (exact name, neighborhood, category intent). One passing example proves only one instance.
5. **Page-by-page convergence pass:** click every tab and interactive control at desktop and phone viewports, fix defects, and re-snapshot until one complete sweep finds zero issues. Anything unexercised is reported as **not converged**.
6. **Three states only:** classify every feature strictly as **verified** (cite rendered evidence), **failed** (cite symptom), or **untested** (cite environment blocker). Never use "should work" or treat a clean compile as functional proof.
7. **Never outsource testing to the user:** run every check reachable from your environment; for device-only capabilities, ship outcome instrumentation and read back the device log after normal use while keeping the row **untested** until observed.
8. **Turn user feedback into regression tests:** append every user-reported failure to the standing regression suite in the same pass, preserving the user's exact failure description, the automated check that catches it, and its current status, and re-run the full suite on every build.
9. **Replace twice-failed dependencies:** when a mechanism fails twice the same way, stop patching it and replace the brittle dependency with a deterministic, verifiable component.
10. **Dark-theme evidence:**
    - Inventory live selectors actually rendered by the shipped bundle before computing contrast ratios (ratios on dead selectors are void), and never mark dark theme **verified** without dark-mode rendered frames.
    - Render the shipped bundle under Playwright with `colorScheme: 'dark'` against live or captured state; if the active harness cannot emulate `colorScheme: 'dark'`, report dark mode as computation-verified and frame-unproven, naming the missing capture route.

## Do and Do Not
**Do:**
- Build one generic mechanism first and represent instances as data.
- Prove UI claims with visual snapshots at the layer the user touches.
- Read app diagnostics before guessing about failure causes.
- Batch related edits into a single build rather than running concurrent builds on one artifact.
- Update project docs and regression lists in the same pass, deleting superseded rules.
- Label estimates as estimates and unexercised paths as untested.

**Do Not:**
- Claim **verified** from backend API or action responses alone.
- Hard-code the first city, sample account, or test user into logic, labels, or fallback assets.
- Fabricate personalization with repeated category templates or invented preference links.
- Guess ambiguous search queries silently or leave dead-end empty results.
- Re-serve already-voted items in recommendation queues or let list and map states disagree.
- Expose agent diagnostics, sweep tallies, or process narration in product UI.
- Announce completion before the verification table reads **verified**.

## Output Contract
- **Per-surface verification table:** feature/surface name, state (`verified` / `failed` / `untested`), and exact evidence or environment blocker.
- **Content audit counts (when data changed):** items checked, added, removed, and unverified.
- **Open items:** explicit list of remaining gaps and the concrete step required to close each one.

Related: references/building.md, references/feed-and-data-rules.md
