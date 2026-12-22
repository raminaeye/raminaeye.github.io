# Save Gates and Repair Procedure

## Server-Side Save Gates (`server/src/actions.ts`)

Never bypass a save gate. On any gate refusal, abort the publish, record the error on the topic, and leave the last good edition live.

| Gate | Function & Scope | Rejection Criteria & Safeguards |
|---|---|---|
| **Notation gate** | `findRawTexIssue` across all deep-dive strings (`cleanDeepDive`), detexed captions, and question answers across all save/convert/QA paths | Rejects backslash commands, `_{...}`, raw `$`, and corrupted hat words. `extraCaptionIssue` rejects escaped literals (`\%`, `\&`) and stray braces after `stripCaptionTexResidue` (`detexCaptionText` / `detexCaption`). Keep `normalizeNotation` narrow so plain English words (`"that"`) are never mutated. |
| **Minimum-figures gate** | `MIN_IMAGE_FIGURES_PER_EDITION = 4` across edition save, deep-dive save, and dossier conversion | Counts only figure rows carrying actual image bytes; caption-only and `no-visuals` rows count as `0`. |
| **Figure staging gate** | `savePaperFigures` under research run key | Stages rows freely, but swaps the live figure set **only** when `>= 4` image-bearing figures exist and `100%` of detexed captions pass the notation gate. |
| **Figure repair gate** | `repairFigureGateIssue` (`repairCurrentPaperFigures`) | Re-extracts into a fresh staging run key and swaps the live pointer only if `>= 4` image-bearing figures and clean captions pass; otherwise deletes staging and never shrinks the live set. |

- Scheduled runs (`savePaperEdition`) download and extract arXiv sources directly with `0` manual uploads.
- Hand repairs stage figures via `savePaperFigures` using **public `https://` image URLs only** (loopback and private hosts are rejected by design).

## Five-Step Repair and Republish Procedure

1. **Mint a fresh run key for every attempt:** Never reuse a run key across repair attempts.
2. **Pre-flight 100% of inputs before the first call:**
   - Validate the full payload against the shipped schema and pre-flight every string through the production normalizer and notation gate.
   - Diff against the current stored edition and restrict changes to intended fields.
   - Prepare `4-6` figure URLs **without file uploads whenever possible** (each upload triggers a separate permission prompt). Prefer official public URLs (such as `https://arxiv.org/html/<id>/x1.png` or publisher/project figure URLs) verified via HTTP `HEAD`/`GET`.
   - Use an explicit file-upload tool **only** when no public source URL exists (`<= 2` uploads per interactive run, uploaded in the same sitting because links expire in `~48h`; scheduled runs must never upload—record `"needs repair"` for an interactive session instead).
3. **Execute the 3 save calls back to back in one sitting:**
   1. `beginPaperDeepDive`
   2. `savePaperFigures` (figures **before** deep dive)
   3. `savePaperDeepDive`
4. **Prevent the 2 race hazards:**
   - *Reader overwrite hazard:* `beginPaperDeepDive` spawns a background reader task that publishes under the same run key after `~10` minutes; pausing between calls lets that unaudited reader overwrite your repair.
   - *Extraction timeout hazard:* Calling `savePaperDeepDive` without staged figure blobs triggers full arXiv extraction inline, timing out and abandoning the run key to the background reader. Immediate back-to-back sequencing prevents both races.
5. **Verify by stored read-back before reporting done:**
   - Read back the stored edition and diff every field against the submitted payload (`0` unexpected diffs).
   - Confirm figure numbers, cleaned captions, page references, teaching reasons, and image blob hashes match staged files.
   - Run `feed_check.py --run-key <new-key>` and require `OVERALL PASS`.
