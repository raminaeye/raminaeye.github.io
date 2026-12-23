# Stage 09: Publish to GitHub Pages

- **Read first:** `ENV.md`
- **Input:** Verified changes (`preflight.py` and `audit_all.py` exit 0).
- **Output:** Clean commit pushed directly to `origin/main` (only `main` is used; old feature branches are retired).

## Steps
1. Run `python3 skills/tutorial-studio/tools/preflight.py` and confirm 0 blocking errors (note: `preflight.py` alone does not verify R2 HTTP 200, NotebookLM links, or live playback).
2. Confirm `audit_all.py <slug>` exited 0 on the final files (and `refresh_fingerprint.py <slug> --apply` updated player, sidecar, and `podcasts/manifest.json`).
3. **If shipping new or edited audio (Cloudflare R2 Runbook & Readback Gate):**
   - **Target bucket & key:** Bucket `raminaeye-audio`, object key `podcasts/<slug>-walkthrough.mp3`, public URL `https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/<slug>-walkthrough.mp3`.
   - **Single-prompt rule (Hard Stop on 2nd Prompt):** Batch all `.mp3` uploads in ONE signed-in Cloudflare session (`<= 1` approval card / `<= 1` sign-in prompt). If a 2nd approval/sign-in prompt appears or the connector hits a large-file (`~30 MB`) / `403` / base64 limit, **HARD STOP immediately** — leave the package staged locally and report the exact blocker instead of looping prompts.
   - **Byte + SHA-256 readback (HTTP 200 alone is NOT enough):** After uploading, verify `HTTP 200` AND confirm the live R2 object's `Content-Length` and `SHA-256` match the local `.mp3` bytes (catches stale cached objects) BEFORE pushing the registry/sidecar commit.
   - **Matched-set placement & manifest sync:** Run `python3 skills/tutorial-studio/tools/sync_manifest.py --apply && python3 skills/tutorial-studio/tools/sync_manifest.py --check` so `podcasts/manifest.json` `total_secs` matches every sidecar's unrounded `totalSeconds` (`0` drift). Confirm `WALKTHROUGHS` entry form (`D14`), bump `walkthrough-player.js?v=...` in `tutorial-nav.js` (`LOADER-1`), and keep `wt-sw.js` `STATIC_CACHE` == `walkthrough-player.js` `DL_STATIC_CACHE` (`CACHE-1`).
   - Never bulk-copy `podcasts/` across worktrees; merge `podcasts/manifest.json` entry-by-entry against fresh `origin/main` and report `added / removed / changed` slug lists beside total counts.
4. **Ship verified chunks serially (`"live, not converged"` vs `7`-persona freeze/PDF):**
   - Push verified page builds, fixwaves, and walkthrough placements serially to `main` after `git pull --rebase origin main` (`../github-hygiene/SKILL.md`).
   - Reserve `7`-persona convergence (`>= 3` rounds, `15` cap) for **category freeze & Section PDF generation** (1 fresh-named PDF per converged category after NotebookLM completion: `0` duplicated equations, `0` `Intuition/Mathematics/Example` figure labels, `0` interactive plots/screenshots or `"Watch it on the live page"` lines, hidden tool tabs inlined, `2` podcast lines + plain-text NotebookLM links, `0` site chrome/scripts). If GitHub Actions flakes on upload, rerun **only current `main` HEAD with a full rerun** (never rerun an older SHA).
   ```bash
   git pull --rebase origin main
   git push origin main
   ```
5. Verify GitHub Actions (`static.yml`) succeeds and check the live page on `https://raminaeye.github.io/<slug>.html` (desktop + phone 390px + after reload, verifying content markers live).

## Done when
- Push succeeds, GitHub Actions is green, and live rendered verification passes.

## Stop and ask the user if
- Deleting files or changing repository-wide policies outside the standing push-to-main workflow.
