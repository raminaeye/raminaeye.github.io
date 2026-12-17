# Stage 09: Publish to GitHub Pages

- **Read first:** `ENV.md`
- **Input:** Verified changes (`preflight.py` and `audit_all.py` exit 0).
- **Output:** Clean commit pushed directly to `origin/main` (only `main` is used; old feature branches are retired).

## Steps
1. Run `python3 skills/tutorial-studio/tools/preflight.py` and confirm 0 blocking errors (note: `preflight.py` alone does not verify R2 HTTP 200, NotebookLM links, or live playback).
2. Confirm `audit_all.py <slug>` exited 0 on the final files (and `refresh_fingerprint.py <slug> --apply` updated player, sidecar, and `podcasts/manifest.json`).
3. **If shipping new or edited audio (R2 HTTP 200 gate):**
   - Upload `<slug>-walkthrough.mp3` to Cloudflare R2 (`podcasts/<slug>-walkthrough.mp3`) using the single signed-in Cloudflare session (batch uploads; never spam repeated sign-in prompts — if Cloudflare sign-in blocks, leave the package staged locally and report the blocker to the main session only).
   - Verify `curl -sI https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/<slug>-walkthrough.mp3` returns **HTTP 200** BEFORE pushing the registry/sidecar commit.
   - Never bulk-copy `podcasts/` across worktrees; merge `podcasts/manifest.json` entry-by-entry against fresh `origin/main`.
4. Pull and rebase first (another agent may also push to `main`), then push one verified package directly to `main` (never ask for push approval):
   ```bash
   git pull --rebase origin main
   git push origin main
   ```
5. Verify GitHub Actions (`static.yml`) succeeds and check the live page on `https://raminaeye.github.io/<slug>.html` (desktop + phone 390px + after reload, verifying content markers live).

## Done when
- Push succeeds, GitHub Actions is green, and live rendered verification passes.

## Stop and ask the user if
- Deleting files or changing repository-wide policies outside the standing push-to-main workflow.
