# Failure Modes Catalog (Learned From Real Sessions)

Every row below is a real defect observed in past tutorial commits. **Run `preflight.py` before every commit** so these are caught automatically before push.

| ID | What went wrong | Detector | Autofix | How to avoid |
|---|---|---|---|---|
| **MATH-1** | Raw `<` or `>` inside LaTeX (`\(o_{<t}\)`, `\texttt{<API>}`) parsed as HTML tags, corrupting equations | `audit_page.py` | `autofix_page.py --apply` | Always write `\lt` and `\gt` inside KaTeX math spans |
| **STRAY-1** | Bogus closing tags (`</t>`, `</api>`) left behind after HTML-parser math mangling | `audit_page.py` | `autofix_page.py --apply` | Run `autofix_page.py --apply`, then re-read surrounding equation text |
| **EQ-5** | Doubled `\htmlClass{eqt}{\htmlClass{eqt}{...}}` wrappers around terms | `audit_page.py` | `autofix_page.py --apply` | Wrap each equation term once |
| **FMT-3** | `<b>` used in prose or `.eq-what` labels instead of `<strong>` | `audit_page.py` | `autofix_page.py --apply` | Use `<strong>` for key terms and labels; never `<b>` |
| **CSS-1** | Hand-pasted or stale unmanaged copy of `tutorial-base.css` appended to `page.css` | `audit_page.py` | `autofix_page.py --apply` | Never paste `tutorial-base.css` by hand; `autofix_page.py` maintains one sentinel block |
| **ROOT-1** | Editing root `<slug>.html` directly and leaving duplicate root HTMLs behind | `preflight.py` | `split_page.py <slug> --sync` + delete root `<slug>.html` | Always edit inside `tutorials/<category>/<slug>/` |
| **READY-1** | Interactive `.demo` tool shipped without `wtStep(ordinal)` hook | `preflight.py` | — | Add idempotent `wtStep(ordinal)` when building any `.demo` |
| **READY-2** | `<figure>` SVG shipped with 0 addressable part `id`s | `preflight.py` | `suggest_part_ids.py <slug> --apply` | Group every narrated SVG element in `<g id="fig-<name>-<part>">` |
| **FIG-2** | Long multi-sentence `<figcaption>` (>45 words) instead of `.fig-drop` | `audit_page.py` | — | Keep `<figcaption>` to one sentence; move notes into `.fig-drop` |
| **M8** | Prose markers drifting on commas/semicolons/colons | `build_sidecar.py` | Automatic (`punctAnchors`) | Always compile sidecars with `sync_markers.py` / `build_sidecar.py --timings` |
