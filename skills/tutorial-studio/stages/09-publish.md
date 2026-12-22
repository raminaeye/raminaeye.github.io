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
   - Confirm `WALKTHROUGHS` entry form (`D14`): `audio` is the absolute R2 URL (`?v=<tok>`), `sidecar` and `script` are site-relative `podcasts/...` paths (`?v=<tok>`), `totalSecs` is an integer (`podcasts/manifest.json` stores float `total_secs`), and **`tutorial-nav.js` bumps `walkthrough-player.js?v=...`** (`LOADER-1`).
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
