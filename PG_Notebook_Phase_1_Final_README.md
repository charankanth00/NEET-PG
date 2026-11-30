# PG Notebook — Phase 1: Core Application Foundation

**Status: PHASE 1 ACCEPTED FOR FOUNDATION SCOPE (19 November 2026)**  
**Basis:** The user reported successful execution of the real React browser smoke test on their Mac (8/8 checks) and a successful TypeScript + Vite production build. These outputs were reviewed in conversation, not rerun in this execution environment. The backend and catalog tests were exercised in the project work environment.

## 1. Plain-language overview

Phase 1 has built the **foundation of the PG Notebook website**, not the complete medical education platform. Students can open a dashboard, browse the **proposed** Anatomy curriculum, search for topics, save bookmarks, return to recent topics and change appearance settings. Full detailed lessons, the Medical Lab, AI Tutor, flashcards, MCQs and cloud sync are **not built**.

There are three separate technical areas:

- `app/` — **frontend**: React + TypeScript + Vite. What the student sees. Each page is a separate `app/src/pages/*.tsx` file, and reused UI belongs in `app/src/components/`.
- `backend/` — **backend**: Python read-only HTTP API, with separate routes, service and database modules. It currently serves the public Anatomy planning catalog; FastAPI is a later intended option.
- `backend/db/` — **database**: SQLite stores public section, chapter and unit metadata. It does **not** hold personal notes or accounts in this phase.

The frontend requests `/api/catalog`; in development, Vite proxies the request to the backend (normally port 8765). If the API is unreachable or its data is invalid, the frontend falls back to bundled JSON. Bookmarks, recently viewed and theme settings are stored in browser `localStorage`, without account sync.

## 2. Scope delivered

- Five pages: Dashboard, Anatomy, Saved, Recent and Settings.
- Proposed curriculum inventory: **12 sections, 77 chapters and 293 learning units**. These are planning units, not verified teaching lessons.
- Search, browsing, chapter/section filters, pagination, topic detail and direct links.
- Guest bookmarks, recent topics, light/dark appearance, responsive mobile navigation.
- HTTP catalog API, SQLite schema, seed and automated backend/catalog contract tests.
- Separate source files for pages, shared components, API service, database and tests.

## 3. Folder structure

```text
PG_Notebook_Project/
├── README.md                   # this Phase 1 handover
├── Phase_1_Report.html         # Phase 1 visual summary
├── RUN_MAC_LINUX.sh            # development launcher
├── RUN_WINDOWS.bat
├── VERIFY_REACT_MAC_LINUX.sh   # actual React browser check
├── VERIFY_REACT_WINDOWS.bat
├── verify_phase1.py            # offline checks
├── Project_Logs/COMMAND_LOG.md
├── app/
│   ├── package.json
│   ├── vite.config.ts
│   ├── src/
│   │   ├── App.tsx
│   │   ├── pages/                 # one page per file
│   │   ├── components/            # reusable UI pieces
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── lib/                   # local storage, navigation
│   │   └── data/anatomy-plan.json
│   └── scripts/test-react-browser.py
└── backend/
    ├── api/server.py            # HTTP endpoints
    ├── services/catalog_service.py
    ├── db/schema.sql
    ├── db/database.py
    ├── db/seed.py
    └── tests/
```

## 4. How to run it on macOS

Requirements: Node.js with npm and Python 3. Extract the project ZIP first. Open **two terminals**.

**Terminal A — backend** (in `PG_Notebook_Project/`):

```bash
python3 -m backend.db.seed
python3 -m backend.api.server
```

**Terminal B — frontend** (in `PG_Notebook_Project/`):

```bash
cd app
npm install
npm run dev -- --port 5174
```

Then visit `http://127.0.0.1:5174`. If the chosen port is busy, use another and match it in your test command. The local URL exists only while the development server runs.

**Production build** (in `app/`):

```bash
npm run build
```

This runs `tsc -b && vite build`, creating optimized output in `app/dist/`.

**Real React browser test** (keep the dev server running; from project root):

```bash
export PG_FRONTEND_URL=http://127.0.0.1:5174
bash VERIFY_REACT_MAC_LINUX.sh
```

On Windows, use the included `RUN_WINDOWS.bat` and `VERIFY_REACT_WINDOWS.bat` launchers. The verification script installs Playwright and its Chromium browser if needed.

## 5. Results and evidence

**User's Mac — explicitly reported in this conversation:**

- Dashboard renders — PASS
- Anatomy catalog and search — PASS
- Bookmark can be saved — PASS
- Topic detail and deep link — PASS
- Bookmark survives reload — PASS
- Recent unit tracking — PASS
- Theme survives reload — PASS
- Mobile navigation and viewport width — PASS
- Complete React browser smoke test — PASS, isolated browser profile
- `npm run build` — PASS: TypeScript build succeeded; Vite **v6.4.6**, **46 modules transformed**, `dist/index.html`, CSS and JS generated, **built in 516 ms** (reported by user; timings may vary).

**Project work environment — previously checked:**

- `python -m unittest discover -s backend/tests -v`: **10 tests passed**.
- `node app/scripts/verify-content.mjs`: 12 sections / 77 chapters / 293 planned units.
- `node app/scripts/test-catalog-contract.cjs`: **10 contract checks passed**.
- Standalone offline preview smoke tests passed (separate from actual React).

**Not claimed:**

- The eight browser checks do not on their own prove that the SQLite-backed API was used: the frontend intentionally allows fallback. Full online/offline integration can receive further testing in Phase 2.
- No qualified medical review, accessibility conformance audit, security audit, cloud deployment, performance audit or real medical-content publication has occurred.
- The production build confirms successful compilation; it is not a public launch.

## 6. Architecture and data flow

```text
Student browser
  ├─ React frontend (five pages; shared components)
  │    └─ AnatomyPage -> useCatalog -> catalogApi
  │                            ├─ GET /api/catalog (same origin)
  │                            │    └─ Vite proxy -> Python API
  │                            │         └─ catalog_service -> SQLite
  │                            └─ fallback: bundled anatomy-plan.json
  └─ Guest preferences (bookmarks, recent, theme)
       └─ browser localStorage only
```

## 7. Commands and what they mean

| Command | Purpose |
|---|---|
| `python3 -m backend.db.seed` | Initialize SQLite from the planned syllabus |
| `python3 -m backend.api.server` | Start read-only local API |
| `npm install` | Install frontend packages |
| `npm run dev -- --port 5174` | Serve frontend locally |
| `npm run build` | Type-check and compile production files |
| `export PG_FRONTEND_URL=http://127.0.0.1:5174` | Set test website address |
| `bash VERIFY_REACT_MAC_LINUX.sh` | Run Playwright React browser checks |
| `python3 -m unittest discover -s backend/tests -v` | Run backend automated tests |
| `node app/scripts/verify-content.mjs` | Validate curriculum inventory |
| `node app/scripts/test-catalog-contract.cjs` | Validate API data contract |

## 8. Remaining tracked work

**For Phase 2:** detailed textbook and integrated learning workspace, initial verified medical visuals, responsive workspace, real API/fallback integration checks and relevant accessibility testing. **For later phases:** full Anatomy lesson production and medical review, 413 competency lesson-level coverage, visual licensing, verified flashcards, MCQs, adaptive study features, accounts and AI.

The 413 NMC codes are a **curriculum inventory**; candidate mappings are not proof that completed lessons teach them. Medical publication requires actual lesson content, coverage review, and qualified approvals.

## 9. Troubleshooting

- Wrong application at `localhost:5173`? Another Vite server probably occupies the port. Run PG Notebook on `5174` and update `PG_FRONTEND_URL`.
- Playwright `strict mode violation` selecting Anatomy? This final package uses the **Browse Anatomy syllabus** button selector instead of the ambiguous short label.
- `Frontend not reachable`? Start `npm run dev` and verify the matching port.
- On macOS, use `bash VERIFY_REACT_MAC_LINUX.sh` or `./VERIFY_REACT_MAC_LINUX.sh` (with executable permission), not the script name alone.
- Stop a running server with `Ctrl+C`.

**Phase 1 conclusion:** Foundation accepted on the basis of the reported build + actual React browser tests. This is not certification of medical content or readiness for student-wide publication.
