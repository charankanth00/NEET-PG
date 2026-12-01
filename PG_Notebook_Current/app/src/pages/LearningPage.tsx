import { useEffect, useState } from 'react';
import { QuickReview } from '../features/review/QuickReview';
import { foundationById } from '../features/content/contentLibrary';
import { FoundationLessonPage } from '../features/content/FoundationLessonPage';
import { catalog, locationFor, unitsById } from '../lib/catalog';
import { navigate } from '../lib/routes';
import { getLessonPrototype } from '../features/learning/prototypeLessons';
import { StudyPane } from '../features/learning/StudyPane';
import { RevisionPane } from '../features/learning/RevisionPane';
import { SynchronizedLab } from '../features/learning/SynchronizedLab';
import { readLearningPosition, saveLearningPosition, type LearningPosition } from '../features/learning/learningPosition';
import { recordSubtopicStudy } from '../features/progress/progressStorage';
import { getUnitVerification, saveVerifiedUnitRecord } from '../features/review/medicalValidationStorage';
import { verifyUnitPermanently, type PublicCatalog } from '../services/catalogApi';
import type { AuthSession } from '../features/auth/authStorage';

type LearningProps = {
  unitId: string | null;
  onBack?: () => void;
  authSession?: AuthSession;
  catalog?: PublicCatalog;
  onCatalogRefresh?: () => void;
};

export function LearningPage({ unitId, onBack, authSession, catalog: liveCatalog, onCatalogRefresh }: LearningProps) {
  const lesson = unitId ? foundationById.get(unitId) : undefined;
  return lesson ? (
    <FoundationLessonPage
      key={lesson.unitId}
      lesson={lesson}
      onBack={onBack}
      authSession={authSession}
      catalog={liveCatalog}
      onCatalogRefresh={onCatalogRefresh}
    />
  ) : (
    <PilotLearningPage
      key={unitId}
      unitId={unitId}
      onBack={onBack}
      authSession={authSession}
      catalog={liveCatalog}
      onCatalogRefresh={onCatalogRefresh}
    />
  );
}

function PilotLearningPage({ unitId, onBack, authSession, catalog: liveCatalog, onCatalogRefresh }: LearningProps) {
  const unit = (unitId ? liveCatalog?.units.find(u => u.id === unitId) : undefined) ?? (unitId ? unitsById.get(unitId) : undefined);
  const prototype = unitId ? getLessonPrototype(unitId) : undefined;
  const isFaculty = authSession?.user?.role === 'faculty';
  const [verifyTick, setVerifyTick] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [position, setPosition] = useState(() => readLearningPosition(unitId ?? '', prototype?.sessions.map(session => session.id) ?? []));
  const [saveMessage, setSaveMessage] = useState('Your session and mode are remembered in this browser when you change them.');
  const [manualLabSessionId, setManualLabSessionId] = useState<string | null>(null);
  const [showLab, setShowLab] = useState(true);
  const mode = position.mode;
  const sessionIndex = Math.max(0, prototype?.sessions.findIndex(session => session.id === position.sessionId) ?? 0);
  const currentPrototypeSession = prototype?.sessions[Math.min(sessionIndex, prototype.sessions.length - 1)];

  useEffect(() => {
    if (!unit) return;
    const { section } = locationFor(unit);
    recordSubtopicStudy({
      subject: 'Anatomy',
      sectionTitle: section?.title || '',
      unitId: unit.id,
      unitTitle: prototype?.label || unit.title,
      sessionId: currentPrototypeSession?.id || 'overview',
      sessionTitle: currentPrototypeSession?.heading || unit.title,
    });
  }, [unit?.id, currentPrototypeSession?.id]);
  function updatePosition(next: LearningPosition) {
    setPosition(next);
    const saved = unitId ? saveLearningPosition(unitId, next) : false;
    setSaveMessage(saved ? 'Reading position saved on this browser.' : 'Browser storage is unavailable. Your position will last only while this lesson stays open.');
  }
  function selectSession(index: number) {
    const selected = prototype?.sessions[index];
    if (selected) updatePosition({ ...position, sessionId: selected.id });
  }

  if (!unit) return <main className="main-content" id="main">{onBack && <button type="button" className="back-nav-button" style={{ marginBottom: 14 }} onClick={onBack}>← Back</button>}<h1>Learning unit unavailable</h1><p>Return to Anatomy and select a unit.</p><button className="secondary-action learning-control" onClick={()=>navigate('/anatomy')}>Back to syllabus</button></main>;
  const { chapter, section } = locationFor(unit);
  const siblings = catalog.units.filter(other => other.chapterId === unit.chapterId);
  const siblingIndex = siblings.findIndex(other => other.id === unit.id);
  const unitVerification = verifyTick >= 0 ? getUnitVerification(unit.id, unit.status) : { verified: false, reviewerName: '', reviewerTitle: '' };

  async function handleFacultyVerifyUnit() {
    if (!unit || !isFaculty) return;
    setVerifying(true);
    const reviewerName = authSession?.user?.name || 'Medical Faculty';
    const reviewerTitle = authSession?.user?.title || '';
    saveVerifiedUnitRecord(unit.id, reviewerName, reviewerTitle);
    setVerifyTick(t => t + 1);
    try {
      await verifyUnitPermanently(unit.id, reviewerName, reviewerTitle, `Doctor verified topic ${unit.title}.`);
      onCatalogRefresh?.();
    } catch {
      /* offline local verification already persisted */
    } finally {
      setVerifying(false);
    }
  }

  const verificationBanner = unitVerification.verified ? (
    <div className="notice" style={{ background: '#ecfdf5', borderLeftColor: '#10b981', color: '#065f46' }}>
      <strong>✅ Medically Verified:</strong> Approved by {unitVerification.reviewerName}
      {unitVerification.reviewerTitle ? ` (${unitVerification.reviewerTitle})` : ''}.
    </div>
  ) : isFaculty ? (
    <div className="notice" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
      <div>
        <strong>Faculty Review Mode:</strong> Mark this topic as medically verified once reviewed.
      </div>
      <button
        type="button"
        className="primary-action"
        disabled={verifying}
        onClick={handleFacultyVerifyUnit}
        style={{ background: '#059669', borderColor: '#059669', fontSize: '12px', padding: '7px 12px', borderRadius: '6px' }}
      >
        {verifying ? 'Marking...' : '✅ Mark Topic Verified'}
      </button>
    </div>
  ) : null;

  if (!prototype) return <main className="main-content learning-page" id="main">
    <div className="page-back-bar no-print" style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
      {onBack && <button type="button" className="back-nav-button" onClick={onBack}>← Back</button>}
      <button className="text-button" onClick={()=>navigate('/anatomy')}>Back to Anatomy syllabus</button>
    </div>
    <div className="eyebrow">{section?.title.toUpperCase()} · TOPIC STUDY WORKSPACE</div>
    <h1>{unit.title}</h1>
    <p className="breadcrumb">{section?.title} / {chapter?.title} · <code>{unit.id}</code></p>
    {verificationBanner}
    <div className="notice">Full editorial notes for this topic are upcoming. You can practice high-yield NEET-PG MCQs and Flashcards for <strong>{unit.title}</strong> immediately below.</div>
    <section className="lesson-practice" aria-label="Practice this topic">
      <div><h2>Practice {unit.title}</h2><p>Generate or practice topic-bank MCQs and flip flashcards tailored to this topic.</p></div>
      <div className="practice-actions">
        <button className="primary-action learning-control" onClick={() => navigate(`/mcqs/${encodeURIComponent(unit.id)}`)}>Practice MCQs →</button>
        <button className="secondary-action learning-control" onClick={() => navigate(`/flashcards/${encodeURIComponent(unit.id)}`)}>Practice Flashcards →</button>
      </div>
    </section>
    <nav className="unit-sequence" aria-label="Next and previous topics" style={{ marginTop: 24 }}>
      <button disabled={siblingIndex <= 0} onClick={() => navigate(`/study/${encodeURIComponent(siblings[siblingIndex - 1]?.id ?? '')}`)}>← Previous Topic</button>
      <span>{siblingIndex + 1} / {siblings.length} in {chapter?.title}</span>
      <button disabled={siblingIndex >= siblings.length - 1} onClick={() => navigate(`/study/${encodeURIComponent(siblings[siblingIndex + 1]?.id ?? '')}`)}>Next Topic →</button>
    </nav>
  </main>;
  const session = prototype.sessions[Math.min(sessionIndex,prototype.sessions.length-1)];
  return <main className="main-content learning-page" id="main">
    <div className="page-back-bar no-print" style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
      {onBack && <button type="button" className="back-nav-button" onClick={onBack}>← Back</button>}
      <button className="text-button" onClick={()=>navigate(`/anatomy/${encodeURIComponent(unit.id)}`)}>Back to Anatomy</button>
    </div>
    <div className="eyebrow">PHASE 2 · LESSON WORKSPACE PROTOTYPE</div>
    <h1>{prototype.label}</h1>
    <p className="breadcrumb">{section?.title} / {chapter?.title}</p>
    {verificationBanner}
    {isFaculty && <div className="notice"><strong>Not published:</strong> {prototype.disclaimer}</div>}
    <div className="learning-resume">
      <p role="status">{saveMessage} This does not mark the lesson as studied or mastered.</p>
      <button className="learning-control" onClick={() => { setManualLabSessionId(null); setShowLab(true); updatePosition({ sessionId: prototype.sessions[0].id, mode: 'study' }); }}>Restart this lesson</button>
    </div>
    <section className="lesson-practice" aria-label="Practice this lesson">
      <div><h2>Practice this topic</h2><p>Open MCQs or flashcards for {prototype.label}. You can adjust the topic, difficulty and count before generating.</p></div>
      <div className="practice-actions">
        <button className="learning-control" onClick={() => navigate(`/mcqs/${encodeURIComponent(unit.id)}`)}>Practice MCQs</button>
        <button className="learning-control" onClick={() => navigate(`/flashcards/${encodeURIComponent(unit.id)}`)}>Practice flashcards</button>
      </div>
    </section>
    {isFaculty && <QuickReview unitId={unit.id} title={prototype.label} sessionId={session.id} sessionTitle={session.heading} mode={mode}/>}
    <div className="learning-layout">
      <aside className="session-sidebar" aria-label="Lesson sessions"><h2>Study sessions</h2>
        {prototype.sessions.map((entry,index)=><button key={entry.id} className={`session-button ${sessionIndex===index?'selected':''}`} aria-current={sessionIndex===index?'step':undefined} onClick={()=>selectSession(index)}><span>Session {index+1}</span><strong>{entry.heading}</strong></button>)}
      </aside>
      <div className="learning-main">
        <nav className="learning-tabs" aria-label="Learning modes">
          <button aria-pressed={mode==='study'} className={mode==='study'?'selected':''} onClick={()=>updatePosition({ ...position, mode: 'study' })}>Detailed Study</button>
          <button aria-pressed={mode==='revision'} className={mode==='revision'?'selected':''} onClick={()=>updatePosition({ ...position, mode: 'revision' })}>Quick Revision</button>
          <button aria-pressed={mode==='lab'} className={mode==='lab'?'selected':''} onClick={()=>updatePosition({ ...position, mode: 'lab' })}>Medical Lab</button>
        </nav>
        {mode !== 'lab' && <div className="workspace-view-controls"><button className="learning-control" aria-pressed={showLab} onClick={() => setShowLab(value => !value)}>{showLab ? 'Hide Medical Lab' : 'Show Medical Lab alongside notes'}</button></div>}
        <div className={`integrated-panes ${mode !== 'lab' && showLab ? 'with-lab' : ''}`}>
          {mode === 'study' && <StudyPane session={session} unitId={unit.id} unitTitle={prototype.label} />}
          {mode === 'revision' && <RevisionPane session={session} />}
          {(mode === 'lab' || showLab) && <SynchronizedLab prototype={prototype} readingSession={session} manualSessionId={manualLabSessionId} setManualSessionId={setManualLabSessionId} />}
        </div>
        <nav className="learning-step-controls" aria-label="Session navigation">
          <button disabled={sessionIndex===0} onClick={()=>selectSession(sessionIndex-1)}>Previous session</button>
          <span>Session {sessionIndex+1} / {prototype.sessions.length}</span>
          <button disabled={sessionIndex===prototype.sessions.length-1} onClick={()=>selectSession(sessionIndex+1)}>Next session</button>
        </nav>
      </div>
    </div>
  </main>;
}
