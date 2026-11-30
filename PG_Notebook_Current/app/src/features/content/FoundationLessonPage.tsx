import { useState } from 'react';
import { QuickReview } from '../review/QuickReview';
import { navigate } from '../../lib/routes';
import { unitsById, locationFor } from '../../lib/catalog';
import { readLearningPosition, saveLearningPosition, type LearningMode } from '../learning/learningPosition';
import type { FoundationLesson } from './contentLibrary';
import { OrientationFigure } from './OrientationFigure';
import { AxillaSpotterFigure } from './AxillaSpotterFigure';
import { SpotterStationCard } from './SpotterStationCard';
import { BedsideScenarioCard } from './BedsideScenarioCard';
import { ClinicalPearlsCard } from './ClinicalPearlsCard';
import { MedicalValidationCard } from '../review/MedicalValidationCard';
import { readValidation, exportValidationsJson } from '../review/medicalValidationStorage';
import { verifyUnitPermanently } from '../../services/catalogApi';

export function FoundationLessonPage({ lesson }: { lesson: FoundationLesson }) {
  const [position, setPosition] = useState(() => readLearningPosition(lesson.unitId, lesson.sessions.map((s) => s.id)));
  const [message, setMessage] = useState('Reading position is saved in this browser; it does not record mastery.');
  const [selectedPinId, setSelectedPinId] = useState<string | null>(lesson.spotterSet?.pins[0]?.id ?? null);
  const [validationTick, setValidationTick] = useState(0);
  const current = lesson.sessions.find((s) => s.id === position.sessionId) ?? lesson.sessions[0];
  const mode = position.mode;
  const { chapter, section } = locationFor(unitsById.get(lesson.unitId)!);
  const validatedSessions = validationTick >= 0 ? lesson.sessions.map((s) => readValidation(lesson.unitId, s.id)).filter((v): v is NonNullable<typeof v> => v !== null) : [];
  const validatedCount = validatedSessions.length;
  const isUnitInPlanVerified = unitsById.get(lesson.unitId)?.status === 'medically-verified';
  const [permanentSaved, setPermanentSaved] = useState(isUnitInPlanVerified);
  const [savingPermanent, setSavingPermanent] = useState(false);

  const isFullyApproved = permanentSaved || isUnitInPlanVerified || (lesson.sessions.length > 0 && validatedSessions.length >= lesson.sessions.length && validatedSessions.every(v => v.isPerfect));
  const leadReviewer = validatedSessions[0]?.reviewerName || 'Medical Faculty';
  const leadTitle = validatedSessions[0]?.reviewerTitle || '';

  async function handleMakePermanent() {
    setSavingPermanent(true);
    try {
      await verifyUnitPermanently(lesson.unitId, leadReviewer, leadTitle, `Doctor approved all ${lesson.sessions.length} sessions as perfect.`);
      setPermanentSaved(true);
      alert(`✅ Success: Unit ${lesson.unitId} (${lesson.title}) is now permanently recorded as Medically Verified in the database and curriculum files!`);
    } catch (e) {
      console.error(e);
      alert('Note: Server API could not be reached, but dynamic verified status remains active in this browser.');
    } finally {
      setSavingPermanent(false);
    }
  }

  function update(sessionId: string, nextMode: LearningMode = mode) {
    const next = { sessionId, mode: nextMode };
    setPosition(next);
    setMessage(saveLearningPosition(lesson.unitId, next) ? 'Reading position saved in this browser.' : 'Storage is unavailable. This reading position will not survive reload.');
  }

  function handleSelectPin(pinId: string) {
    setSelectedPinId(pinId);
    const stationElement = document.getElementById(`station-for-${pinId}`);
    if (stationElement) {
      stationElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  return (
    <main className="main-content foundation-page" id="main">
      <div className="no-print">
        <button className="text-button" onClick={() => navigate('/library')}>
          Back to Anatomy Library
        </button>
      </div>
      <div className="eyebrow">{section?.title.toUpperCase()} · CLINICAL EDITORIAL DRAFT</div>
      <h1>{lesson.title}</h1>
      <p className="breadcrumb">
        {section?.title} / {chapter?.title}
      </p>
      {isFullyApproved ? (
        <div className="notice" style={{ background: '#ecfdf5', borderLeftColor: '#10b981', color: '#065f46', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <strong>✅ Medically Verified & Approved:</strong> All {lesson.sessions.length} subtopics have been reviewed, verified, and signed off by qualified medical professional ({leadReviewer}{leadTitle ? `, ${leadTitle}` : ''}). Approved for NEET-PG curriculum.
          </div>
          {!permanentSaved && (
            <button
              type="button"
              className="primary-action"
              onClick={handleMakePermanent}
              disabled={savingPermanent}
              style={{ background: '#059669', borderColor: '#059669', fontSize: '12px', padding: '6px 12px', borderRadius: '6px' }}
            >
              {savingPermanent ? 'Saving...' : '💾 Make Permanent in Database'}
            </button>
          )}
        </div>
      ) : (
        <div className="notice">
          <strong>Review in progress:</strong> Version {lesson.version} · {validatedCount}/{lesson.sessions.length} subtopics checked by medical faculty. Enhanced with bedside clinical scenarios, practical OSPE spotters, and high-yield exam traps.
        </div>
      )}
      <div className="practice-actions no-print content-actions">
        <button className="learning-control" onClick={() => window.print()}>
          Print / Save PDF
        </button>
        <button className="learning-control" onClick={() => navigate(`/mcqs/${lesson.unitId}`)}>
          Practice MCQs
        </button>
        <button className="learning-control" onClick={() => navigate(`/flashcards/${lesson.unitId}`)}>
          Practice flashcards
        </button>
        <button className="learning-control" onClick={() => exportValidationsJson(lesson.unitId, lesson.title)} title="Export Doctor's Sign-Off Report">
          🩺 Export Medical Sign-Off ({validatedCount}/{lesson.sessions.length})
        </button>
        <button className="learning-control" onClick={() => update(lesson.sessions[0].id, 'study')}>
          Restart this lesson
        </button>
      </div>

      <QuickReview unitId={lesson.unitId} title={lesson.title} sessionId={current.id} sessionTitle={current.heading} mode={mode} />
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
              🎯 Visual Spotters (OSPE) ({lesson.spotterSet.stations.length})
            </button>
          )}
          {lesson.bedsideScenarios && (
            <button aria-pressed={mode === 'scenarios'} className={mode === 'scenarios' ? 'selected' : ''} onClick={() => update(current.id, 'scenarios')}>
              🩺 Bedside Scenarios ({lesson.bedsideScenarios.length})
            </button>
          )}
          <button aria-pressed={mode === 'revision'} className={mode === 'revision' ? 'selected' : ''} onClick={() => update(current.id, 'revision')}>
            ⚡ Quick Revision
          </button>
        </nav>

        {mode === 'study' && (
          <div className="foundation-layout">
            <nav className="session-sidebar" aria-label="Lesson sessions">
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
              {lesson.sessions.map((s, i) => {
                const val = readValidation(lesson.unitId, s.id);
                return (
                  <button
                    key={s.id}
                    className={`session-button ${current.id === s.id ? 'selected' : ''}`}
                    aria-current={current.id === s.id ? 'step' : undefined}
                    onClick={() => update(s.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span>Session {i + 1}</span>
                      {val?.isPerfect && (
                        <span style={{ fontSize: '10px', color: '#047857', background: '#d1fae5', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                          ✓ Perfect
                        </span>
                      )}
                      {val && !val.isPerfect && (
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
              <h2>{current.heading}</h2>
              <p>
                <strong>Objective:</strong> {current.objective}
              </p>
              <p className="lesson-prose" style={{ lineHeight: 1.7, fontSize: '15px' }}>
                {current.text}
              </p>
              {lesson.unitId === 'ANAT-S01-C01-U01' && <OrientationFigure />}
              {lesson.clinicalPearls && <ClinicalPearlsCard pearls={lesson.clinicalPearls} />}

              {/* Medical Expert Validation Box situated near the subtopic */}
              <MedicalValidationCard
                key={`${lesson.unitId}-${current.id}`}
                unitId={lesson.unitId}
                unitTitle={lesson.title}
                sessionId={current.id}
                sessionHeading={current.heading}
                onValidationChange={() => setValidationTick((t) => t + 1)}
              />
            </section>
          </div>
        )}

        {mode === 'spotters' && lesson.spotterSet && (
          <section className="learning-pane" aria-label="Practical exam spotter stations">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h2>{lesson.spotterSet.diagramTitle}</h2>
                <p className="muted" style={{ margin: '4px 0 14px' }}>
                  {lesson.spotterSet.diagramDescription}
                </p>
              </div>
            </div>

            {lesson.spotterSet.diagramType === 'svg-axilla' && (
              <AxillaSpotterFigure
                pins={lesson.spotterSet.pins}
                selectedPinId={selectedPinId}
                onSelectPin={handleSelectPin}
              />
            )}

            <div style={{ marginTop: '24px' }}>
              <h3 style={{ fontSize: '18px', color: 'var(--ink)' }}>Spotter Stations (Active Recall)</h3>
              <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '4px 0 16px' }}>
                Attempt identification and viva questions before clicking 'Reveal Identification & Viva Points'.
              </p>
              {lesson.spotterSet.stations.map((st) => (
                <div key={st.stationNumber} id={`station-for-${st.pinId}`}>
                  <SpotterStationCard
                    station={st}
                    isSelected={selectedPinId === st.pinId}
                    onSelect={() => handleSelectPin(st.pinId)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {mode === 'scenarios' && lesson.bedsideScenarios && (
          <section className="learning-pane" aria-label="Bedside clinical cases">
            <h2>Bedside Clinical Scenarios & Examination Signs</h2>
            <p className="muted" style={{ margin: '4px 0 16px' }}>
              Case-based problem solving linking living anatomy, surgical exposures, and physical examination findings.
            </p>
            {lesson.bedsideScenarios.map((sc, idx) => (
              <BedsideScenarioCard key={sc.id} scenario={sc} index={idx} />
            ))}
          </section>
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

        {lesson.spotterSet && (
          <section>
            <h2>Practical Spotter Stations (OSPE)</h2>
            {lesson.spotterSet.stations.map((st) => (
              <div key={st.stationNumber} style={{ marginBottom: '16px' }}>
                <h3>
                  Station {st.stationNumber} (Pin {st.stationNumber})
                </h3>
                <p>
                  <strong>Prompt:</strong> {st.prompt}
                </p>
                <p>
                  <strong>Identification:</strong> {st.identification}
                </p>
                <p>
                  <strong>Viva Q:</strong> {st.clinicalQuestion}
                </p>
                <p>
                  <strong>Viva A:</strong> {st.clinicalAnswer}
                </p>
                <p>
                  <strong>Exam Pearl:</strong> {st.examPearl}
                </p>
              </div>
            ))}
          </section>
        )}

        {lesson.bedsideScenarios && (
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
        {isFullyApproved || permanentSaved ? (
          <p style={{ color: '#047857', fontWeight: 700, background: '#d1fae5', padding: '8px 12px', borderRadius: '6px', border: '1px solid #10b981' }}>
            ✅ Medically reviewed and approved by {leadReviewer} {leadTitle ? `(${leadTitle})` : ''}.
          </p>
        ) : (
          <p style={{ color: 'var(--muted)' }}>
            Medical review currently in progress ({validatedCount}/{lesson.sessions.length} sessions verified).
          </p>
        )}
      </section>
    </main>
  );
}

