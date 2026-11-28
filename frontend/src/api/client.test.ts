import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, getJson, perfumesPath } from './client';

afterEach(() => vi.unstubAllGlobals());

describe('API requests', () => {
  it('uses the API prefix and passes the cancellation signal', async () => {
    const controller = new AbortController();
    const data = [{ id: 4, name: 'Oud Wood', brand: 'Tom Ford', concentration: null }];
    const fetch = vi.fn().mockResolvedValue(Response.json(data));
    vi.stubGlobal('fetch', fetch);
    expect(await getJson('/perfumes', controller.signal)).toEqual(data);
    expect(fetch).toHaveBeenCalledWith('/api/perfumes', {
      signal: controller.signal, headers: { Accept: 'application/json' },
    });
  });

  it('distinguishes a missing perfume from a server failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 404 })));
    await expect(getJson('/perfumes/99', new AbortController().signal)).rejects.toMatchObject({
      status: 404, message: 'This fragrance could not be found.',
    });
  });

  it('does not display database or server error text', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('internal SQL details', { status: 500 })));
    await expect(getJson('/perfumes', new AbortController().signal)).rejects.toMatchObject({
      status: 500, message: 'The journal could not load your data. Please try again.',
    });
  });

  it('reports unavailable connections', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(getJson('/perfumes', new AbortController().signal)).rejects.toBeInstanceOf(ApiError);
  });

  it('preserves cancellation instead of reporting a connection error', async () => {
    const controller = new AbortController();
    controller.abort();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(controller.signal.reason));
    await expect(getJson('/perfumes', controller.signal)).rejects.toBe(controller.signal.reason);
  });

  it('reports an HTML response instead of treating it as perfume data', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>Unexpected page</html>')));
    await expect(getJson('/perfumes', new AbortController().signal)).rejects.toMatchObject({
      message: 'The journal received an unexpected response. Please try again.',
    });
  });
});

describe('search parameters', () => {
  it('omits a blank search', () => expect(perfumesPath('  ')).toBe('/perfumes'));
  it('keeps ampersands, plus signs and Cyrillic inside one query value', () => {
    const path = perfumesPath('  Роза & Wood + Tea  ');
    const url = new URL(path, 'http://localhost');
    expect([...url.searchParams]).toEqual([['q', 'Роза & Wood + Tea']]);
  });
});
