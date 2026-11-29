import { useEffect, useRef } from 'react';
import { ApiError } from '../../api/client';
import { savePersonal, saveSource } from '../../api/perfumes';
import type { PerfumePersonal, PerfumeSource } from '../../api/types';
import { FieldError, FormFeedback } from '../../components/FormFeedback';
import { useSave } from '../../components/useSave';
import { personalValues, sourceValues } from './formValues';
import { changedFields } from '../../components/formValues';
import { longevityLabels, seasonLabels, sillageLabels, timeLabels } from './format';

type Props = {
  perfumeId: number; onCancel: () => void;
  onDirtyChange: (dirty: boolean) => void; onSavingChange: (saving: boolean) => void;
} & ({ kind: 'source'; initial: PerfumeSource; onSaved: (data: PerfumeSource) => void }
  | { kind: 'personal'; initial: PerfumePersonal; onSaved: (data: PerfumePersonal) => void });

export function CharacteristicsForm(props: Props) {
  const { kind, initial } = props;
  const form = useRef<HTMLFormElement>(null);
  const { saving, error, setError, submit } = useSave(props.onSavingChange);
  useEffect(() => { form.current?.querySelector('select')?.focus(); }, []);
  const inputState = (name: string) => ({
    'aria-invalid': Boolean(error?.fields[name]),
    'aria-describedby': error?.fields[name] ? `${kind}-${name}-error` : undefined,
  });
  const fieldError = (name: string) => <FieldError id={`${kind}-${name}-error`} message={error?.fields[name]} />;

  return <form ref={form} className="edit-form" aria-label={kind === 'source' ? 'Edit source characteristics' : 'Edit personal impressions'}
    onChange={(event) => {
      const data = new FormData(event.currentTarget);
      const changes = props.kind === 'source'
        ? changedFields(props.initial, sourceValues(data)) : changedFields(props.initial, personalValues(data));
      props.onDirtyChange(Object.keys(changes).length > 0);
      setError(null);
    }} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      if (props.kind === 'source') {
        const changes = changedFields(props.initial, sourceValues(data));
        void submit(() => saveSource(props.perfumeId, changes), props.onSaved);
      } else {
        const values = personalValues(data);
        if (values.longevity_hours !== null && (!Number.isFinite(values.longevity_hours)
          || values.longevity_hours <= 0 || values.longevity_hours > 24)) {
          setError(new ApiError(422, 'Check the observed duration.', { longevity_hours: 'Enter a number greater than 0 and no more than 24.' }));
          return;
        }
        void submit(() => savePersonal(props.perfumeId, changedFields(props.initial, values)), props.onSaved);
      }
    }}>
    <fieldset disabled={saving} className="form-fields">
      {([['sillage', 'Sillage', sillageLabels], ['longevity', 'Longevity', longevityLabels]] as const).map(([name, label, options]) =>
        <div className="form-field" key={name}><label htmlFor={`${kind}-${name}`}>{label}</label>
          <select id={`${kind}-${name}`} name={name} defaultValue={initial[name] ?? ''} {...inputState(name)}>
            <option value="">Not recorded</option>
            {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>{fieldError(name)}</div>)}
      {props.kind === 'personal' && <div className="form-field"><label htmlFor="personal-hours">Observed duration, in hours (optional)</label>
        <input id="personal-hours" name="longevity_hours" type="number" min="0" max="24" step="any"
          defaultValue={props.initial.longevity_hours ?? ''} {...inputState('longevity_hours')} />{fieldError('longevity_hours')}</div>}
      {([['seasons', 'Seasons', seasonLabels], ['times_of_day', 'Time of day', timeLabels]] as const).map(([name, label, options]) =>
        <fieldset key={name}><legend>{label}</legend><div className="checks">
          {Object.entries(options).map(([value, text]) => <label key={value} htmlFor={`${kind}-${name}-${value}`}>
            <input id={`${kind}-${name}-${value}`} type="checkbox" name={name} value={value}
              defaultChecked={initial[name]?.some((selected) => selected === value) ?? false} />{text}</label>)}
        </div>{fieldError(name)}</fieldset>)}
      {props.kind === 'source' ? <div className="form-field"><label htmlFor="source-url">Reference URL (optional)</label>
        <input id="source-url" name="url" type="url" defaultValue={props.initial.url ?? ''} placeholder="https://" {...inputState('url')} />{fieldError('url')}</div>
        : <div className="form-field"><label htmlFor="personal-comment">Personal observation (optional)</label>
          <textarea id="personal-comment" name="comment" defaultValue={props.initial.comment ?? ''} {...inputState('comment')} />{fieldError('comment')}</div>}
      <p className="form-note">Leave a field blank to clear it. Save or cancel this block before editing another.</p>
      <FormFeedback error={error} />
      <div className="form-actions"><button className="button primary" type="submit">{saving ? 'Saving…' : 'Save changes'}</button>
        <button className="button" type="button" onClick={props.onCancel}>Cancel</button></div>
    </fieldset>
  </form>;
}
