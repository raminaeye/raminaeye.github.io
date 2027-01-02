# Two-Agent Feedback Loop and Skill Governance

## Contents

- [Explicit Ownership Split](#explicit-ownership-split)
- [Leaving Structured Feedback and Routing](#leaving-structured-feedback-and-routing)
- [Decision and Grant Sheet Safety](#decision-and-grant-sheet-safety)
- [Cross-Session Communication and Escalation Clocks](#cross-session-communication-and-escalation-clocks)
- [Receiving, Planning, Absorbing, and Clearing Feedback](#receiving-planning-absorbing-and-clearing-feedback)
- [Reading, Editing, and Syncing Skills](#reading-editing-and-syncing-skills)
- [Sharing Learnings and Proving Adoption Per Session](#sharing-learnings-and-proving-adoption-per-session)

## Explicit Ownership Split

Every session and agent operates within an explicit boundary so parallel lanes never collide or overwrite shared infrastructure:

| Agent / Role | Owned Surfaces | Off-Limits Surfaces |
|---|---|---|
| **The Content & Audio agent** | `tutorials/<category>/<slug>/`, `podcasts/*-walkthrough-{script,sidecar}.json`, TTS synthesis, R2 audio uploads, NotebookLM episodes, appending `feedback/FEEDBACK-REPORT.md` | Never edits `skills/`, `AGENTS.md`, or `walkthrough-player.js` by hand (`refresh_fingerprint.py --apply` is the sole player registry write) |
| **The Skills & Tooling agent** | `skills/`, `AGENTS.md`, `.github/workflows/static.yml`, studio validators/autofixers, shared chrome (`walkthrough-player.js`, `tutorial-nav.js`, `site.css`), pruning absorbed feedback | Never overwrites in-flight tutorial/audio work without `git pull --rebase origin main` through the single push slot |
| **The coordinator (`main`)** | Single push slot, CPU/load slot arbitration, wrap/resume dispatch, cross-session transfer verification, sole user reporting during wrap | Never silently resolves contradictions reserved for the user |
| **Worker sessions** | Assigned tutorial, review, transcript, or podcast queue items; mining round lessons for `main` | Never edit `skills/`, never assign rule IDs, and never push outside `main` |

## Leaving Structured Feedback and Routing

1. **Per-session structure:** Use one heading per session in `feedback/FEEDBACK-REPORT.md`, with `#### Feedback` strictly separate from `#### Remaining task list` in every section.
2. **Verbatim user quotes:** Record the user's exact words verbatim whenever given, paired with the exact timestamp and timezone. Never paraphrase a user quote.
3. **Plain `work` vs `collect only` routing:** Tag every item explicitly as `work` (naming the receiving agent) or `collect only`.
   - **Unrouted feedback is never assumed to be work.**
   - `collect only` means recorded and pushed to `main`, never acted on until the user routes it.
4. **Generalize single bugs to the whole defect class:** Write any correction the user flags once as the **whole defect class**, not a single-page instance, so the receiving agent fixes the shared mechanism, adds a detector, and sweeps every page.
5. **Contradictions stay `collect only`:** Whenever feedback, skill text, and standing rules contradict one another, name the contradiction explicitly with both governing sources cited and hold it `collect only` until the user rules. Neither agent patches around a contradiction silently.

## Decision and Grant Sheet Safety

1. **A blank is never a yes:** Keep recommendations visibly separate from owner decisions. Never fill an owner blank from memory, stale counts, or a relayed summary.
2. **Separate decision blanks from slot-time reads:** Keep real owner decisions (which fix/design to pick) strictly separate from slot-time runtime reads (`HEAD`, cache tokens, resulting hashes/durations). Fill runtime reads at the landing slot so lanes do not keep repeating the same go-ahead ask.
3. **Plain go-ahead (`"go stop asking"`) boundary:** Once the user gives a plain go-ahead within already-authorized queue scope, execute the next buildable item without repeating the same ask. A plain go-ahead never overrides a nonzero audit gate, an active hold, or an unnamed destructive/owner decision.
4. **Self-contained approval sentences & exact sourcing:** Every signed grant or decision sentence carries its own exact scope, target file/package, verified `HEAD`, expiry/supersession, fixed rejection options, and zero unresolved brackets. A landed predecessor unlocks nothing for the next queued package. Every provenance or sourcing claim (e.g., transcript `about` field) names the exact source unit and source field per line.
5. **Honest bounded reads, guard state & sweep counts:** When reading a large file in slices, record the exact line range read, total file lines at close, and unread edges by line number. Distinguish guard `never run` from `exit 0` honestly (and verify the repo root before running `skill_guard.py`). On backlog sweeps, state sweep time and keep distinct owed fields separate from duplicate display lines.

## Cross-Session Communication and Escalation Clocks

- **Plain-English user updates only (zero cryptic internal chatter):** Internal lane checks, wave numbers, worker progress, and commit mechanics stay in internal logs/sheets. Only the coordinator (`main`) notifies the user on a plain-English `4`-hour cadence (`8 AM–11 PM ET`, sooner only for a direct ask or real blocker). Worker and side sessions report to `main` only.
- **File-backed carrier rule:** Deliver anything another session must act on as a file on disk plus a message naming that file path and required action. Memory entries or chat relays alone are not delivery.
- **Proactive round mining:** After every plan or build review round, mine findings for recurring generic lessons and send a lessons note to `main` on your own initiative without waiting to be asked.
- **Four-question finding test:** Send a cross-session finding only when all four answers are yes: (1) it changes what the other session must do, (2) evidence is first-hand and named, (3) a named rule backs it, and (4) that rule governs the target. Stated-count typos count as findings; keep verbatim user quotes untouched and fix counts outside the quote.
- **Dispute arbitration clocks (elapsed hours):** Stop only the disputed item while other work continues, ask `main`, and log the timestamp:
  - **Standard dispute:** `main` answers within `8` hours; re-send once at `8-12` hours if missed; `main` escalates to the user at `24` hours. If `main` is a party, `main` records its position within `8` hours and the raising session posts both verbatim positions at `24` hours.
  - **Landed skill feedback:** `main` reads live within `7` days, notifies within `1` hour, sends per-item report-back (`landed` with skill home or `ruled out` with reason) within `24` hours, and escalates misses at `72` hours.

## Receiving, Planning, Absorbing, and Clearing Feedback

Execute these four steps whenever actionable `work` feedback arrives:

1. **Read first-hand in full:** Open `feedback/FEEDBACK-REPORT.md` and every referenced skill, tool, or page file directly in full. Never work from a summary or secondary report.
2. **Plan item-by-item with coverage check:** Plan each item one by one using multi-agent adversarial review (`references/default-review-and-safety.md`). Run a line-by-line coverage check against every verbatim user ask and standing rule so zero requirements drop.
3. **Absorb and verify rendered:** Land fixes in pages, shared scripts, validators (`audit_page.py`, `autofix_page.py`, `audit_skills.py`), failure catalogs, and skills in the same pass. Verify rendered output in a real browser at desktop (`1280px`) and phone (`390px`) widths after reload, then push serially (`../github-hygiene/SKILL.md`) and report commit hashes.
4. **Keep feedback open until phone confirmation:** Never clear user-reported items from `feedback/FEEDBACK-REPORT.md` until the user confirms on phone. Record verified desktop/`390px` proof, `HEAD`, and remaining blockers in handoffs, leaving every `collect only` and blocked item intact. Only delete absorbed items after explicit user confirmation.

## Reading, Editing, and Syncing Skills

- **Reading skills:** Every skill uses a slim `SKILL.md` index with an always-apply block and `1`-level-deep `references/*.md` files. Every work brief names its governing skill(s). The session opens `SKILL.md` and reads every routed reference file **in full** before starting — never working from memory of an older version or from a summary.
- **Editing skills:** **Only the Skills & Tooling agent edits skill files.** Worker sessions never modify `skills/`.
  - Delete superseded rule text in the **same pass** as the replacement; never leave contradictory old text beside new text and never append dated top-rules headers.
  - Maintain **one canonical copy** only. Run `python3 skills/tutorial-studio/tools/audit_skills.py` and scan staged diffs for secrets/tokens before pushing.
  - Sync updated skills to GitHub `main` in the **same pass** through the single push slot so local and repository state stay byte-identical.

## Sharing Learnings and Proving Adoption Per Session

A sent message is never proof that a rule landed. Transfer skill updates across active sessions in four steps:

1. **Plan coverage first:** `main` lists every running or queued session whose work touches the changed rule and specifies what each session must do differently.
2. **Send one transfer packet with full rule text:** Package the exact `skills/<skill>/<file>#<heading>` paths **and the verbatim text of every changed rule** into **one file-backed transfer packet** (never rule titles alone and never scattered ad-hoc notes).
3. **Prove adoption `1`-by-`1` & 5-bullet plain-English reply cap:**
   - Every session reply to `main` stays **`<= 5` bullets**, `1` short plain-English sentence per bullet (`0` em dashes, `0` `Label:` colon lead-ins); `main` sends long replies back once for reformatting and never forwards them to the user.
   - Confirm explicit receipt naming only files the session read first-hand, a **first-hand reading proof** naming **`1` new rule and the exact `skills/` file it came from** (a summary never counts as reading), and **first rendered evidence** before claiming adoption.
   - After any skill push on GitHub `main`, sync local VM skill copies from `main` immediately so stale local copies never override canonical repo skills.
4. **Repeat-rule failure trigger:** If the user has to repeat a rule already written in a skill, adoption failed; re-run the transfer packet across all sessions immediately.
