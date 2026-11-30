import type { Page } from '../lib/routes';
import { navigate } from '../lib/routes';
type Props = { page: Page; savedCount: number; mobileOpen: boolean; closeMenu: () => void };
const entries: { id: Page; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '⌂' },
  { id: 'anatomy', label: 'Anatomy syllabus', icon: '▤' },
  { id: 'library', label: 'Anatomy Library', icon: '▥' },
  { id: 'mcqs', label: 'MCQs', icon: '?' },
  { id: 'flashcards', label: 'Flashcards', icon: '▣' },
  { id: 'saved', label: 'Saved topics', icon: '☆' },
  { id: 'recent', label: 'Recently viewed', icon: '↺' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
];
export function SideNavigation({ page, savedCount, mobileOpen, closeMenu }: Props) {
  return <aside className={`sidebar ${mobileOpen ? 'mobile-expanded' : ''}`} id="site-navigation">
    <div className="sidebar-heading"><h2>Study workspace</h2><p className="muted small">Learn · Practice · Review</p></div>
    <nav aria-label="Main pages">{entries.map(entry => <button key={entry.id} type="button" className={`nav-button ${(page === entry.id || (page === 'learning' && entry.id === 'anatomy')) ? 'selected' : ''}`} aria-current={page === entry.id ? 'page' : undefined} onClick={() => { navigate(entry.id === 'dashboard' ? '/' : `/${entry.id}`); closeMenu(); }}><span>{entry.icon} &nbsp;{entry.label}</span>{entry.id === 'saved' && <span className="nav-count">{savedCount}</span>}</button>)}</nav>
    <p className="muted small" style={{ padding: '12px' }}>Medical lessons are not yet published. The syllabus is a planning inventory.</p>
  </aside>;
}
