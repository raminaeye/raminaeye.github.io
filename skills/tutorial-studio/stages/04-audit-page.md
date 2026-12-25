# Stage 04: Audit a Page (Read-Only)

- **Read first:** `DECISIONS.md`, `contracts/page-contract.md`, `contracts/diagram-contract.md`
- **Input:** `tutorials/<category>/<slug>/` (compiled to `<slug>.html`)
- **Output:** Structured defect report (`0` file edits during an audit).

## Steps

1. Record provenance at the top of your report: exact `git rev-parse --show-toplevel` and `git rev-parse --short HEAD`.
2. Run `python3 skills/tutorial-studio/tools/audit_page.py <slug> --strict-density` and `python3 skills/tutorial-studio/tools/wt_targets.py <slug> --out ~/.cache/wt-work/<slug>-targets.json`. If KaTeX or Chrome cannot load, mark rendered checks `UNTESTED` (never invent bogus anchor failures; also classify runtime targets like `main-content`, `intro`, and `.wt-next` before calling static anchors missing).
3. Render `<slug>.html` in a real browser at desktop (`1280px`) and phone (`390px`) widths; click every `.eq-drop`, `.fig-drop`, `.code-drop`, and interactive `.demo` control.
4. Score every row of the **7-Point Rendered Pass/Fail Table**:

| Check | Rules | Concrete Pass Threshold at `1280px` & `390px` |
|---|---|---|
| **1. Mobile fit & sliders** | `TOOL-1` | `.demo` + controls + readout (drops closed) `<= 740px` target (`> 844px` hard fail) at `390px`; table/cell `scrollWidth <= clientWidth` (`0` mid-word breaks); custom sliders `>= 24px` tall with focus ring & printed ends |
| **2. Composited contrast** | `DIAG-2`, `DARK-9..11` | Rendered computed text contrast `>= 4.5:1` against composited effective background across ALL text elements (including stylesheet classes like `.readout`/`.bp-hint`, active/lit states like `.mask-cell.lit`, `.dim`, `:disabled`, `:hover`, `<canvas>` text, `.secnum`, and nav links) |
| **3. Prerequisites & symbols** | `PREREQ-1`, `EQ-7` | `<details class="prereq">` / `<nav class="prereq">` / `.tab-strip` start **minimized at rest** (and show plain takeaway text when opened, `0` `title="..."`); acronyms, seeds, and every equation symbol defined in plain words at rest **before** the card/demo |
| **4. Diagrams, arrows & density** | `DIAG-3`, `DIAG-9`, `DIAG-11..13`, `FIG-DUP` | Real geometry without text (`DIAG-9`); `0` disconnected arrows or `<polygon>` heads (`DIAG-12`: `1.5-2.2` shafts, same-SVG `<marker orient="auto-start-reverse">`); `<= 7` boxes & `<= 10` labels, `>= 11px` phone text (`D12`/`DIAG-13`); `0` drawn parts named nowhere; setup stated **once** (`FIG-DUP`); inspect full visible SVG in every screenshot |
| **5. Visual truth & Play pacing** | `PLAY-1` | Every prose/aria-label number, row count, and claim matches the rendered SVG/code/formula line by line (including code `return` expressions); text-bearing `Play` holds `>= 2000 ms` (`aria-live="polite"` on settled readout) |
| **6. Dropdowns & code bands** | `DROP-1..3`, `DROP-OWNER-1`, `CODE-1..5`, `CODE-FIT-1` | Every `.eq-drop`, `.fig-drop`, `.code-drop`, `.ref-drop` sits inside its owner (`0` page-local toggle JS), opens real text (`<= 200` words; `.ref-drop` exempt), and closes to `0px` height; code is runnable or `Sketch`, bands `1..N` match `ol.cs-notes`, AND rendered `pre.cs` has `codeScrollMax == 0` (`scrollWidth <= clientWidth`) at `390px` (static `<= 44` cols alone is insufficient) |
| **7. Pedagogy & formatting** | `PED-1..2`, `ORD-5..7`, `FMT-1..7`, `REF-1`, `TOOL-2` | Architecture opened & end-to-end closed (`PED-1`); `0` trivia/experiment reports (`PED-2`); `<= 3` representations (`ORD-5`); `<var class="term">` (unbolded) defined at first use (`FMT-2/7`); predictions DOM-gated (`TOOL-2`); direct `References` list (`0` arXiv explanation, `0` `(vN)` suffixes — `REF-1`) |

## Census & Proof Discipline (`CENSUS-1`)

- State **evidence kind** (`site bytes` vs `local/held`), **grain** (`page` vs `card/figure`), **counted scope/exemptions**, **counting base** (`0-based` vs `1-based`), and attach page/sidecar/player hashes.
- Count **real DOM elements** (never regex substrings), and list **every member in full** beside any stated total.
- Report all **4 freshness legs** separately: page hash, sidecar `sourceFingerprint` + `paragraphs` row hashes, registry `fingerprint`, and `tutorial-nav.js` loader `?v=` tokens.
- Mark unrun checks `UNTESTED` plainly. Stop recount loops once two consecutive checks on unchanged bytes match.

## Done When

- Report cites exact repo path + `HEAD` SHA, rule ID, exact element/line, deletion absence check, and fix.
