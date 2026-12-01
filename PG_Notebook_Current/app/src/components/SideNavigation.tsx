import { useEffect, useRef } from 'react';
import type { Page } from '../lib/routes';
import { navigate } from '../lib/routes';

type Props = {
  page: Page;
  savedCount: number;
  isGuest?: boolean;
  pinnedOpen: boolean;
  hoverOpen: boolean;
  onOpenPinned: () => void;
  onHoverChange: (open: boolean) => void;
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
  pinnedOpen,
  hoverOpen,
  onOpenPinned,
  onHoverChange,
  onCollapse,
}: Props) {
  const isOpen = pinnedOpen || hoverOpen;
  const leaveTimer = useRef<number | null>(null);
  const suppressHoverUntil = useRef<number>(0);

  function clearTimer() {
    if (leaveTimer.current !== null) {
      window.clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
  }

  function handleMouseEnter() {
    clearTimer();
    if (Date.now() < suppressHoverUntil.current) return;
    if (!pinnedOpen) {
      onHoverChange(true);
    }
  }

  function handleMouseLeave() {
    clearTimer();
    if (!pinnedOpen && hoverOpen) {
      leaveTimer.current = window.setTimeout(() => {
        onHoverChange(false);
      }, 180);
    }
  }

  function handleCollapseClick() {
    clearTimer();
    // Brief cooldown so collapsing while cursor is over the button doesn't immediately re-open on hover.
    suppressHoverUntil.current = Date.now() + 450;
    onCollapse();
  }

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCollapseClick();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimer();
    };
  }, [isOpen]);

  return (
    <div
      className="floating-nav-shell no-print"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {!isOpen ? (
        <button
          type="button"
          className="floating-menu-trigger"
          onClick={onOpenPinned}
          aria-label="Open navigation menu"
          aria-expanded={false}
          aria-controls="site-navigation"
          title="Hover or click to open menu"
        >
          <span aria-hidden="true">☰</span>
        </button>
      ) : (
        <>
          {pinnedOpen && (
            <div
              className="floating-nav-backdrop"
              onClick={handleCollapseClick}
              aria-hidden="true"
            />
          )}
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
                onClick={handleCollapseClick}
                aria-label="Collapse menu bar"
                title="Collapse menu for full-screen study"
              >
                « Collapse
              </button>
            </div>
            <nav aria-label="Main pages">
              {entries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`nav-button ${
                    page === entry.id || (page === 'learning' && entry.id === 'anatomy')
                      ? 'selected'
                      : ''
                  }`}
                  aria-current={page === entry.id ? 'page' : undefined}
                  onClick={() => {
                    navigate(entry.id === 'dashboard' ? '/' : `/${entry.id}`);
                    handleCollapseClick();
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
