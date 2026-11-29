import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CollectionItemDetails } from '../../api/types';
import { changedFields } from '../../components/formValues';
import { localDateTime } from './dates';
import { wearingValues } from './formValues';
import { WearingForm } from './WearingForm';

beforeEach(() => vi.stubEnv('TZ', 'Europe/Amsterdam'));
afterEach(() => vi.unstubAllEnvs());

const callbacks = { onDirtyChange: () => {}, onSavingChange: () => {}, onSaved: () => {}, onCancel: () => {} };
const archived: CollectionItemDetails = { id: 3, perfume_id: 1, kind: 'bottle', status: 'archived',
  initial_volume_ml: null, acquired_on: null, wearings: [] };

describe('wearing form payloads', () => {
  it('clears rating and comment without touching the original timestamp or relation', () => {
    const original = { worn_at: '2026-11-29T12:00:00.123456Z', rating: 8, comment: 'Old note' };
    const parts = localDateTime(original.worn_at);
    const data = new FormData();
    data.set('date', parts.date); data.set('time', parts.time); data.set('comment', '   ');
    expect(changedFields(original, wearingValues(data, original.worn_at))).toEqual({ rating: null, comment: null });
  });

  it('only lists active items when creating an entry', () => {
    const html = renderToStaticMarkup(<WearingForm items={[archived, { ...archived, id: 4, status: 'active' }]} {...callbacks} />);
    const choices = html.split('name="collection_item_id"')[1].split('</select>')[0];
    expect(choices).not.toContain('<option value="3"');
    expect(choices).toContain('<option value="4"');
  });

  it('permits editing an archived entry without changing its item', () => {
    const html = renderToStaticMarkup(<WearingForm items={[archived]} wearing={{ id: 9, collection_item_id: 3,
      worn_at: '2026-11-29T12:00:00Z', rating: null, comment: null }} {...callbacks} />);
    expect(html).toContain('Existing entries can still be corrected.');
    expect(html).not.toContain('name="collection_item_id"');
    expect(html).toContain('Save entry');
  });
});
