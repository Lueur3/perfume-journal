import { useEffect, useRef } from 'react';
import type { ApiError } from '../../api/client';
import type { CollectionItem } from '../../api/types';
import { FormFeedback } from '../../components/FormFeedback';

export function DeleteItemDialog({ item, saving, error, onConfirm, onCancel }: {
  item: CollectionItem; saving: boolean; error: ApiError | null;
  onConfirm: () => void; onCancel: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    cancel.current?.focus();
    return () => { node?.close(); };
  }, []);

  return <dialog ref={dialog} className="leave-dialog" aria-labelledby="delete-item-title"
    aria-describedby="delete-item-description" onCancel={(event) => {
      event.preventDefault();
      if (!saving) onCancel();
    }}>
    <h2 id="delete-item-title">Delete {item.kind} no. {item.id}?</h2>
    <p id="delete-item-description">This cannot be undone. Only items without wearing history can be deleted.
      To keep an item and its history, archive it instead.</p>
    <FormFeedback error={error} />
    <div className="form-actions">
      <button ref={cancel} className="button" type="button" disabled={saving} onClick={onCancel}>Keep item</button>
      <button className="button danger" type="button" disabled={saving} onClick={onConfirm}>
        {saving ? 'Deleting…' : 'Delete item'}</button>
    </div>
  </dialog>;
}
