# Stage 04: Audit a Page (Read-Only)

- **Read first:** `contracts/page-contract.md`
- **Input:** `<slug>.html`
- **Output:** Structured defect report (make **no edits** during an audit).

## Steps
1. Record provenance at the top of your report: exact `git rev-parse --show-toplevel` and `git rev-parse --short HEAD`.
2. Run `python3 skills/tutorial-studio/tools/audit_page.py <slug>` and `python3 skills/tutorial-studio/tools/wt_targets.py <slug> --out ~/.cache/wt-work/<slug>-targets.json` (if KaTeX fails to load, mark `UNTESTED`, never report 400 bogus anchor errors).
3. Render `<slug>.html` in a real browser at desktop (`1280px`) and phone (`390px`) widths; click every `.eq-drop`, `.fig-drop`, `.code-drop`, and interactive tool control.
4. Run the **7-point rendered checklist** (concrete pass/fail thresholds):
   1. **Mobile fit (`390px` / `360px`):** measure each interactive `.demo` **with controls + readout and dropdowns closed** (target `<= 740px`, hard fail `> 844px` at `390px`), tables have zero cell overflow (`scrollWidth <= clientWidth`) and no mid-word breaks, and every custom slider is `>= 24px` tall with a visible focus ring and printed ends at rest.
   2. **Composited contrast (`>= 4.5:1`):** check resting, `:disabled`, `.dim`, ghost, `:hover`, settled states, `<canvas>` `fillText`/washes, section numbers, and nav links.
   3. **Prerequisites, setup & symbols at rest:** `<details class="prereq">` is `open` with visible plain takeaway text (never `title="..."`), acronyms (`GELU`, `tanh`, `ReLU`) and setup/seeds/conditions are stated at rest **before** the demo/card, and every equation symbol is named in plain words above any closed `.eq-drop`.
   4. **Real diagrams, arrow geometry, density & single-say captions (`DIAG-3`, `DIAG-9`, `DIAG-11..13`, `FIG-DUP`):** removing text from any `<figure>` leaves real visual geometry (not text in boxes); zero floating boxes, zero labels wider than their box, zero label overlap at extremes; **every arrow connects source edge to destination edge with local `<marker orient="auto-start-reverse">` (thin `1.5–2.2` shafts, zero disconnected arrows, zero skewed `<polygon>` triangles)**; stay within `<= 7` boxes and `<= 10` non-numeric labels (`DIAG-13`, split dense diagrams; never split small grid cells into 4 unlabelled triangles); SVGs authored at `font-size >= 12` user units in `viewBox="0 0 640 H"` legible at `390px` (`D12`); zero load-bearing drawn parts named nowhere across drawing + caption + prose; caption + next paragraph say the figure setup **once** (not twice). Whenever viewing a screenshot for any check, inspect the full visible diagram in frame for broken arrows or misaligned geometry instead of ignoring defects next to the tested control.
   5. **Truth against rendered visuals & Play pacing (`PLAY-1`):** every number, count, quadrant, and claim matches the rendered figure, demo extremes, and formula; text-bearing `Play` steps hold `>= 2000 ms` (quiet `aria-live` during Play, `aria-live="polite"` per readout on settled state). When fixing a defect class, sweep the whole page for the same class; keep definitions before the tool/card, never hidden inside closed dropdowns.
   6. **Dropdowns & semantic code bands (`DROP-1`, `DROP-2`, `DROP-OWNER-1`, `EQ-7`, `CODE-1..5`):** tap every `.eq-drop`, `.fig-drop`, `.code-drop` at phone width across **every step state** (including step 1 where no line lights) — every button is visibly labeled, opens real text (`<= 200` words per dropdown), sits inside its explicit owner container (zero page-local toggle scripts), and closes to `0px` body height; code is split into annotated section pieces (runnable with imports + 1 constants line, or `Sketch` with assumed-objects comment), every executable line is banded matching notes 1/2/3, and notes only claim what the snippet contains.
   7. **Pedagogy, formatting & cold read (`PED-1`, `PED-2`, `ORD-5..7`, `REF-1`, `FMT-7`, `TOOL-2`):** passing automated numeric gates never proves a clean page — run a cold read checking: architecture opened and end-to-end assembly closed (`PED-1`); zero non-teaching scores/counts/dates/bizarre trivia (`PED-2`); `<= 3` representations before the mechanism opens (`ORD-5`); plain-English definition before first use in prose and tables (`FMT-7`); predictions/what-ifs DOM-gated (`TOOL-2`); heading → list directly with zero arXiv explanation and uniform reference links (`REF-1`); rendered symbol + punctuation sweep after notation edits.

## Census & Proof Discipline (`CENSUS-1`)
- Always name **evidence kind** (`site bytes` vs `local/held`), **grain** (`page` vs `card/figure`), **scope/exemptions**, **counting base** (`0-based` vs `1-based`), and attach page/sidecar/player hashes.
- Count **real DOM elements** (including `.paper-caption`, `p.caption`, container/grouped drops, `Before you start`), never class/regex substrings. Check sibling generic bodies before rewriting an "empty" named body.
- Any stated total must list **every member exact in full** (a partial list beside a stated total fails its own check).
- Report all **3 fingerprint legs** separately (page hash, sidecar `sourceFingerprint`, registry `fingerprint`); fingerprint match never proves manifest or narration agreement.
- Mark any unrun check `UNTESTED` plainly. Stop recount loops once two consecutive checks on unchanged hashes match — name the decision owner and rotate to distinct work.

## Done when
- Report cites exact repo path + HEAD SHA, rule ID (`EQ-*`, `FIG-*`, `FMT-*`, `ORD-*`, `CODE-*`, `TOOL-*`), exact line/element, and fix.
- Any check you could not run is marked `UNTESTED`.
- Deletion verification checks assert **old text is absent** (never "skip if new text is present").

## Stop and ask the user if
- You are unsure whether to fix findings now or only report them.
