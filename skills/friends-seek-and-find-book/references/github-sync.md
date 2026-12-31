# GitHub Sync

## Rules

- Publish skill text only. Keep all art and photos local.
- The public repo serves the whole tree as static files.
- Actor photos are copyrighted. Generated sheets are derivative art.
- Only the main session owns the push slot.
- Push 1 package at a time. Never run 2 pushes at once.

## Workflow

1. Run the skill audit. Require exit 0.
2. Secret scan the skill folder. Require a clean result.
3. Hand the staged folder to the main session for the push.
4. Push from a separate temp worktree off current origin main.
5. Use the approved push tool. Plain git push fails.
6. Publish as `skills/friends-seek-and-find-book/` in the site repo.
7. Verify remote bytes match local bytes after the push.
8. Report the commit and the verified file count.
