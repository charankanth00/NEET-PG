import type { CatalogSource } from '../services/catalogApi';
type Props = { source: CatalogSource; loading: boolean; error: string | null; retry: () => void };

export function CatalogConnection({ source, loading, error, retry }: Props) {
  return <div className="notice connection" role="status" aria-live="polite">
    <div>
      <strong>{loading ? 'Connecting to catalog…' : source === 'api' ? 'Database connected' : 'Offline catalog active'}</strong>
      <div>{loading ? 'Checking the local API.' : source === 'api' ? 'Anatomy planning inventory loaded from SQLite.' : error ?? 'Using the bundled Anatomy inventory.'}</div>
      <small>These are planning titles, not medically approved learning lessons.</small>
    </div>
    {!loading && source === 'offline' && <button type="button" className="secondary-action" onClick={retry}>Retry connection</button>}
  </div>;
}
