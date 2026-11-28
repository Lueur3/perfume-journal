import { Link } from 'react-router';
import type { ApiError } from '../api/client';

export function Loading({ children }: { children: string }) {
  return <div className="empty-state" role="status"><p>{children}</p></div>;
}

export function RequestError({ error, retry }: { error: ApiError; retry: () => void }) {
  return <div className="empty-state">
    <h2>{error.status === 404 ? 'Fragrance not found' : 'Unable to open the journal'}</h2>
    <p role="alert">{error.message}</p>
    <div className="flex flex-wrap justify-center gap-4">
      <button className="button" type="button" onClick={retry}>Try again</button>
      {error.status === 404 && <Link className="button" to="/perfumes">The collection</Link>}
    </div>
  </div>;
}

export function Unknown() {
  return <span className="unknown">Not recorded</span>;
}
