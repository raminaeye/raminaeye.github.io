---
name: interactive-resume
description: Design, build, revise, and cold-verify an interactive web and three-page printable resume with editorial dark and light tokens, self-playing SVG plates, converging k-means plots, and accessible pinned-scene scroll stages.
---

# Interactive Resume

## Quick Start (Run First)

```bash
python3 skills/skill-authoring-and-testing/tools/skill_guard.py start interactive-resume
python3 skills/skill-authoring-and-testing/tools/skill_guard.py ack interactive-resume <token>
python3 skills/skill-authoring-and-testing/tools/skill_guard.py gate interactive-resume
```

## Scope Banner

This skill governs the candidate resume (`cv.html`) and standalone visual mockup files. Self-playing resume plates have `0` internal controls and `0` `.fig-drop` drawers, keeping them strictly separate from interactive tutorial tools (`tutorial-studio`) and tutorial catalog toggles (`catalog-motion-design`).

## Global Non-Negotiables

- **Record truth & frontier-AI positioning first:** Every claim, metric, date, and skill traces to a verified record file. The record file's own verb outranks researched verb tiers. **Top-of-resume positioning:** Lead the Hero role line and Summary with **multimodal foundation models, multitask learning, LLMs, and agentic systems** (target audience: frontier AI research labs such as OpenAI and Anthropic — never lead with `"signal processing"` or DSP framing at the top).
- **Hook-first closed surfaces:** Every section displays real content at rest. Reveal buttons show short action or count labels with `0` narrative preview teasers.
- **Editorial tokens, borders & icon controls (`ICON-CTRL-1`):** Use Editorial dark and light tokens (`#08090C` / `#F7F6F2` ground), active `1px` borders (`#7A8899` dark, `#66788A` light), the strict 6-step `Work Sans` + `IBM Plex Mono` type scale, and compact circular SVG icon-only utility controls (`#siteThemeToggle`, `#frViewerClose`) with accessible `aria-label`s (zero literal `Light`/`Dark`/`Close` text labels).
- **Self-playing plates:** Every role plate loops continuously over `10-14s` with `0` controls, `0px` 6-pair overlap, and `>= 11.6px` rendered SVG text at `390px`.
- **100% k-means annotation, 30-second convergence & interactive 3D orbit:** Both 3D `(x, y, z)` k-means plots (`Skills` and `Tutorials`) start un-converged when scrolled into view (`startTs = performance.now()` on viewport entry) and converge gracefully over **30 seconds** (`smoothstep(0, 30, Math.min(30, elapsedSec))` with a `12s` settled hold), support interactive **mouse drag, touch drag, and two-finger horizontal trackpad swipe** to orbit the 3D camera freely (with inertia and `> 6px` drag deadzone so dot clicks still select/open), and annotate `100%` of circles by the settled state (`0` unannotated circles).
- **Continuous native-scroll sticky zoom & dramatic entrance:** Desktop uses continuous native vertical document flow with sticky `.pin-track` / `.pin-stage` zoom & layered parallax stages (`Hero + Summary`, `Skills`, `Tutorials`, plus continuous `.z-card` depth scaling — **zero trapped `100vh; overflow: hidden` decks or nested inner scrollbars**), real raw-HTML numbers, keyboard/anchor parity, reduced-motion/phone unpinning, and JS-off readability. Opening `cv.html` uses a non-blocking split-curtain reveal showing **ONLY the candidate's name** (never `"CURRICULUM VITAE"`), auto-skipped under `prefers-reduced-motion: reduce` and `@media print`.
- **Public website privacy split (`RES-7`):** Public `cv.html` and `index.html` may show the high-level current title (`AI Research Scientist at Meta`, Dec 2025–Present, official Meta logo + 1 high-level sentence) but **MUST NOT** include confidential Meta project details, bullets, internal metrics, or Meta plates. Keep the full detailed Meta experience strictly in separate local HTML (`~/Desktop/resume-modern.html`). Verify public `cv.html` with `audit_resume.py --html cv.html --public-site`.
- **Exact 3-page print:** `@media print` unpins and expands the complete resume into **3 exact PDF pages** with every fact appearing once.

## Global Stop Rules

1. **Never edit `cv.html` to explore visual directions.** Render `2-3` standalone HTML mockups at `1280px` and `390px` in dark and light first, and wait for the user's pick.
2. **Never invent unsupported facts, dates, metrics, or frameworks.** Park unresolved factual questions as explicit open items in the delivery report.
3. **Never reintroduce any item from the 15-item Banned UI and Copy Table** in `contracts/copy-and-structure.md`.
4. **Never deliver an unverified build.** `tools/audit_resume.py` must exit `0` and all 3 independent cold reviewers in `stages/03-cold-verify-gate.md` must pass across at least 3 post-build waves.
5. **Never install packages or fetch remote fonts at runtime** without asking the user first. Vendor local font assets with `0` 404 errors.

## Core Validation Command

```bash
python3 skills/interactive-resume/tools/audit_resume.py --html cv.html --public-site
```

## Pinned Routing Table

Read only the files listed for the active route.

| Route | Task | Read Exactly | Copy-Paste / Run | Done When |
|---|---|---|---|---|
| **Mockup** | Explore or revise visual look before touching `cv.html` | `stages/01-visual-mockups.md`, `contracts/design-tokens.md` | `components/resume-tokens.css` | `2-3` standalone mockups rendered at `1280px` and `390px` dark/light with `0px` overflow and user pick recorded |
| **Build / Revise** | Build or update `cv.html` copy, layout, plates, k-means plots, or pinned scenes | `stages/02-build-or-revise.md`, `contracts/design-tokens.md`, `contracts/copy-and-structure.md`, `contracts/plates-and-motion.md` | `components/resume-tokens.css`, `components/pinned-scene.html`, `components/kmeans-converge.js`, `tools/audit_resume.py` | Claim ledger complete, `tools/audit_resume.py` exits `0`, 3-page PDF verified, orphan-word check passes |
| **Verify & Cold Gate** | Run post-build audit and 3-agent cold review gate | `stages/03-cold-verify-gate.md`, `contracts/copy-and-structure.md`, `contracts/plates-and-motion.md` | `tools/audit_resume.py` | `tools/audit_resume.py` exits `0` + 3 independent cold reviewers pass across `>= 3` waves |
| **Other** | Request outside resume scope | **Stop and ask the user** | None | User clarifies scope |

## Skill File Index

- Contracts: `contracts/design-tokens.md`, `contracts/copy-and-structure.md`, `contracts/plates-and-motion.md`
- Components: `components/resume-tokens.css`, `components/pinned-scene.html`, `components/kmeans-converge.js`
- Stages: `stages/01-visual-mockups.md`, `stages/02-build-or-revise.md`, `stages/03-cold-verify-gate.md`
- Tools: `tools/audit_resume.py` (`RES-1..RES-10`), `tools/gen_waveform.py` (realistic speech/acoustic SVG waveform generator & zero-sinusoid checker), `tools/encrypt_resume.py` (AES-256-GCM passcode encryption for external off-GitHub `Full Resume` hosting via `window.FULL_RESUME_CONFIG.encryptedUrl` — **NEVER commit `*.enc.json` to GitHub**)
