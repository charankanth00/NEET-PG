import type { LessonPrototype, LearningSession } from './prototypeLessons';
import { PlexusLab } from './PlexusLab';
import { HistologyLab } from './HistologyLab';
export function MedicalLabPane({ prototype, session }: { prototype: LessonPrototype; session: LearningSession }) {
  return <section className="learning-pane" aria-labelledby="lab-pane-title">
    <div className="eyebrow">MEDICAL LAB · REVIEW DRAFT</div>
    <h2 id="lab-pane-title">{prototype.medium === 'histology' ? 'Microscopy workspace' : 'Anatomical exploration workspace'}</h2>
    <h3>{session.heading}</h3>
    {prototype.medium === 'histology' ? <HistologyLab key={session.id} sessionId={session.id} /> : <PlexusLab key={session.id} sessionId={session.id} />}
  </section>;
}
