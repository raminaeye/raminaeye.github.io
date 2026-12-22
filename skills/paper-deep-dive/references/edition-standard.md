# Edition Standard

## What an Edition Is

Render every edition in this fixed section order with zero truncation at save time or display time:
`takeaway`, `core idea`, `intuition`, `key terms`, `method` (with stage computation diagrams), `figures`, `experiment setup`, `evidence`, `comparisons`, `influence`, `why it matters`, `limitations`, `research question`.

- Place `experiment setup` before `evidence`.
- Place `figures` immediately after the `method` they illustrate.
- Close the edition with `research question`.
- Follow the prompt editorial bounds below (never stretch hand-built repair payloads to wider storage-schema bounds). Match the DDPM edition for format and the repaired LeWM edition (`arXiv:2603.19312`) for quality.

| Item | Editorial Bound |
|---|---|
| Takeaway | `<= 240` characters |
| Intuition and Core idea | `<= 700` characters each |
| Method summary | `<= 1,600` characters |
| Method stages | `3-5` stages, each with a computation diagram (`input`, `operation`, `output`, `1` annotation rule) |
| Technical walkthrough steps | `3-5` steps |
| Key terms | `3-6` terms |
| Experiment setup | `<= 1,300` characters |
| Evidence items | `3-5` items, each separating the reported finding from what it supports |
| Comparisons | `2-4` items, each contrasting a baseline with this paper and interpreting the difference |
| Influence signals | `2-4` verified facts |
| Limitations | `<= 7` items |
| Exact sections consulted | `4-12` sections |

## Content Rules

- **Verify every number against the primary paper:** Check every printed number, score, timing, count, and ratio against the paper's tables and text before saving. Cut any number that cannot be traced to a specific table, figure, or sentence. A transposed digit fails the edition.
- **Weak spots carry exact numbers:** Whenever a baseline beats this paper on a reported task, list that result in `limitations` with **both** scores stated in words (this paper's score and the baseline's score). Describing a weak spot only qualitatively while its numbers sit inside a figure image fails `limitations`.
- **Name the evaluation world explicitly:** State in `experiment setup` whether evaluation runs in simulation, on recorded data, or on real hardware. Simulation-only papers must carry the explicit sentence: `"All evaluation is in simulation, and the paper reports no real-world results."` Never rely on benchmark names to imply this.
- **Setup before findings everywhere:** State what was trained or evaluated, on what data, on which tasks, and with which metric **before** any finding appears. Do not place results inside stage details, walkthrough steps, or setup sentences; findings live strictly in `evidence` items.
- **Separate findings from interpretation:** Keep reported findings distinct from what they support, and never state a claim stronger than the paper's own claim.
- **Verify or drop influence signals:** Every influence signal must state a concrete, checkable fact confirmed in an opened source. Ship fewer verified signals rather than one vague claim.

## Readability Rules

- **Explain every term at or before first use:** Give a plain-words explanation of what every technical term, acronym, or named method is and does in the flow of the first passage where it appears (across prose, stage diagrams, comparisons, evidence, limitations, captions, and question answers).
  - The `key terms` section is a recap only; a term explained solely in `key terms` fails `D9`.
  - Never define jargon solely with other jargon: expanding `AdaLN` only to `"adaptive layer norm"` fails; state the concrete mechanism in familiar words (for example, how the action rescales and shifts internal activations at each layer).
- **Math restraint via the cover test:** Cover each equation and read the surrounding prose; if a newcomer can already state what the method does, cut the equation. Keep at most a small handful of displayed equations (ideally `1` central training loss or objective readable at a glance).
- **Display equations on their own line:** Never embed a full equation (`LHS = RHS`) inside a running sentence in method prose, stage details, walkthrough steps, or stage diagram cells (`input`, `operation`, `output`). Write each surviving equation once in its stage `annotation` (`rule`) field so the client renders it as a padded display block. Short inline symbols (`λ = 0.1`, `zₜ`, `SIGReg(Z)`) are allowed.
- **Plain names over repeated symbols:** Introduce each symbol once alongside its plain name, then use the plain name (`"the predicted next summary"`, `"the predictor"`). Lead stage labels and diagram cells with plain words.
- **Cut specialist internals to intuition:** Replace statistical-mechanics detours and tuning trivia (projection counts, knot counts) with `1` plain sentence stating why they exist, or cut them. Keep evidence numbers; drop implementation trivia.
- **Readable Unicode notation only:** Write Greek letters, subscripts, `‖·‖²`, and `→` as Unicode. Never write raw LaTeX backslash commands, `_{...}`, or `$`.
- **Zero truncation and zero dashes:** Restructure any field that overflows its budget rather than cutting a sentence short, and never output em dashes or en dashes.
