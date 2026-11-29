import { afterEach, describe, expect, it, vi } from 'vitest';
import { deletePerfume } from './perfumes';

afterEach(() => vi.unstubAllGlobals());

describe('fragrance deletion', () => {
  it('sends one bodyless DELETE and accepts 204 without parsing JSON', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetch);
    await expect(deletePerfume(12)).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledExactlyOnceWith('/api/perfumes/12', {
      signal: undefined, method: 'DELETE', headers: { Accept: 'application/json' },
    });
  });

  it('explains dependent items instead of claiming a duplicate fragrance', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('database constraint', { status: 409 })));
    await expect(deletePerfume(12)).rejects.toMatchObject({ status: 409,
      message: 'This fragrance still has bottles or samples. Archived items also prevent deletion. Keep the card to preserve their history.',
    });
  });

  it('reports a card that no longer exists', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 404 })));
    await expect(deletePerfume(12)).rejects.toMatchObject({ status: 404, message: 'This fragrance could not be found.' });
  });

  it('does not retry or claim success when the deletion result is unknown', async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetch);
    await expect(deletePerfume(12)).rejects.toMatchObject({ status: 0,
      message: 'Deletion could not be confirmed. Check the collection before trying again.',
    });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
