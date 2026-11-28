export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new ApiError(0, 'Cannot reach the journal. Check the connection and try again.');
  }

  if (!response.ok) {
    throw new ApiError(response.status, response.status === 404
      ? 'This fragrance could not be found.'
      : 'The journal could not load your data. Please try again.');
  }

  try {
    return await response.json() as T;
  } catch (error) {
    if (signal.aborted) throw error;
    throw new ApiError(response.status, 'The journal received an unexpected response. Please try again.');
  }
}

export function perfumesPath(query: string): string {
  const q = query.trim();
  return q ? `/perfumes?${new URLSearchParams({ q })}` : '/perfumes';
}
