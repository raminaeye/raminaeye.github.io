# Stage 09: Publish to GitHub Pages

- **Read first:** `ENV.md`
- **Input:** Verified changes (`preflight.py` and `audit_all.py` exit 0).
- **Output:** Clean commit pushed directly to `origin/main` (only `main` is used; old feature branches are retired).

## Steps
1. Run `python3 skills/tutorial-studio/tools/preflight.py` and confirm 0 blocking errors.
2. Confirm `audit_all.py <slug>` exited 0 on the final files (and `refresh_fingerprint.py <slug> --apply` updated player, sidecar, and `podcasts/manifest.json`).
3. **If shipping new or edited audio:** upload the MP3 to Cloudflare R2 FIRST and verify its public R2 URL returns **HTTP 200** before pushing the registry/sidecar commit (prevents 404 audio on the live site).
4. Pull and rebase first (another agent may also push to `main`), then push one package at a time:
   ```bash
   git pull --rebase origin main
   git push origin main
   ```
4. Verify GitHub Actions (`static.yml`) succeeds and check the live page on `https://raminaeye.github.io/<slug>.html` (including phone width and after reload).

## Done when
- Push succeeds, GitHub Actions is green, and live rendered verification passes.

## Stop and ask the user if
- Deleting files or changing repository-wide policies outside the standing push-to-main workflow.
