import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { changedFields } from '../../components/formValues';
import { CollectionItemForm } from './CollectionItemForm';
import { editableItem, itemValues } from './formValues';

const item = { id: 8, perfume_id: 3, kind: 'bottle' as const, status: 'archived' as const,
  initial_volume_ml: 30, acquired_on: '2026-10-25' };

describe('collection item forms', () => {
  it('keeps fractional volumes and acquisition dates as calendar dates', () => {
    const data = new FormData();
    data.set('kind', 'sample'); data.set('initial_volume_ml', '1.25'); data.set('acquired_on', '2026-11-29');
    expect(itemValues(data)).toEqual({ kind: 'sample', initial_volume_ml: 1.25, acquired_on: '2026-11-29' });
  });

  it('clears optional fields without clearing required type and status or sending ids', () => {
    const data = new FormData(); data.set('kind', 'bottle');
    expect(changedFields(editableItem(item), { ...itemValues(data), status: 'archived' }))
      .toEqual({ initial_volume_ml: null, acquired_on: null });
  });

  it('does not silently convert invalid or zero volume into an unknown volume', () => {
    const data = new FormData(); data.set('kind', 'sample');
    data.set('initial_volume_ml', '0'); expect(itemValues(data).initial_volume_ml).toBe(0);
    data.set('initial_volume_ml', 'invalid'); expect(itemValues(data).initial_volume_ml).toBeNaN();
  });

  it('offers status changes only for an existing item', () => {
    const callbacks = { onDirtyChange: () => {}, onSavingChange: () => {}, onSaved: () => {}, onCancel: () => {} };
    const create = renderToStaticMarkup(<CollectionItemForm perfumeId={3} {...callbacks} />);
    const update = renderToStaticMarkup(<CollectionItemForm perfumeId={3} item={item} {...callbacks} />);
    expect(create).not.toContain('name="status"');
    expect(update).toContain('name="status"');
    expect(update).toContain('value="archived" selected=""');
    expect(update).toContain('value="2026-10-25"');
    expect(update).not.toContain('name="perfume_id"');
  });
});
