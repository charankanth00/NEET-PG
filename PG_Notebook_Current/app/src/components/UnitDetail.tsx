import { foundationById } from '../features/content/contentLibrary';
import { catalog, locationFor, unitsById } from '../lib/catalog';
import { navigate } from '../lib/routes';
import { getLessonPrototype } from '../features/learning/prototypeLessons';
type Props = { unitId: string; bookmarks: string[]; toggle: (id: string) => void; };
export function UnitDetail({ unitId, bookmarks, toggle }: Props) {
  const unit = unitsById.get(unitId);
  if (!unit) return <div className="notice">That learning unit was not found in the proposed curriculum.</div>;
  const { chapter, section } = locationFor(unit);
  const siblings = catalog.units.filter(other => other.chapterId === unit.chapterId);
  const index = siblings.findIndex(other => other.id === unit.id);
  return <aside className="detail-panel"><div className="eyebrow">UNIT DETAILS · PLANNING ONLY</div>
    <h2>{unit.title}</h2><p className="breadcrumb">{section?.title} / {chapter?.title}</p>
    <p className="muted">Unit ID: <code>{unit.id}</code></p><span className="outline-tag">Not medically verified</span>
    <div className="detail-actions">{(getLessonPrototype(unit.id) || foundationById.has(unit.id)) && <button className="primary-action" onClick={() => navigate(`/study/${encodeURIComponent(unit.id)}`)}>Open draft learning workspace</button>}<button className="primary-action" onClick={() => toggle(unit.id)}>{bookmarks.includes(unit.id) ? '★ Remove bookmark' : '☆ Save topic'}</button></div>
    <nav className="unit-sequence" aria-label="Next and previous topics"><button disabled={index <= 0} onClick={() => navigate(`/anatomy/${encodeURIComponent(siblings[index - 1]?.id ?? '')}`)}>← Previous</button><span>{index + 1} / {siblings.length}</span><button disabled={index >= siblings.length - 1} onClick={() => navigate(`/anatomy/${encodeURIComponent(siblings[index + 1]?.id ?? '')}`)}>Next →</button></nav>
    <p>{(getLessonPrototype(unit.id) || foundationById.has(unit.id)) ? 'A draft learning workspace is available for this unit. It is not medically reviewed teaching content.' : 'A complete lesson is not yet available. Find available drafts in the Anatomy Library.'}</p>
  </aside>;
}
