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


The Phase 2 handover is preserved in `../phase2 report/`. Its report and logs are historical snapshots.
