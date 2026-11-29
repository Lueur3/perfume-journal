import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { CollectionItemDetails, PerfumePersonal, PerfumeSource } from '../../api/types';
import { Characteristics } from './Characteristics';
import { WearingHistory } from '../wearings/WearingHistory';
import { wearingHistory } from '../wearings/history';

const emptySource: PerfumeSource = {
  sillage: null, longevity: null, seasons: null, times_of_day: null, url: null,
};
const emptyPersonal: PerfumePersonal = {
  sillage: null, longevity: null, seasons: null, times_of_day: null,
  longevity_hours: null, comment: null,
};

describe('characteristics', () => {
  it('keeps an explicit absence of sillage distinct from unknown personal sillage', () => {
    const html = renderToStaticMarkup(<Characteristics
      source={{ ...emptySource, sillage: 'none' }} personal={emptyPersonal} />);
    const [source, personal] = html.split('aria-labelledby="personal-title"');
    expect(source).toContain('No sillage');
    expect(personal).not.toContain('No sillage');
    expect(personal).toContain('Not recorded');
  });

  it('renders personal observations as text rather than HTML', () => {
    const html = renderToStaticMarkup(<Characteristics source={emptySource}
      personal={{ ...emptyPersonal, comment: '<script>alert(1)</script>' }} />);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});

describe('wearing history', () => {
  it('includes archived items, keeps unrated wearings and sorts by instant', () => {
    const items: CollectionItemDetails[] = [{
      id: 2, perfume_id: 1, kind: 'sample', status: 'archived',
      initial_volume_ml: null, acquired_on: null,
      wearings: [
        { id: 3, collection_item_id: 2, worn_at: '2026-11-11T12:00:00Z', rating: 1, comment: 'Earlier entry' },
        { id: 4, collection_item_id: 2, worn_at: '2026-11-12T12:00:00Z', rating: null, comment: 'Later entry' },
      ],
    }];
    const html = renderToStaticMarkup(<WearingHistory history={wearingHistory(items)} />);
    expect(html).toContain('Archived');
    expect(html).toContain('Not rated');
    expect(html.indexOf('Later entry')).toBeLessThan(html.indexOf('Earlier entry'));
    expect(items[0].wearings[0].id).toBe(3);
  });
});
