# Figures and Teaching Diagrams

## Extracted Paper Figures

- **Real paper figures only (`4-6` per edition):** Extract figures strictly from the paper's official source (for arXiv, map TeX figure environments to source assets and rasterize PDF figures to PNG bounded at `1600px`, `<= 5 MB` per edition, MIME-validated).
  - Never fill a figure slot with a generated, reconstructed, lookalike, or manually uploaded image.
  - The `no-visuals` fallback row exists solely to expose total extraction failure in data and never counts toward the `4`-figure floor.
- **Hard legibility selection thresholds:**
  - **Hard reject** any asset with width `< 480px`, height `< 96px`, aspect ratio `> 4`, whitespace fraction `>= 0.93`, or (`>= 2`-panel composite) per-panel width `< 260px` or per-panel height `< 64px` (filmstrips of tiny frames, extreme-aspect strips, mostly-whitespace plates).
  - **Soft demote** (keep only after unpenalized figures) when whitespace `> 0.85` or smaller dimension `< 700px`.
  - When a figure for a claim is illegible, substitute a legible results chart or table figure supporting the same claim, or ship fewer figures down to the `4`-figure floor. Resolve borderline figures by inspecting the rendered card at desktop and `390px` widths.
- **Compiled PDF figure numbering:** Cross-check figure numbers against the compiled PDF rather than trusting TeX source order alone (TeX order can shift figure numbers off by `1`).
- **Required metadata per figure:**
  1. Compiled paper figure number (`TeX` `fig:...` labels are internal bookkeeping and never displayed).
  2. Cleaned authored caption (see rule below).
  3. Real parseable PDF page reference (or omitted if unavailable).
  4. One-line teaching reason stating what the figure teaches.
  - Store and display kept figures in paper order (when hand-staging, order method/training figures first, then results, comparisons, and qualitative examples).
  - Display authors, paper title, arXiv ID, abstract link, and the personal-study attribution note **once per figure set**, never repeated per figure.
- **Cleaned captions (never claimed verbatim):** Detex removes TeX formatting commands, `\cite`, `\ref`, and `\label`, and lightly repairs broken spacing or approximation symbols while keeping `100%` of the paper's meaning, qualifiers, negations, and numbers.
  - Compare every detexed caption against the compiled PDF caption; repair any lost qualifier/negation/number or drop the figure.
  - **Never claim captions are verbatim on any surface** (client UI, plan, cron body, or skill).

## Inline SVG Teaching Diagrams

- **Required count (`1-3` per edition):** Stored in the `diagrams` field and rendered by the client as inline SVG under an `"Explanation diagram"` eyebrow.
  - Teaching diagrams are the edition's own explanatory aids: never call one a paper figure, never count one toward the `4-6` paper figures, and never place a result number inside one unless stated in `evidence`.
- **Diagram kinds and placements:**
  - **Mechanism diagram** (`kind: "flow"`, `placement: "mechanism"`): `2-6` steps tracing the central computation from real input to real output; renders immediately after `intuition` and before `key terms`.
  - **Contrast diagram** (`kind: "panels"`, `placement: "concept"`): Used when the key insight is a failure mode the paper avoids (`collapse`, `drift`, `forgetting`, `leakage`). Uses exactly `2` panels with named case headings, optional dot arrangement (`clustered`, `spread`, `single-point`, `two-groups`), and `1` note per panel explaining what is visible and why it matters; renders at the end of `method`.
- **Plain-word label caps and phone stacking:** Lead every label with plain words (an optional small symbol may follow, never stand alone, and every word must be plain or explained above). Diagrams stack cleanly at `390px` phone width at natural font size.

| Diagram Field | Character Cap |
|---|---|
| `title` | `<= 90` chars |
| `caption` (1 takeaway sentence) | `<= 240` chars |
| `step label` / `panel heading` | `<= 64` chars |
| `step sublabel` | `<= 90` chars |
| `arrow label` | `<= 48` chars |
| `panel note` | `<= 200` chars |

- **Cold-reader diagram test:** Looking solely at the teaching diagrams and captions (and separately at each method stage's `input -> operation -> output + rule` computation diagram), a newcomer must be able to restate how the method computes its output end to end.
