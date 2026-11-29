import type { ApiError } from '../api/client';

export function FormFeedback({ error }: { error: ApiError | null }) {
  return <div className="error" role="alert">{error?.message}</div>;
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <span id={id} className="error">{message}</span> : null;
}
