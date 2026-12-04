import type { Unit } from '../lib/catalog';
import { UnitCard } from './UnitCard';
type Props = { units: Unit[]; bookmarks: string[]; open: (id: string) => void; toggle: (id: string) => void; empty: string; };
export function UnitList({ units, bookmarks, open, toggle, empty }: Props) {
  return units.length ? <div className="unit-list">{units.map(unit => <UnitCard key={unit.id} unit={unit} saved={bookmarks.includes(unit.id)} open={open} toggle={toggle} />)}</div>
    : <div className="empty-state">{empty}</div>;
}
