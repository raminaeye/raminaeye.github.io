# Rendered Verification and D1-D9 Convergence Checklist

## Fresh-Render Verification Method

Verify strictly on fresh rendered output in a real browser at both desktop (`1280px`) and phone (`390x844`) viewports per `../skill-authoring-and-testing/references/rendered-testing-craft.md`—never on stored JSON or grep alone.

1. Bridge the space's sandbox Unix socket to `127.0.0.1:8931` (matching figure blob hashes against stored rows before trusting any screenshot).
2. Capture and inspect desktop and `390px` screenshots personally, extract visibility-aware text in both resting and expanded states, and exercise every interactive control (`expander`, `like/dislike`, `refresh`, and typing into `question box` without submitting a live task).
3. Check every factual claim and number directly against the compiled paper PDF and tables—smooth prose that contradicts the paper fails.

## D1-D9 Pass/Fail Checklist (1 Fail Blocks Convergence)

| Gate | Pass Criteria at Both `1280px` and `390px` |
|---|---|
| **D1: Clean math** | `0` backslash commands, `$`, `_{`, `zhat`, `enc_theta`, `pred_phi`, `fig:` labels, `||`, or combining-char artifacts; every symbol defined in plain words nearby; Unicode quantities render cleanly |
| **D2: Real figures** | `4-6` real paper figures load at both widths (`0` broken images or caption-only fallbacks); captions verified against compiled PDF; number, teaching reason, once-per-set attribution, arXiv link, license note, and real-or-absent page ref visible |
| **D3: Zero truncation** | Rendered visible text equals full stored string on every field; rendered item counts equal stored counts; `experiment setup` precedes `evidence` |
| **D4: Teaching diagrams** | Every method stage computation diagram and `1-3` teaching diagrams render legibly; **DOM probe confirms `1` layout variant visible per width** (wide and narrow variants never render simultaneously); verifier states end-to-end computation in `1` sentence from diagrams alone |
| **D5: Newcomer cold read** | Cold reader answers in `1` sentence each from the page alone: what it does, why it matters practically, strongest evidence, and what it does not prove; section headings state paper-specific points |
| **D6: Paper accuracy** | Headline numbers match compiled PDF tables/text; `0` claims stronger than paper; weak spots carry both scores in `limitations`; explicit simulation-vs-real sentence present |
| **D7: UX & cadence health** | `0` console errors on load/scroll; `0px` horizontal overflow at `390px`; `0` clipped figures; controls exercised; exact `"every three days"` cadence copy (`references/operations.md`) |
| **D8: Process close-out** | Reader, implementer, planner, and verifier give explicit sign-off on the final render; `DATA-PLAN.md` updated in same pass; skill lessons filed via `feedback/FEEDBACK-REPORT.md`; unrun checks marked `UNTESTED` (including live-site host and question submission) |
| **D9: Fresh term sweep** | Rebuild term inventory from scratch from current visible text (never reuse prior round lists); every technical term, acronym, and method explained in plain words at or before first use (`key terms`-only = `FAIL`) |

## Standing Suites and Convergence Rule

- Run `scripts/run-standing-suites.sh <space-dir>` (`bun run test:notation`, `bun run test:figure-gate`, `bun run test:repair-gate`, `bun run typecheck`) after any save-path, prompt, or notation edit, plus `feed_check.py` and `fig_legibility.py` (resolving `WARN`s by inspecting rendered cards).
- **Convergence:** Requires `>= 3` verification rounds completed **and** `D1-D9` all passing on a single fresh render in the same round.
