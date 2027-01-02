# Stage 05: Write and Tag a Walkthrough Transcript

- **Read first:** `contracts/narration-contract.md`, `examples/lily-questions.md`, `examples/spoken-math.md`
- **Input:** Final `<slug>.html` (`audit_page.py` exits 0) after skills and feedback are applied and **3 proven reviews** pass on settled bytes (stop at `3` reviews, not `10`). Screen spoken text for grammar/word-swap defects (`TR-SWAP`, e.g. `"are example"`) before synthesis.
- **Output:** `podcasts/<slug>-walkthrough-script.json` passing `audit_transcript.py` and `check_markers.py --pre`.

## Canonical Unit JSON Schema (Copy-Paste — Valid `kind` Only, NEVER `"eq"`, `"question"`, or String `element_ref`)
```json
{
  "paragraph_id": "s2-eq1",
  "section_index": 2,
  "speaker": "narrator",
  "kind": "equation",
  "element": "eq-policy",
  "elementRef": { "card": "eq-policy", "line": 1 },
  "spoken": "Here [[term:eq-policy-l1-grad-1]] the policy gradient pushes up moves with positive advantage."
},
{
  "paragraph_id": "s2-eq1-q1",
  "section_index": 2,
  "speaker": "questioner",
  "kind": "equation",
  "element": "eq-policy",
  "elementRef": { "card": "eq-policy", "line": 1 },
  "about": "term:eq-policy-l1-grad-1",
  "spoken": "Why take the log of the chance instead of pushing the raw chance directly?"
}
```

## Steps
0. **Start from the live DOM skeleton (never invent IDs or camelCase keys):**
   ```bash
   python3 skills/tutorial-studio/tools/audit_transcript.py <slug> --skeleton
   ```
1. Write the natural two-voice transcript (`Helio` narrator + `Lily` questioner) in `snake_case`, following `narration-contract.md`:
   - Natural spoken math (`TR-8`, `examples/spoken-math.md`)—name only **domain-specific** variables naturally in plain speech; explain any domain abbreviation (such as KV cache or ALiBi) in plain words BEFORE or AT its first spoken mention; never define basic algebra, operators, brackets, or pedantically repeat obvious symbols (`PED-3`).
   - Run the banned-word, back-reference, and word-swap (`TR-SWAP`) scan BEFORE Review 1 (keeping an explicit exception list for legitimate math comparisons and figure layout words); recheck page byte hashes at the landing slot because an audit of old bytes proves nothing about updated bytes.
   - Zero figure→prose repetition (`TR-3`), zero verbatim duplicates (`TR-4`), zero production jargon (`TR-JARGON`), zero possessive repo/course mentions (`TR-PERS`), and every `Figure N` / `Table N` matches the actual page (`TR-REF`).
   - Equation choreography (`TR-9`): `groupTalk` overview → term walk → Intuition / Mathematics / Example (marker stays on the equation).
   - Interactive tool pacing (`TR-10`): 1 `[[step:N]]` per stage, ending with `tryIt`.
   - High-value Lily questions (`LY-0`..`LY-5`) on **both** complex equations and diagrams—every Lily turn carries `"about"`, Helio never leaks her answer in the prior unit, and `"Does that make sense?"` / `"Yeah"` check-ins are banned across **all** speakers.
2. Let the automatic marker syncer tag parts, terms, lines, steps, and Lily `"about"` targets for you (dry-run first):
   ```bash
   python3 skills/tutorial-studio/tools/sync_markers.py <slug>
   ```
3. Only if you want to override an auto-placed tag, edit the `[[part:ID]]` / `[[term:KEY]]` / `[[line:N]]` / `[[step:N]]` tag in `spoken` (manual tags are always preserved by `auto_tag.py`).
4. Run `python3 skills/tutorial-studio/tools/audit_transcript.py <slug>` and fix any listed error until it exits 0.

## Done when
- `audit_transcript.py <slug>` exits 0.
- `sync_markers.py <slug>` exits 0 (0 marker failures in headless Chrome).
- Yes/no check (`LY-3`): Does Helio directly answer the exact question Lily asked?

## Stop and ask the user if
- `sync_markers.py` reports a figure has 0 parts or a card has 0 term keys (run `autofix_page.py <slug> --apply` first).
