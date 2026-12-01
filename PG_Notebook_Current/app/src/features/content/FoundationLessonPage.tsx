import { useEffect, useState } from 'react';
import { QuickReview } from '../review/QuickReview';
import { navigate } from '../../lib/routes';
import { unitsById, locationFor } from '../../lib/catalog';
import { readLearningPosition, saveLearningPosition, type LearningMode } from '../learning/learningPosition';
import type { FoundationLesson } from './contentLibrary';
import { OrientationFigure } from './OrientationFigure';
import { UpperLimbSpotterLab } from './UpperLimbSpotterLab';
import { upperLimbSpotters } from '../learning/upperLimbSpotterData';
import { BedsideScenarioCard } from './BedsideScenarioCard';
import { ClinicalPearlsCard } from './ClinicalPearlsCard';
import { MedicalValidationCard } from '../review/MedicalValidationCard';
import {
  readValidation,
  exportValidationsJson,
  getUnitVerification,
  saveVerifiedUnitRecord,
} from '../review/medicalValidationStorage';
import { verifyUnitPermanently, type PublicCatalog } from '../../services/catalogApi';
import { readLocalStudentProgress, recordSubtopicStudy } from '../progress/progressStorage';
import type { AuthSession } from '../auth/authStorage';
import { GuestLockCard } from '../../components/GuestLockNotice';

type Props = {
  lesson: FoundationLesson;
  onBack?: () => void;
  authSession?: AuthSession;
  catalog?: PublicCatalog;
  onCatalogRefresh?: () => void;
  onOpenLogin?: () => void;
  onRequireAuth?: (feature: string) => void;
};

export function FoundationLessonPage({ lesson, onBack, authSession, catalog, onCatalogRefresh, onOpenLogin, onRequireAuth }: Props) {
  const isAuthenticated = Boolean(authSession?.user);
  const isGuest = !isAuthenticated;
  const isFaculty = authSession?.user?.role === 'faculty';
  const [position, setPosition] = useState(() => readLearningPosition(lesson.unitId, lesson.sessions.map((s) => s.id)));
  const [message, setMessage] = useState('Reading position is saved in this browser; it does not record mastery.');
  const [validationTick, setValidationTick] = useState(0);
  const current = lesson.sessions.find((s) => s.id === position.sessionId) ?? lesson.sessions[0];
  const mode = position.mode;
  const { chapter, section } = locationFor(unitsById.get(lesson.unitId)!);
  const validatedSessions = validationTick >= 0 ? lesson.sessions.map((s) => readValidation(lesson.unitId, s.id)).filter((v): v is NonNullable<typeof v> => v !== null) : [];
  const validatedCount = validatedSessions.length;
  const liveCatalogStatus = catalog?.units.find((u) => u.id === lesson.unitId)?.status ?? unitsById.get(lesson.unitId)?.status;
  const verification = getUnitVerification(lesson.unitId, liveCatalogStatus, lesson.sessions.length);
  const [permanentSaved, setPermanentSaved] = useState(liveCatalogStatus === 'medically-verified');
  const [savingPermanent, setSavingPermanent] = useState(false);

  const isFullyApproved = permanentSaved || verification.verified;
  const leadReviewer = verification.reviewerName || authSession?.user?.name || validatedSessions[0]?.reviewerName || 'Medical Faculty';
  const leadTitle = verification.reviewerTitle || authSession?.user?.title || validatedSessions[0]?.reviewerTitle || '';
  const [subtopicCompleted, setSubtopicCompleted] = useState(() => {
    const progress = readLocalStudentProgress();
    return progress.study.some(s => s.unitId === lesson.unitId && s.sessionId === current.id && s.completed);
  });

  useEffect(() => {
    if (isGuest) return;
    const saved = recordSubtopicStudy({
      subject: 'Anatomy',
      sectionTitle: section?.title || '',
      unitId: lesson.unitId,
      unitTitle: lesson.title,
      sessionId: current.id,
      sessionTitle: current.heading,
    });
    setSubtopicCompleted(saved.completed);
  }, [lesson.unitId, current.id, isGuest]);

  function handleToggleCompleted() {
    if (isGuest) {
      onRequireAuth?.('save study progress');
      return;
    }
    const updated = recordSubtopicStudy({
      subject: 'Anatomy',
      sectionTitle: section?.title || '',
      unitId: lesson.unitId,
      unitTitle: lesson.title,
      sessionId: current.id,
      sessionTitle: current.heading,
      completed: !subtopicCompleted,
    });
    setSubtopicCompleted(updated.completed);
  }

  async function handleMakePermanent(customReviewer?: string, customTitle?: string) {
    setSavingPermanent(true);
    const reviewer = customReviewer || leadReviewer;
    const title = customTitle ?? leadTitle;
    saveVerifiedUnitRecord(lesson.unitId, reviewer, title);
    setValidationTick((t) => t + 1);
    try {
      await verifyUnitPermanently(lesson.unitId, reviewer, title, `Doctor verified topic ${lesson.title}.`);
      setPermanentSaved(true);
      onCatalogRefresh?.();
    } catch (e) {
      console.error(e);
    } finally {
      setSavingPermanent(false);
    }
  }

  function update(sessionId: string, nextMode: LearningMode = mode) {
    const next = { sessionId, mode: nextMode };
    setPosition(next);
    setMessage(saveLearningPosition(lesson.unitId, next) ? 'Reading position saved in this browser.' : 'Storage is unavailable. This reading position will not survive reload.');
  }

  return (
    <main className="main-content foundation-page" id="main">
      <div className="page-back-bar no-print" style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        {onBack && (
          <button type="button" className="back-nav-button" onClick={onBack}>
            ← Back
          </button>
        )}
        <button className="text-button" onClick={() => navigate('/library')}>
          Back to Anatomy Library
        </button>
      </div>
      <div className="eyebrow">{section?.title.toUpperCase()} · {isFaculty ? 'MEDICAL REVIEW WORKSPACE' : 'CLINICAL STUDY MODULE'}</div>
      <h1>{lesson.title}</h1>
      <p className="breadcrumb">
        {section?.title} / {chapter?.title}
      </p>
      {isFullyApproved ? (
        <div className="notice" style={{ background: '#ecfdf5', borderLeftColor: '#10b981', color: '#065f46', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <strong>✅ Medically Verified:</strong> Reviewed and approved by {leadReviewer}{leadTitle ? ` (${leadTitle})` : ''}.
          </div>
          {isFaculty && !permanentSaved && (
            <button
              type="button"
              className="primary-action"
              onClick={() => handleMakePermanent()}
              disabled={savingPermanent}
              style={{ background: '#059669', borderColor: '#059669', fontSize: '12px', padding: '6px 12px', borderRadius: '6px' }}
            >
              {savingPermanent ? 'Saving...' : '💾 Save Verified Status'}
            </button>
          )}
        </div>
      ) : isFaculty ? (
        <div className="notice" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <strong>Faculty Review Mode:</strong> {validatedCount}/{lesson.sessions.length} subtopics checked. Mark subtopics below or verify the whole topic for students.
          </div>
          <button
            type="button"
            className="primary-action"
            onClick={() => handleMakePermanent(authSession?.user?.name || leadReviewer, authSession?.user?.title || leadTitle)}
            disabled={savingPermanent}
            style={{ background: '#059669', borderColor: '#059669', fontSize: '12px', padding: '7px 12px', borderRadius: '6px' }}
          >
            {savingPermanent ? 'Marking...' : '✅ Mark Topic Verified'}
          </button>
        </div>
      ) : null}
      <div className="practice-actions no-print content-actions">
        <button className="learning-control" onClick={() => window.print()}>
          Print / Save PDF
        </button>
        <button
          className="learning-control"
          onClick={() =>
            isGuest
              ? onRequireAuth
                ? onRequireAuth('practice MCQs')
                : navigate('/login')
              : navigate(`/mcqs/${lesson.unitId}`)
          }
        >
          {isGuest ? '🔒 Practice MCQs' : 'Practice MCQs'}
        </button>
        <button
          className="learning-control"
          onClick={() =>
            isGuest
              ? onRequireAuth
                ? onRequireAuth('practice flashcards')
                : navigate('/login')
              : navigate(`/flashcards/${lesson.unitId}`)
          }
        >
          {isGuest ? '🔒 Practice flashcards' : 'Practice flashcards'}
        </button>
        {isFaculty && (
          <button className="learning-control" onClick={() => exportValidationsJson(lesson.unitId, lesson.title)} title="Export Doctor's Sign-Off Report">
            🩺 Export Medical Sign-Off ({validatedCount}/{lesson.sessions.length})
          </button>
        )}
        <button className="learning-control" onClick={() => update(lesson.sessions[0].id, 'study')}>
          Restart this lesson
        </button>
      </div>

      {isFaculty && (
        <QuickReview unitId={lesson.unitId} title={lesson.title} sessionId={current.id} sessionTitle={current.heading} mode={mode} />
      )}
      <p className="no-print" role="status">
        {message}
      </p>

      <div className="no-print">
        <nav className="learning-tabs" aria-label="Learning modes">
          <button aria-pressed={mode === 'study'} className={mode === 'study' ? 'selected' : ''} onClick={() => update(current.id, 'study')}>
            📖 Detailed Study
          </button>
          {lesson.spotterSet && (
            <button aria-pressed={mode === 'spotters'} className={mode === 'spotters' ? 'selected' : ''} onClick={() => update(current.id, 'spotters')}>
              {isGuest ? '🔒 ' : '🎯 '}Visual Spotters (OSPE) ({upperLimbSpotters.length})
            </button>
          )}
          {lesson.bedsideScenarios && (
            <button aria-pressed={mode === 'scenarios'} className={mode === 'scenarios' ? 'selected' : ''} onClick={() => update(current.id, 'scenarios')}>
              {isGuest ? '🔒 ' : '🩺 '}Bedside Scenarios ({lesson.bedsideScenarios.length})
            </button>
          )}
          <button aria-pressed={mode === 'revision'} className={mode === 'revision' ? 'selected' : ''} onClick={() => update(current.id, 'revision')}>
            ⚡ Quick Revision
          </button>
        </nav>

        {mode === 'study' && (
          <div className="foundation-layout">
            <nav className="session-sidebar" aria-label="Lesson sessions">
              {isFaculty && (
                <div style={{ padding: '4px 6px 12px', borderBottom: '1px solid var(--border)', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>🩺 Medical Review</span>
                    <span style={{ fontSize: '11px', fontWeight: 750, color: validatedCount === lesson.sessions.length ? '#059669' : 'var(--muted)' }}>
                      {validatedCount}/{lesson.sessions.length} Verified
                    </span>
                  </div>
                  <div style={{ height: '4px', width: '100%', background: 'var(--surface-soft)', borderRadius: '2px', overflow: 'hidden', margin: '6px 0 8px' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${(validatedCount / Math.max(1, lesson.sessions.length)) * 100}%`,
                        background: '#10b981',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                  {validatedCount > 0 && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => exportValidationsJson(lesson.unitId, lesson.title)}
                      style={{ fontSize: '11px', padding: 0, textDecoration: 'underline', color: 'var(--accent)', cursor: 'pointer' }}
                    >
                      📥 Download Report (.json)
                    </button>
                  )}
                </div>
              )}
              {lesson.sessions.map((s, i) => {
                const val = isFaculty ? readValidation(lesson.unitId, s.id) : null;
                return (
                  <button
                    key={s.id}
                    className={`session-button ${current.id === s.id ? 'selected' : ''}`}
                    aria-current={current.id === s.id ? 'step' : undefined}
                    onClick={() => update(s.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span>Session {i + 1}</span>
                      {isFaculty && val?.isPerfect && (
                        <span style={{ fontSize: '10px', color: '#047857', background: '#d1fae5', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                          ✓ Perfect
                        </span>
                      )}
                      {isFaculty && val && !val.isPerfect && (
                        <span style={{ fontSize: '10px', color: '#b45309', background: '#fef3c7', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                          ✎ Notes
                        </span>
                      )}
                    </div>
                    <strong>{s.heading}</strong>
                  </button>
                );
              })}
            </nav>
            <section className="learning-pane">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <h2 style={{ margin: '6px 0' }}>{current.heading}</h2>
                {isAuthenticated && (
                  <button
                    type="button"
                    className={subtopicCompleted ? 'primary-action learning-control' : 'learning-control'}
                    onClick={handleToggleCompleted}
                    style={{
                      fontSize: '12px',
                      padding: '6px 12px',
                      background: subtopicCompleted ? '#059669' : undefined,
                      borderColor: subtopicCompleted ? '#059669' : undefined,
                      color: subtopicCompleted ? '#ffffff' : undefined,
                      fontWeight: 700,
                    }}
                  >
                    {subtopicCompleted ? '✓ Subtopic Completed' : '○ Mark Subtopic Completed'}
                  </button>
                )}
              </div>
              <p>
                <strong>Objective:</strong> {current.objective}
              </p>
              <p className="lesson-prose" style={{ lineHeight: 1.7, fontSize: '15px' }}>
                {current.text}
              </p>
              {lesson.unitId === 'ANAT-S01-C01-U01' && <OrientationFigure />}
              {lesson.clinicalPearls && <ClinicalPearlsCard pearls={lesson.clinicalPearls} />}

              {/* Medical Expert Validation Box — strictly visible only to Medical Reviewer / Faculty accounts */}
              {isFaculty && (
                <MedicalValidationCard
                  key={`${lesson.unitId}-${current.id}`}
                  unitId={lesson.unitId}
                  unitTitle={lesson.title}
                  sessionId={current.id}
                  sessionHeading={current.heading}
                  onValidationChange={() => {
                    setValidationTick((t) => t + 1);
                    const nowAllValid = lesson.sessions.every((s) => readValidation(lesson.unitId, s.id)?.isPerfect);
                    if (nowAllValid) {
                      void handleMakePermanent(authSession?.user?.name || leadReviewer, authSession?.user?.title || leadTitle);
                    }
                  }}
                />
              )}
            </section>
          </div>
        )}

        {mode === 'spotters' && lesson.spotterSet && (
          isGuest ? (
            <section className="learning-pane" aria-label="Visual Spotters locked">
              <GuestLockCard
                title="Visual Spotters (OSPE) Require Sign In"
                description="Interactive OSPE image spotters, pinned anatomical landmarks, and timed spotter questions are restricted in Guest Mode. Sign in or create a free Student account to access Visual Spotters."
                onSignIn={() => (onOpenLogin ? onOpenLogin() : navigate('/login'))}
              />
            </section>
          ) : (
            <section className="learning-pane" style={{ padding: 0, overflow: 'hidden' }} aria-label="Practical exam spotter stations">
              <UpperLimbSpotterLab />
            </section>
          )
        )}

        {mode === 'scenarios' && lesson.bedsideScenarios && (
          isGuest ? (
            <section className="learning-pane" aria-label="Bedside clinical scenarios locked">
              <GuestLockCard
                title="Bedside Scenarios Require Sign In"
                description="Clinical vignettes, examination sign challenges, and differential mechanism reveals are restricted in Guest Mode. Sign in or create a free Student account to access Bedside Scenarios."
                onSignIn={() => (onOpenLogin ? onOpenLogin() : navigate('/login'))}
              />
            </section>
          ) : (
            <section className="learning-pane" aria-label="Bedside clinical cases">
              <h2>Bedside Clinical Scenarios & Examination Signs</h2>
              <p className="muted" style={{ margin: '4px 0 16px' }}>
                Case-based problem solving linking living anatomy, surgical exposures, and physical examination findings.
              </p>
              {lesson.bedsideScenarios.map((sc, idx) => (
                <BedsideScenarioCard key={sc.id} scenario={sc} index={idx} />
              ))}
            </section>
          )
        )}

        {mode === 'revision' && (
          <section className="learning-pane">
            <h2>Quick Revision & High-Yield Takeaways</h2>
            <ul className="learning-points">
              {lesson.takeaways.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="muted small">These points summarize key high-frequency exam concepts; they do not replace detailed dissection study.</p>
          </section>
        )}

        <section className="learning-pane recall-section" style={{ minHeight: 'auto', padding: '24px 28px', marginTop: '20px' }}>
          <h2 style={{ marginTop: 0 }}>Check your understanding</h2>
          <p style={{ fontSize: '15px', fontWeight: 600 }}>{lesson.recall.question}</p>
          <details key={lesson.unitId} className="recall-answer" style={{ marginTop: '10px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--accent)' }}>Reveal explanation</summary>
            <p style={{ marginTop: '8px', lineHeight: 1.6 }}>{lesson.recall.answer}</p>
          </details>
        </section>
      </div>

      <div className="print-only">
        {lesson.sessions.map((s) => (
          <section key={s.id}>
            <h2>{s.heading}</h2>
            <p>
              <strong>Objective:</strong> {s.objective}
            </p>
            <p>{s.text}</p>
          </section>
        ))}

        {isAuthenticated && lesson.spotterSet && (
          <section>
            <h2>Practical Spotter Stations (OSPE)</h2>
            {upperLimbSpotters.map((st, idx) => (
              <div key={st.id} style={{ marginBottom: '16px' }}>
                <h3>
                  Spotter {st.id} ({idx + 1}/{upperLimbSpotters.length}): {st.name}
                </h3>
                <p>
                  <strong>Region:</strong> {st.region} ({st.kind})
                </p>
                <p>
                  <strong>Question:</strong> {st.question}
                </p>
                <p>
                  <strong>Identification & Answer:</strong> {st.answer}
                </p>
                <p>
                  <strong>Exam Tip:</strong> {st.tip}
                </p>
              </div>
            ))}
          </section>
        )}

        {isAuthenticated && lesson.bedsideScenarios && (
          <section>
            <h2>Bedside Clinical Scenarios</h2>
            {lesson.bedsideScenarios.map((sc, i) => (
              <div key={sc.id} style={{ marginBottom: '16px' }}>
                <h3>
                  Case {i + 1}: {sc.title}
                </h3>
                <p>
                  <strong>Vignette:</strong> {sc.vignette}
                </p>
                <p>
                  <strong>Presentation:</strong> {sc.presentation}
                </p>
                <p>
                  <strong>Findings:</strong> {sc.examinationFindings}
                </p>
                <p>
                  <strong>Mechanism:</strong> {sc.anatomicalMechanism}
                </p>
                <p>
                  <strong>Pitfall:</strong> {sc.clinicalPitfall}
                </p>
              </div>
            ))}
          </section>
        )}

        <h2>Quick Revision</h2>
        <ul>
          {lesson.takeaways.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <h2>Recall and explanation</h2>
        <p>{lesson.recall.question}</p>
        <p>{lesson.recall.answer}</p>
      </div>

      <section className="learning-pane references-section" style={{ minHeight: 'auto', padding: '24px 28px', marginTop: '20px' }}>
        <h2 style={{ marginTop: 0 }}>References</h2>
        <ul className="lesson-references">
          {lesson.references.map((ref) => (
            <li key={ref.url}>
              <a href={ref.url} target="_blank" rel="noreferrer">
                {ref.title}
              </a>
              <span className="print-only reference-url">{ref.url}</span>
              <span className="muted small"> · Consulted {ref.accessedOn}</span>
            </li>
          ))}
        </ul>
        <h2>Coverage and review notes</h2>
        <p>
          {lesson.candidateCompetencies.length
            ? `Candidate links: ${lesson.candidateCompetencies.join(', ')}. These have not been verified as complete coverage.`
            : 'Competency mapping has not yet been established for this draft.'}
        </p>
        <ul>
          {lesson.coverageGaps.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        {isFullyApproved ? (
          <p style={{ color: '#047857', fontWeight: 700, background: '#d1fae5', padding: '8px 12px', borderRadius: '6px', border: '1px solid #10b981' }}>
            ✅ Medically verified by {leadReviewer} {leadTitle ? `(${leadTitle})` : ''}.
          </p>
        ) : isFaculty ? (
          <p style={{ color: 'var(--muted)' }}>
            Medical review currently in progress ({validatedCount}/{lesson.sessions.length} sessions verified).
          </p>
        ) : null}
      </section>
    </main>
  );
}

