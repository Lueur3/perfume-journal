import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { perfumesPath } from '../../api/client';
import type { Perfume } from '../../api/types';
import { useResource } from '../../api/useResource';
import { Loading, RequestError } from '../../components/RequestState';

export function PerfumeListPage() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [deletedNotice, setDeletedNotice] = useState(location.state?.notice === 'fragrance-deleted');
  const query = params.get('q')?.trim() ?? '';
  const { resource, retry } = useResource<Perfume[]>(perfumesPath(query));

  useEffect(() => { document.title = 'The collection — Perfume Journal'; }, []);
  useEffect(() => {
    if (location.state?.notice === 'fragrance-deleted') {
      navigate(location.pathname + location.search, { replace: true, state: null });
    }
  }, [location.state, location.pathname, location.search, navigate]);

  return <>
    <div className="collection-heading">
      <p className="eyebrow">The personal catalogue</p><h1>The collection</h1>
      <p className="lede">Fragrances gathered. Impressions kept.</p>
    </div>
    {deletedNotice && <p className="notice" role="status">Fragrance deleted.</p>}
    <form className="collection-toolbar" role="search" onSubmit={(event) => {
      event.preventDefault();
      const value = String(new FormData(event.currentTarget).get('q') ?? '').trim();
      setDeletedNotice(false);
      setParams(value ? { q: value } : {});
    }}>
      <div className="search-wrap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="10" cy="10" r="6.5" /><path d="m15 15 6 6" /></svg>
        <label className="sr-only" htmlFor="fragrance-search">Search by brand or fragrance</label>
        <input key={query} defaultValue={query} id="fragrance-search" name="q" type="search"
          placeholder="Find a house or fragrance…" />
      </div>
      <div className="flex flex-wrap gap-3">
        <button className="button" type="submit">Search</button>
        {query && <button className="button" type="button" onClick={() => setParams({})}>Clear search</button>}
        <Link className="button primary" to="/perfumes/new">Add a fragrance <span aria-hidden="true">＋</span></Link>
      </div>
    </form>
    <div aria-busy={resource.status === 'loading'}>
      {resource.status === 'loading' && <Loading>Opening the collection…</Loading>}
      {resource.status === 'error' && <RequestError error={resource.error} retry={retry} />}
      {resource.status === 'ready' && <>
        <p className="collection-count" role="status">{resource.data.length} {resource.data.length === 1
          ? 'FRAGRANCE' : 'FRAGRANCES'} {query ? 'FOUND' : 'IN THE COLLECTION'}</p>
        {resource.data.length ? <div className="card-grid">{resource.data.map((perfume) =>
          <Link className="perfume-card" key={perfume.id} to={`/perfumes/${perfume.id}`}>
            <div className="card-register"><span>FRAGRANCE</span><span>NO. {String(perfume.id).padStart(3, '0')}</span></div>
            <p className="card-brand">{perfume.brand}</p><h2>{perfume.name}</h2>
            <div className="card-bottom"><span>{perfume.concentration ?? 'Not recorded'}</span>
              <span aria-hidden="true">→</span></div>
          </Link>)}</div> : <div className="empty-state">
            <h2>{query ? 'No matching fragrances' : 'The first page is waiting'}</h2>
            <p>{query ? 'Try another name or house.' : 'Your collection has no fragrances yet.'}</p>
          </div>}
      </>}
    </div>
  </>;
}
