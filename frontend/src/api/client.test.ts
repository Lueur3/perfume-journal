import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, getJson, perfumesPath, requestJson } from './client';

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

describe('saving data', () => {
  it('sends JSON with explicit null when clearing a field', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ comment: null }));
    vi.stubGlobal('fetch', fetch);
    await requestJson('/perfumes/3/personal', { method: 'PATCH', data: { comment: null } });
    expect(fetch).toHaveBeenCalledWith('/api/perfumes/3/personal', {
      signal: undefined, method: 'PATCH', body: '{"comment":null}',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    });
  });

  it('explains a duplicate without exposing raw server text', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('database details', { status: 409 })));
    await expect(requestJson('/perfumes', { method: 'POST', data: {} })).rejects.toMatchObject({
      status: 409, message: 'A fragrance with this brand, name and concentration already exists.',
    });
  });

  it('maps FastAPI body validation errors to their form fields', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ detail: [
      { loc: ['body', 'url'], msg: 'URL scheme should be http or https' },
      { loc: ['body', 'seasons', 0], msg: 'Unknown season' },
    ] }, { status: 422 })));
    await expect(requestJson('/perfumes/3/source', { method: 'PATCH', data: {} })).rejects.toMatchObject({
      status: 422, fields: { url: 'URL scheme should be http or https', seasons: 'Unknown season' },
    });
  });

  it('does not claim a failed connection means the write was rejected', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(requestJson('/perfumes', { method: 'POST', data: {} })).rejects.toMatchObject({
      message: 'The save could not be confirmed. Your input is kept. Check the fragrance before trying again.',
    });
  });
});
