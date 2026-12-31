# Push, Feedback, and Branch Cleanup Checklist

## Contents

- [Serial Single-Slot Push Workflow](#serial-single-slot-push-workflow)
- [Waiting Packages, Slot Hygiene, and Rebase Guards](#waiting-packages-slot-hygiene-and-rebase-guards)
- [Shipped and Held Package Reporting](#shipped-and-held-package-reporting)
- [Structured Session Feedback Format](#structured-session-feedback-format)
- [Branch and Worktree Census Commands](#branch-and-worktree-census-commands)
- [Merged Branch and Clean Worktree Removal](#merged-branch-and-clean-worktree-removal)
- [Unmerged Branch Relevance Audit](#unmerged-branch-relevance-audit)
- [Dirty Worktree Guard and Checkpoint Record](#dirty-worktree-guard-and-checkpoint-record)

## Serial Single-Slot Push Workflow

The coordinator (`main`) owns the single push slot. Order ready packages closest to final first and execute these steps serially for one package at a time:

1. **Pull and rebase first:** Run `git pull --rebase origin main` from a clean working tree. Resolve conflicts without reverting another agent's commits.
2. **Scan conflict markers:** After the rebase, scan the whole diff for `<<<<<<<`, `=======`, and `>>>>>>>`. Remove every leftover marker before the gates.
3. **Run gates to exit `0`:**
   - Run `python3 skills/tutorial-studio/tools/verify_site_all.py` unconditionally before EVERY push to `main` (runs all 12 repo-wide gates: skills lint `SK-1..13`, repo hygiene `HYG-1..4`, dark-mode chrome, gallery, resume privacy/waveforms, adaptive SVGs, manifest & speaker sync, and all unit tests).
   - Run `python3 skills/tutorial-studio/tools/preflight.py` before every commit.
   - For tutorial edits, compile and verify with `python3 skills/tutorial-studio/tools/build_page.py <slug> --verify`.
   - For skill edits, run `python3 skills/tutorial-studio/tools/audit_skills.py` and scan staged diffs for secrets.
   - For audio walkthroughs, confirm R2 returns HTTP `200` on every audio asset and `sync_markers.py` / `check_markers.py --post` exit `0`.
4. **Hold failing packages immediately:** Never bypass a failing gate. Move any failing package to the held list with its exact failing check and blocker named.
5. **Push serially:** Commit the verified files and run `git push origin main`. Wait for deployment completion before testing live URLs.
6. **Verify live byte identity:** Fetch the live deployed file and compare its SHA-256 or MD5 digest against the locally built artifact so CDN cache lag is caught before browser testing.
7. **Verify rendered desktop and phone after reload:** Open the live URL in a real browser at desktop (`1280px` wide, `1280x900`) and phone (`390px` wide, `390x844`) viewports. Reload the page at both widths and confirm layout, figures, interactive controls, and walkthrough bar state.

```bash
# Rebase, validate, push one package, and check live digest
git pull --rebase origin main
git diff origin/main -- . | rg -n '^(<<<<<<<|=======|>>>>>>>)' && exit 1 || true
python3 skills/github-hygiene/tools/audit_hygiene.py
python3 skills/tutorial-studio/tools/verify_site_all.py
python3 skills/tutorial-studio/tools/preflight.py
python3 skills/tutorial-studio/tools/audit_skills.py
git push origin main

LOCAL_SHA=$(shasum -a 256 <built-file> | awk '{print $1}')
LIVE_SHA=$(curl -fsSL "https://raminaeye.github.io/<live-path>?cb=$(date +%s)" | shasum -a 256 | awk '{print $1}')
test "$LOCAL_SHA" = "$LIVE_SHA" && echo "LIVE_BYTES_MATCH" || echo "LIVE_BYTES_DRIFT"
```

## Waiting Packages, Slot Hygiene, and Rebase Guards

1. **Check slot syntax and stop on `git repack` errors:** Verify slot syntax and exact patch target paths before landing. Treat any `git repack` error as an immediate stop-and-verify state — never blind-retry until repo integrity is confirmed.
2. **Split content hunks from generated SHA and token hunks:** Keep waiting patches focused on content changes only. Recompute `.built-sha256`, `manifest.json`, `walkthrough-player.js`, `tutorial-nav.js?v=`, and `wt-sw.js` tokens `+1` past fresh `origin/main` at the actual serial slot head (never union-merge token lines or reland already-landed hunks).
3. **Diff moved paths first and stop redundant refreshes:** When `origin/main` advances, diff the moved path list against waiting patch paths first. Re-audit in full only packages whose paths moved; stop repeated handoff refreshes when no waiting path changed, and park unchanged blocked packages instead of running repeat cold audits.
4. **Backlog cap (`>= 6`) and skill sync gate:** When a lane's waiting backlog reaches `>= 6`, route landing support or cold audit of waiting packages rather than building new packages until backlog drops `< 6`. Confirm local `skills/` is cleanly synced to `origin/main` before running updated skill tools.

## Shipped and Held Package Reporting

Report every push pass in two distinct tables so shipped work and blocked packages never blur:

| Live URL | Summary | Gates & Live Bytes | Rendered Reload (`1280px` / `390px`) |
|---|---|---|---|
| `https://raminaeye.github.io/<slug>.html` | One-line summary of the shipped change | `preflight` 0, SHA-256 matched | `VERIFIED` after reload |

| Held Package | Target Files | Exact Blocker | Owner |
|---|---|---|---|
| `<package-name>` | `<paths>` | Exact failing gate ID or missing prerequisite | `<session-or-agent>` |

## Structured Session Feedback Format

Keep `feedback/FEEDBACK-REPORT.md` structured on every collection pass:

1. Use **one heading per session** (`### Main chat`, `### Monitor session`, `### Website session`, `### Podcast session`, `### Shadow session`).
2. Inside every session heading, write two separate subheadings in fixed order: `#### Feedback` first and `#### Remaining task list` second. Never mix tasks into feedback paragraphs.
3. Quote the user's exact words verbatim whenever spoken or typed, paired with the exact timestamp and timezone.
4. Label each feedback item explicitly as `work` (naming the receiving agent) or `collect only`. Unlabeled items stay `collect only`.
5. If disk quota blocks file writes mid-run, carry full results inside the session report text and write owed evidence files once disk space clears, naming the round list so no count lands twice.

## Branch and Worktree Census Commands

Take a complete branch and worktree census before deleting anything. Query GitHub directly rather than trusting stale local tracking refs:

```bash
# 1. Prune deleted remote tracking refs and inspect GitHub heads directly
git fetch --prune origin
git ls-remote --heads origin

# 2. Count local merged, local unmerged, remote branches, and worktrees
LOCAL_MERGED=$(git for-each-ref --format='%(refname:short)' --merged=main refs/heads/ | grep -vx 'main' | wc -l | tr -d ' ')
LOCAL_UNMERGED=$(git for-each-ref --format='%(refname:short)' --no-merged=main refs/heads/ | wc -l | tr -d ' ')
REMOTE_HEADS=$(git ls-remote --heads origin | wc -l | tr -d ' ')
WORKTREES=$(git worktree list | wc -l | tr -d ' ')
printf "BEFORE: merged=%s unmerged=%s remote=%s worktrees=%s\n" "$LOCAL_MERGED" "$LOCAL_UNMERGED" "$REMOTE_HEADS" "$WORKTREES"
```

## Merged Branch and Clean Worktree Removal

Remove a worktree checked out on a merged branch **only** after verifying that the worktree has zero uncommitted or untracked changes:

```bash
# Inspect every linked worktree; remove ONLY clean worktrees on branches merged into main
git worktree list --porcelain | awk '/^worktree /{wt=$2} /^branch /{br=$2; sub("refs/heads/","",br); print wt "\t" br}' | \
while IFS=$'\t' read -r wt br; do
  [ "$br" = "main" ] && continue
  if [ -n "$(git -C "$wt" status --porcelain)" ]; then
    echo "SKIP_DIRTY_WORKTREE: $wt ($br)"
    git -C "$wt" status --short
  elif git merge-base --is-ancestor "$br" main; then
    git worktree remove "$wt"
  fi
done
git worktree prune

# Delete remaining local branches fully merged into main (not checked out in any worktree)
git for-each-ref --format='%(refname:short)' --merged=main refs/heads/ | grep -vx 'main' | while read -r br; do
  git branch -d "$br"
done
```

## Unmerged Branch Relevance Audit

Audit every unmerged branch against `main` before deleting or landing anything:

```bash
# Classify every unmerged local branch against its merge base with main
git for-each-ref --format='%(refname:short)' --no-merged=main refs/heads/ | while read -r br; do
  base=$(git merge-base main "$br")
  changed=$(git diff --name-only "$base...$br" | wc -l | tr -d ' ')
  cherry_plus=$(git cherry -v main "$br" | grep -c '^+' || true)
  printf "BRANCH=%s base=%s changed_files=%s unique_commits=%s\n" "$br" "${base:0:8}" "$changed" "$cherry_plus"
done
```

Apply the four classification rules below to every audited branch:

| Audit Class | Criterion | Required Action |
|---|---|---|
| Empty branch | `0` changed files against `git merge-base main <branch>` | Delete local (`git branch -D <branch>`) and remote (`git push origin --delete <branch>`) if not tied to a dirty worktree |
| Patch-equivalent or superseded | `git cherry -v main <branch>` shows all `-`, or `git diff main <branch>` proves substance is already in `main` or replaced by a newer landed version | Delete local and remote branch after recording the superseding commit on `main` |
| Unique relevant work | Carries valid content or fixes still missing from `main` | Do not leave sitting on a branch; land the same day on `main` through full validators and rendered `1280px`/`390px` reload checks, then delete branch and clean worktree |
| Tied to dirty worktree | Checked out inside a worktree with modified or untracked files | Keep branch and worktree untouched; list worktree path and modified files in the report |

## Dirty Worktree Guard and Checkpoint Record

1. **Hard prohibition:** Never run `git reset --hard`, `git checkout -- .`, `git clean -fd`, `git stash`, or `git worktree remove --force` on any dirty worktree.
2. **Required dirty listing:** Print every skipped worktree path, its branch name, and `git -C <path> status --short` output in the wrap checkpoint.
3. **After-cleanup recount:** Re-run the four census counts after cleanup and record `BEFORE` and `AFTER` counts (`local merged`, `local unmerged`, `remote`, and `worktrees`) in the wrap checkpoint. Remote `origin` should hold only `main` unless an active approved branch is explicitly named.
