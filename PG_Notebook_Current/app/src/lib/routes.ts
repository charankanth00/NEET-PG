export type Page =
  | 'library'
  | 'dashboard'
  | 'year'
  | 'anatomy'
  | 'learning'
  | 'saved'
  | 'recent'
  | 'settings'
  | 'mcqs'
  | 'flashcards'
  | 'login'
  | 'progress';

export type Route = { page: Page; unitId: string | null; yearId?: string | null; subject?: string | null };

export function readRoute(): Route {
  const hash = window.location.hash.slice(1);
  if (hash === '/login') return { page: 'login', unitId: null };
  if (hash === '/progress') return { page: 'progress', unitId: null };
  if (hash.startsWith('/year/')) {
    const yearId = decodeURIComponent(hash.slice('/year/'.length));
    return { page: 'year', unitId: null, yearId };
  }
  if (hash.startsWith('/study/')) {
    try { return { page: 'learning', unitId: decodeURIComponent(hash.slice('/study/'.length)) }; }
    catch { return { page: 'learning', unitId: null }; }
  }
  if (hash.startsWith('/anatomy/')) {
    try { return { page: 'anatomy', unitId: decodeURIComponent(hash.slice('/anatomy/'.length)) }; }
    catch { return { page: 'anatomy', unitId: null }; }
  }
  for (const page of ['mcqs', 'flashcards'] as const) {
    if (hash.startsWith(`/${page}/subject/`)) {
      try {
        return {
          page,
          unitId: null,
          subject: decodeURIComponent(hash.slice(`/${page}/subject/`.length)),
        };
      } catch {
        return { page, unitId: null };
      }
    }
    if (hash.startsWith(`/${page}/`)) {
      try { return { page, unitId: decodeURIComponent(hash.slice(page.length + 2)) }; }
      catch { return { page, unitId: null }; }
    }
  }
  if (hash === '/mcqs' || hash === '/flashcards') return { page: hash.slice(1) as Page, unitId: null };
  if (hash === '/library') return { page: 'library', unitId: null };
  if (hash === '/anatomy') return { page: 'anatomy', unitId: null };
  if (hash === '/saved') return { page: 'saved', unitId: null };
  if (hash === '/recent') return { page: 'recent', unitId: null };
  if (hash === '/settings') return { page: 'settings', unitId: null };
  return { page: 'dashboard', unitId: null };
}

let pendingResetRoot = false;

export function consumeResetRootFlag(): boolean {
  const value = pendingResetRoot;
  pendingResetRoot = false;
  return value;
}

export function navigate(path: string, resetRoot = false) {
  pendingResetRoot = resetRoot;
  window.location.hash = path;
}
