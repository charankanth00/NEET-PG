import { unitsById } from '../lib/catalog';
import { UnitList } from '../components/UnitList';
type Props = { recent: string[]; bookmarks: string[]; toggle: (id: string) => void; open: (id: string) => void };
export function RecentPage({ recent, bookmarks, toggle, open }: Props) {
  const units = recent.map(id => unitsById.get(id)).filter((unit): unit is NonNullable<typeof unit> => Boolean(unit));
  return <main id="main" className="main-content"><div className="eyebrow">YOUR LOCAL WORKSPACE</div><h1>Recently viewed</h1><p className="lead">The 12 most recently opened planned units on this device.</p><UnitList units={units} bookmarks={bookmarks} open={open} toggle={toggle} empty="No recent units yet. Open any Anatomy topic to begin." /></main>;
}
