import { useEffect, useState, type FormEvent } from 'react';
import { BackButton } from '../components/BackButton';
import { updateAccountCredentials, type AuthSession } from '../features/auth/authStorage';

import type { ThemeMode } from '../lib/storage';

type Props = {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  onBack?: () => void;
  authSession?: AuthSession;
  onOpenLogin?: () => void;
  onSignOut?: () => void;
  onSessionUpdated?: (session: AuthSession) => void;
};

export function SettingsPage({
  theme,
  setTheme,
  onBack,
  authSession,
  onOpenLogin,
  onSignOut,
  onSessionUpdated,
}: Props) {
  const user = authSession?.user ?? null;

  const [nameInput, setNameInput] = useState(user?.name ?? '');
  const [emailInput, setEmailInput] = useState(user?.email ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setNameInput(user?.name ?? '');
    setEmailInput(user?.email ?? '');
  }, [user?.name, user?.email]);

  async function handleProfileSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setProfileFeedback(null);
    setProfileSaving(true);
    try {
      const updated = await updateAccountCredentials({
        name: nameInput,
        email: emailInput,
      });
      onSessionUpdated?.(updated);
      setProfileFeedback({
        kind: 'success',
        text: 'User name and email updated successfully. Your study progress remains synced.',
      });
    } catch (err) {
      setProfileFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to update profile.',
      });
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setPasswordFeedback(null);
    if (!currentPassword) {
      setPasswordFeedback({ kind: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({ kind: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ kind: 'error', text: 'New password and confirmation do not match.' });
      return;
    }

    setPasswordSaving(true);
    try {
      const updated = await updateAccountCredentials({
        currentPassword,
        newPassword,
      });
      onSessionUpdated?.(updated);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({
        kind: 'success',
        text: 'Password changed successfully. Use your new password next time you sign in.',
      });
    } catch (err) {
      setPasswordFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to change password.',
      });
    } finally {
      setPasswordSaving(false);
    }
  }

  const storageLabel =
    authSession?.storageMode === 'sqlite'
      ? 'SQLite Backend + Browser Sync'
      : authSession?.storageMode === 'browser'
        ? 'Browser-local account store'
        : 'Guest Mode (Browser-only)';

  return (
    <main id="main" className="main-content">
      {onBack && <BackButton onBack={onBack} />}
      <div className="eyebrow">DISPLAY SETTINGS &amp; ACCOUNT</div>
      <h1>Preferences &amp; Account</h1>
      <p className="lead">Manage your current login session, update credentials, switch accounts, and customize your display theme.</p>

      <section className="settings-card" aria-labelledby="login-details-heading">
        <div className="settings-card-header">
          <div>
            <h2 id="login-details-heading" style={{ margin: 0, fontSize: '18px' }}>Current Login Details</h2>
            <p className="muted small" style={{ margin: '4px 0 0' }}>
              Active account information and session controls
            </p>
          </div>
          <span className={`settings-role-badge ${user?.role === 'faculty' ? 'faculty' : user ? 'student' : 'guest'}`}>
            {user ? (user.role === 'faculty' ? '🩺 Medical Reviewer / Faculty' : '🎓 Student Account') : '👤 Guest Access'}
          </span>
        </div>

        {user ? (
          <>
            <dl className="settings-login-grid">
              <div className="settings-login-item">
                <dt>User Name</dt>
                <dd>{user.name}</dd>
              </div>
              <div className="settings-login-item">
                <dt>Email Address</dt>
                <dd>{user.email}</dd>
              </div>
              <div className="settings-login-item">
                <dt>Role &amp; Title</dt>
                <dd>
                  {user.role === 'faculty' ? 'Medical Reviewer / Faculty' : 'Student'} · {user.title || 'NEET-PG Aspirant'}
                  {user.specialty ? ` (${user.specialty})` : ''}
                </dd>
              </div>
              <div className="settings-login-item">
                <dt>Account Storage</dt>
                <dd>{storageLabel}</dd>
              </div>
            </dl>
            <div className="settings-actions-row">
              {onSignOut && (
                <>
                  <button type="button" className="primary-action learning-control" onClick={onSignOut}>
                    🔄 Switch Account
                  </button>
                  <button type="button" className="secondary-action learning-control" onClick={onSignOut}>
                    Sign Out
                  </button>
                </>
              )}
            </div>
          </>
        ) : (
          <div>
            <dl className="settings-login-grid">
              <div className="settings-login-item">
                <dt>Current Session</dt>
                <dd>Guest Mode (Free Access)</dd>
              </div>
              <div className="settings-login-item">
                <dt>Account Storage</dt>
                <dd>{storageLabel}</dd>
              </div>
            </dl>
            <p className="muted small" style={{ margin: '10px 0 14px' }}>
              Sign in or switch to a Student or Medical Reviewer / Faculty account to manage profile details and keep isolated progress records.
            </p>
            {onOpenLogin && (
              <button type="button" className="primary-action learning-control" onClick={onOpenLogin}>
                🔄 Switch Account / Sign In
              </button>
            )}
          </div>
        )}
      </section>

      {user && (
        <div className="settings-forms-grid">
          <section className="settings-card" aria-labelledby="profile-update-heading">
            <h2 id="profile-update-heading" style={{ marginTop: 0, fontSize: '18px' }}>Change User Name &amp; Email</h2>
            <p className="muted small" style={{ margin: '0 0 16px' }}>
              Updating your email keeps your existing study progress and quiz marks linked to your account.
            </p>
            <form onSubmit={handleProfileSubmit} className="settings-form">
              <div className="field">
                <label htmlFor="settings-name">User Name</label>
                <input
                  id="settings-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  required
                  minLength={2}
                  maxLength={120}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="field">
                <label htmlFor="settings-email">Email Address</label>
                <input
                  id="settings-email"
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  required
                  maxLength={160}
                  placeholder="you@example.com"
                />
              </div>
              {profileFeedback && (
                <div
                  className={`settings-feedback ${profileFeedback.kind}`}
                  role={profileFeedback.kind === 'error' ? 'alert' : 'status'}
                >
                  {profileFeedback.text}
                </div>
              )}
              <button type="submit" className="primary-action learning-control" disabled={profileSaving}>
                {profileSaving ? 'Saving...' : 'Save Name & Email'}
              </button>
            </form>
          </section>

          <section className="settings-card" aria-labelledby="password-update-heading">
            <h2 id="password-update-heading" style={{ marginTop: 0, fontSize: '18px' }}>Change Password</h2>
            <p className="muted small" style={{ margin: '0 0 16px' }}>
              Verify your current password before setting a new password (at least 6 characters).
            </p>
            <form onSubmit={handlePasswordSubmit} className="settings-form">
              <div className="field">
                <label htmlFor="settings-current-password">Current Password</label>
                <input
                  id="settings-current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="Enter current password"
                />
              </div>
              <div className="field">
                <label htmlFor="settings-new-password">New Password</label>
                <input
                  id="settings-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                />
              </div>
              <div className="field">
                <label htmlFor="settings-confirm-password">Confirm New Password</label>
                <input
                  id="settings-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Re-enter new password"
                />
              </div>
              {passwordFeedback && (
                <div
                  className={`settings-feedback ${passwordFeedback.kind}`}
                  role={passwordFeedback.kind === 'error' ? 'alert' : 'status'}
                >
                  {passwordFeedback.text}
                </div>
              )}
              <button type="submit" className="primary-action learning-control" disabled={passwordSaving}>
                {passwordSaving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </section>
        </div>
      )}

      <section className="settings-card" aria-labelledby="appearance-heading">
        <div className="settings-card-header" style={{ marginBottom: '12px' }}>
          <div>
            <h2 id="appearance-heading" style={{ margin: 0, fontSize: '18px' }}>Appearance, Theme &amp; Privacy</h2>
            <p className="muted small" style={{ margin: '4px 0 0' }}>
              Switch between Light Mode, Eye-Care Study Mode, and Dark Mode across the workspace
            </p>
          </div>
          <span className="settings-role-badge student">
            {theme === 'dark'
              ? '☾ Dark Mode Active'
              : theme === 'study'
                ? '📖 Eye-Care Study Active'
                : '☀ Light Mode Active'}
          </span>
        </div>
        <div className="settings-actions-row" style={{ marginBottom: '16px' }}>
          <button
            type="button"
            className={theme === 'light' ? 'primary-action learning-control' : 'secondary-action learning-control'}
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
          >
            ☀ Light Mode
          </button>
          <button
            type="button"
            className={theme === 'study' ? 'primary-action learning-control' : 'secondary-action learning-control'}
            onClick={() => setTheme('study')}
            aria-pressed={theme === 'study'}
          >
            📖 Eye-Care Study
          </button>
          <button
            type="button"
            className={theme === 'dark' ? 'primary-action learning-control' : 'secondary-action learning-control'}
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
          >
            ☾ Dark Mode
          </button>
        </div>
        <div className="notice" style={{ margin: 0 }}>
          <strong>Privacy:</strong> When you generate practice, the subject, topic and generation settings are sent to Google Gemini.
        </div>
      </section>
    </main>
  );
}
