import { useEffect, useState } from 'react';
import { SiteHeader } from './components/SiteHeader';
import { SideNavigation } from './components/SideNavigation';
import { ContentLibraryPage } from './pages/ContentLibraryPage';
import { DashboardPage } from './pages/DashboardPage';
import { AnatomyPage } from './pages/AnatomyPage';
import { SavedPage } from './pages/SavedPage';
import { RecentPage } from './pages/RecentPage';
import { SettingsPage } from './pages/SettingsPage';
import { PracticePage } from './pages/PracticePage';
import { LearningPage } from './pages/LearningPage';
import { unitsById } from './lib/catalog';
import { useCatalog } from './hooks/useCatalog';
import { navigate, readRoute } from './lib/routes';
import { BOOKMARK_KEY, RECENT_KEY, THEME_KEY, readStoredIds, readTheme, saveStoredIds } from './lib/storage';
const validUnitIds = new Set(unitsById.keys());
export default function App() {
  const [route, setRoute] = useState(readRoute);
  const { catalog, source, loading, error, retry } = useCatalog();
  const [bookmarks, setBookmarks] = useState(() => readStoredIds(BOOKMARK_KEY, validUnitIds));
  const [recent, setRecent] = useState(() => readStoredIds(RECENT_KEY, validUnitIds, 12));
  const [dark, setDark] = useState(readTheme);
  const [mobileMenu, setMobileMenu] = useState(false);
  useEffect(() => {
    const onRoute = () => setRoute(readRoute());
    window.addEventListener('hashchange', onRoute);
    return () => window.removeEventListener('hashchange', onRoute);
  }, []);
  useEffect(() => saveStoredIds(BOOKMARK_KEY, bookmarks), [bookmarks]);
  useEffect(() => saveStoredIds(RECENT_KEY, recent), [recent]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); } catch { /* storage unavailable */ }
  }, [dark]);
  // Track topic changes from direct links as well as Previous/Next buttons.
  useEffect(() => {
    if (!route.unitId || !validUnitIds.has(route.unitId)) return;
    setRecent(previous => [route.unitId!, ...previous.filter(id => id !== route.unitId)].slice(0, 12));
  }, [route.unitId]);
  function toggleBookmark(id: string) {
    setBookmarks(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]);
  }
  function openUnit(id: string) {
    navigate(`/anatomy/${encodeURIComponent(id)}`);
  }
  return <div className="app-shell">
    <a className="skip-link" href="#main" onClick={event => { event.preventDefault(); const main = document.getElementById('main'); main?.setAttribute('tabindex', '-1'); main?.focus(); main?.scrollIntoView(); }}>Skip to main content</a>
    <SiteHeader dark={dark} toggleTheme={() => setDark(value => !value)} openMenu={() => setMobileMenu(value => !value)} />
    <div className="workspace">
      <SideNavigation page={route.page} savedCount={bookmarks.length} mobileOpen={mobileMenu} closeMenu={() => setMobileMenu(false)} />
      {route.page === 'library' && <ContentLibraryPage />}
      {route.page === 'dashboard' && <DashboardPage savedCount={bookmarks.length} recentCount={recent.length} />}
      {(route.page === 'mcqs' || route.page === 'flashcards') && <PracticePage key={`${route.page}:${route.unitId ?? 'general'}`} kind={route.page} unitId={route.unitId} />}
      {route.page === 'learning' && <LearningPage key={route.unitId ?? 'none'} unitId={route.unitId} />}
      {route.page === 'anatomy' && <AnatomyPage catalog={catalog} source={source} loading={loading} error={error} retry={retry} unitId={route.unitId} bookmarks={bookmarks} toggle={toggleBookmark} open={openUnit} />}
      {route.page === 'saved' && <SavedPage bookmarks={bookmarks} toggle={toggleBookmark} open={openUnit} />}
      {route.page === 'recent' && <RecentPage recent={recent} bookmarks={bookmarks} toggle={toggleBookmark} open={openUnit} />}
      {route.page === 'settings' && <SettingsPage dark={dark} toggleTheme={() => setDark(value => !value)} />}
    </div><footer>PG Notebook · Phase 3 Anatomy drafts · Medical lessons are not yet published.</footer>
  </div>;
}
