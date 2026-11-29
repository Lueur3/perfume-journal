import { useEffect, useRef } from 'react';
import { ApiError } from '../../api/client';
import { createCollectionItem, updateCollectionItem } from '../../api/collectionItems';
import type { CollectionItem, CollectionItemInput } from '../../api/types';
import { FieldError, FormFeedback } from '../../components/FormFeedback';
import { changedFields } from '../../components/formValues';
import { useSave } from '../../components/useSave';
import { editableItem, itemValues } from './formValues';

const empty: CollectionItemInput = { kind: 'sample', initial_volume_ml: null, acquired_on: null };

export function CollectionItemForm({ perfumeId, item, onDirtyChange, onSavingChange, onSaved, onCancel }: {
  perfumeId: number; item?: CollectionItem;
  onDirtyChange: (dirty: boolean) => void; onSavingChange: (saving: boolean) => void;
  onSaved: (item: CollectionItem) => void; onCancel: () => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  const initial = item ? editableItem(item) : empty;
  const { saving, error, setError, submit } = useSave(onSavingChange);
  useEffect(() => { form.current?.querySelector('select')?.focus(); }, []);

  function values(data: FormData) {
    return item ? { ...itemValues(data), status: data.get('status') as CollectionItem['status'] } : itemValues(data);
  }

  const fieldState = (name: string) => ({ 'aria-invalid': Boolean(error?.fields[name]),
    'aria-describedby': error?.fields[name] ? `item-${name}-error` : undefined });
  const fieldError = (name: string) => <FieldError id={`item-${name}-error`} message={error?.fields[name]} />;

  return <form ref={form} className="edit-form item-editor" aria-label={item ? `Edit item ${item.id}` : 'Add a bottle or sample'}
    onChange={(event) => {
      onDirtyChange(Object.keys(changedFields(initial, values(new FormData(event.currentTarget)))).length > 0);
      setError(null);
    }} onSubmit={(event) => {
      event.preventDefault();
      const data = values(new FormData(event.currentTarget));
      if (data.initial_volume_ml !== null && (!Number.isFinite(data.initial_volume_ml) || data.initial_volume_ml <= 0)) {
        setError(new ApiError(422, 'Check the initial volume.', { initial_volume_ml: 'Enter a volume greater than 0, or leave it blank.' }));
        return;
      }
      void submit(() => item
        ? updateCollectionItem(item.id, changedFields(initial, data))
        : createCollectionItem(perfumeId, data), onSaved);
    }}>
    <fieldset disabled={saving} className="form-fields">
      <div className="item-form-grid">
        <div className="form-field"><label htmlFor="item-kind">Type</label>
          <select id="item-kind" name="kind" required defaultValue={initial.kind} {...fieldState('kind')}>
            <option value="sample">Sample</option><option value="bottle">Bottle</option>
          </select>{fieldError('kind')}</div>
        <div className="form-field"><label htmlFor="item-volume">Initial volume, in ml (optional)</label>
          <input id="item-volume" name="initial_volume_ml" type="number" min="0" step="any"
            defaultValue={initial.initial_volume_ml ?? ''} {...fieldState('initial_volume_ml')} />{fieldError('initial_volume_ml')}</div>
        <div className="form-field"><label htmlFor="item-acquired">Acquired on (optional)</label>
          <input id="item-acquired" name="acquired_on" type="date" defaultValue={initial.acquired_on ?? ''}
            {...fieldState('acquired_on')} />{fieldError('acquired_on')}</div>
        {item && <div className="form-field"><label htmlFor="item-status">Status</label>
          <select id="item-status" name="status" required defaultValue={item.status} {...fieldState('status')}>
            <option value="active">Active</option><option value="archived">Archived</option>
          </select>{fieldError('status')}</div>}
      </div>
      <p className="form-note">{item ? 'Blank optional fields clear their stored values. Archiving keeps the wearing history.'
        : 'New bottles and samples start active. Volume and acquisition date can be left blank.'}</p>
      <FormFeedback error={error} />
      <div className="form-actions"><button className="button primary" type="submit">
        {saving ? 'Saving…' : item ? 'Save item' : 'Add item'}</button>
        <button className="button" type="button" onClick={onCancel}>Cancel</button></div>
    </fieldset>
  </form>;
}
