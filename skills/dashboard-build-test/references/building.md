# Building Dashboards and UI Surfaces

## Contents
- [Getting Started](#getting-started)
- [Building the UI](#building-the-ui)

## Getting Started
1. **Write the user's job in one sentence:** for example, "show me strong places near me and let me rate them so recommendations improve." Cut or rebuild any screen that does not serve that sentence.
2. **Inventory surfaces before coding:** list every tab, section, and card type with one line stating the user decision it supports. A surface with no decision attached is clutter.
3. **Settle the data model first:** name the source of truth for every fact (seeded, live, or user-written). Store user feedback (votes, ratings, dismissals) as an append-only event log whenever history matters so derived profiles and rankings can rebuild cleanly and single events can reverse exactly.
4. **Audit runtime dependencies upfront:** list every external tile server, CDN, API, sensor, geolocation call, and permission. If the test environment cannot exercise a dependency, pick a verifiable alternative or add server-side outcome telemetry before building.
5. **Write the quality bar before gathering content:** record rating and review-count floors with their required live source, handling of below-bar items, and live open-status gates. Re-judge any pre-existing seed items against that bar.
6. **Treat context as a first-class input:** pass the selected context (city, account, date range) into search, lists, maps, and feeds through one generic mechanism. Never hard-code the first context into labels, logic, coordinates, or fallbacks; test a second and third context immediately.

## Building the UI
- **One primary action per screen:** lead with the core surface (such as the map for a location app). Create separate tabs only for distinct user jobs, never for layout overflow.
- **Transparent search and autocomplete:**
  - Stream autocomplete options from the active context as the user types, and show tappable disambiguation choices instead of guessing silently.
  - State the parsed interpretation in plain words: entity type (place, neighborhood, category), resolved name, and active search context.
  - Support names, neighborhoods, and intent/category queries ("Persian food", "face cream", "grocery store"), returning taste-ranked catalog matches first and quality-gated live finds second; return an honest empty state plus closest alternative rather than a dead-end box.
- **Actionable cards in place:**
  - Every surfaced card or search destination must support in-place actions (thumbs up/down, rate, pin, dismiss) right where it appears; "go to" navigation alone strands the item outside the feedback loop and fails the build.
  - Voting on an uncataloged live find or geocoder result must persist its real name, address, and coordinates through the standard save path so the vote updates the model.
  - Keep list and map synchronized on the exact same items and state; selecting a list item pans/highlights the map in the same interaction.
- **Date scaffolding only for dated contexts:** show day plans, day chips, and day filters in a dedicated planning tab only when the active context has real user dates (such as a scheduled trip). Undated contexts support search and rating without placeholder "First day / Second day" labels.
- **Never re-serve consumed items as fresh:** once voted, rated, or dismissed, an item permanently leaves the recommendation attention queue (liked items move to a saved view; downvoted items never return). Pull from the full unconsumed set, never a truncated top-N window that starves the feed.
- **Serve feeds from a pre-built store:**
  - Precompute ranked queues and store the payload so page open is a fast pure read; rebuild asynchronously in the background on votes, publishes, catalog edits, or refresh triggers (stale-while-revalidate).
  - Cache the last-served payload per context on the client for instant revisit rendering, and never replace an existing payload with a load-error screen ("couldn't load" applies only when zero payload exists for that context).
- **Evidence-based per-item personalization:** every "why this for you" line must cite a true attribute of the item and real user evidence (a named upvote, exemplar, or stated preference). Never repeat category templates; when no prior evidence links the user to an item, label it honestly ("new for you, picked on quality").
- **Zero agent-facing UI:** keep sweep counts, internal diagnostics, kept/removed tallies, and process narration out of product surfaces.
- **Honest local fallbacks:** label placeholders clearly and scope default map centers or fallback imagery strictly to the active context.
- **Consistent card numbers and single distance unit:** compute section and card distances/walk times/counts from one named anchor, and format every distance across the app with one shared single-unit formatter matching the user's locale (such as miles in the US; never dual metric/imperial strings or raw meters).
- **Zero overlap and zero filler:** allow only sanctioned floating controls that never cover interactive targets, screenshot-audit every tab at phone width, and delete any element whose purpose cannot be stated in one line.

Related: references/feed-and-data-rules.md, references/testing.md
