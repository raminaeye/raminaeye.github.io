# Building Dashboards and Feeds: The Generic Guide

## Purpose
Dashboards and feeds fail silently: they depend on services the test environment cannot produce, they hard-code the first example they were built for, and they get reported as working from evidence one layer below the claim. This guide is the start-to-finish method that prevents that: define the job, build one generic mechanism, verify at the layer the user actually touches, and let the user's own feedback become the regression suite.


## Route by task

- **BUILD** (start, build, or edit a dashboard or feed). Read references/building.md in full. When the build carries recurring content or a seeded dataset, continue into the CONTENT route; every build ends by running the VERIFY route. The failure this prevents is a build that skips the data model, the dependency audit, or the second context.
- **CONTENT** (produce or fix feed content, seed or audit a dataset). Read references/feed-and-data-rules.md in full. Its data rules are gates, not background: live open-status verification, live listing rating and review-count verification, exact-listing links, and the coverage diff run before anything is called done. Content work ends by running the VERIFY route on what it changed. The failure this prevents is content shipped stale, below the bar, or unverified against its source.
- **VERIFY** (test a build, report whether a feature works). Read references/testing.md in full. The failure this prevents is a claim reported from the wrong layer, from one instance, or without evidence.

## Always apply, whichever route

1. Write the user's job in one sentence; every surface must serve it. (full text: references/building.md, Getting Started)
2. Build the generic mechanism first; let instances be data. Never hard-code the first context into logic, labels, imagery, or fallbacks. (full text: references/building.md, Getting Started and Building the UI; references/testing.md, Do / Do Not)
3. No em dashes in anything the user reads. (full text: Standing Rules, below)
4. Three states only: verified (name the evidence), failed (name the symptom), or untested (name what the environment could not produce). (full text: references/testing.md, Testing)
5. Never announce a fix before its verification line says verified. (full text: references/testing.md, Do / Do Not)
6. Call a fix done only when it passes the durable fix contract below. A sandbox render, a test copy, or an action call returning success is not done. (full text: Durable fixes, below)
7. Show a place's rating and review count only as read from its own live Google Maps listing at presentation time. A count from an aggregator, a search snippet, or research-time notes is not evidence for the number shown. When sources conflict on a count, or no live listing count can be read, drop the count from the card and the map entirely, never present it as fact.
8. Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

Where things live:
- This guide is the canonical generic method. Project-specific rules live in the project's own documents, not here.
- Paper deep dives: the paper-deep-dive workspace skill (~/workspace/custom-skills/local-paper-deep-dive/SKILL.md) is the standard; this guide's feed bullets are its summary. (full text: references/feed-and-data-rules.md, Feeds)
- General testing method (snapshots, evidence discipline): the testing-craft workspace skill.

## Pointer list

- references/building.md - read this when you start, build, or edit a dashboard or feed: the user's job, the data model, the dependency audit, the context rule, and every UI rule.
- references/feed-and-data-rules.md - read this when you produce or fix feed content, or seed and audit a dataset: feed rules, math and term rules, data and content rules.
- references/testing.md - read this when you test a build or report whether a feature works: layered testing, the convergence pass, the do and do-not lists, and the output contract.

## Durable fixes

- Fix the root cause at the central mechanism, not at the surface that happened to fail.

- Trace a silent drop to the layer that owns it before patching a view. A photo that never survives the download or save layer is fixed there, with a fallback the store can keep, not by repairing one card.

- Enforce saved user feedback in the data layer, so it holds in the feed, in counts, and in every other surface that reads the same data. Saving a dislike, a ban, or a preference while only dimming one view is not a fix.

- Treat carried over, merged, or snapshotted data as stale until a live sweep verifies it. Never present an old snapshot as live because a merge moved it.

- Rebuild shared state for every context it serves, not only the context where the change was made. A vote, rating, or model update that refreshes one city, tab, or list while the others keep serving the old state is a partial fix.

- Read back the production surface after the fix, from live data or the live page, and name that readback in the report. The readback must show the corrected behavior itself, such as the photo loading, the rejected item absent, or the control responding, not only that a build succeeded.

- Leave a standing guard that would catch the same failure if it returned. Use a watchdog content check on the live surface, a validation on the save path, or a filter enforced in the data layer, and name the guard in the report.

- Report any fix that lacks one of the three parts, central fix, production readback, or standing guard, as not done, and name the missing part instead of announcing completion.

## Standing Rules
- No em dashes in anything the user reads.
## Available connectors

Use muse.connector_search to find the current connector docs before following recovered instructions.
