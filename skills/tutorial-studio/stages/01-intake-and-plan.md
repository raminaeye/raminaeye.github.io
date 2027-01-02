# Stage 01: Intake and Plan

- **Read first:** `contracts/page-contract.md`, `contracts/diagram-contract.md`
- **Input:** Topic name and primary sources (papers, official model cards, READMEs, and code configs — read first-hand).
- **Output:** Source sheet, model-structure inventory, figure inventory, coverage map, and audited per-page plan passing `audit_plan.py` and approved by the user before any HTML is written.

## Steps
1. **Read primary sources first-hand & build a Source/Version Ledger:** Separate paper facts, checkpoint facts, code config facts, and undisclosed unknowns. Never borrow a v1.0 training recipe for v2.0/v3.0 without a primary source; render unknowns explicitly as unknown and never invent API names or corpus headlines. The source sheet lists, for each claim the page will make, the exact source, section/figure/table/config key, and version it belongs to; a claim with no source row is cut or marked unknown (`DIAG-25`). Geometry continuity across versions does not license recipe continuity. Extract the paper's own figures, captions, and exact numbers first-hand when the page uses them; search snippets are scouting, not planning, and check values are never planned from search results.
2. **Lock topic, placement & single running example:** Confirm category placement, subgroup, and page count (keep unresolved placement blanks blank — never start building across unsettled blanks). Choose one concrete running example used in every equation Example and diagram, plus a **First-Use Definition Ledger** ensuring every key entity is defined in visible prose on first mention (never silently inside closed dropdowns).
3. **Build an Actual Model Structure Inventory BEFORE visuals (`DIAG-26`):** Real internal blocks, tensor shapes, attention/masking, information-flow states.
   - Name: input representation/shapes, embedding/projection, positional/time encoding, context conditioning.
   - Repeated block full detail: norm placement, attention pattern, feedforward/MoE routing, residuals. Stack = repeated-block glyph, never N identical boxes (`DIAG-16`).
   - Output head + assembly, inference cache/state, training recipe only where it changes the mechanism seen.
   - Variants = difference inventory vs base, unknowns `?`. Forecasting/tabular covariates: origin-availability, fit-window, leakage table.
   - Non-model topic: state, update rule, inputs, outputs, where each part sits.
4. **Build a Counted Figure & Stepper Inventory (`DIAG-13`, `DIAG-26`):** Actual structure first, generic flowcharts last.
   - First architecture figure = actual structure, compact comparable grammar (`DIAG-19`): whole stack, then one block zoomed. Every mechanism part drawn/plotted somewhere; quantitative mechanisms get true plots (`DIAG-20`), one control changes geometry, readout recomputes.
   - Per figure: `viewBox`, boxes (`<= 7`), labels (`<= 10`), arrow routes, margins, geometry budget (widths, gaps, shafts, label size at 390px), SVG part IDs, 10-second cold-reader takeaway. Split crowded drawings, never shrink.
   - Arrows must not cross masked/future/forbidden regions; endpoint leakage is a plan defect, rechecked rendered.
   - Per tool: insight, rest state, fixed seed, `wtStep(ordinal)` stages, itemized height.
5. **Build an Equation & Code Honesty Inventory:** For every equation card, list its lines, symbols, shapes, namespaced term keys (`<card>-<eq>-<term>-1`), concept dropdown head, and linked figure parts. For every code block, list operations, scope, explicit omissions, line bands, and version pins (`CODE-1..5`).
6. **Outline sections in strict `ORD-1` order:** Running example -> intuition + structure figure -> equation (Intuition / Mathematics / Example) -> clarifying quantitative plot -> mechanism-only code -> interactive tool -> mechanism-contrast variants -> References last.
7. **Coverage check before build:** Every structure-inventory row maps to a section, figure, equation, code piece, or an explicit cut with reason. Unmapped rows block the build.
8. **Run cold adversarial plan review + Cross-Section Consistency Sweep:** 3 proven cold reviews minimum; first-time architecture topics run adversarial plan rounds up to 10 (cap 15) until a fresh round finds zero new findings. Each round mines generic lessons to main, collect only, never edits skill files in the build pass. Check `PED-1..3`, `ORD-1..5`, `DIAG-13`, `DIAG-26`, `CODE-1`, and `FMT-6..7`, then cold-read the entire plan as one system to verify first-use definitions, one-home claims, reference order, label counts, and settled start gates before writing HTML.

## Done when
- Source sheet, structure inventory, figure inventory, and coverage map exist and agree; every primary claim is version-scoped, every planned figure shows real model structure within `DIAG-13` caps, `ORD-1` holds, plan reviews pass with zero new findings in the last round, and all placement/scope blanks are settled. Blank stays blank, never a yes.

## Stop and ask the user if
- Category, subgroup, page count, or split boundaries remain blank or ambiguous.
- Primary sources are missing, undisclosed, or behind a paywall, or a version's structure is undisclosed and the page would have to guess it.
