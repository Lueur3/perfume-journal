import { useEffect, useId, useRef } from 'react';
import type { ApiError } from '../api/client';
import { FormFeedback } from './FormFeedback';

export function DeleteConfirmation({ title, description, keepLabel, deleteLabel, saving, error, onConfirm, onCancel }: {
  title: string; description: string; keepLabel: string; deleteLabel: string;
  saving: boolean; error: ApiError | null; onConfirm: () => void; onCancel: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    cancel.current?.focus();
    return () => { node?.close(); };
  }, []);

  return <dialog ref={dialog} className="leave-dialog" aria-labelledby={`${id}-title`}
    aria-describedby={`${id}-description`} closedby={saving ? 'none' : 'closerequest'} onCancel={(event) => {
      event.preventDefault();
      if (!saving) onCancel();
    }}>
    <h2 id={`${id}-title`}>{title}</h2>
    <p id={`${id}-description`}>{description}</p>
    <FormFeedback error={error} />
    <div className="form-actions">
      <button ref={cancel} className="button" type="button" disabled={saving} onClick={onCancel}>{keepLabel}</button>
      <button className="button danger" type="button" disabled={saving} onClick={onConfirm}>
        {saving ? 'Deleting…' : deleteLabel}</button>
    </div>
  </dialog>;
}
