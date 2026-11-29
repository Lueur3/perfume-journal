import { afterEach, describe, expect, it, vi } from 'vitest';
import { createWearing, deleteWearing, updateWearing } from './wearings';

afterEach(() => vi.unstubAllGlobals());

describe('wearing requests', () => {
  it('creates an entry under the selected item using an aware timestamp', async () => {
    const data = { worn_at: '2026-11-29T11:00:00.000Z', rating: null, comment: 'First impression' };
    const fetch = vi.fn().mockResolvedValue(Response.json({ ...data, id: 5, collection_item_id: 3 }));
    vi.stubGlobal('fetch', fetch);
    await expect(createWearing(3, data)).resolves.toMatchObject({ id: 5, collection_item_id: 3 });
    expect(fetch).toHaveBeenCalledWith('/api/collection-items/3/wearings', expect.objectContaining({
      method: 'POST', body: JSON.stringify(data),
    }));
  });

  it('explains an archived item conflict without treating it as a duplicate fragrance', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('internal detail', { status: 409 })));
    await expect(createWearing(3, { worn_at: '2026-11-29T11:00:00Z', rating: null, comment: null }))
      .rejects.toMatchObject({ status: 409, message: 'This item is archived. Restore it before recording a new wearing.' });
  });

  it('sends only changed optional fields when clearing an observation', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ id: 5 }));
    vi.stubGlobal('fetch', fetch);
    await updateWearing(5, { rating: null, comment: null });
    expect(fetch).toHaveBeenCalledWith('/api/wearings/5', expect.objectContaining({
      method: 'PATCH', body: '{"rating":null,"comment":null}',
    }));
  });

  it('accepts bodyless deletion and explains a missing entry', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 404 })));
    await expect(deleteWearing(5)).resolves.toBeUndefined();
    await expect(deleteWearing(5)).rejects.toMatchObject({ status: 404,
      message: 'This journal entry could not be found. Reload the fragrance to see its current history.' });
  });
});
