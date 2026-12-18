# Stage 01: Intake and Plan

- **Read first:** `contracts/page-contract.md`
- **Input:** Topic name and primary sources (papers/docs, read first-hand).
- **Output:** Short per-page plan approved by the user.

## Steps
1. Define one focused topic per page, its category in `tutorials.json`, and its **single running example** (used in every equation Example and diagram).
2. Outline sections in strict `ORD-1` order: running example → intuition + figure → equation (Intuition / Mathematics / Example) → clarifying plot → code → interactive tool → variants → References last.
3. For every equation card, list its lines and namespaced term keys (`<card>-<eq>-<term>-1`).
4. For every figure, list the addressable SVG part IDs narration will point to.
5. For every interactive tool, list its 0-based `wtStep(ordinal)` stages.
6. Run a cold plan check against `PED-1`, `PED-2` (cut non-teaching metrics/trivia), `ORD-1`..`ORD-5` (`<= 3` representations per section before mechanism opens), `CODE-1` (code split by section), and `FMT-6` before writing HTML.

## Done when
- Every section follows `ORD-1` (no >2 equation cards stacked without a visual).
- The user approves the plan.

## Stop and ask the user if
- The topic wants to split across two pages or move categories.
- Primary sources are missing or behind a paywall.
