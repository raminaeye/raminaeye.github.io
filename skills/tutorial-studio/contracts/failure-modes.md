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
| **EQ-2/EQ-6** | Tag-specific `.eq-line` selector missed `<p class="eq-line">`, or wrapped `.eq-line` inside `<button>`, or stacked multiple bare `▸` triangles under one equation card | `audit_page.py` | `upgrade_eq_cards.py --apply` | Match `.eq-line`/`.eq-why` on any tag; keep `.eq-line` outside `<button>` at `1.05rem` `weight 400`; use **one** triangle-only `▸` dropdown per card |
| **CODE-3** | Code-band highlights computed from `paddingTop + (line-1)*lh` drifted ~16px off `.hljs` padding/wrapped lines, used wrong band colors, or referenced out-of-bounds `data-cs` lines | `audit_page.py` + `relayoutCodeSections()` | Clamp `data-cs` + shared player DOM-Range relayout | Always measure exact DOM `Range` rects after `highlight.js`/fonts settle; match colors **1=blue, 2=orange, 3=green, 4=purple** |
| **M8** | Prose markers drifting on inline math (`.katex` skipped as 0 chars) or commas/semicolons/colons | `build_sidecar.py` + `katexSpokenWeight()` | Automatic (`punctAnchors` + spoken math weighting) | Always compile sidecars with `sync_markers.py --timings` and verify math-heavy lines in Chrome |
| **SW-1** | Claiming "fixed" from static HTML checks without checking live rendered DOM, pixel alignment, or service-worker cache-bust (`tutorial-nav.js?v=...`) | `stages/08-verify-playback.md` | Bump `tutorial-nav.js` `?v=...` on every player change | Always verify rendered styles, `.cs-g` / `.wt-code-band` alignment, and live `?wtcheck=anchors` on `https://raminaeye.github.io` |
| **PORT-1** | Tooling assuming `ffmpeg` or macOS paths exist everywhere | `stitch_audio.py` + `ENV.md` | Pure-Python stdlib WAV ops; `git rev-parse --show-toplevel` | Keep core WAV/HTML tooling stdlib-only and path-portable across macOS and Linux VMs |
