# Feeds and Data Rules

## Contents
- [Feeds (Recurring Content)](#feeds-recurring-content)
- [Data and Content Rules (Dashboards)](#data-and-content-rules-dashboards)

## Feeds (Recurring Content)
- **Beyond 30-second lookups:** every item must teach something non-obvious by checking official channels, primary releases, non-English sources, forums, and practitioner posts. A shallow sweep that finds nothing is a failed sweep.
- **Live publish-time freshness:** never carry prices, schedules, or availability forward from old timestamps or prior editions; drop or mark stale anything that cannot be re-verified live.
- **True cost to claim:** attach membership fees, shipping minimums, eligibility rules, and restrictions to every reported deal or saving.
- **Deduplicate and stay silent:** maintain a seen ledger; when a watch feed has zero newly qualifying items, emit nothing rather than filler noise.
- **Legible visuals at viewing width:** reject any chart, figure, or photo whose text or detail is unreadable at desktop feed width or `390px` phone width; select a legible visual supporting the same claim.
- **Displayed equations, never inline math walls:** render full equations (`=` with terms on both sides) on their own displayed block with breathing room. Reserve inline symbols for single variables or short parameter bindings (`λ = 0.1`), and never embed full equations inside prose sentences or diagram cells.
- **Math restraint (cover test):** cover an equation and read the surrounding prose; if a newcomer still understands what the method does, cut the equation. Introduce each symbol once with its plain name, use the plain name thereafter, keep evidence numbers, and condense tuning trivia to one sentence of intuition.
- **Explain every new term in place:** define technical terms, acronyms, and named methods in plain words at or before first use; a bottom glossary or jargon-for-jargon expansion does not pass.
- **Self-contained teaching diagrams:**
  - Accompany method explainers with clearly labeled explanation diagrams (never confused with source paper figures): a flow diagram tracing the core computation, plus a two-panel contrast diagram when avoiding a failure mode is the central insight.
  - Lead every label with plain words (never standalone symbols), use only terms already explained above, stack cleanly at phone width, and ensure a reader inspecting only diagrams and captions can state how the method works.
- **Source-traced numbers, zero truncation, setup before findings:** verify every number against its primary source (cut untraceable numbers), restructure rather than truncating fields, and state experimental setup (data, task, metric) before any result.
- **Paper editions follow `paper-deep-dive`:** read and enforce the `paper-deep-dive` skill (real extracted figures, notation and figure gates, sequenced repair, and `D1–D9` verification) before producing or repairing research-paper editions.

## Data and Content Rules (Dashboards)
- **Live open/closed verification:** check current operating status before displaying any venue; credible closure evidence (official channels, news, or on-the-ground user report) removes and permanently bans the listing rather than merely labeling it. Unresolvable items are labeled unverified and never shown as open.
- **Exact-listing outbound links:** verify every external link opens the exact entity (such as Place-ID Google Maps URLs), never a generic nearby search query.
- **External coverage diff gate:** compare seeded datasets against authoritative external top lists and local guides before completion; add or explicitly disposition every obvious missing entry.
- **Multi-source seeding research:** combine official directories, top-rated aggregators, event platforms, and local publications rather than copying a single listicle.
- **Verifiable components and live telemetry:** prefer server-rendered or deterministic assets over external runtimes blocked in test sandboxes (inspect generated assets visually and verify bounds/coordinate math), and add server-logged runtime outcome actions (timestamp, status, error code) for capabilities that only execute on real devices.
- **Pure read actions:** actions named or shaped as reads (`get*`, `list*`, `evaluate`, `preview`) must never mutate state, weights, or timestamps; persist derived builds only through explicit versioned write/publish actions (any first-open bootstrap exception must be an explicit documented contract).
- **Typed refusals, never silent `ok`:** every rejected write must return a structured non-ok status and machine-readable reason (unknown item, wrong scope, banned, stale version, missing precondition), including per-item refusal counts and names on batch writes.
- **Full-set ban guards:**
  - Populate ban guards from the project's full banned registry (canonical names, realistic spelling variants, IDs, and addresses) and screen every read and write path through that single guard.
  - Probe every banned entry with at least one realistic variant alongside positive passing controls, and document any partial-identifier coverage as an explicit gap.
- **Transform-first map zoom and pan:**
  - Apply pinch, drag, double-tap, and button zoom/pan immediately as a local transform over the on-screen map image and its overlaid pins, rings, and markers (`touch-action: none`, zero page-scroll or pull-to-refresh contention, zero network wait).
  - Fetch sharper server renders strictly in the background (stale-while-revalidate): swap in only if the viewport has not moved on, preserve exact center and scale, discard stale renders, and leave the live view untouched on timeout or error without swallowing user input.
  - Log exactly one diagnostic outcome (`requested`, `applied`, `discarded as stale`, or `failed`) with center and zoom per render, and size the diagnostics buffer so a full day of gestures never truncates silently.

Related: references/building.md, references/testing.md
