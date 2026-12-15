# Stage 03: Upgrade a Legacy Tutorial Page

- **Read first:** `contracts/page-contract.md`, `components/inline-formatting.md`
- **Input:** Existing `<slug>.html` on a work branch.
- **Output:** Upgraded `<slug>.html` passing `audit_page.py` with 0 errors.

## Steps
1. Run the auditor first to get the exact fix list:
   ```bash
   python3 skills/tutorial-studio/tools/audit_page.py <slug>
   ```
2. If `EQ-2` fails (legacy equation cards), preview then apply the automated upgrader:
   ```bash
   python3 skills/tutorial-studio/tools/upgrade_eq_cards.py <slug>
   python3 skills/tutorial-studio/tools/upgrade_eq_cards.py <slug> --apply
   ```
3. If `MK-1` fails (bare/duplicate term keys), preview then apply:
   ```bash
   python3 skills/tutorial-studio/tools/fix_term_keys.py <slug>
   python3 skills/tutorial-studio/tools/fix_term_keys.py <slug> --apply
   ```
   *(If a card has 0 `\htmlData{k=...}` keys, add them following `components/eq-card.html`.)*
4. If `FIG-3` warns (figures with 0 part IDs), preview then apply:
   ```bash
   python3 skills/tutorial-studio/tools/suggest_part_ids.py <slug>
   python3 skills/tutorial-studio/tools/suggest_part_ids.py <slug> --apply
   ```
5. If `FMT-2` fails (blue `<strong>`), remove `color: #2980b9` from `strong` CSS.
6. If `TOOL-1` fails, add idempotent `demoEl.wtStep = function(ordinal) { ... }` following `components/interactive-tool.html`.
7. Re-run `audit_page.py <slug>` and `wt_targets.py <slug>` until `audit_page.py` exits 0.

## Done when
- `audit_page.py <slug>` exits 0.
- `wt_targets.py <slug>` shows `drops > 0` on every card, `duplicateTerms: []`, and `wtStep: true` on every tool.

## Stop and ask Ramin if
- Upgrading requires rewriting prose or reordering sections on a page that already has live audio (will require rebuilding audio/sidecar).
