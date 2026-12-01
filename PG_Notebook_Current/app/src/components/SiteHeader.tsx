import type { AuthSession } from '../features/auth/authStorage';

type Props = {
  dark: boolean;
  toggleTheme: () => void;
  canGoBack?: boolean;
  onBack?: () => void;
  authSession?: AuthSession;
  onOpenLogin?: () => void;
  onSignOut?: () => void;
};

export function SiteHeader({
  dark,
  toggleTheme,
  canGoBack = false,
  onBack,
  authSession,
  onOpenLogin,
  onSignOut,
}: Props) {
  const user = authSession?.user;
  const isFaculty = user?.role === 'faculty';

  return <header className="site-header"><div className="brand">{canGoBack && onBack && <button type="button" className="header-button header-back-button" onClick={onBack} aria-label="Go back to previous page">← Back</button>}<span className="brand-icon" aria-hidden="true">✚</span><span>PG Notebook</span><span className="preview-pill">Phase 3</span></div>
    <div className="header-actions"><span className="header-subtitle">Anatomy first · Free to study</span>
    {user ? (
      <div className="header-user-group">
        <span className={`header-user-pill ${isFaculty ? 'faculty' : 'student'}`} title={`${user.name} (${user.title})`}>
          {isFaculty ? '🩺' : '🎓'} {user.name}
        </span>
        {onSignOut && (
          <button type="button" className="header-button" onClick={onSignOut}>
            Sign Out
          </button>
        )}
      </div>
    ) : (
      onOpenLogin && (
        <button type="button" className="header-button header-signin-button" onClick={onOpenLogin}>
          Sign In
        </button>
      )
    )}
    <button type="button" className="header-button" onClick={toggleTheme}>{dark ? '☀ Light' : '☾ Dark'}</button></div></header>;
}
