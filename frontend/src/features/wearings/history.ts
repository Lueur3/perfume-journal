import type { CollectionItemDetails, Wearing } from '../../api/types';
import { periodBounds } from './dates';
import type { DateRange } from './dates';

export interface HistoryEntry { wearing: Wearing; item: CollectionItemDetails }

export function wearingHistory(items: CollectionItemDetails[], range: DateRange = { from: '', to: '' }): HistoryEntry[] {
  const bounds = periodBounds(range);
  return items.flatMap((item) => item.wearings.map((wearing) => ({ wearing, item })))
    .filter(({ wearing }) => {
      const instant = Date.parse(wearing.worn_at);
      return instant >= bounds.from && instant < bounds.before;
    })
    .sort((a, b) => Date.parse(b.wearing.worn_at) - Date.parse(a.wearing.worn_at) || b.wearing.id - a.wearing.id);
}
