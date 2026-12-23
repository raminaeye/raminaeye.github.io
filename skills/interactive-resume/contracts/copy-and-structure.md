# Resume Copy, Structure, and Print Contract

## Contents

- [First Screen and Vertical Compactness](#first-screen-and-vertical-compactness)
- [Hook-First Closed Surfaces and Reveal Buttons](#hook-first-closed-surfaces-and-reveal-buttons)
- [One-Word Section Headings and Section Rules](#one-word-section-headings-and-section-rules)
- [Record-Verb Priority, Opener Tiers, and Prose Rules](#record-verb-priority-opener-tiers-and-prose-rules)
- [Canonical 15-Item Banned UI and Copy Table](#canonical-15-item-banned-ui-and-copy-table)
- [Exact 3-Page Print Contract](#exact-3-page-print-contract)

## First Screen and Vertical Compactness

A hiring manager must identify the candidate's name, current role, career span, and contact links within seconds on screen 1 at both `1280px` and `390px`.

- **First-screen anatomy:** Candidate Name (`1` line) + compact inline Role / Location / Contact row (`12px` mono with dot separators: `1` line at `1280px`, `<= 2` lines at `390px`) + Career Summary hook (`max-width: 72ch`).
- **Zero wasted lines:** Never place a short link or single word on its own full line.
- **Zero hero clutter:** Do not place stat tiles, Bento grids, or top outline navigation bars on the resume.
- **Bottom page gap:** Measure the distance from the final rendered panel to the document bottom at `1280px` and `390px`. Keep this gap between `24px` and `96px` (hard maximum `<= 100px`).
- **Orphan-word wrap check:** After every wording edit, measure per-word bounding boxes at `1280px` and `390px`. Every multi-word line block must end with `>= 2` words on its final line.

## Hook-First Closed Surfaces and Reveal Buttons

The closed default page must read as a complete, self-contained resume without clicking anything.

- **Real surface hooks:** Every section surface carries real approved content at rest (career-arc summary prose, each role's strongest outcome line, and the live Skills and Tutorials k-means plots). Never repeat the exact same sentence twice inside one viewport.
- **Bounded depth:** Place full role bullet lists, role plates, and publication/patent details behind `10-11` progressive reveal buttons across the career.
- **Short reveal labels only:** Reveal buttons carry a concise action or count label only (such as `Show 4 details` / `Hide details`), respond immediately (`< 100ms`), show a clear active state in dark and light, and carry **`0` narrative preview teasers**.

## One-Word Section Headings and Section Rules

Use exact one-word section headings: `Summary`, `Experience`, `Skills`, `Tutorials`, `Research`, `Patents`, `Education`. Never include a `Projects` section.

| Section | Mandatory Content Rules |
|---|---|
| `Summary` | Open with the full career span (for example, AI since 2012 across audio, health, search, and brain-computer interfaces) and land on the concrete systems built in the current role (multitask learning framework, agentic benchmark framework, wearable foundation multitask model). Never open solely with the newest job. |
| `Experience` | Show employer logo, role title, location, word-formatted date range (`Dec 2025 to Present`), era accent, surface outcome hook, and reveal button for full numbered bullets plus the self-playing role plate. |
| `Skills` | Render an interactive k-means plot (`1` circle per skill, each named once and traced to a real role or tutorial). Group accurately by layer: `MLflow`, `FastAPI`, and `Optuna` sit under Deployment/MLOps, never Hardware; only `Custom hardware` and `On-device deployment` sit under Hardware. Use `agentic framework` (never `plugin`). Paraphrase cut domain jargon into standard ML/DL terms. |
| `Tutorials` | Dedicated top-level section with the full-arc series sentence (math foundations through classical ML, deep learning, transformers, LLMs, generative models, RL, agents, model efficiency, multitask learning, and audio/signals), a clean link-only link line, and the interactive k-means plot. **Carry `0` tutorial counts and `0` category counts** (neither digits nor number words outside verbatim tutorial titles). |
| `Research` | List title, venue, year, 1-line contribution gloss, and links. Include **`0` author lists and `0` author-position labels**. |
| `Patents` | Apply one consistent counting rule across the entire document (either distinct inventions or total applications, never mixed). Keep full filterable patent ledgers off the resume. |
| `Education` | Show official institution mark, degree, institution name, and verified record dates. Leave unresolved record dates as explicit open items rather than guessing. |

## Record-Verb Priority, Opener Tiers, and Prose Rules

1. **Record-verb priority:** Verbatim user-approved wording and the record file's own verb (such as `Delivered`) outrank researched opener tiers. Check verbatim decisions character for character, preserve rationale clauses, verify modifier attachment after clause reorders, and ship a before/after claim ledger on every wording wave.
2. **Opener tiers (when not overridden by a verbatim record verb):**
   - **Creation / Ownership:** `Built`, `Designed`, `Developed`, `Created`, `Implemented`, `Engineered`, `Led`, `Owned`, `Launched`.
   - **Research Claim:** `Introduced`, `Proposed`.
   - **Outcome:** Direct measured-change verb.
3. **Strict verb rotation:** No opening verb may appear twice inside the same role across its surface outcome and bullets combined.
4. **Zero 7-word overlap:** `Summary` and role bullets/outcomes must never share an identical 7-word sequence.
5. **Numerals and credible metrics:** Write all quantities as numerals in visible copy and `aria-label`s (`5 teams`, `5 to 15 percent`, `100,000 hours`). Never state unmeasured absolute `zero` or `no` loss claims (use record-backed phrasing such as `with minimal performance loss` or exact numbers), cut order-of-magnitude (`>= 10x` span) ranges, and omit tiny sample counts that undercut real platform work.
6. **Clean mechanics:** Use `to` in date ranges (`Aug 2019 to May 2021`), `0` em-dashes or en-dashes in reader-facing copy, `0` `Label:` colon bullet prefixes, canonical field names (`DistilBERT`, `UnitedHealth Group`), and functional diagram labels (`Crawler` rather than an incidental scraping library). Define non-standard terms in plain words at first use without over-glossing standard ML terms.

## Canonical 15-Item Banned UI and Copy Table

Verify `0` substring matches across the entire shipped HTML (including collapsed panels, `aria-label`s, SVG text, and print blocks) before delivery.

| # | Banned Item / Pattern | Enforcement Scope |
|---|---|---|
| 1 | App-chrome buttons (`Dark`, `Light`, theme toggle, `Copy email`, `Print` controls) | Entire DOM |
| 2 | Top chapter index or outline navigation bar (on resumes with `<= 7` sections) | Header / top rail |
| 3 | Summary stat tiles or Bento card grids for roles | Summary & Experience |
| 4 | Narrative reveal-row preview teasers (for example, `"then the four bullets in full, and the plate"`) | All reveal controls |
| 5 | `NOW PASSING` or `NOW PASSING THROUGH` status readouts | All plates & panels |
| 6 | `"job in"`, `"skills out"`, or `"skill out"` tags and captions | Architecture / Transformer panel |
| 7 | Transformer interactive input bar or any internal plate control (`button`, `input`, `.fig-drop`) | All plates |
| 8 | `Projects` section or hobby repo rows (`Instruction-Tuning-LLM`, `ai_realestate_agent`, `RedditGPT`, `micrograd`) | Entire DOM & print |
| 9 | Author lists or author-position strings (such as `9th of 15 authors`) | Research section |
| 10 | Tutorial counts or category counts (numerals or number words) in `Tutorials`, or full filterable ledgers | Tutorials & Patents |
| 11 | Legacy social/essay rows (LinkedIn role announcement, `"How does ChatGPT work?"`, `"Bard, Google's response to ChatGPT"`) | Entire DOM & print |
| 12 | Withdrawn terms (`ECoG`, `Beautiful Soup`, or `plugin` for the agentic framework) | Prose, SVG, ARIA, comments |
| 13 | Banned fonts and low-contrast tokens (`Inter`, `Space Grotesk`, `#4A5768`, `#8A97A5`, `#999D9E`) | CSS & inline styles |
| 14 | Reader-facing em-dashes (`—`), en-dash date ranges, or `Label:` colon bullet lead-ins | All visible text |
| 15 | Weak openers (`worked on`, `responsible for`, `helped`, `supported`, `participated`, `utilized`, leading `rolled out`), filler (`various`, `multiple`, `successfully`, `effectively`, `results-driven`, `team player`, `detail-oriented`, `self-starter`, `the arc`, `the road here`, `the through-line`, `what it became`), and unmeasured `zero`/`no` loss claims | All prose & bullets |
| 16 | Visible filler instruction or hint lines on the page (for example, `"select a circle so its roles light up"`, `"click/tap a circle to..."`, `"tap it again to open the tutorial"`); keep accessibility instructions strictly in `aria-label` / `aria-live` | Entire DOM & print |
| 17 | Calming or stripping the moving ambient gradient, flipping k-means label sides mid-cycle, or starting k-means circles already in final cluster colors instead of distinct starting colors | Background & both k-means plots |

## Exact 3-Page Print Contract

1. **Single style and print source:** Keep one `<style>` block and one `@media print` block so print overrides never drift.
2. **Unpin and expand all content:** `@media print` unpins every sticky stage (`position: static !important; height: auto !important; transform: none !important; opacity: 1 !important`), expands every reveal panel, hides reveal buttons and skip links, and prints every fact exactly once regardless of which panels were open on screen.
3. **Static light-safe figures:** Render every SVG plate and k-means plot as one settled, legible static light-surface frame (`0` giant black ink bars, current badge text intact).
4. **Exact 3-page PDF budget:** Count pages from the rendered print PDF in both headless Chrome and full Chrome (`page_count == 3`). Adjust `@page` margins and print typography—never screen layout—when copy edits shift pagination, and diff extracted print text on every wording wave.
