# PG Notebook — Phase 3 progress and engineering handover

Date: 20 November 2026. Working version: 0.3.0. Working folder: `PG_Notebook_Current`.

**Status: Phase 3 is in progress, not fully complete.** The content-library workflow
and first General Anatomy draft batch are implemented. The original blueprint calls
for reviewed Anatomy expansion section by section, figures, revision maps,
print/PDF, references and systematic competency-gap checks. Software checks cannot
replace the remaining content expansion or qualified medical sign-off.

## Latest checkpoint — Upper Limb, pectoral region and shoulder girdle

Added four source-referenced introductory drafts with twelve sessions: clavicle/scapula,
pectoral muscles/clavipectoral fascia, breast/drainage, and shoulder joint/rotator cuff.
The shared reader now derives section headings from the catalog, and chapter revision
maps work across General Anatomy and Upper Limb. All new material remains unapproved;
no competency links or figure approvals were invented. Source links are included in
each lesson. The next planned chapter is Axilla, retaining the existing plexus pilot.

Current totals: **28 drafts, 64 sessions, 265 unwritten units, zero approvals.** The
review packet and coverage exports include the new chapter and remain anonymous.

Commands for this checkpoint:

```bash
python3 scripts/author_upper_limb_checkpoint.py
python3 scripts/audit_phase3.py
python3 verify_phase3.py
.venv/bin/python app/scripts/test-phase3-browser.py
python3 scripts/build_medical_review_packet.py
python3 scripts/build_phase3_handover.py
```

The authoring command recreates the initial chapter batch; update it before regenerating
later edited content. This checkpoint completes draft availability for the four catalog
units, not complete clinical teaching coverage or medical approval.

## What changed

- Added **Anatomy Library** to the left menu and dashboard. It has section, title/ID/
  candidate-competency search and status filters, with an explicit empty state.
- Added **22 introductory General Anatomy lessons**, across seven chapters and
  **44 sessions**, with independent headings and objectives for paired topics.
  These are short original AI-assisted editorial drafts, not full textbook chapters.
- Added Study and Quick Revision views, recall explanations, references, version
  labels, content-gap notes, reading-position persistence and lesson restart.
- Added topic-prefilled MCQ/flashcard links and a return-to-lesson path that restores
  the reading position. Existing Gemini, scoring, flip-card and wishlist features
  remain available; no live Gemini generation was needed for this phase's checks.
- Added **seven chapter revision maps**. “High yield” denotes editorial emphasis,
  not a measured claim about exam frequency or prior-question prevalence.
- Added an original selectable plane diagram with text alternatives, limitations
  and provenance. It is an abstract box illustration, not validated anatomy.
- Added **Print / Save PDF** for the new lessons. Browser print includes all sessions,
  objectives, recall answers, revision points, source URLs, version and gaps, even
  when the screen is on one session or Quick Revision. PDF saving uses the browser's
  print destination; no server PDF service or downloadable PDF textbook is claimed.
- Added a **293-unit coverage report** and CSV export. The source register records
  available drafts, missing lessons, candidate competency links and remaining work.
- Added a figure register, review template, review-record validation, content/figure
  fingerprints and a release check that refuses to mark incomplete content complete.

## Actual coverage

| Measure | Current state |
| --- | --- |
| Planned Anatomy sections / chapters / units | 12 / 77 / 293 |
| New General Anatomy drafts | 22 units, 44 short sessions |
| New Upper Limb chapter | 4 units, 12 short sessions |
| Existing Phase 2 pilots | 2 units, 8 draft sessions |
| Total units with a draft | 28 |
| Units without a lesson draft | 265 |
| Medically approved lessons | 0 |
| Individually checked competency IDs in this batch | 8 |
| Candidate-linked IDs | 8; none certified completely covered |
| Historical NMC 2024 baseline | 82 topics / 413 competencies |
| IDs not individually inventoried in this checkout | 405 |

Earlier Phase 0 logs mention a 413-row register, but that source register is absent
from the available project archives/checkout. We did not recreate it from guesses.
The current batch uses eight IDs individually checked against official indexed NMC
2024 source text. Direct PDF retrieval failed. Current amendments and the full
competency universe still require reconciliation before a complete-coverage claim.

Official baseline source:
https://www.nmc.org.in/ActivitiWebClient/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FLatestNews%2Forganized_compressed.pdf

## The first section

The draft batch covers all 22 **catalog entries** in General Anatomy: terminology,
movements, surface regions, tissues, epithelium/connective tissue, cartilage, bones,
ossification, marrow/sesamoids, joints, synovial stability, Hilton's law, muscle
structure, actions, skin/dermatomes, fascia, vessels, lymphatics, peripheral nerves,
autonomic organization, imaging and sectional orientation.

This is breadth of draft availability, not full coverage of each topic. Each lesson
lists its own omissions. For example, the ossification draft still needs epiphyseal
types and ossification laws; fascia needs regional detail; the imaging introduction
needs a reviewed image series. Sources include OpenStax, Oregon State's anatomy
textbook and NCBI Bookshelf articles. References are attached to each draft. No
third-party textbook images were copied for this batch.

## Review and figure pipeline

`content/REVIEW_WORKFLOW.md` is the maintainer guide. `content/reviews.json` is empty.
An approval record uses an anonymous review reference, review date, decision,
a non-identifying evidence reference, version and content SHA256. Six review checks
cover accuracy, references, completeness, revision consistency, figures and
competency mapping. Stale fingerprints, future dates, incomplete checks or missing
evidence fail validation. A structurally valid record does not establish a real
person's credentials; the owner verifies those privately and does not store them here.

Outstanding lesson gaps or unapproved figures still prevent an approved status.
There is no student-facing approve button. This is a source-file review workflow,
not a multi-user editorial application or an authenticated review service.

Four figure records cover the new plane diagram, existing plexus schematic and two
existing kidney photographs. All await medical review. The kidney license/hash
records from Phase 2 are retained. New text or figure changes invalidate recorded
fingerprints when the audit is regenerated.

## How to use the new work

1. Start the app using the two terminals below.
2. Open **Anatomy Library** in the left menu.
3. Choose a section, search, and select **Open draft lesson**.
4. Switch sessions or Quick Revision, reveal recall explanations, or open practice.
5. Select **Print / Save PDF** for a complete printable draft.
6. Use **Revision maps** for chapter summaries and **Coverage report** for gaps.
7. Select **Export all 293 units as CSV** to save the complete unit register.

Terminal 1:

```bash
cd "/Users/nikhilbadhireddy/Documents/AIKProjects/NEET-PG/PG_Notebook_Current"
python3 RUN_AI_BACKEND.py
```

Enter the Gemini key at the hidden prompt if generation is required. No API key is
stored in this report. Leave this terminal open.

Terminal 2:

```bash
cd "/Users/nikhilbadhireddy/Documents/AIKProjects/NEET-PG/PG_Notebook_Current/app"
npm run dev -- --port 5174 --strictPort
```

Open http://127.0.0.1:5174/#/library . For a fresh source extraction, first run
`npm ci --prefix app` from the project root. The existing checkout reuses local
node_modules; that dependency symlink is not part of the handover ZIP.

## Commands and reproducibility

From `PG_Notebook_Current`:

```bash
python3 scripts/author_phase3_foundations.py
python3 scripts/audit_phase3.py
python3 scripts/audit_phase3.py --check
npm run test:phase3 --prefix app
npm run test:phase2 --prefix app
npm run test:data --prefix app
npm run test:contract --prefix app
npm run build --prefix app
.venv/bin/python app/scripts/test-phase3-browser.py
python3 verify_phase3.py
.venv/bin/python verify_phase3.py --browser
python3 scripts/audit_phase3.py --release
```

The authoring script regenerates the initial draft batch. **Do not run it over
later editorial changes unless the script has also been updated.** The audit
regenerates contentAudit.json and anatomy-coverage.csv. `--check` detects stale
artifacts. `--release` currently exits **2**, intentionally: full reviewed Anatomy
coverage is missing. It is a content-completion check, not an automatic approval
system rejecting a requested action.

Optional browser test setup for a fresh copy:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt
.venv/bin/python -m playwright install chromium
```

Both local servers should be running for the regression workflows. Browser tests
use isolated profiles. Layout emulation does not replace physical iPad/Safari QA.
Commands in the accompanying COMMAND_LOG.md are the recorded engineering history,
not a verbatim transcript of every terminal operation.

## Verification and fixes

- Content integrity checks validate source IDs, sessions, references, prerequisites,
  figure files/provenance and candidate competency IDs.
- Nine review-gate tests exercise stale hashes/versions, missing anonymous review reference,
  malformed dates, incomplete checks, missing evidence and truthful gap counts.
- Existing Phase 2 script checks cover reading position, saved cards, MCQ feedback,
  routes, synchronized labs, lesson structure and photo checksums.
- Production build passed (67 modules); 19 Phase 3 browser groups and all 18 existing Phase 2 browser groups passed. Results are recorded beside this report.
- Browser checks cover filters, all draft routes, seven revision maps, 293-row CSV,
  practice return, persistence, print CSS, dark theme and touch layouts.
- Testing found and fixed a mismatched default section ID and a return link that
  sent new lessons to the syllabus. Select controls now have explicit accessible
  names. A print-test stub was corrected; it was a test issue, not a printing bug.

No medical accuracy certification, live device testing, production deployment,
account sync, complete offline application, or full Anatomy curriculum is claimed.
Saved state remains browser-local. Sources require a network to open, while the
bundled draft text itself does not require Gemini.

## Insights and next work

1. **The content can now grow without a separate page for every lesson.** Structured
   lesson data drives study, revision, print and the library; the audit exposes gaps.
2. **A topic list was hiding the amount of unfinished teaching material.** The new
   register distinguishes 28 drafts from 265 unwritten units and zero approvals.
3. **Review must follow exact versions.** References alone cannot approve a lesson;
   fingerprints help detect changes after a review was recorded.
4. **Print and screen need different treatments.** Screen sessions are concise;
   print must include the entire draft and retain warnings, answers and sources.
5. **The next bottleneck is editorial work.** Expand these short drafts, recover and
   validate the full competency register, work with the assigned reviewer, then author
   the other sections with regional figures and complete clinical detail.

The original Phase 3 cannot honestly be marked complete yet. It requires the
remaining Anatomy content, review sign-off, validated visuals and full competency
gap reconciliation. The implemented tools and first content batch are useful
progress toward that outcome, not a replacement for it.


## Medical review packet

`../phase3 report/Medical_Review_Packet.html` assembles all 28 existing drafts and 64 sessions with references, fingerprints, known gaps and blank reviewer-findings fields. `Review_Assignments.csv` contains 28 pending assignments. Generate it with `python3 scripts/build_medical_review_packet.py`. These files prepare real review; they do not complete the 265 unwritten units or approve any lesson.


## Reviewer confidentiality

Reviewer identity, employer, specialty and qualifications are not stored or displayed in this project. Review decisions use an anonymous reference only. The project owner handles credential checks and any identifying correspondence privately outside this repository.


## Final engineering results

- 19 Phase 3 browser check groups passed.
- Nine review-record tests passed.
- Six Phase 2 regression scripts, catalog validation and ten API contract checks passed.
- TypeScript and Vite production build passed (67 modules).
- The incomplete-content release check correctly returned exit code 2.

Browser evidence is preserved in phase3-browser-results.json. Full medical Phase 3 completion remains pending.


## Recorded command/change history

# PG Notebook — Commands, Changes & Verification Log

This is an ongoing engineering log. It records commands that materially create, alter, build, test or deploy the project. It will be used for the full final README and HTML architecture handover.

## 18 November 2026 — Phase 0 / Step 0.1

**Activity:** Inspect blueprint HTML files; initialize Phase 0 documentation.  
**Tool/environment:** Local Linux shell and Python 3 with BeautifulSoup available.  
**Commands/operations:**

```bash
ls -lah /mnt/data
python - <<'PY'
from pathlib import Path
from bs4 import BeautifulSoup
for file in ['PG_Notebook_Master_Blueprint_v2.html', 'PG_Notebook_Project_Blueprint.html']:
    p = Path('/mnt/data') / file
    doc = BeautifulSoup(p.read_text(), 'html.parser')
    print(file, len(doc.select('.syllabus-section')), len(doc.select('li.unit')))
PY
mkdir -p /mnt/data/PG_Notebook_Project/Phase_0 /mnt/data/PG_Notebook_Project/Project_Logs
```

**Results:** Both original and v2 HTML files exist; each contains 12 syllabus sections and 293 candidate learning units. These counts were verified as HTML inventory only, not against the official NMC curriculum.

**Created/updated:**

- `README.md` (project overview)
- `Phase_0/README.md` (phase plan and checkpoints)
- `Phase_0/Phase_0_Report.html` (browser-readable phase status)
- `Project_Logs/COMMAND_LOG.md` (this log)

**Not done:** Installed no dependencies, ran no frontend/backend application, verified no medical competencies, and deployed nothing.

**Note:** Documentation files were produced using shell file-writing operations. No application architecture is claimed to be implemented.

**Documentation packaging commands:**

```bash
cp /mnt/data/PG_Notebook_Project/Phase_0/README.md /mnt/data/PG_Notebook_Phase_0_README.md
cp /mnt/data/PG_Notebook_Project/Phase_0/Phase_0_Report.html /mnt/data/PG_Notebook_Phase_0_Report.html
cp /mnt/data/PG_Notebook_Project/README.md /mnt/data/PG_Notebook_Project_README.md
cd /mnt/data && zip -qr PG_Notebook_Phase_0_Documents.zip PG_Notebook_Project
```

**Packaging result:** User-facing individual files and combined documentation archive created.

## 18 November 2026 — Phase 0 / Step 0.2

**Activity:** Inventory v2 blueprint; derive baseline acceptance requirements; record sources, unresolved validations and source integrity.

**Executed commands/operations (representative reproducible entry point):**

```bash
python /mnt/data/create_phase02.py
python -m zipfile -t /mnt/data/PG_Notebook_Phase_0_Documents.zip
```

**Implementation detail:** Python standard libraries (`csv`, `hashlib`, `pathlib`, `zipfile`) and BeautifulSoup parsed the local blueprint and wrote CSV registers. No dependencies installed.

**Verified:** 12 proposed Anatomy sections, 77 chapters, 293 learning units. Created 39 baseline requirements and 14 open issues. External links were recorded, not checked.

**Not performed:** No application coding, no official NMC audit, no medical signoff, no deployment.


## 18 November 2026 — Phase 0 / Step 0.3 (PARTIAL AUDIT)

**Tools:** Official NMC 2024 Volume I reviewed using web indexed PDF text and NMC rules directory; BeautifulSoup and Python CSV tools for file matching. Web PDF screenshot attempt did not render; no page-image verification is claimed. Local PDF retrieval also failed because network name resolution was blocked.

**Commands:**

```bash
python /mnt/data/phase03_audit.py
python -m zipfile -t /mnt/data/PG_Notebook_Phase_0_Documents.zip
```

**Result:** Official totals 82 / 413 independently checked. 27 official competencies compared to the proposed blueprint. 386 remain; no final coverage or medical approval claimed. Files created: three CSV audit registers. Updated the same Phase 0 README and HTML report.

**Source:** https://www.nmc.org.in/wp-content/uploads/2026/02/12bCompetencyBasedMedicalEducationCBMECurriculum12092024.pdf


### Step 0.3 consolidated audit — 2026-11-18
- Reopened the archived Phase 0 project and audited the 293-unit inventory.
- Consulted the indexed original NMC CBME 2024 Volume I, Anatomy pages 33–74, and the NMC 10 October 2024 clarification. The PDF was **not** downloaded to the local container. Web source reading is not a local command.
- Ran `python build_audit.py` — generated 413-code scope matrix and 82-topic crosswalk using official topic counts.
- Ran `python brief_objectives.py` — validated the 358 additional brief non-verbatim source-guided objective tags.
- Ran `python enrich_audit.py` — produced per-code candidate destination ranking, including 402 candidate links and 11 unresolved items. Automated matching is NOT a content audit.
- Ran `python validate_audit.py` — validated count, unique IDs, candidate unit existence and explicit uncovered queues.
- Script inputs: `Registers/ANATOMY_UNIT_INVENTORY.csv` (293 rows) and prior preliminary mapping register (27 rows); the 28 AN7–10 notes were reconstructed against official indexed source paragraphs.
- No application code, medical approvals or published lessons were produced.

## 2026-11-18 — Phase 0 final planning handover (this operation)

**Purpose:** Close Phase 0 planning with an honest conditional engineering gate. Source package was inspected; initial zip lacked the previously described concrete prototype JSON and schema contract files. These were created now, not backdated.

**Executed:**
```bash
mkdir -p /mnt/data/phase0_final_work
cd /mnt/data/phase0_final_work && unzip -q /mnt/data/PG_Notebook_Phase_0_Documents.zip
python /mnt/data/phase0_finalize.py
python -m zipfile -t /mnt/data/PG_Notebook_Phase_0_Final_Handover.zip
```

**Validation:** Python `csv` checked 413 unique competency IDs, 293 proposed units, 39 requirements and 11 explicit expansion review entries; 402 rows contain candidate lesson links. `jsonschema.Draft202012Validator.check_schema` validated eight new proposed contracts. This is not an application integration test.

**Produced:** Final Phase 0 README and HTML, eight draft schema files, two prototype JSON specs, governance/rationale documents, explicit gate CSV and JSON status, updated project README and this log. No dependencies installed, code app built or medical signoffs obtained.


## Phase 1 — Step 1.1, 18 November 2026

- Checked `node -v` (`v22.16.0`) and `npm -v` (`10.9.2`).
- `npm view vite version --fetch-retries=0 --fetch-timeout=9000` failed with `EAI_AGAIN`: registry unreachable. No packages installed.
- Generated standard React/TypeScript/Vite source scaffold under `app/`.
- Imported 12 sections, 77 chapters, 293 proposed units from Phase 0 inventory as **unverified planning navigation**.
- `cd PG_Notebook_Project/app && npm run test:data` for offline structural validation.
- Required after npm access restored: `npm install`, `npm run build`, `npm run dev`; do not claim successful application execution before those pass.

## Phase 1 development checkpoint — 18 November 2026

Purpose: implement usable syllabus exploration and build a dependency-free preview while npm registry is unavailable.

Executed / checks:
- `node --version` -> v22.16.0
- `npm --version` -> 10.9.2
- `npm view react version --fetch-retries=0 --fetch-timeout=5000` -> failed (`EAI_AGAIN` registry.npmjs.org); no dependencies installed.
- Edited `app/src/App.tsx` and `app/src/styles.css` to add hierarchical navigation, chapter filter, search, selectable units, guest bookmark storage, light/dark theme, responsive mobile section menu, and deep links. All topics explicitly remain `planning-unverified`.
- `node scripts/verify-content.mjs` -> PASS 12 sections, 77 chapters, 293 units, ID references.
- Global TypeScript `transpileModule` for `src/App.tsx` -> zero syntax diagnostics. NOT a full typecheck or Vite build.
- `python app/scripts/build-offline-preview.py` -> created a self-contained offline static interface preview sharing the same original syllabus inventory. This is a separate demonstration, NOT the compiled React application.
- Playwright Chromium `page.set_content(...)` tests -> confirmed render, search, topic selection, star bookmarks, saved topic filter, theme toggle, mobile navigation; zero JS errors. Full browser URL navigation and persistent storage reload behavior not validated due sandbox browser restrictions.
- Direct file and loopback navigation in Chromium were blocked by administrator; used `page.set_content` to run embedded preview JS instead.

Open blockers:
- npm registry network access unavailable: React dependencies not installed and production build/runtime not checked.
- Medical lesson content and verification are out of scope for this application-shell checkpoint.
- Phase 1 final README.md and HTML report are not issued yet per user's request.

## Phase 1 — Curriculum navigation improvement (18 November 2026)

- Added a persistent recently viewed unit list (12 IDs maximum, localStorage key `pg-notebook:recent:v1`), pagination (24 topics/page), and previous/next navigation within a chapter, in React source and standalone offline preview generator.
- `python app/scripts/build-offline-preview.py` — generated updated demonstration HTML.
- `node app/scripts/verify-content.mjs` — passed: 12 sections, 77 chapters, 293 units.
- `node --check /tmp/pg_preview.js` — passed, checks offline preview JavaScript syntax.
- Global TypeScript `transpileModule` check on `src/App.tsx` — zero syntax diagnostics. This is **not** a React production build nor full typecheck.
- `npm view vite version --fetch-retries=0 --fetch-timeout=3500` — `EAI_AGAIN`, npm registry unavailable.
- Playwright browser test attempt initially failed because its expected Chromium binary was absent. System Chromium attempt timed out; **browser interaction tests for new changes remain unverified**.
- No npm dependencies installed; React production build and accessibility audit remain pending.

## Phase 1 checkpoint 3 — modular source separation (2026-11-18)
- Continued from existing Phase 1 checkpoint 2 ZIP; source snapshot extracted to working directory.
- Inspected old monolithic `app/src/App.tsx` and offline preview.
- Tried `npm view react version --fetch-retries=0 --fetch-timeout=5000`: FAILED `EAI_AGAIN` (npm registry inaccessible); dependency installation and full React build remain pending.
- Refactored React source into five separate page components (`DashboardPage`, `AnatomyPage`, `SavedPage`, `RecentPage`, `SettingsPage`), four shared UI components, and separate catalog, route, storage modules.
- Added Python standard-library read-only development API in `backend/api/server.py`, query services in `backend/services/catalog_service.py`, and SQLite schema, connection and seed code in `backend/db/`.
- Executed `python -m unittest discover -s backend/tests -v`: PASS (5 tests).
- Executed `python -m backend.db.seed`: PASS (12 sections, 77 chapters, 293 planned units).
- Executed `node app/scripts/verify-content.mjs`: PASS (inventory counts, IDs, relationships).
- Ran global TypeScript `transpileModule` parser over 16 TS/TSX source files: PASS (0 syntax diagnostics); NOT a complete TS type check or production build.
- Started API locally via `python -m backend.api.server`, tested GET /api/health, /api/sections, /api/chapters?section=S01, /api/units/ANAT-S01-C01-U01, /api/units?q=brachial: PASS HTTP 200.
- Frontend still reads bundled static JSON. The new API is a separately testable foundation, not yet wired to React; bookmarks remain browser-only.
- Browser E2E test and production React build remain pending until dependencies/browser tooling are available.
- No Phase 1 completion README or HTML report issued (per user preference).


### Phase 1 checkpoint — API-fed catalog with offline fallback
- Split client API validation into `app/src/services/catalogApi.ts`.
- Added `app/src/hooks/useCatalog.ts` to load `/api/catalog` with a 2-second timeout and fall back to bundled JSON.
- Added SQLite-backed `full_catalog()` and `GET /api/catalog` with localhost-only development CORS.
- Anatomy view reports whether it is using the backend or offline catalog.
- Verifications: `python -m unittest discover -s backend/tests -v`, `node app/scripts/verify-content.mjs`, source static checks; React build must still be proven separately.

- Fixed a catalog shape mismatch by storing and returning each unit's `grouping` field. Existing SQLite databases get the new column via an additive migration.
- Rebuilt the development SQLite catalog with `python -m backend.db.seed`.
- Verified live HTTP `GET /api/catalog` returned 12/77/293 and localhost Vite CORS; offline `npm install --offline` failed `ENOTCACHED`, so no React build was claimed.

## Phase 1 checkpoint — same-origin API connection and recovery (18 Nov 2026)

- Inspected and continued from `PG_Notebook_Phase1_API_Connected_Source.zip`.
- Updated `app/vite.config.ts` to forward development `/api` traffic to `http://127.0.0.1:8765`, removing the hard-coded address from browser fetch calls.
- Updated `src/services/catalogApi.ts` with catalog integrity checks and relative API calls.
- Updated `src/hooks/useCatalog.ts` with bounded API wait, offline fallback and manual retry.
- Added `src/components/CatalogConnection.tsx` to explain connected/offline states.
- Wired API state through `App.tsx` and `AnatomyPage.tsx`.
- Wrote `app/START_HERE.txt` and updated `backend/START_HERE.txt` with developer commands.

Commands executed:
```
cd app && npm install --no-audit --no-fund --fetch-retries=0 --fetch-timeout=10000
# FAILED: EAI_AGAIN accessing registry.npmjs.org; React build NOT verified
cd PG_Notebook_Project && python -m unittest discover -s backend/tests -v
# PASS: 6 tests
cd app && node scripts/verify-content.mjs
# PASS: 12 sections, 77 chapters, 293 planned units
cd PG_Notebook_Project && python -m backend.api.server
# DEVELOPMENT SERVER; endpoints checked separately via urllib.request
# GET /api/health => 200
# GET /api/catalog => 200 and 12/77/293
# GET /api/sections => 200 and 12
# GET /api/units?q=brachial => 200 and 3 items
# TypeScript transpileModule syntax check using globally installed TypeScript
# PASS: 18 TS/TSX source files, 0 syntax errors; NOT a typecheck/build
# Playwright Chromium executable: absent; browser validation still unverified.
```

Deferred gates: `npm install`, `npm run build`, actual React browser interactions (desktop/mobile), and real frontend->proxy->backend integration in browser. Offline preview is an older standalone artifact, not the new React build.

## Phase 1 checkpoint — contract verification (18 Nov 2026)
- Inspected the preceding `PG_Notebook_Phase1_API_Recovery_Source.zip` source tree.
- `cd app && npm install --offline --ignore-scripts --no-audit --no-fund`: blocked (ENOTCACHED); npm registry/network attempt also timed out. No dependency installation or React build was reported as successful.
- Added `app/scripts/test-catalog-contract.cjs`: ten test assertions covering valid and invalid catalog payloads, stable endpoint, and error handling.
- Added `backend/tests/test_http_api.py`: four real HTTP tests covering health, complete API-to-bundled catalog parity, search, missing-unit 404, and POST read-only enforcement.
- `cd PG_Notebook_Project && python -m unittest discover -s backend/tests -v`: 10 passed.
- `cd app && node scripts/verify-content.mjs`: passed (12/77/293).
- `cd app && NODE_PATH="$(npm root -g)" node scripts/test-catalog-contract.cjs`: 10 passed. After npm dependencies are installed, `npm run test:contract` needs no NODE_PATH override.
- No successful React build or UI/browser E2E verification yet. Next gate remains install dependencies, run `npm run build`, and verify React pages in a real browser.

### Phase 1 — Chromium smoke-test checkpoint (2026-11-18)
- `npm install --fetch-retries=0 --fetch-timeout=8000 --no-audit --no-fund` — BLOCKED: `EAI_AGAIN` connecting to npm registry; no React build claim.
- Added `app/scripts/test-preview-browser.py` for Chromium desktop/mobile smoke checks. Uses `page.set_content()` because this execution environment blocks local browser navigation; this validates the offline preview only, not the React build or persistence through reload.
- `python app/scripts/test-preview-browser.py` — PASS desktop search, detail, bookmarks, recent, theme toggle, mobile menu, horizontal overflow, no JS page errors.
- `node app/scripts/verify-content.mjs` — PASS 12 sections, 77 chapters, 293 proposed units.
- `NODE_PATH="$(npm root -g)" node app/scripts/test-catalog-contract.cjs` — PASS 10 frontend API contract checks.
- `python -m unittest discover -s backend/tests -v` — PASS 10 backend tests.
- Remaining Phase 1 gates: npm dependency installation, TypeScript typecheck, Vite production build, real React browser testing, localStorage persistence in real origin.

## 2026-11-18 — React build / navigation checkpoint
- Retried npm install with fetch timeout: FAILED EAI_AGAIN DNS for registry.npmjs.org; no node_modules generated.
- Rechecked 10 Python backend tests: PASS.
- Rechecked 10 catalog contract checks: PASS.
- Rechecked browser preview desktop/mobile smoke: PASS.
- Updated AnatomyPage to follow direct unit links and Previous/Next navigation filters.
- Updated App recent-topic tracking to capture direct links and Previous/Next navigation.
- Added optional hosted persistence browser test; NOT EXECUTABLE in this environment: Chromium blocks navigation to 127.0.0.1.
- React production build: BLOCKED (dependencies unavailable).


## Phase 1 build-and-acceptance checkpoint — 2026-11-18
- `npm install --no-audit --no-fund --fetch-retries=0 --fetch-timeout=9000` in `app/`: BLOCKED with EAI_AGAIN resolving registry.npmjs.org.
- `python -m unittest discover -s backend/tests -v`: PASS, 10 tests.
- `node app/scripts/verify-content.mjs`: PASS, 12 sections / 77 chapters / 293 units.
- `node app/scripts/test-catalog-contract.cjs`: PASS, 10 contract checks.
- `python app/scripts/test-preview-browser.py`: PASS, desktop and mobile offline preview interaction checks (not React build).
- `python app/scripts/test-preview-persistence.py`: BLOCKED, Chromium local navigation ERR_BLOCKED_BY_ADMINISTRATOR.
- `tsc --noEmit`: NOT ACCEPTED; React type packages unavailable, causing missing-module and JSX type errors.
- Added `verify_phase1.py`, `RUN_WINDOWS.bat`, `RUN_MAC_LINUX.sh`, phase-level README and HTML report.
- Phase 1 full release gate remains OPEN pending actual `npm run build` and React browser verification.

## Phase 1 checkpoint — live-site identity and port collision prevention (2026-11-19)
- Confirmed user reports the actual PG Notebook React development page loads on their computer; no terminal build log supplied.
- `npm install --prefer-offline --no-audit --no-fund --fetch-retries=0 --fetch-timeout=8000` failed here with npm EAI_AGAIN (registry unreachable). Production React build remains unverified in this environment.
- `python -m unittest discover -s backend/tests -q` PASS (10 tests).
- `node app/scripts/verify-content.mjs` PASS (12 sections, 77 chapters, 293 planned units).
- `node app/scripts/test-catalog-contract.cjs` PASS (10 contract checks).
- `node --check app/scripts/check-live-app.mjs` PASS; `python -m py_compile scripts/pick_port.py` PASS.
- New `app/scripts/check-live-app.mjs` verifies HTML identity, backend catalog API, expected counts and unverified content status. A local test using the actual HTML and database catalog through a minimal mock HTTP server passed five checks. This is a test of the checker, NOT a full React runtime test.
- Updated Windows/macOS/Linux launchers to select available frontend port 5173–5183 and print the actual address rather than suggesting an occupied port.
- Live browser click checks on the user machine and production build output are still pending evidence.

## Phase 1 checkpoint — Real React browser acceptance harness (2026-11-19)
- Added `app/scripts/test-react-browser.py` to verify live React dashboard, Anatomy search, topic deep links, bookmark and theme persistence after reload, recently viewed list, and responsive mobile navigation.
- Added `VERIFY_REACT_WINDOWS.bat` and `VERIFY_REACT_MAC_LINUX.sh` for beginner-friendly local execution, using a separate temporary browser profile.
- Ran `python -m py_compile app/scripts/test-react-browser.py` — PASS (syntax).
- Ran `python verify_phase1.py` — PASS (10 backend tests, catalog structure, 10 frontend API contract checks, and offline preview Chromium interactions).
- Could not run live React end-to-end tests in this environment because frontend packages and compiled React development server are not available. User has reported React successfully runs on their own computer; live acceptance remains to be evidenced by automated test output.

## Phase 1 final acceptance evidence — 2026-11-19 (user Mac)
- macOS user reported live React dev application running on port 5174.
- `export PG_FRONTEND_URL=http://127.0.0.1:5174` followed by `bash VERIFY_REACT_MAC_LINUX.sh`: **PASS** for 8 named browser checks (dashboard, catalog/search, bookmarking, deep links, reload bookmark, recent, reload theme, mobile navigation/width); final `PASS: Real React browser smoke test completed`.
- `npm run build` inside `app/`: **PASS**, `tsc -b && vite build`, Vite 6.4.6, 46 modules transformed, build in 516ms, dist/index.html + JS/CSS assets emitted.
- Updated both ambiguous Playwright Anatomy navigation selectors in packaged test harness to `Browse Anatomy syllabus` (matching user-reported working change).
- Phase 1 foundation accepted on reported evidence. No claim of published medical content, completed accessibility audit, or full backend-to-browser integration test.

## Phase 2 / Checkpoint 2.1 (2026-11-19)
- Based on the accepted Phase 1 final handover source.
- Created prototype outline data and separate Detailed Study, Quick Revision, Medical Lab React components.
- Added independent `LearningPage.tsx`, hash route `/study/:unitId`, Anatomy detail and Dashboard links, and responsive workspace styles.
- No medically verified lesson content or licensed visual assets were added. All content remains draft outlines.
- Test commands and results for this checkpoint are recorded in the checkpoint summary; final Phase 2 README/HTML are deferred until the end of the phase.
- Validated with `cd app && npm run test:data`: PASS (12/77/293).
- Validated with `cd app && npm run test:contract`: PASS (10 checks).
- Validated with `PYTHONPATH=. python -m unittest discover -s backend/tests -q` from project root: PASS (10 backend tests).
- Validated with `node app/scripts/check-learning-prototypes.mjs`: PASS (2 prototype outlines, 8 sessions, route and status checks).
- Global TypeScript transpileModule syntax check: PASS for 23 TS/TSX files; does not replace type check.
- Full `npm run build` and real React browser tests: not run here because React dependencies are not installed in this runtime. User should run these with their Mac's installed dependencies.

## 2026-11-19 — Phase 2, checkpoint 2.2: session continuity

Working source: `PG_Notebook_Current/`, extracted from the checkpoint 2.1 ZIP.
The older numbered folders are preserved. Local `app/node_modules` links to
`PG_Notebook_Project 3/app/node_modules`; package-lock.json was copied from that
snapshot. For a standalone checkout, install dependencies with `npm ci`.

Scope: per-lesson session ID and learning mode saved in browser localStorage;
restart this lesson; graceful corrupt-data and unavailable-storage handling.
Reading position does not count as completion or mastery. Session IDs, rather
than array indexes, preserve the right session if ordering changes.

Files: `app/src/features/learning/learningPosition.ts`,
`app/src/pages/LearningPage.tsx`, `app/src/styles.css`, and
`app/scripts/test-learning-position.mjs`.

Verified locally:
- Baseline checkpoint 2.1 TypeScript/Vite production build passed.
- Final checkpoint 2.2 `npm run build` passed (52 modules).
- `node scripts/test-learning-position.mjs` passed persistence, separate lesson
  records, restart isolation, invalid JSON/values, reordered/removed sessions,
  blocked reads and failed writes.
- `node scripts/check-learning-prototypes.mjs` passed.
- `npm run test:data` passed (12 sections, 77 chapters, 293 units).
- `npm run test:contract` passed (10 contract checks).

Pending acceptance: real React browser checks; browser automation unavailable in
this session and Python Playwright is not installed in the active Python.
Manual flow: open a prototype, select session 3 and Quick Revision, reload,
verify both selections; switch to the other prototype and check independence;
return and restart the original lesson, reload and verify session 1 / Detailed
Study; check navigation bounds, keyboard controls and mobile width.

Run locally from workspace root:
`cd PG_Notebook_Current/app`
`npm run dev -- --port 5174 --strictPort`
Open `http://127.0.0.1:5174/#/study/ANAT-S02-C02-U04`.

Phase 2 remains open. No phase-end README or HTML report generated.

## 2026-11-19 — User-requested scope extension: Gemini MCQs and flashcards

Brought personal AI practice forward from the later assessment/AI phases at the
user's explicit request. Added MCQs and Flashcards to desktop/mobile navigation.
This does not replace the planned medically reviewed canonical question/card banks.

Delivered:
- Subject, optional module, difficulty, and 1–30 items per generation.
- Automatic 50/30/20 clinical/theoretical/image allocation (whole counts, remainder
  to clinical), editable counts with exact-total validation on client and server.
- PNG/JPEG teaching-image input up to 3 MB for image questions; all image questions
  in a set use that image. Preview and explicit permission checkbox before sending
  the image to Gemini. No invented image URLs or unlabeled image placeholders.
- Four-option MCQs, individual answer checking, explanations, correct/answered count.
- Flashcard answer reveal, add/remove wishlist and wishlist browsing. Saved cards
  include topic, difficulty, generation date/model and unreviewed provenance.
- Browser-local wishlist storage, deduplication and explicit failed-save messages.
- Server-side Gemini REST call with JSON Schema, exact output count/mix validation,
  duplicate rejection, provider timeout/quota/key errors and no raw provider errors.
- Two simultaneous generations maximum; request size and origin restrictions.
  The Python server remains loopback-only development infrastructure, not a public
  authenticated or per-user quota-controlled production API.

Main source:
`app/src/pages/PracticePage.tsx`
`app/src/features/practice/{practice.ts,PracticeCards.tsx}`
`backend/services/practice_service.py`
`backend/api/server.py`

Configuration:
From PG_Notebook_Current run `python3 RUN_AI_BACKEND.py` in a terminal.
The hidden prompt accepts the key without saving it to disk or shell history.
An existing GEMINI_API_KEY environment variable is also supported. The optional
GEMINI_MODEL environment variable overrides the default gemini-3.5-flash-lite.
`backend/.env.example` is explanatory; .env files are not automatically loaded.
Keep the backend terminal open. Stop with Ctrl+C. Reload the practice page after
starting the backend so its connection status refreshes.
Frontend remains at http://127.0.0.1:5174/#/mcqs and /#/flashcards.

Documentation consulted:
https://ai.google.dev/api/generate-content
https://ai.google.dev/gemini-api/docs/image-understanding
https://ai.google.dev/gemini-api/docs/api-key
https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite
The model is configurable. Gemini 2.5 Flash was not retained as default because
Google documents limited existing-user access and impending retirement/rerouting.

Validation:
- `npm run build`: PASS, 55 modules.
- `node scripts/test-practice.mjs`: PASS (all 30 allocations, wishlist persistence,
  removal, duplicates, invalid/blocked storage and response guards).
- `node scripts/test-learning-position.mjs`: PASS.
- `npm run test:contract`: PASS (10 checks).
- `python3 -m unittest discover -s backend/tests -v`: PASS (20 tests), including
  real local HTTP routes and mocked Gemini success/errors. Required execution
  outside sandbox to bind test ports. Existing SQLite ResourceWarnings observed.
- Local frontend HTTP response: 200 OK.

Not yet verified: a live Gemini request (no key supplied), browser interactions
and visual layout of the new screens. Provider mocks are test fixtures only and
are never served as generated practice in the application. No medical review
or correctness certification is claimed. No phase-end report generated.

## 2026-11-19 — Remove image upload; checkpoint 2.3 integrated workspace

User requested removal of the confusing teaching-image upload and continuation
of the checkpoint. Removed file input, consent checkbox, preview, FileReader,
inline-image provider payload and image-bearing question rendering. The backend
rejects image counts above zero and upload payloads. The current form offers
clinical and theoretical questions, divided evenly with odd remainder to clinical.
Image-based practice remains deferred until built-in medical assets are ready;
this limitation is visible in the MCQ form. Flashcard wishlist remains intact.
Reduced generation request limit to 16 KiB now that requests are text-only.

Checkpoint 2.3 implements the approved integrated reading/lab interaction:
- Detailed Study and Quick Revision share a two-pane desktop view with Medical Lab.
- Below 1200px, the two panels stack. The lab can be hidden for focused reading.
- Lab follows reading session by default; selecting a lab session pins that focus.
- Follow lesson restores automatic synchronization without moving the reading session.
- Manual focus is retained while changing modes or hiding/showing the lab in the
  current lesson, and reset on lesson restart or leaving the lesson.
- Existing reading-position persistence remains. Visual assets and lesson text
  remain explicitly labeled prototypes; no medical visual or content approval.

Validation: production build passed (56 modules); rendered-component lab test
passed following, manual focus, return-to-follow state and stale-focus fallback;
practice allocation/wishlist tests passed; reading-position tests passed; seven
practice backend tests passed, including rejection of image requests. Browser
layout/interaction verification and real Gemini generation remain pending.
No phase-end documentation produced; Phase 2 remains open.

## 2026-11-19 — Flip flashcards and heart wishlist controls

User requested tap-to-flip cards, a top-right red wishlist heart and responsive
phone/iPad/tablet support. Replaced the reveal button with a full-width native
button containing two rotating card faces. The wishlist heart is an independent
48px button in the card header; selecting it does not flip the card. It uses the
existing persistent wishlist and exposes its state and action to assistive tech.
Cards work with click/tap and native Enter/Space activation. The inactive face is
hidden from the accessibility tree, reduced-motion users skip animation, and
Safari backface visibility is included. Both faces contribute to natural card
height to avoid clipping long answers. Responsive columns use available content
width, become one column on phones, and touch form fields use 16px text.

Changed: PracticeCards.tsx, PracticePage.tsx empty-state hint, styles.css.
Validation: TypeScript/Vite build passed (56 modules); practice/wishlist checks
passed. Physical iPad/tablet/phone and visual browser checks were not performed.

## 2026-11-19 — Investigate MCQ generation error

User reported the generic Gemini generation failure. Read the running backend's
non-secret status (configured, gemini-3.5-flash-lite). Live local-API checks passed:
one easy clinical Anatomy/Brachial plexus MCQ, then ten moderate MCQs with exactly
five clinical/five theoretical. The original error could not be reproduced; its
HTTP code was lost by the old generic handler, so its cause is not established.

Added bounded retries for provider HTTP 500/502/503/504 only, maximum three
attempts under a shared 90-second timeout budget. Quota, authentication, invalid
request and model-not-found failures are not retried and receive distinct,
credential-safe messages. Raw provider response text remains private.

Validation: ten practice backend tests passed, including recovery after one 503,
three-attempt cap, and no retries/secret exposure for permanent HTTP failures.
The live tests used the already-running backend before this patch. The user's
backend process must be restarted via RUN_AI_BACKEND.py to load the new handler;
its in-memory key was not inspected, copied or stored by the assistant.

## 2026-11-19 — Immediate MCQ feedback and checkpoint 2.4 topic practice

User requested green/red answer feedback followed by the next checkpoint.
MCQs now submit on selecting an option: the correct option turns green, a wrong
selected option turns red, and explicit correct/incorrect text plus the answer
explanation appear immediately. A ref guard prevents repeated answer callbacks;
all options lock after the first choice. Native buttons support keyboard/touch.
Light/dark themes have distinct accessible text labels alongside the colors.

Continued the expanded Phase 2 workflow with checkpoint 2.4: prototype lessons
link to topic-specific MCQs/flashcards. Subject defaults to Anatomy and module to
the prototype label; students may edit the settings before generation. Routes
carry the unit ID, survive refresh, and offer Back to lesson. Existing reading
position storage restores the lesson session/mode when returning. Generic sidebar
practice links still open the unrestricted form. No generation starts on navigation.

Validation: production build passed (56 modules). Rendered answer feedback tests
passed for unanswered, correct and incorrect states and locked choices. Topic,
generic and malformed practice routes passed. Existing wishlist, reading-position
and lab synchronization tests passed. Browser interaction/device verification of
these changes remains pending. Phase 2 remains open; no phase-end report created.

## Phase 2 development handover — 2026-11-19

Added eight referenced editorial lesson drafts with explicit pending medical review,
shared Study/Revision content, interactive plexus connectivity schematic with
projected rotation and upstream tracing, and a cortex/medulla microscope viewer.
Bundled two public-domain Wikimedia photographs; source, author, hash and license
records are in app/public/medical-assets/ASSET_PROVENANCE.json. Schematic geometry
is illustrative; photographs have no calibrated scale. Complete lesson coverage,
qualified medical signoff and anatomically validated spatial models remain open.

Fixed keyboard skip-link route preservation, stale Phase 1 labels and SQLite
connection cleanup. Added pinned optional Playwright tooling and verify_phase2.py.

Validation passed: npm run test:data (12/77/293), test:contract (10), test:phase2
(six scripts), production build (60 modules), backend unittest (23 tests), existing
React browser smoke (8 groups), Phase 2 browser (18 groups). Browser tests use an
isolated profile and labelled synthetic Gemini fixtures; real catalog integration
and offline fallback are checked. Touch emulation: 390, 768, 820, 1024 px widths.
Reduced-motion, dark mode, keyboard actions, wishlist persistence, correct/wrong
feedback, retry UI, lesson persistence, lab follow/manual focus and photo loading
passed. This does not establish physical iPad/Safari compatibility or medical QA.

Created full README, Phase_2_Report.html, PHASE_2_EXIT_GATES.json and clean source
ZIP via scripts/build_phase2_handover.py. Archive excludes local dependencies,
virtualenv, build output, databases, screenshots and environment files. Retains
source photographs and machine-readable browser evidence. Earlier logs above
are historical snapshots superseded by this handover's verification results.

## Phase 3 first content batch and workflow — 19–20 November 2026

Read the blueprint: Phase 3 requires reviewed section-by-section Anatomy expansion,
figures, revision maps, print/PDF, references and systematic competency-gap checks.
Added the Anatomy Library, 22 General Anatomy starter drafts/44 sessions, seven
chapter revision maps, source links, recall, reading persistence, print stylesheet,
topic practice return, conceptual plane diagram and 293-unit CSV export.

Added content/figure-register.json, competency-baseline.json, reviews.json (empty),
review-template.json and REVIEW_WORKFLOW.md. audit_phase3.py validates integrity,
creates fingerprints and records 24 drafts, 269 unwritten units, zero approvals.
Only eight NMC IDs are individually checked in this batch. Earlier 413-row source
registers are absent from this checkout. Direct official PDF access failed; indexed
official text supported the limited candidate mapping. Full curriculum audit pending.

Recorded commands (from PG_Notebook_Current unless shown otherwise):

```bash
python3 scripts/author_phase3_foundations.py
python3 scripts/audit_phase3.py
npm run test:phase3 --prefix app
npm run test:phase2 --prefix app
npm run build --prefix app
.venv/bin/python app/scripts/test-phase3-browser.py
python3 scripts/audit_phase3.py --release
```

Initial build caught and fixed a TypeScript mode-union annotation. Browser checks
caught and fixed the default section ID, new-lesson return link and select naming.
The test's print-call stub was also corrected. Release check exits 2 as designed:
full reviewed Anatomy expansion is incomplete. No medical sign-off was fabricated.
Report and evidence are saved separately in the workspace's `phase3 report` folder;
the previous `phase2 report` folder remains unchanged.

Final verification on 20 November: verify_phase3.py passed catalog, ten contract
checks, six Phase 2 scripts, nine review-record tests and production build (66
modules). Phase 3 browser suite passed 16 groups; existing Phase 2 browser suite
passed all 18 groups including live catalog integration. Screenshots inspected for
library desktop and phone lesson layout. Browser print mode includes both sessions,
recall explanation, source URLs and remaining gaps. No physical-device or medical
validation is inferred. Source package integrity and credential-pattern scan passed.

```bash
python3 verify_phase3.py
.venv/bin/python app/scripts/test-phase2-browser.py
python3 scripts/build_phase3_handover.py
```

## Phase 3 completion audit and medical-review preparation — 20 November 2026

Rechecked actual review records (empty) and content audit: 24 drafts, 269 unwritten
units, zero approvals; phase3Complete remains false. No completion status changed.
Assembled all existing drafts into `phase3 report/Medical_Review_Packet.html`, with
52 sessions, references, exact content/figure fingerprints, known gaps and blank
reviewer-findings fields. Added Review_Assignments.csv with 24 pending rows. The
packet references interactive figures by source path; it does not certify them.

Commands:
```bash
python3 scripts/build_medical_review_packet.py
python3 scripts/audit_phase3.py --check
```

The packet is a preparation artifact, not completion of the remaining lessons or
medical review. Qualified reviewer details/evidence were requested from the user.


## Reviewer privacy

Removed reviewer-identifying information from local project records, reports and the source archive at the user’s request. Review tracking is anonymous. No reviewer profiles or identifying qualifications are retained. Existing chat messages are outside project-file control.


## Next Phase 3 checkpoint — Upper Limb first chapter

Added four unapproved drafts, twelve sessions, and a chapter revision map for the
pectoral region/shoulder girdle. Reused the shared reading, recall, print, practice
and persistence workflows; section headings now derive from the catalog. References
were checked using NCBI Bookshelf, university teaching material and anatomical
studies. No third-party images were copied. Figure and mapping gaps remain explicit.

Totals: 28 draft lessons, 64 sessions, 265 unwritten units, no medical approvals.
Reviewer records remain anonymous. Updated audit, review packet, coverage CSV and
handover. A stopped Vite preview was restarted on port 5174 for browser checks.

Commands:
```bash
python3 scripts/author_upper_limb_checkpoint.py
python3 scripts/audit_phase3.py
python3 verify_phase3.py
.venv/bin/python app/scripts/test-phase3-browser.py
python3 scripts/build_medical_review_packet.py
python3 scripts/build_phase3_handover.py
```

Validation passed: 19 Phase 3 browser groups; nine review-record tests; six Phase 2
script suites; catalog integrity and ten catalog-contract checks; TypeScript/Vite
build (67 modules). New drafts have correct Upper Limb breadcrumbs and three-session
print content. This is engineering verification, not medical approval.
