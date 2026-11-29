import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../api/client';
import { createWearing, updateWearing } from '../../api/wearings';
import type { CollectionItemDetails, Wearing, WearingInput } from '../../api/types';
import { FieldError, FormFeedback } from '../../components/FormFeedback';
import { changedFields } from '../../components/formValues';
import { useSave } from '../../components/useSave';
import { localDateTime } from './dates';
import { wearingValues } from './formValues';

export function WearingForm({ items, wearing, onDirtyChange, onSavingChange, onSaved, onCancel }: {
  items: CollectionItemDetails[]; wearing?: Wearing;
  onDirtyChange: (dirty: boolean) => void; onSavingChange: (saving: boolean) => void;
  onSaved: () => void; onCancel: () => void;
}) {
  const activeItems = items.filter((item) => item.status === 'active');
  const [initial] = useState<WearingInput>(() => {
    const now = new Date(); now.setSeconds(0, 0);
    return { worn_at: wearing?.worn_at ?? now.toISOString(), rating: wearing?.rating ?? null, comment: wearing?.comment ?? null };
  });
  const [initialItemId] = useState(wearing?.collection_item_id ?? activeItems[0]?.id);
  const parts = localDateTime(initial.worn_at);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const form = useRef<HTMLFormElement>(null);
  const { saving, error, setError, submit } = useSave(onSavingChange);
  useEffect(() => { form.current?.querySelector<HTMLInputElement>('input[type=date]')?.focus(); }, []);
  const fieldState = (name: string) => ({ 'aria-invalid': Boolean(error?.fields[name]),
    'aria-describedby': error?.fields[name] ? `wearing-${name}-error` : undefined });
  const existingItem = items.find((item) => item.id === wearing?.collection_item_id);

  return <form ref={form} className="edit-form wearing-editor" aria-label={wearing ? `Edit journal entry ${wearing.id}` : 'Record a wearing'}
    onChange={(event) => {
      const data = new FormData(event.currentTarget);
      try {
        onDirtyChange(Object.keys(changedFields(initial, wearingValues(data, initial.worn_at))).length > 0
          || (!wearing && Number(data.get('collection_item_id')) !== initialItemId));
      } catch { onDirtyChange(true); }
      setError(null);
    }} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      let values: WearingInput;
      try { values = wearingValues(data, initial.worn_at); }
      catch (failure) {
        setError(failure instanceof ApiError ? failure : new ApiError(422, 'Check the wearing date and time.'));
        return;
      }
      const itemId = Number(data.get('collection_item_id'));
      if (!wearing && !activeItems.some((item) => item.id === itemId)) {
        setError(new ApiError(422, 'Choose an active bottle or sample.', { collection_item_id: 'An active item is required.' }));
        return;
      }
      void submit(() => wearing ? updateWearing(wearing.id, changedFields(initial, values))
        : createWearing(itemId, values), onSaved);
    }}>
    <fieldset disabled={saving} className="form-fields">
      {wearing ? <p className="form-note">{existingItem?.kind === 'sample' ? 'Sample' : 'Bottle'} no. {wearing.collection_item_id}
        {existingItem?.status === 'archived' ? ' · Archived. Existing entries can still be corrected.' : ''}</p>
        : <div className="form-field"><label htmlFor="wearing-item">Bottle or sample</label>
          <select id="wearing-item" name="collection_item_id" required defaultValue={initialItemId} {...fieldState('collection_item_id')}>
            {activeItems.map((item) => <option key={item.id} value={item.id}>
              {item.kind === 'sample' ? 'Sample' : 'Bottle'} no. {item.id}{item.initial_volume_ml === null ? '' : ` · ${item.initial_volume_ml} ml`}
            </option>)}
          </select><FieldError id="wearing-collection_item_id-error" message={error?.fields.collection_item_id} /></div>}
      <div className="wearing-form-grid">
        <div className="form-field"><label htmlFor="wearing-date">Worn on</label>
          <input id="wearing-date" name="date" type="date" required max="9999-12-31" defaultValue={parts.date} {...fieldState('worn_at')} /></div>
        <div className="form-field"><label htmlFor="wearing-rating">Rating (optional)</label>
          <select id="wearing-rating" name="rating" defaultValue={initial.rating ?? ''} {...fieldState('rating')}>
            <option value="">Not rated</option>
            {Array.from({ length: 10 }, (_, index) => index + 1).map((rating) =>
              <option key={rating} value={rating}>{rating} / 10</option>)}
          </select><FieldError id="wearing-rating-error" message={error?.fields.rating} /></div>
      </div>
      <details className="wearing-time"><summary>Adjust time of day</summary>
        <div className="form-field"><label htmlFor="wearing-time">Time ({timezone})</label>
          <input id="wearing-time" name="time" type="time" required step="0.001" defaultValue={parts.time}
            onInvalid={(event) => { event.currentTarget.closest('details')?.setAttribute('open', ''); }} {...fieldState('worn_at')} /></div>
      </details>
      <FieldError id="wearing-worn_at-error" message={error?.fields.worn_at} />
      <p className="form-note">Dates and times use {timezone}. {wearing ? 'The recorded time is kept unless changed.'
        : 'The current time is used unless you adjust it.'}</p>
      <div className="form-field"><label htmlFor="wearing-comment">Observation (optional)</label>
        <textarea id="wearing-comment" name="comment" defaultValue={initial.comment ?? ''} {...fieldState('comment')} />
        <FieldError id="wearing-comment-error" message={error?.fields.comment} /></div>
      <FormFeedback error={error} />
      <div className="form-actions"><button className="button primary" type="submit">
        {saving ? 'Saving…' : wearing ? 'Save entry' : 'Add entry'}</button>
        <button className="button" type="button" onClick={onCancel}>Cancel</button></div>
    </fieldset>
  </form>;
}
