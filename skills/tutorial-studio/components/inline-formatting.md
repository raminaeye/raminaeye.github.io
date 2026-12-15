# Inline Formatting Cheat Sheet (`FMT-1` to `FMT-6`)

| What you're writing | Exact HTML | Never do this |
|---|---|---|
| Variable or inline math | `<var>\(\pi(a \mid s)\)</var>` | Bare `\(\pi(a \mid s)\)` without `<var>` |
| Inline number / value | `<var class="num">0.81</var>` | Plain unstyled number when comparing quantities |
| Key technical term (first mention) | `<strong>policy gradient</strong>` (dark bold) | `<b>...</b>` or blue `strong { color: #2980b9 }` |
| Code identifier | `<code>torch.no_grad()</code>` | Quotes around code identifiers |
| Running-example entity | `<span class="tok-paris">Paris</span>` | Quotes or gray pills |
| Pause / break in sentence | Comma or period | Em dash (`—`) or en dash (`–`) |
