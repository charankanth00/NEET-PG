import { useEffect } from 'react';
import type { Page } from '../lib/routes';
import { navigate } from '../lib/routes';

type Props = {
  page: Page;
  savedCount: number;
  isGuest?: boolean;
  isOpen: boolean;
  onOpen: () => void;
  onCollapse: () => void;
};

const entries: { id: Page; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '⌂' },
  { id: 'anatomy', label: 'Anatomy syllabus', icon: '▤' },
  { id: 'library', label: 'Anatomy Library', icon: '▥' },
  { id: 'mcqs', label: 'MCQs', icon: '?' },
  { id: 'flashcards', label: 'Flashcards', icon: '▣' },
  { id: 'progress', label: 'Progress', icon: '📈' },
  { id: 'saved', label: 'Saved topics', icon: '☆' },
  { id: 'recent', label: 'Recently viewed', icon: '↺' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
];

export function SideNavigation({
  page,
  savedCount,
  isGuest = false,
  isOpen,
  onOpen,
  onCollapse,
}: Props) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCollapse();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onCollapse]);

  return (
    <div className="floating-nav-shell no-print">
      {!isOpen ? (
        <button
          type="button"
          className="floating-menu-trigger"
          onClick={onOpen}
          aria-label="Open navigation menu"
          aria-expanded={false}
          aria-controls="site-navigation"
          title="Click to open menu"
        >
          <span aria-hidden="true">☰</span>
        </button>
      ) : (
        <>
          <div
            className="floating-nav-backdrop"
            onClick={onCollapse}
            aria-hidden="true"
          />
          <aside
            className="sidebar floating-sidebar"
            id="site-navigation"
            aria-label="Workspace navigation"
          >
            <div className="sidebar-top-row">
              <div className="sidebar-heading">
                <h2>Study workspace</h2>
                <p className="muted small">Learn · Practice · Review</p>
              </div>
              <button
                type="button"
                className="sidebar-collapse-btn"
                onClick={onCollapse}
                aria-label="Collapse menu bar"
                title="Collapse menu for full-screen study"
              >
                Collapse »
              </button>
            </div>
            <nav aria-label="Main pages">
              {entries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`nav-button ${
                    page === entry.id ||
                    (page === 'year' && entry.id === 'dashboard') ||
                    (page === 'learning' && entry.id === 'anatomy')
                      ? 'selected'
                      : ''
                  }`}
                  aria-current={page === entry.id ? 'page' : undefined}
                  onClick={() => {
                    navigate(entry.id === 'dashboard' ? '/' : `/${entry.id}`, true);
                    onCollapse();
                  }}
                >
                  <span>
                    {entry.icon} &nbsp;{entry.label}
                  </span>
                  {isGuest && (entry.id === 'mcqs' || entry.id === 'flashcards' || entry.id === 'progress' || entry.id === 'saved') ? (
                    <span className="nav-lock-badge" aria-label="Sign in required">🔒</span>
                  ) : (
                    entry.id === 'saved' && <span className="nav-count">{savedCount}</span>
                  )}
                </button>
              ))}
            </nav>
            <p className="muted small" style={{ padding: '12px 10px 4px', margin: 0 }}>
              Medical lessons are not yet published. The syllabus is a planning inventory.
            </p>
          </aside>
        </>
      )}
    </div>
  );
}
