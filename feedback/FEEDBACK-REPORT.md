# Feedback Report for Gemini

*(Cleared 2026-12-25 evening after executing Batch 3, Batch 4, and the Completion Supplement across all 194 tutorials — `wt-sw-248` / `wt-static-v254` / `20261231ak`. Append new structured session feedback below.)*

## Summary of Census BEFORE → AFTER (All 194 Tutorials)

| Defect Class | BEFORE | AFTER | Shared Mechanism / Tool |
|---|---|---|---|
| `print()` / `assert` in `<pre>` | 249 statements (157 files) | **0** | `clean_code_prints_and_asserts.py` + `R390-10` |
| `.output` printed-result boxes | 11 boxes (5 tutorials) | **0** | `clean_code_prints_and_asserts.py` + `R390-10` |
| `pre.cs` tight gutter / boundary inset | Unenforced (`20px` left) | **0** (`38px`/`34px` left, `14-16px` right) | `tutorial-nav.js` `CODE-GUTTER-1` + `R390-11` |
| Adaptive SVGs w/ hardcoded light fills | 276 fills (21 SVGs) | **0** (all `--fig-*` tokens) | `fix_dark_adaptive_svgs.py` + `DARK-BOX-1` + `R390-12` |
| Oversized/bold step dots & `.eqt-active` `box-shadow` | Unnormalized (`.dt-dot`, `.nas-dot`, `qat` `2px` shadow) | **0** (`26px` circular, `box-shadow: none`) | `tutorial-nav.js` `TOOL-STYLE-1` + `EQ-HL-1` + `R390-13` |
| `Line/Step/Part N` & empty dropdown heads | 18 `Line N` + 1 empty (`darts`) | **0** | Prefix sweep + `darts` fix + `R390-14` |
| Repeated `<figcaption>` == `.fig-drop-head` | 503 pairs (110 tutorials) | **0** | Deduplicator + `R390-14` |
| Remaining basic `.eq-legend` (`sac` `E`) | 1 (`sac`) | **0** | Removed + `EQ-LEG-1` |
| Flagged diagrams redesigned | `quantization-debugging` Fig 1 (7-box stack / "Six checks" mismatch), `nas` Fig 1 & 4 (tiny `9px` / white plate), `kd` Figs 3–7 (bar-only / invented labels) | **All redesigned** as dark-native adaptive mechanism diagrams | Verified in dark & light mode at `390×844` |
