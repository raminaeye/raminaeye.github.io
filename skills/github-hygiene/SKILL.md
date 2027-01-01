---
name: github-hygiene
description: Serialize main-branch pushes through a single slot, verify live and rendered pages at desktop and phone widths, format per-session feedback reports, and audit or prune local and remote git branches and clean worktrees without touching dirty worktrees.
---

# GitHub Hygiene

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start github-hygiene
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack github-hygiene <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate github-hygiene
```

Keep `main`, local worktrees, remote tracking refs, deployed site pages, and session feedback clean on every release pass and daily wrap-up. GitHub hygiene runs inside every wrap-up so unmerged branches and unpushed packages never accumulate.

## Stop Checks

- **Single push slot:** Only the coordinator (`main`) owns the push slot. Push packages serially, one package at a time, ordered closest to final first.
- **Zero gate bypasses:** Never push a package whose validator exits non-zero, and never revert another agent's commits.
- **Dirty worktree lock:** Never stash, force-clean, reset, or delete a dirty worktree or its checked-out branch.

## Routing Table

| Task | Read in full before acting | Done when |
|---|---|---|
| Push held or ready packages to `main` | `references/push-and-branch-checklist.md` | Validators exit `0`, live bytes match built bytes, `1280px` and `390px` reload passes, and 1 table row per page is reported |
| Collect and push structured session feedback | `references/push-and-branch-checklist.md`, `../feedback-and-governance/SKILL.md` | One heading per session, `Feedback` separated from `Remaining task list`, verbatim user quotes timestamped, and pushed |
| Census and clean branches and worktrees | `references/push-and-branch-checklist.md` | Before/after counts recorded, merged and irrelevant unmerged branches removed, unique work landed, and dirty worktrees listed |
| Execute daily `3:00 AM ET` or `98%` token wrap | `references/push-and-branch-checklist.md`, `../daily-wrap-and-limits/SKILL.md` | Pushes, structured feedback, branch cleanup, and wrap audit record all complete |

## Always Apply

1. Work directly on `main` and run `git pull --rebase origin main` before every push (`references/push-and-branch-checklist.md`).
2. After every rebase, scan the whole diff for leftover conflict markers. Then run `verify_site_all.py` before the push.
3. Run all required validators to exit `0` before pushing; hold any failing package and name its exact blocker (`references/push-and-branch-checklist.md`).
4. Verify deployed site bytes match local built bytes before claiming any push landed (`references/push-and-branch-checklist.md`).
5. Render every pushed page in a real browser at desktop (`1280px`) and phone (`390px`) widths after reload (`references/push-and-branch-checklist.md`).
6. Report shipped pages as one Markdown table row per page containing the live URL and a one-line summary (`references/push-and-branch-checklist.md`).
7. Structure feedback with one heading per session and keep `Feedback` strictly separate from `Remaining task list` (`references/push-and-branch-checklist.md`).
8. Record verbatim user quotes with exact timestamps and route each item as `work` or `collect only` (`../feedback-and-governance/SKILL.md`).
9. Prune stale tracking refs with `git fetch --prune origin` and verify remote heads directly via `git ls-remote --heads origin` (`references/push-and-branch-checklist.md`).
10. Audit unmerged branches against their merge base: delete empty, patch-equivalent, or superseded branches, and land unique relevant work the same day through full gates (`references/push-and-branch-checklist.md`).
11. Skip every dirty worktree, list its path and modified files, and record exact before/after branch and worktree counts in the checkpoint (`references/push-and-branch-checklist.md`).

## Where Things Live

- Pre-commit and skill validators: `../tutorial-studio/SKILL.md` and `../tutorial-studio/tools/audit_skills.py`.
- Shared feedback report: `feedback/FEEDBACK-REPORT.md` at the repository root.
- Wrap triggers and token-limit rules: `../daily-wrap-and-limits/SKILL.md`.
- Feedback routing and destructive-action guard: `../feedback-and-governance/SKILL.md`.

## Pointer List

- `references/push-and-branch-checklist.md`: Read when pushing packages through the single slot, formatting session wrap feedback, or running the git branch and worktree census and cleanup commands.

## Failure Rules

- If a validator or rendered reload check fails (including `RENDER_INCOMPLETE` or Chrome timeouts under VM pressure), hold that package, record the exact blocker as `UNTESTED`/`FAILED` (never fake rendered proof), and proceed to the next ready package or retry serially after pressure clears.
- **Files over 1 MB via GitHub API (`FEEDBACK-REPORT.md` truncation guard):** Never read or append files over `1 MB` via the GitHub Contents API `content` field (returns empty and truncates the file). Always fetch the git blob by SHA and assert `new_bytes == origin_bytes + separator + deduped_append` before pushing.
- If `git repack` logs a fatal missing old parent or `gc.log` error with `gc.auto=0` during fetch/push, name it plainly and verify `origin == HEAD` via remote readback — never treat it as a push failure or run force cleanup (`gc --prune=now` / `push --force`).
- When bumping cache tokens (`CACHE-1`), anchor `STATIC_CACHE` separately from `DL_STATIC_CACHE` so a regex never double-bumps `DL_STATIC_CACHE` out of sync.
- If disk quota blocks local evidence writes, preserve full findings inside the session report text and write files once space clears without duplicating counts.
- If an unmerged branch has ambiguous relevance or conflicts with standing rules, hold the branch, list the diff summary, and ask the user before deleting.
