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
    refreshing?: boolean;
    refreshError?: ApiError;
  }>();

  useEffect(() => {
    const controller = new AbortController();
    setResult((current) => current?.path === path && current.resource.status === 'ready'
      ? { path, attempt, resource: current.resource, refreshing: true }
      : { path, attempt, resource: { status: 'loading' } });
    getJson<T>(path, controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setResult({ path, attempt, resource: { status: 'ready', data } });
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          const failure = error instanceof ApiError ? error : new ApiError(0, 'Unable to load the journal.');
          setResult((current) => current?.path === path && current.resource.status === 'ready'
            ? { path, attempt, resource: current.resource, refreshError: failure }
            : { path, attempt, resource: { status: 'error', error: failure } });
        }
      },
    );
    return () => controller.abort();
  }, [path, attempt]);

  const resource: Resource<T> = result?.path === path
    && (result.attempt === attempt || result.resource.status === 'ready')
    ? result.resource : { status: 'loading' };
  const refreshing = resource.status === 'ready' && (result?.attempt !== attempt || result?.refreshing === true);
  const refreshError = result?.path === path && result.attempt === attempt ? result.refreshError : undefined;
  function updateData(update: (data: T) => T) {
    setResult((current) => current?.path === path && current.attempt === attempt
      && current.resource.status === 'ready'
      ? { ...current, resource: { status: 'ready', data: update(current.resource.data) } }
      : current);
  }
  return { resource, updateData, refreshing, refreshError, retry: () => setAttempt((value) => value + 1) };
}
