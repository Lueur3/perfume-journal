import { useEffect, useRef } from 'react';
import { ApiError } from '../../api/client';
import { savePerfume } from '../../api/perfumes';
import type { Perfume, PerfumeInput } from '../../api/types';
import { FieldError, FormFeedback } from '../../components/FormFeedback';
import { useSave } from '../../components/useSave';
import { basicValues } from './formValues';
import { changedFields } from '../../components/formValues';

const empty: PerfumeInput = { brand: '', name: '', concentration: null };

export function PerfumeForm({ initial = empty, id, onSaved, onCancel, onDirtyChange, onSavingChange }: {
  initial?: PerfumeInput; id?: number; onSaved: (value: Perfume) => void; onCancel: () => void;
  onDirtyChange: (dirty: boolean) => void; onSavingChange: (saving: boolean) => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  const { saving, error, setError, submit } = useSave(onSavingChange);
  useEffect(() => { form.current?.querySelector('input')?.focus(); }, []);

  return <form ref={form} className="edit-form" aria-label={id === undefined ? 'New fragrance' : 'Edit fragrance'}
    onChange={(event) => {
      onDirtyChange(Object.keys(changedFields(initial, basicValues(new FormData(event.currentTarget)))).length > 0);
      setError(null);
    }} onSubmit={(event) => {
      event.preventDefault();
      const data = basicValues(new FormData(event.currentTarget));
      const fields: Record<string, string> = {};
      if (!data.brand) fields.brand = 'Enter a brand, using more than spaces.';
      if (!data.name) fields.name = 'Enter a fragrance name, using more than spaces.';
      if (Object.keys(fields).length) { setError(new ApiError(422, 'Brand and fragrance name are required.', fields)); return; }
      void submit(() => savePerfume(data, id), onSaved);
    }}>
    <fieldset disabled={saving} className="form-fields">
      {(['brand', 'name', 'concentration'] as const).map((name) => <div className="form-field" key={name}>
        <label htmlFor={`perfume-${name}`}>{name === 'brand' ? 'Brand' : name === 'name' ? 'Fragrance name' : 'Concentration (optional)'}</label>
        <input id={`perfume-${name}`} name={name} defaultValue={initial[name] ?? ''} required={name !== 'concentration'}
          aria-invalid={Boolean(error?.fields[name])} aria-describedby={error?.fields[name] ? `${name}-error` : undefined} />
        <FieldError id={`${name}-error`} message={error?.fields[name]} />
      </div>)}
      <FormFeedback error={error} />
      <div className="form-actions"><button className="button primary" type="submit">{saving ? 'Saving…' : 'Save fragrance'}</button>
        <button className="button" type="button" onClick={onCancel}>Cancel</button></div>
    </fieldset>
  </form>;
}
