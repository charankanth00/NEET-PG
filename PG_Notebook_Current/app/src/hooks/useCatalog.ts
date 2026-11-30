import { useCallback, useEffect, useState } from 'react';
import bundled from '../data/anatomy-plan.json';
import { fetchCatalog, type PublicCatalog, type CatalogSource } from '../services/catalogApi';

// Students can still browse the built-in syllabus if the backend is off.
export function useCatalog() {
  const [catalog, setCatalog] = useState<PublicCatalog>(bundled);
  const [source, setSource] = useState<CatalogSource>('offline');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(value => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    // Avoid leaving the student on a loading screen if the API is unavailable.
    const timeout = window.setTimeout(() => controller.abort(), 2500);
    setLoading(true);
    setError(null);
    fetchCatalog(controller.signal)
      .then(value => { if (active) { setCatalog(value); setSource('api'); } })
      .catch(() => {
        if (active) {
          setCatalog(bundled);
          setSource('offline');
          setError('Backend unavailable. Using the built-in syllabus instead.');
        }
      })
      .finally(() => { clearTimeout(timeout); if (active) setLoading(false); });
    return () => { active = false; controller.abort(); clearTimeout(timeout); };
  }, [attempt]);

  return { catalog, source, loading, error, retry };
}
