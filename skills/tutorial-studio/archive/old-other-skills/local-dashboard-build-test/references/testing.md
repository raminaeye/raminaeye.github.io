# Testing and Reporting

## Testing
1. **Environment-matched verification.** A test only verifies what its environment can produce. The artifact audit sandbox blocks map tiles and denies geolocation, so it verifies fallbacks, data, and logic, never a live map or a live GPS fix. State, for every claim, which environment produced the evidence.
2. **Verify in layers, strongest claim last.** (a) Ground truth from the real source: the paired device's own location, the live provider page. (b) The app's self-diagnostics, read back after real use. (c) Behavior probes that click through the real UI and capture snapshots. (d) Data and action calls. Layer (d) is necessary and never sufficient for a UI claim: "the API returns True Food Kitchen" did not mean the option appeared on screen.
3. **The snapshot rule.** A UI claim requires a snapshot of the actual screen in the actual state: the typing moment for autocomplete, the sheet after a selection, the feed with its cards. Read captures visually, not just for presence: overlaps, wrong-context content, stale items, and template text are visible defects.
4. **Test the class, not the instance.** Run the matrix across every context the feature spans: every city, every tab, every query kind. One passing instance proves one instance. When the user asks "did you try different cities?", the honest answer must already be yes.
5. **The page-by-page convergence pass.** Before calling a build done: every tab, every control clicked, every element checked for correctness and relevance to the active context and this user. Fix, re-snapshot, and repeat until one full pass finds nothing. Anything not fully exercised is named not converged, never rounded up.
6. **Three states only.** Every feature is **verified** (name the evidence), **failed** (name the symptom), or **untested** (name what the environment could not produce). "Should work" is not a state. A successful build is not evidence a feature works.
7. **Never ask the user to run your test.** Verify everything runnable from your seat. If only the user's device can produce the evidence, instrument the app and read its log yourself when their ordinary use generates it. Device-only rows stay labeled untested until then.
8. **Feedback becomes regression tests.** Every failure the user reports is appended to the project's regression suite in the same pass, in their words, with the test that would catch it and its current status. The suite re-runs after every build. A fix that is not in the suite will regress silently.
9. **Replace, do not re-patch.** When a feature fails twice the same way, stop patching: name the failing dependency and replace it with a verifiable, generic component.
10. **Dark-theme evidence.** A theme claim without dark frames is untested, not verified. Contrast claims cite live selectors only: inventory the components the shipped bundle actually renders before computing ratios; ratios computed on dead selectors are void evidence. Producing the frames is the hard part: the builder probe harness cannot force the scheme (its browser context is created without colorScheme and its protocol has no media control), and the one route that has worked, serving the shipped dist locally under Playwright `colorScheme: 'dark'` against production state (angle 3, 2026-10-13), depended on audit infrastructure live at that moment and has not been reproducible since. Until a seat demonstrates a dark-frame route end to end on the current build, report dark rendering as computation-verified and frame-unproven, and name the missing route instead of rounding up.

## Do / Do Not
Do:
- Build the generic mechanism first; let instances be data.
- Snapshot-prove UI claims at the layer the user touches.
- Read the app's own diagnostics before theorizing about a failure.
- Queue related changes into one build; never run two edits on one artifact at once.
- Clean the documents in the same pass as the fix: skill, project notes, memory. Delete superseded text instead of leaving contradictions.
- Report estimates as estimates and untested as untested.

Do not:
- Claim verified from API or action calls alone.
- Hard-code the first city, example, or user into logic, labels, or imagery.
- Template the personalization, or invent an evidence link that does not exist.
- Guess ambiguous input silently, or dead-end a search.
- Serve already-consumed items as recommendations, or let two surfaces contradict each other (list vs map, section vs card).
- Put agent-facing stats or narration in the product UI.
- Announce a fix before its verification line says verified.

## Output Contract
A verification report with one line per feature or surface: name, state (verified / failed / untested), and the evidence or the blocker. Content changes report counts: checked, added, removed, unverified. Open items are named with what would close them.

