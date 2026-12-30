# Inline Formatting Cheat Sheet (`FMT-1` to `FMT-7`)

Use one canonical format per kind across and within every tutorial so the same kind of thing always looks the same way.

| Kind | Exact HTML | Never do this |
|---|---|---|
| **1. Math variable / expression** | `<var>\(\pi(a \mid s)\)</var>` | Bare `\(\pi(a \mid s)\)` without `<var>`, or flattened subscripts (`xt`) |
| **2. Teaching / computed number** (values, probabilities, thresholds, dimensions) | `<var class="num">0.81</var>` | Plain unstyled number when comparing quantities |
| **2b. Structural ordinal** (`Figure 2`, `Section 3`, `two layers`) | Plain text (`Figure 2`) | Wrapping structural ordinals in `<var class="num">` |
| **3. Key technical term / technique** | `<var class="term">policy gradient</var>` (colored font, transparent background, `font-weight: 400`, **not bold**) in prose (`<p>`, `<li>`) | `<strong>`, `<b>`, `font-weight: 600/700`, `<code>`, quotes, or flooding generic words (`head`, `window`, `state`) |
| **4. Proper name** (model, dataset, architecture, method) | `<var class="term">Transformer</var>`, `<var class="term">AdamW</var>`, `<var class="term">LoRA</var>` in prose (plain inside headings, links, and References) | `<code>`, italics, `<strong>`, or wrapping inside `<h1>`–`<h3>` / `<a>` / References |
| **4b. Structural lead-in / UI label** | `<strong>Intuition.</strong>` (dark `#1e293b`, never blue) | `<var class="term">` or `<b>...</b>` |
| **5. Code identifier** | `<code>returns_to_go</code>` | Quotes around code identifiers |
| **6. Running-example entity** | `<span class="tok-paris">Paris</span>` (matching diagram colors) | Quotes or gray pills |
| **Pause / break in sentence** | Comma or period | Em dash (`—`) or en dash (`–`) |
