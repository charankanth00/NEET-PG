import type { AuthSession } from '../features/auth/authStorage';
import { navigate } from '../lib/routes';

type Props = {
  authSession?: AuthSession;
  onOpenLogin?: () => void;
};

export function SiteHeader({
  authSession,
  onOpenLogin,
}: Props) {
  const user = authSession?.user;
  const isFaculty = user?.role === 'faculty';

  return (
    <header className="site-header">
      <div className="brand">
        <span className="brand-icon" aria-hidden="true">✚</span>
        <span>PG Notebook</span>
        <span className="preview-pill">Phase 3</span>
      </div>
      <div className="header-actions">
        <span className="header-subtitle">Anatomy first · Free to study</span>
        {user ? (
          <button
            type="button"
            className={`header-user-pill ${isFaculty ? 'faculty' : 'student'}`}
            onClick={() => navigate('/settings')}
            title={`${user.name} (${user.title}) · Open Settings to manage account or sign out`}
            style={{ cursor: 'pointer' }}
          >
            {isFaculty ? '🩺' : '🎓'} {user.name}
          </button>
        ) : (
          onOpenLogin && (
            <button type="button" className="header-button header-signin-button" onClick={onOpenLogin}>
              Sign In
            </button>
          )
        )}
      </div>
    </header>
  );
}
