import { useEffect, useState } from 'react';
import { SiteHeader } from './components/SiteHeader';
import { SideNavigation } from './components/SideNavigation';
import { GuestAuthModal } from './components/GuestLockNotice';
import { ContentLibraryPage } from './pages/ContentLibraryPage';
import { DashboardPage } from './pages/DashboardPage';
import { AnatomyPage } from './pages/AnatomyPage';
import { SavedPage } from './pages/SavedPage';
import { RecentPage } from './pages/RecentPage';
import { SettingsPage } from './pages/SettingsPage';
import { PracticePage } from './pages/PracticePage';
import { LearningPage } from './pages/LearningPage';
import { ProgressPage } from './pages/ProgressPage';
import { LoginPage } from './features/auth/LoginPage';
import { readAuthSession, signOutAuth, type AuthSession } from './features/auth/authStorage';
import { unitsById } from './lib/catalog';
import { useCatalog } from './hooks/useCatalog';
import { navigate, readRoute } from './lib/routes';
import { BOOKMARK_KEY, RECENT_KEY, THEME_KEY, readStoredIds, readTheme, saveStoredIds } from './lib/storage';
const validUnitIds = new Set(unitsById.keys());
function currentHash(): string {
  const hash = window.location.hash;
  return hash && hash !== '#' ? hash : '#/';
}
export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [historyStack, setHistoryStack] = useState<string[]>(() => [currentHash()]);
  const { catalog, source, loading, error, retry } = useCatalog();
  const [bookmarks, setBookmarks] = useState(() => readStoredIds(BOOKMARK_KEY, validUnitIds));
  const [recent, setRecent] = useState(() => readStoredIds(RECENT_KEY, validUnitIds, 12));
  const [dark, setDark] = useState(readTheme);
  const [menuPinnedOpen, setMenuPinnedOpen] = useState(false);
  const [menuHoverOpen, setMenuHoverOpen] = useState(false);
  const [authSession, setAuthSession] = useState<AuthSession>(readAuthSession);
  const [guestAuthPrompt, setGuestAuthPrompt] = useState<string | null>(null);
  const isGuest = !authSession.user;
  const visibleBookmarks = isGuest ? [] : bookmarks;
  const visibleRecent = isGuest ? [] : recent;
  useEffect(() => {
    const onRoute = () => {
      const nextHash = currentHash();
      setRoute(readRoute());
      setHistoryStack(previous => {
        if (previous.length >= 2 && previous[previous.length - 2] === nextHash) {
          return previous.slice(0, -1);
        }
        if (previous[previous.length - 1] === nextHash) {
          return previous;
        }
        return [...previous.slice(-29), nextHash];
      });
    };
    window.addEventListener('hashchange', onRoute);
    return () => window.removeEventListener('hashchange', onRoute);
  }, []);
  useEffect(() => saveStoredIds(BOOKMARK_KEY, bookmarks), [bookmarks]);
  useEffect(() => saveStoredIds(RECENT_KEY, recent), [recent]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); } catch { /* storage unavailable */ }
  }, [dark]);
  // Track topic changes from direct links as well as Previous/Next buttons (signed-in accounts only).
  useEffect(() => {
    if (isGuest || !route.unitId || !validUnitIds.has(route.unitId)) return;
    setRecent(previous => [route.unitId!, ...previous.filter(id => id !== route.unitId)].slice(0, 12));
  }, [route.unitId, isGuest]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.page, route.page === 'learning' ? route.unitId : null]);
  function toggleBookmark(id: string) {
    if (isGuest) {
      setGuestAuthPrompt('save and bookmark lessons');
      return;
    }
    setBookmarks(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]);
  }
  function openUnit(id: string) {
    navigate(`/study/${encodeURIComponent(id)}`);
  }
  const canGoBack = historyStack.length > 1 || route.page !== 'dashboard';
  function goBack() {
    if (historyStack.length > 1) {
      window.history.back();
    } else if (route.page !== 'dashboard') {
      navigate('/');
    }
  }
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function handleAuthenticated(nextSession: AuthSession) {
    setAuthSession(nextSession);
    if (route.page === 'login') {
      navigate('/');
    }
  }
  async function handleSignOut() {
    const next = await signOutAuth();
    setAuthSession(next);
    navigate('/login');
  }
  function handleOpenLogin() {
    navigate('/login');
  }

  if (route.page === 'login' || (route.page === 'dashboard' && !authSession.hasEntered)) {
    return (
      <LoginPage
        onAuthenticated={handleAuthenticated}
        dark={dark}
        toggleTheme={() => setDark(value => !value)}
      />
    );
  }

  function collapseMenu() {
    setMenuPinnedOpen(false);
    setMenuHoverOpen(false);
  }

  return <div className="app-shell">
    <a className="skip-link" href="#main" onClick={event => { event.preventDefault(); const main = document.getElementById('main'); main?.setAttribute('tabindex', '-1'); main?.focus(); main?.scrollIntoView(); }}>Skip to main content</a>
    <SiteHeader
      dark={dark}
      toggleTheme={() => setDark(value => !value)}
      canGoBack={canGoBack}
      onBack={goBack}
      authSession={authSession}
      onOpenLogin={handleOpenLogin}
      onSignOut={handleSignOut}
    />
    <div className="workspace">
      <SideNavigation
        page={route.page}
        savedCount={visibleBookmarks.length}
        isGuest={isGuest}
        pinnedOpen={menuPinnedOpen}
        hoverOpen={menuHoverOpen}
        onOpenPinned={() => setMenuPinnedOpen(true)}
        onHoverChange={setMenuHoverOpen}
        onCollapse={collapseMenu}
      />
      {route.page === 'library' && <ContentLibraryPage onBack={goBack} catalog={catalog} authSession={authSession} />}
      {route.page === 'dashboard' && <DashboardPage savedCount={visibleBookmarks.length} recentCount={visibleRecent.length} isGuest={isGuest} onOpenLogin={handleOpenLogin} />}
      {(route.page === 'mcqs' || route.page === 'flashcards') && <PracticePage key={`${route.page}:${route.unitId ?? 'general'}`} kind={route.page} unitId={route.unitId} onBack={goBack} isGuest={isGuest} onOpenLogin={handleOpenLogin} />}
      {route.page === 'learning' && <LearningPage key={route.unitId ?? 'none'} unitId={route.unitId} onBack={goBack} authSession={authSession} catalog={catalog} onCatalogRefresh={retry} onOpenLogin={handleOpenLogin} onRequireAuth={setGuestAuthPrompt} />}
      {route.page === 'anatomy' && <AnatomyPage catalog={catalog} source={source} loading={loading} error={error} retry={retry} unitId={route.unitId} bookmarks={visibleBookmarks} toggle={toggleBookmark} open={openUnit} onBack={goBack} />}
      {route.page === 'progress' && <ProgressPage onBack={goBack} isGuest={isGuest} onOpenLogin={handleOpenLogin} />}
      {route.page === 'saved' && <SavedPage bookmarks={visibleBookmarks} toggle={toggleBookmark} open={openUnit} onBack={goBack} catalog={catalog} isGuest={isGuest} onOpenLogin={handleOpenLogin} />}
      {route.page === 'recent' && <RecentPage recent={visibleRecent} bookmarks={visibleBookmarks} toggle={toggleBookmark} open={openUnit} onBack={goBack} catalog={catalog} />}
      {route.page === 'settings' && <SettingsPage dark={dark} toggleTheme={() => setDark(value => !value)} onBack={goBack} authSession={authSession} onOpenLogin={handleOpenLogin} onSignOut={handleSignOut} onSessionUpdated={setAuthSession} />}
    </div>
    <GuestAuthModal
      open={Boolean(guestAuthPrompt)}
      featureName={guestAuthPrompt ?? ''}
      onSignIn={() => {
        setGuestAuthPrompt(null);
        handleOpenLogin();
      }}
      onClose={() => setGuestAuthPrompt(null)}
    />
    <footer className="site-footer"><span>PG Notebook · Phase 3 Anatomy drafts · Medical lessons are not yet published.</span><button type="button" className="back-to-top-button no-print" onClick={scrollToTop} aria-label="Back to top of page">↑ Back to top</button></footer>
  </div>;
}
