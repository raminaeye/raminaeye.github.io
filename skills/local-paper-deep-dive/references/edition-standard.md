# Edition standard

## What an edition is

Sections in this fixed order, nothing truncated, nothing displayed shorter than stored: takeaway, core idea, intuition, key terms, method with stage computation diagrams, figures, experiment setup, evidence, comparisons, influence, why it matters, limitations, research question. Setup precedes evidence; figures follow the method they illustrate; the research question closes the edition.

Shape ranges (the prompts instruct these; the schema enforces them):

| Item | Range |
|---|---|
| Takeaway | at most 240 characters |
| Intuition and core idea | at most 700 characters each |
| Method summary | at most 1600 characters |
| Method stages | 3 to 5, each with a computation diagram (input, operation, output, one annotation rule) |
| Technical walkthrough steps | 3 to 5 |
| Key terms | 3 to 6 |
| Setup | at most 1300 characters |
| Evidence items | 3 to 5, each separating the reported finding from what it supports |
| Comparisons | 2 to 4, each contrasting a baseline with this paper and interpreting the difference |
| Influence signals | 2 to 4 |
| Limitations | at most 7 |
| Exact sections consulted | at least four and at most twelve |

A hand-built repair payload follows these prompt ranges, never the wider schema bounds: the schema is a storage bound, not an editorial one.

Reference standards: the DDPM edition is the format reference; the repaired LeWM edition (arXiv 2603.19312) is the quality reference. When in doubt, match them.

## Content rules

- **Verify every number against the paper before saving.** In the final pass, check each printed number, score, timing, count, and ratio against the paper's tables and text. A transposed digit is a failed edition. A number that cannot be traced to a specific table, figure, or sentence is cut, not carried.
- **Weak spots carry numbers.** Every result where a baseline beats this paper on a task the paper itself reports appears in the limitations with both scores in words (the paper's and the baseline's). A weak spot described only qualitatively while its numbers sit inside a figure image is a failed limitations section.
- **Name the world the evidence comes from.** The setup states in so many words whether evaluation is simulation, recorded data, or real hardware. A simulation-only paper gets the explicit sentence: all evaluation is in simulation, and the paper reports no real-world results. Benchmark names never carry this by implication.
- **Setup before findings, everywhere.** State what was trained or evaluated, on what data, what each task was, and what was measured before any finding appears. No stage detail, walkthrough step, or setup sentence reports a result; findings live in the evidence items only.
- **Findings and what they support stay separate.** No claim on the page is stronger than the paper's own.
- **Influence signals are verified or dropped.** Each names a checkable fact the reader confirmed in a source it opened. Ship fewer signals rather than one vague claim.

## Readability rules

- **Explain every term where it first appears.** Every technical term, acronym, and named method, in prose, stage diagrams, comparisons, evidence, limitations, captions, and question answers, gets a plain-words explanation of what it is and what it does at or before first use, in the flow of the same passage, in a phrase or one short sentence. The key-terms list is a recap, never a substitute: a term explained only there counts as unexplained. Restating jargon in other jargon is not an explanation: expanding AdaLN to only "adaptive layer norm" fails; describe the mechanism in familiar words (the action rescales and shifts the predictor's internal activations at each layer, so different actions steer the prediction differently). Before saving, scan the draft in reading order and confirm every first use carries its explanation.
- **Math restraint, governed by the cover test.** Cover each equation and read the prose: if a newcomer can still say what the method does, the equation is cut. An edition carries at most a small number of displayed equations, ideally one, the paper's central object (such as its training loss), and even that one must be readable at a glance. Detail serves the idea, not completeness.
- **Equations are displayed, never buried in prose.** A full equation (an equals sign with terms on both sides) never appears inside a sentence: not in the method summary, stage details, walkthrough prose, or teaching diagrams, and not as running text inside a stage diagram's input, operation, or output cells. Prose carries the meaning in words and may point to the displayed equation only where that is literally where it renders. Each surviving equation is written once, in its stage's annotation (rule) field, which the client renders as a displayed block: own line, larger type, generous line height and padding. Single symbols and short references (λ = 0.1, zₜ, SIGReg(Z)) may stay inline.
- **Plain names over repeated symbols.** Introduce each symbol once with its plain name, then use the plain name ("the predicted next summary", "the predictor"). Stage labels and diagram cells lead with plain words, the symbol small or absent. Put intuition before notation.
- **Specialist internals are cut to their intuition.** Statistic mechanics, tuning minutiae (projection counts, knot counts), and architecture trivia that do not change the story become the one plain sentence of intuition they exist for, or go. Evidence numbers stay; implementation trivia goes.
- **Readable Unicode notation only.** Greek letters, subscripts, ‖·‖², → written as Unicode. Never raw LaTeX: no backslash commands, no `_{...}`, no raw `$`. The save gate rejects them (below).
- **No truncation anywhere.** A field that cannot fit is restructured or the edition fails; the reader never sees a sentence cut mid-thought or a section silently shortened, at save time or at display time.
- **No em dashes** in anything the reader sees.
