import { useRef, useState } from 'react';
import { ApiError } from '../api/client';

export function useSave(onSavingChange: (saving: boolean) => void) {
  const lock = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function submit<T>(request: () => Promise<T>, onSaved: (value: T) => void) {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    setError(null);
    onSavingChange(true);
    let result: { value: T } | undefined;
    try { result = { value: await request() }; }
    catch (failure) {
      setError(failure instanceof ApiError ? failure : new ApiError(0, 'Unable to save these changes. Your input is kept.'));
    } finally {
      lock.current = false;
      setSaving(false);
      onSavingChange(false);
    }
    if (result) onSaved(result.value);
  }

  return { saving, error, setError, submit };
}
