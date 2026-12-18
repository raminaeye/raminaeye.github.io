# Inline Formatting Cheat Sheet (`FMT-1` to `FMT-7`)

Use one canonical format per kind across and within every tutorial so the same kind of thing always looks the same way.

| Kind | Exact HTML | Never do this |
|---|---|---|
| **1. Math variable / expression** | `<var>\(\pi(a \mid s)\)</var>` | Bare `\(\pi(a \mid s)\)` without `<var>`, or flattened subscripts (`xt`) |
| **2. Teaching / computed number** (values, probabilities, thresholds, dimensions) | `<var class="num">0.81</var>` | Plain unstyled number when comparing quantities |
| **2b. Structural ordinal** (`Figure 2`, `Section 3`, `two layers`) | Plain text (`Figure 2`) | Wrapping structural ordinals in `<var class="num">` |
| **3. Key technical term / technique** | `<strong>policy gradient</strong>` (dark bold, **first mention only** when defined), then plain text in consistent casing | `<b>...</b>`, blue `strong`, `<code>`, quotes, or re-bolding later mentions |
| **4. Proper name** (model, dataset, architecture, method) | Official Title Case in plain text (`Transformer`, `ImageNet`, `AdamW`, `LoRA`, `GPT-2`) | `<code>`, italics, or inconsistent casing within a page |
| **5. Code identifier** | `<code>returns_to_go</code>` | Quotes around code identifiers |
| **6. Running-example entity** | `<span class="tok-paris">Paris</span>` (matching diagram colors) | Quotes or gray pills |
| **Pause / break in sentence** | Comma or period | Em dash (`—`) or en dash (`–`) |
