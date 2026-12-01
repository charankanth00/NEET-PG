import { unitsById } from '../lib/catalog';
import type { PublicCatalog } from '../services/catalogApi';
import { UnitList } from '../components/UnitList';
import { BackButton } from '../components/BackButton';
import { GuestLockCard } from '../components/GuestLockNotice';
import { navigate } from '../lib/routes';

type Props = {
  bookmarks: string[];
  toggle: (id: string) => void;
  open: (id: string) => void;
  onBack?: () => void;
  catalog?: PublicCatalog;
  isGuest?: boolean;
  onOpenLogin?: () => void;
};

export function SavedPage({ bookmarks, toggle, open, onBack, catalog, isGuest = false, onOpenLogin }: Props) {
  if (isGuest) {
    return (
      <main id="main" className="main-content">
        {onBack && <BackButton onBack={onBack} />}
        <div className="eyebrow">SIGN IN REQUIRED</div>
        <h1>Saved topics</h1>
        <GuestLockCard
          title="Saved Topics Require Sign In"
          description="Guest Mode allows reading lesson previews only. Please sign in or create a free Student or Faculty account to save lessons and view your bookmarked topics."
          onSignIn={() => (onOpenLogin ? onOpenLogin() : navigate('/login'))}
          onBack={onBack}
        />
      </main>
    );
  }
  const units = bookmarks.map(id => catalog?.units.find(u => u.id === id) ?? unitsById.get(id)).filter((unit): unit is NonNullable<typeof unit> => Boolean(unit));
  return <main id="main" className="main-content">{onBack && <BackButton onBack={onBack} />}<div className="eyebrow">YOUR LOCAL WORKSPACE</div><h1>Saved topics</h1><p className="lead">Bookmarked syllabus entries are stored on this device.</p><UnitList units={units} bookmarks={bookmarks} open={open} toggle={toggle} empty="No bookmarks yet. Open Anatomy and select ☆ to save a unit." /></main>;
}
