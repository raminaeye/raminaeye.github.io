# Stage 01: Intake and Plan

- **Read first:** `contracts/page-contract.md`, `contracts/diagram-contract.md`
- **Input:** Topic name and primary sources (papers, official model cards, READMEs, and code configs — read first-hand).
- **Output:** Audited per-page plan passing `audit_plan.py` and approved by the user before any HTML is written.

## Steps
1. **Read primary sources first-hand & build a Source/Version Ledger:** Separate paper facts, checkpoint facts, code config facts, and undisclosed unknowns. Never borrow a v1.0 training recipe for v2.0/v3.0 without a primary source; render unknowns explicitly as unknown and never invent API names or corpus headlines.
2. **Lock topic, placement & single running example:** Confirm category placement, subgroup, and page count (keep unresolved placement blanks blank — never start building across unsettled blanks). Choose one concrete running example used in every equation Example and diagram, plus a **First-Use Definition Ledger** ensuring every key entity is defined in visible prose on first mention (never silently inside closed dropdowns).
3. **Build an Actual Model Structure Inventory BEFORE visuals (`DIAG-26`):** List the real internal blocks, tensor shapes, attention/masking patterns, and information-flow states (including an origin-availability, fit-window, and leakage table whenever forecasting or tabular models use covariates).
4. **Build a Counted Figure & Stepper Inventory (`DIAG-13`, `DIAG-26`):** Put actual model structure diagrams first and generic flowcharts last. For every planned figure, specify `viewBox`, box count (`<= 7`), non-numeric label count (`<= 10`), arrow routes, margins, and SVG part IDs narration will target; split crowded drawings across sequential figures or sub-drawings rather than shrinking. For every interactive tool, list its insight, rest state, fixed seed, `wtStep(ordinal)` stages, and itemized height.
5. **Build an Equation & Code Honesty Inventory:** For every equation card, list its lines, symbols, shapes, namespaced term keys (`<card>-<eq>-<term>-1`), concept dropdown head, and linked figure parts. For every code block, list operations, scope, explicit omissions, line bands, and version pins (`CODE-1..5`).
6. **Outline sections in strict `ORD-1` order:** Running example -> intuition + structure figure -> equation (Intuition / Mathematics / Example) -> clarifying quantitative plot -> mechanism-only code -> interactive tool -> mechanism-contrast variants -> References last.
7. **Run cold adversarial plan review + Cross-Section Consistency Sweep:** Check `PED-1..3`, `ORD-1..5`, `DIAG-13`, `DIAG-26`, `CODE-1`, and `FMT-6..7`, then cold-read the entire plan as one system to verify first-use definitions, one-home claims, reference order, label counts, and settled start gates before writing HTML.

## Done when
- Every primary claim is version-scoped, every planned figure shows real model structure within `DIAG-13` caps, `ORD-1` holds, cold plan review passes, and all placement/scope blanks are settled.

## Stop and ask the user if
- Category, subgroup, page count, or split boundaries remain blank or ambiguous.
- Primary sources are missing, undisclosed, or behind a paywall.
