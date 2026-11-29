export class ApiError extends Error {
  constructor(public readonly status: number, message: string,
    public readonly fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  return requestJson<T>(path, { signal });
}

export async function requestJson<T>(path: string, options: {
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE'; data?: unknown; signal?: AbortSignal;
  messages?: { notFound?: string; conflict?: string; uncertain?: string };
} = {}): Promise<T> {
  const uncertain = options.messages?.uncertain
    ?? 'The save could not be confirmed. Your input is kept. Check the fragrance before trying again.';
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      signal: options.signal,
      ...(options.method && { method: options.method }),
      ...(options.data !== undefined && { body: JSON.stringify(options.data) }),
      headers: { Accept: 'application/json',
        ...(options.data !== undefined && { 'Content-Type': 'application/json' }) },
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new ApiError(0, options.method
      ? uncertain
      : 'Cannot reach the journal. Check the connection and try again.');
  }

  if (!response.ok) {
    if (response.status === 409) {
      throw new ApiError(409, options.messages?.conflict
        ?? 'A fragrance with this brand, name and concentration already exists.');
    }
    if (response.status === 422) {
      const fields: Record<string, string> = {};
      const body: unknown = await response.json().catch(() => null);
      if (body && typeof body === 'object' && 'detail' in body && Array.isArray(body.detail)) {
        for (const issue of body.detail) {
          if (issue && Array.isArray(issue.loc) && issue.loc[0] === 'body'
            && typeof issue.loc[1] === 'string' && typeof issue.msg === 'string') {
            fields[issue.loc[1]] = issue.msg;
          }
        }
      }
      throw new ApiError(422, 'Some values could not be accepted. Check the marked fields.', fields);
    }
    throw new ApiError(response.status, response.status === 404
      ? options.messages?.notFound ?? 'This fragrance could not be found.'
      : options.method ? uncertain
      : 'The journal could not load your data. Please try again.');
  }

  if (response.status === 204) return undefined as T;

  try {
    return await response.json() as T;
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new ApiError(response.status, options.method
      ? uncertain
      : 'The journal received an unexpected response. Please try again.');
  }
}

export function perfumesPath(query: string): string {
  const q = query.trim();
  return q ? `/perfumes?${new URLSearchParams({ q })}` : '/perfumes';
}
