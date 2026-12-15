# Stage 09: Publish to GitHub Pages

- **Read first:** `ENV.md`
- **Input:** Verified changes on a work branch (`audit_all.py` exits 0).
- **Output:** Clean commit merged/pushed to `origin/main` (only after explicit user approval).

## Steps
1. Run `git status` and `git diff --stat` and show the user the exact files changed.
2. Confirm `audit_all.py <slug>` exited 0 on the final files.
3. **Stop and ask the user for explicit approval before pushing to `origin/main`.**
4. After approval:
   ```bash
   git pull --rebase origin main
   git push origin main
   ```
5. Verify the live page on `https://raminaeye.github.io/<slug>.html` matches the local SHA-256.

## Done when
- Push succeeds and live SHA-256 matches local.

## Stop and ask the user if
- Always before `git push origin main` or deleting any file.
