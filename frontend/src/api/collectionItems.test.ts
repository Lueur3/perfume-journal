import { afterEach, describe, expect, it, vi } from 'vitest';
import { createCollectionItem, deleteCollectionItem, updateCollectionItem } from './collectionItems';

afterEach(() => vi.unstubAllGlobals());

describe('collection item requests', () => {
  it('creates an item under its fragrance without a client id or status', async () => {
    const data = { kind: 'sample' as const, initial_volume_ml: 1.5, acquired_on: '2026-11-29' };
    const fetch = vi.fn().mockResolvedValue(Response.json({ ...data, id: 7, perfume_id: 4, status: 'active' }));
    vi.stubGlobal('fetch', fetch);
    expect(await createCollectionItem(4, data)).toMatchObject({ id: 7, perfume_id: 4, status: 'active' });
    expect(fetch).toHaveBeenCalledWith('/api/perfumes/4/collection-items', expect.objectContaining({
      method: 'POST', body: JSON.stringify(data),
    }));
  });

  it('sends only edited fields, including explicit optional clears', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ id: 7 }));
    vi.stubGlobal('fetch', fetch);
    await updateCollectionItem(7, { initial_volume_ml: null, acquired_on: null });
    expect(fetch).toHaveBeenCalledWith('/api/collection-items/7', expect.objectContaining({
      method: 'PATCH', body: '{"initial_volume_ml":null,"acquired_on":null}',
    }));
  });

  it('accepts a successful deletion with no response body', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetch);
    await expect(deleteCollectionItem(7)).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledWith('/api/collection-items/7', {
      signal: undefined, method: 'DELETE', headers: { Accept: 'application/json' },
    });
  });

  it('explains a history conflict without exposing database details', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('constraint details', { status: 409 })));
    await expect(deleteCollectionItem(7)).rejects.toMatchObject({
      status: 409, message: 'This item has wearing history and cannot be deleted. Archive it to keep its history.',
    });
  });

  it('distinguishes a missing parent on creation from a missing item on update', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(() => Promise.resolve(new Response(null, { status: 404 }))));
    await expect(createCollectionItem(999, { kind: 'bottle', acquired_on: null, initial_volume_ml: null }))
      .rejects.toMatchObject({ status: 404, message: 'This fragrance could not be found. The item was not added.' });
    await expect(updateCollectionItem(999, { status: 'active' })).rejects.toMatchObject({
      status: 404, message: 'This bottle or sample could not be found. Reload the fragrance to see its current collection.',
    });
  });

  it('does not turn an uncertain deletion into a confirmed removal', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Lost connection')));
    await expect(deleteCollectionItem(7)).rejects.toMatchObject({ status: 0,
      message: 'The change could not be confirmed. Your input is kept. Reload the fragrance to check the item before trying again.',
    });
  });
});
