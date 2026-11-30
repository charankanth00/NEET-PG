import { foundationById } from '../features/content/contentLibrary';
import { catalog, locationFor, unitsById } from '../lib/catalog';
import { navigate } from '../lib/routes';
import { getLessonPrototype } from '../features/learning/prototypeLessons';
import { readAllValidations } from '../features/review/medicalValidationStorage';

type Props = { unitId: string; bookmarks: string[]; toggle: (id: string) => void; };
export function UnitDetail({ unitId, bookmarks, toggle }: Props) {
  const unit = unitsById.get(unitId);
  if (!unit) return <div className="notice">That learning unit was not found in the proposed curriculum.</div>;
  const { chapter, section } = locationFor(unit);
  const siblings = catalog.units.filter(other => other.chapterId === unit.chapterId);
  const index = siblings.findIndex(other => other.id === unit.id);

  const validations = readAllValidations(unit.id);
  const foundation = foundationById.get(unit.id);
  const prototype = getLessonPrototype(unit.id);
  const totalSessions = foundation?.sessions.length ?? prototype?.sessions.length ?? 0;
  const perfectCount = validations.filter(v => v.isPerfect).length;

  const isPermanentlyVerified = unit.status === 'medically-verified';
  const isFullyVerified = isPermanentlyVerified || (totalSessions > 0 && perfectCount >= totalSessions);
  const isPartiallyVerified = !isFullyVerified && (validations.length > 0);

  return <aside className="detail-panel"><div className="eyebrow">UNIT DETAILS · {isFullyVerified ? 'MEDICALLY VERIFIED' : 'PLANNING ONLY'}</div>
    <h2>{unit.title}</h2><p className="breadcrumb">{section?.title} / {chapter?.title}</p>
    <p className="muted">Unit ID: <code>{unit.id}</code></p>
    {isFullyVerified ? (
      <span className="outline-tag" style={{ background: '#d1fae5', color: '#065f46', borderColor: '#10b981', fontWeight: 700 }}>
        ✅ Medically Verified & Approved
      </span>
    ) : isPartiallyVerified ? (
      <span className="outline-tag" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#f59e0b', fontWeight: 700 }}>
        ⏳ Review in Progress ({perfectCount}/{totalSessions} approved)
      </span>
    ) : (
      <span className="outline-tag">Review Pending</span>
    )}
    <div className="detail-actions">{(getLessonPrototype(unit.id) || foundationById.has(unit.id)) && <button className="primary-action" onClick={() => navigate(`/study/${encodeURIComponent(unit.id)}`)}>Open draft learning workspace</button>}<button className="primary-action" onClick={() => toggle(unit.id)}>{bookmarks.includes(unit.id) ? '★ Remove bookmark' : '☆ Save topic'}</button></div>
    <nav className="unit-sequence" aria-label="Next and previous topics"><button disabled={index <= 0} onClick={() => navigate(`/anatomy/${encodeURIComponent(siblings[index - 1]?.id ?? '')}`)}>← Previous</button><span>{index + 1} / {siblings.length}</span><button disabled={index >= siblings.length - 1} onClick={() => navigate(`/anatomy/${encodeURIComponent(siblings[index + 1]?.id ?? '')}`)}>Next →</button></nav>
    <p>
      {isFullyVerified
        ? '✅ This unit has been medically verified and approved by qualified medical faculty for NEET-PG curriculum standards.'
        : (getLessonPrototype(unit.id) || foundationById.has(unit.id))
        ? 'A draft learning workspace is available for this unit. Medical validation is active for subtopics.'
        : 'A complete lesson is not yet available. Find available drafts in the Anatomy Library.'}
    </p>
  </aside>;
}
