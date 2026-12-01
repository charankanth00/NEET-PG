import type { Unit } from '../lib/catalog';
import { chaptersById } from '../lib/catalog';
import { getUnitVerification } from '../features/review/medicalValidationStorage';

type Props = { unit: Unit; saved: boolean; open: (id: string) => void; toggle: (id: string) => void };
export function UnitCard({ unit, saved, open, toggle }: Props) {
  const { verified } = getUnitVerification(unit.id, unit.status);
  return <article className="unit-card"><button type="button" className="unit-open" onClick={() => open(unit.id)}><span className="unit-title">{unit.title}</span><span className="unit-meta">{chaptersById.get(unit.chapterId)?.title}</span><div className="unit-card-footer"><span className="unit-code">{unit.id}</span>{verified && <span className="unit-verified-badge" aria-label="Medically verified by faculty">✓ Verified</span>}</div></button>
    <button type="button" className="bookmark-button" aria-pressed={saved} aria-label={`${saved ? 'Remove bookmark for' : 'Bookmark'} ${unit.title}`} onClick={() => toggle(unit.id)}>{saved ? '★' : '☆'}</button></article>;
}
