import { useEffect, useState } from 'react';
import { ApiError, getJson } from './client';

type Resource<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; error: ApiError };

export function useResource<T>(path: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    path: string;
    attempt: number;
    resource: Resource<T>;
  }>();

  useEffect(() => {
    const controller = new AbortController();
    getJson<T>(path, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setResult({ path, attempt, resource: { status: 'ready', data } });
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ path, attempt, resource: {
            status: 'error',
            error: error instanceof ApiError ? error : new ApiError(0, 'Unable to load the journal.'),
          } });
        }
      },
    );
    return () => controller.abort();
  }, [path, attempt]);

  const resource: Resource<T> = result?.path === path && result.attempt === attempt
    ? result.resource : { status: 'loading' };
  function updateData(update: (data: T) => T) {
    setResult((current) => current?.path === path && current.attempt === attempt
      && current.resource.status === 'ready'
      ? { ...current, resource: { status: 'ready', data: update(current.resource.data) } }
      : current);
  }
  return { resource, updateData, retry: () => setAttempt((value) => value + 1) };
}
