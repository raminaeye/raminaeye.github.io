---
name: dashboard-build-test
description: Design, build, populate, and browser-verify interactive web dashboards and recurring feeds across contexts, desktop and mobile viewports, and live data gates.
---

# Building Dashboards and Feeds

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start dashboard-build-test
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack dashboard-build-test <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate dashboard-build-test --set report_file=<report.json>
```

## Purpose
Dashboards and feeds fail silently when they rely on capabilities the test environment cannot produce, hard-code their first example context, or claim completion from API calls one layer below the UI. Define the user's job, build one generic mechanism where instances are data, verify at the rendered layer the user touches, and turn user feedback into standing regression tests.

## Route by Task
- **BUILD** (start, build, or edit a dashboard or feed): read `references/building.md` in full. If the build includes recurring content or a seeded dataset, also run **CONTENT**. Close every build with **VERIFY**.
- **CONTENT** (produce or repair feed items, seed or audit a dataset): read `references/feed-and-data-rules.md` in full. Live open-status checks, live listing rating/review-count checks, exact-listing links, and external coverage diffs are blocking gates. Close with **VERIFY**.
- **VERIFY** (test a build or report feature status): read `references/testing.md` in full before claiming any surface works.

## Pointer List
- `references/building.md`: user job definition, surface inventory, data model, runtime dependency audit, context-as-input architecture, and UI interaction rules.
- `references/feed-and-data-rules.md`: recurring feed quality, equation and diagram legibility, live listing verification, typed refusals, ban guards, and transform-first maps.
- `references/testing.md`: environment-matched layered verification, visual snapshot rules, multi-context convergence passes, dark-theme evidence, and verification report format.

## Always Apply
1. **One-sentence user job:** write the user's job in one sentence; cut or rebuild any surface that does not serve a real decision for it (`references/building.md`).
2. **Generic mechanism first:** let cities, categories, accounts, and examples be data; never hard-code the first context into logic, labels, imagery, or fallbacks (`references/building.md`).
3. **No em dashes:** never output em dashes in anything the user reads.
4. **Three verification states only:** report every surface as **verified** (name rendered evidence), **failed** (name symptom), or **untested** (name what the environment could not produce) (`references/testing.md`).
5. **Verify before announcing:** never announce a fix before its verification line reads **verified** (`references/testing.md`).
6. **Live Google Maps listing counts only:** show a place's rating and review count only as read from its own live Google Maps listing at presentation time; never use aggregator snippets or research notes, and omit the count completely when sources conflict or no live count can be read.
7. **Domain skill handoff:** when producing, repairing, or verifying research-paper feed editions, apply the `paper-deep-dive` skill alongside `references/feed-and-data-rules.md`.

## Durable Fixes Contract
Call a fix done only when all three parts below are complete (central fix, production readback, and standing guard); if any part is missing, report the fix as **not done** and name the missing part:
1. **Fix at the central mechanism:** repair the root layer rather than patching one failing card or view. Trace silent drops (such as stripped photos) to the download/storage layer and add a durable store fallback.
2. **Enforce feedback in the data layer:** persist dislikes, bans, ratings, and preferences in the central store so feeds, counts, maps, and search all reflect them immediately.
3. **Treat snapshots as stale:** re-verify carried-over, merged, or snapshotted datasets with a live sweep before presenting them as current.
4. **Rebuild shared state across all contexts:** ensure a vote, model update, or catalog change refreshes every city, tab, or list it affects, not only the active view.
5. **Read back the live production surface:** verify the corrected behavior directly on live data or the rendered live page (photo loaded, banned item absent, control responding), not merely a passing build or action call.
6. **Leave a standing guard:** add a live watchdog check, save-path validator, or data-layer filter that blocks the same defect class from returning, and name that guard in the report.
