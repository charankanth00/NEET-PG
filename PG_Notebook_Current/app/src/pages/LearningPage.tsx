import { useState } from 'react';
import { QuickReview } from '../features/review/QuickReview';
import { foundationById } from '../features/content/contentLibrary';
import { FoundationLessonPage } from '../features/content/FoundationLessonPage';
import { locationFor, unitsById } from '../lib/catalog';
import { navigate } from '../lib/routes';
import { getLessonPrototype } from '../features/learning/prototypeLessons';
import { StudyPane } from '../features/learning/StudyPane';
import { RevisionPane } from '../features/learning/RevisionPane';
import { SynchronizedLab } from '../features/learning/SynchronizedLab';
import { readLearningPosition, saveLearningPosition, type LearningPosition } from '../features/learning/learningPosition';
export function LearningPage({ unitId }: {unitId: string | null}) {
  const lesson = unitId ? foundationById.get(unitId) : undefined;
  return lesson ? <FoundationLessonPage key={lesson.unitId} lesson={lesson} /> : <PilotLearningPage key={unitId} unitId={unitId} />;
}
function PilotLearningPage({ unitId }: {unitId: string | null}) {
  const unit = unitId ? unitsById.get(unitId) : undefined;
  const prototype = unitId ? getLessonPrototype(unitId) : undefined;
  const [position, setPosition] = useState(() => readLearningPosition(unitId ?? '', prototype?.sessions.map(session => session.id) ?? []));
  const [saveMessage, setSaveMessage] = useState('Your session and mode are remembered in this browser when you change them.');
  const [manualLabSessionId, setManualLabSessionId] = useState<string | null>(null);
  const [showLab, setShowLab] = useState(true);
  const mode = position.mode;
  const sessionIndex = Math.max(0, prototype?.sessions.findIndex(session => session.id === position.sessionId) ?? 0);
  function updatePosition(next: LearningPosition) {
    setPosition(next);
    const saved = unitId ? saveLearningPosition(unitId, next) : false;
    setSaveMessage(saved ? 'Reading position saved on this browser.' : 'Browser storage is unavailable. Your position will last only while this lesson stays open.');
  }
  function selectSession(index: number) {
    const selected = prototype?.sessions[index];
    if (selected) updatePosition({ ...position, sessionId: selected.id });
  }

  if (!unit) return <main className="main-content" id="main"><h1>Learning unit unavailable</h1><p>Return to Anatomy and select a unit.</p><button className="secondary-action learning-control" onClick={()=>navigate('/anatomy')}>Back to syllabus</button></main>;
  const { chapter, section } = locationFor(unit);
  if (!prototype) return <main className="main-content" id="main"><div className="eyebrow">PHASE 2 · NOT YET DRAFTED</div><h1>{unit.title}</h1><div className="notice">This unit is part of the planned curriculum, but it does not yet have a prototype learning workspace. No lesson has been published.</div><button className="secondary-action learning-control" onClick={()=>navigate(`/anatomy/${encodeURIComponent(unit.id)}`)}>Back to unit details</button></main>;
  const session = prototype.sessions[Math.min(sessionIndex,prototype.sessions.length-1)];
  return <main className="main-content learning-page" id="main">
    <button className="text-button" onClick={()=>navigate(`/anatomy/${encodeURIComponent(unit.id)}`)}>Back to Anatomy</button>
    <div className="eyebrow">PHASE 2 · LESSON WORKSPACE PROTOTYPE</div>
    <h1>{prototype.label}</h1>
    <p className="breadcrumb">{section?.title} / {chapter?.title}</p>
    <div className="notice"><strong>Not published:</strong> {prototype.disclaimer}</div>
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
    <QuickReview unitId={unit.id} title={prototype.label} sessionId={session.id} sessionTitle={session.heading} mode={mode}/>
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
