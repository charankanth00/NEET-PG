export const BOOKMARK_KEY = 'pg-notebook:bookmarks:v1';
export const RECENT_KEY = 'pg-notebook:recent:v1';
export const THEME_KEY = 'pg-notebook:theme:v1';
export function readStoredIds(key: string, allowed: ReadonlySet<string>, limit = Infinity): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id): id is string => typeof id === 'string' && allowed.has(id)))].slice(0, limit);
  } catch { return []; }
}
export function saveStoredIds(key: string, ids: string[]) {
  try { localStorage.setItem(key, JSON.stringify(ids)); } catch { /* storage unavailable */ }
}
export function readTheme(): boolean {
  try { return localStorage.getItem(THEME_KEY) === 'dark'; } catch { return false; }
}
