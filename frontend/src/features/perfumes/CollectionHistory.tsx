import type { CollectionItemDetails } from '../../api/types';
import { Unknown } from '../../components/RequestState';
import { acquisitionDate, wearingDate } from './format';

export function CollectionHistory({ items }: { items: CollectionItemDetails[] }) {
  const history = items.flatMap((item) => item.wearings.map((wearing) => ({ wearing, item })))
    .sort((a, b) => Date.parse(b.wearing.worn_at) - Date.parse(a.wearing.worn_at)
      || b.wearing.id - a.wearing.id);

  return <>
    <section aria-labelledby="collection-items-title">
      <div className="section-head"><span className="chapter-number" aria-hidden="true">III.</span>
        <h2 id="collection-items-title">Bottles &amp; samples</h2>
        <span className="section-meta">{items.length} {items.length === 1 ? 'item' : 'items'}</span>
      </div>
      <div className="item-list">{items.length ? items.map((item) =>
        <div className="item-row" key={item.id}>
          <div><span className="item-kind">{item.kind} · no. {item.id}</span>
            <span className="item-name">{item.initial_volume_ml === null ? 'Volume not recorded' : `${item.initial_volume_ml} ml`}</span></div>
          <span className="item-date">{item.acquired_on ? `Acquired ${acquisitionDate(item.acquired_on)}` : 'Acquisition date not recorded'}</span>
          <span className={`item-status ${item.status === 'archived' ? 'archived' : ''}`}>
            {item.status === 'active' ? 'Active' : 'Archived'}</span>
        </div>) : <p className="unknown">No bottles or samples recorded.</p>}</div>
    </section>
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
