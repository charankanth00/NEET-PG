import type { LessonPrototype, LearningSession } from './prototypeLessons';
import { MedicalLabPane } from './MedicalLabPane';

type Props = {
  prototype: LessonPrototype;
  readingSession: LearningSession;
  manualSessionId: string | null;
  setManualSessionId: (id: string | null) => void;
};

export function SynchronizedLab({ prototype, readingSession, manualSessionId, setManualSessionId }: Props) {
  const selected = prototype.sessions.find(session => session.id === manualSessionId);
  const labSession = selected ?? readingSession;
  const following = !selected;
  return <aside className="synchronized-lab" aria-label="Medical Lab">
    <div className="lab-sync-controls">
      <p role="status">{following ? 'Following your lesson' : 'Manual lab focus'}: <strong>{labSession.heading}</strong></p>
      <label htmlFor="lab-session">Explore a session independently</label>
      <select id="lab-session" value={labSession.id} onChange={event => setManualSessionId(event.target.value)}>
        {prototype.sessions.map(session => <option key={session.id} value={session.id}>{session.heading}</option>)}
      </select>
      {!following && <><p>Changing the reading session keeps this lab focus in place.</p><button className="learning-control" onClick={() => setManualSessionId(null)}>Follow lesson</button></>}
    </div>
    <MedicalLabPane prototype={prototype} session={labSession} />
  </aside>;
}
