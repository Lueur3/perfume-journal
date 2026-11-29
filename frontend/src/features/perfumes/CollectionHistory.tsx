import type { CollectionItemDetails } from '../../api/types';
import { Unknown } from '../../components/RequestState';
import { wearingDate } from './format';

export function CollectionHistory({ items }: { items: CollectionItemDetails[] }) {
  const history = items.flatMap((item) => item.wearings.map((wearing) => ({ wearing, item })))
    .sort((a, b) => Date.parse(b.wearing.worn_at) - Date.parse(a.wearing.worn_at)
      || b.wearing.id - a.wearing.id);

  return <>
    <section aria-labelledby="history-title">
      <div className="section-head"><span className="chapter-number" aria-hidden="true">IV.</span>
        <h2 id="history-title">Wearing journal</h2>
        <span className="section-meta">{history.length} {history.length === 1 ? 'entry' : 'entries'}</span>
      </div>
      <div className="history">{history.length ? history.map(({ wearing, item }) =>
        <article className="history-row" key={wearing.id}>
          <time dateTime={wearing.worn_at}>{wearingDate(wearing.worn_at)}</time>
          <div className="history-observation"><p className="whitespace-pre-wrap">{wearing.comment || <Unknown />}</p>
            <small>{item.kind === 'sample' ? 'Sample' : 'Bottle'} · no. {item.id}
              {item.status === 'archived' ? ' · Archived' : ''}</small></div>
          <span className="rating" aria-label={wearing.rating === null ? 'Not rated' : `Rating ${wearing.rating} out of 10`}>
            {wearing.rating === null ? 'Not rated' : <>{wearing.rating} <small className="inline!">/ 10</small></>}</span>
        </article>) : <p className="unknown">The first entry is still to come.</p>}</div>
    </section>
  </>;
}
