import { unitsById } from '../lib/catalog';
import { UnitList } from '../components/UnitList';
type Props = { bookmarks: string[]; toggle: (id: string) => void; open: (id: string) => void };
export function SavedPage({ bookmarks, toggle, open }: Props) {
  const units = bookmarks.map(id => unitsById.get(id)).filter((unit): unit is NonNullable<typeof unit> => Boolean(unit));
  return <main id="main" className="main-content"><div className="eyebrow">YOUR LOCAL WORKSPACE</div><h1>Saved topics</h1><p className="lead">Bookmarked syllabus entries are stored on this device. They do not sync to an account yet.</p><UnitList units={units} bookmarks={bookmarks} open={open} toggle={toggle} empty="No bookmarks yet. Open Anatomy and select ☆ to save a unit." /></main>;
}
