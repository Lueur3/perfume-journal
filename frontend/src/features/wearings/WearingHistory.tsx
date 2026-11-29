import type { ReactNode } from 'react';
import { Unknown } from '../../components/RequestState';
import { wearingDate } from '../perfumes/format';
import type { HistoryEntry } from './history';

export function WearingHistory({ history, renderControls }: {
  history: HistoryEntry[]; renderControls?: (entry: HistoryEntry) => ReactNode;
}) {
  return <div className="history">{history.map(({ wearing, item }) =>
        <article className="journal-entry" key={wearing.id} aria-label={`Journal entry no. ${wearing.id}`}>
          <div className="history-row">
          <time dateTime={wearing.worn_at}>{wearingDate(wearing.worn_at)}</time>
          <div className="history-observation"><p className="whitespace-pre-wrap">{wearing.comment || <Unknown />}</p>
            <small>{item.kind === 'sample' ? 'Sample' : 'Bottle'} · no. {item.id}
              {item.status === 'archived' ? ' · Archived' : ''}</small></div>
          <span className="rating" aria-label={wearing.rating === null ? 'Not rated' : `Rating ${wearing.rating} out of 10`}>
            {wearing.rating === null ? 'Not rated' : <>{wearing.rating} <small className="inline!">/ 10</small></>}</span>
          </div>
          {renderControls?.({ wearing, item })}
        </article>)}</div>;
}
