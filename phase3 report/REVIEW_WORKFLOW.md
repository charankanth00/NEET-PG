# Anatomy content and review workflow

Phase 3 is in progress. The 22 General Anatomy lessons and four Upper Limb lessons are original, AI-assisted
introductory drafts, not complete textbook chapters. The earlier two pilot lessons
remain unapproved. Medical review is arranged privately. No reviewer identity or profile is stored here. No lesson approval has been recorded.

## Authoring and validation

1. Edit `app/src/features/content/foundationLessons.json` or `upperLimbLessons.json` for lesson content. The
   initial batch can be regenerated with `scripts/author_phase3_foundations.py`;
   after editorial changes, update that script too or stop using it to regenerate.
2. Preserve independent headings/objectives for paired topics. Add references,
   prerequisites, recall explanations, revision points and explicit coverage gaps.
3. Record every figure in `content/figure-register.json`: source, author, rights,
   path, alt text, version, medical-review status and limitations. Attach its ID
   to the lesson. Source/rights verification is separate from medical validation.
4. Candidate NMC links belong in `candidateCompetencies`. Only eight IDs have been
   individually checked for this batch. Recover and verify the original Phase 0
   registers before treating the 413-code inventory as available. Reconcile
   amendments against official NMC sources; the 2024 total is a baseline.
5. Run `python3 scripts/audit_phase3.py` to refresh the 293-row coverage register
   and content fingerprints. Run `npm run test:phase3 --prefix app` to verify it.

## Qualified review

Give the reviewer the printable lesson, references, figures, gaps and the relevant
official competencies. Request corrections and documented evidence for accuracy,
references, full coverage, revision consistency, figures and competency mapping.

Copy `content/review-template.json` into the array in `content/reviews.json` only
when recording actual review. Enter an anonymous review reference, date, decision, non-identifying evidence
reference and exact version/content SHA256
from `app/src/features/content/contentAudit.json`. Do not include reviewer names or personal/professional profile details.
Do not commit private contact details or confidential reviewer documents.

An approval record does not hide gaps. Resolve coverage gaps in the lesson and
obtain approval of the resulting final fingerprint. Figures need their own
medical-review status. Re-run the audit after each content/figure change. A stale
hash, wrong version, missing evidence, future date or incomplete checks invalidates
the approval record. This verifies record consistency, not a person’s identity or
credentials; the project owner verifies those privately outside this repository.

There is no student-facing approval button and no AI-generated medical sign-off.
The review files are maintainer-managed source files, not an authenticated editor
or multi-user review system. Public release remains a separate decision.

## Commands

From `PG_Notebook_Current`:

```bash
python3 scripts/author_phase3_foundations.py  # initial batch only; see edit warning
python3 scripts/audit_phase3.py              # regenerate audit and CSV
python3 scripts/audit_phase3.py --check      # fail if audit is stale
npm run test:phase3 --prefix app             # integrity plus review-gate tests
python3 scripts/audit_phase3.py --release    # currently exits 2: incomplete phase
npm run test:phase2 --prefix app             # existing workflow regression
npm run build --prefix app
.venv/bin/python app/scripts/test-phase3-browser.py
```

The full release gate requires every planned lesson to be approved with no open
coverage gaps and a complete, individually inventoried competency mapping to
approved lessons. Candidate links and successful software tests cannot satisfy it.

## Print / PDF

Open a General Anatomy draft and select **Print / Save PDF**. The print stylesheet
includes both sessions, objectives, revision points, the recall answer, references
with URLs, version and outstanding gaps. Navigation is hidden. The interactive
plane figure has a textual explanation in the lesson; this print edition does not
include interactive controls. Save as PDF using your browser’s print destination.
Printing works from either study or revision mode and always includes the full draft.
