import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../api/client';
import { deleteWearing } from '../../api/wearings';
import type { CollectionItemDetails, Wearing } from '../../api/types';
import { DeleteConfirmation } from '../../components/DeleteConfirmation';
import { FormFeedback } from '../../components/FormFeedback';
import { useSave } from '../../components/useSave';
import { periodBounds } from './dates';
import type { DateRange } from './dates';
import { wearingHistory } from './history';
import { WearingForm } from './WearingForm';
import { WearingHistory } from './WearingHistory';

type Action = { kind: 'create' } | { kind: 'edit' | 'delete'; wearing: Wearing };
const allDates: DateRange = { from: '', to: '' };

export function WearingJournal({ items, disabled, onEditingChange, onDirtyChange, onSavingChange, onChanged }: {
  items: CollectionItemDetails[]; disabled: boolean;
  onEditingChange: (editing: boolean) => void; onDirtyChange: (dirty: boolean) => void;
  onSavingChange: (saving: boolean) => void; onChanged: () => void;
}) {
  const [action, setAction] = useState<Action | null>(null);
  const [range, setRange] = useState(allDates);
  const [filterError, setFilterError] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState('');
  const trigger = useRef<HTMLButtonElement | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const filters = useRef<HTMLFormElement>(null);
  const previousAction = useRef(action);
  const { saving, error, setError, submit } = useSave(onSavingChange);
  const history = wearingHistory(items, range);
  const total = items.reduce((sum, item) => sum + item.wearings.length, 0);
  const active = items.some((item) => item.status === 'active');
  const filtered = Boolean(range.from || range.to);

  useEffect(() => {
    if (action === null && previousAction.current !== null) {
      const target = trigger.current?.isConnected ? trigger.current : addButton.current;
      (target && !target.disabled ? target : heading.current)?.focus();
    }
    previousAction.current = action;
  }, [action]);

  function open(next: Action, button: HTMLButtonElement) {
    trigger.current = button;
    setError(null);
    setNotice('');
    setAction(next);
    onEditingChange(true);
  }

  function finish(message = '') {
    setAction(null);
    setError(null);
    onDirtyChange(false);
    onEditingChange(false);
    setNotice(message);
  }

  function saved(message: string) {
    finish(message);
    onChanged();
  }

  return <section aria-labelledby="history-title">
    <div className="section-head"><span className="chapter-number" aria-hidden="true">IV.</span>
      <h2 ref={heading} id="history-title" tabIndex={-1}>Wearing journal</h2>
      <span className="section-meta" role="status">{filtered ? `${history.length} of ${total}` : total} {total === 1 ? 'entry' : 'entries'}</span>
    </div>
    <div className="item-toolbar"><p className="form-note">{active ? 'A record of time spent with a fragrance.'
      : 'Add or restore a bottle or sample to record a new wearing.'}</p>
      <button ref={addButton} className="text-action" type="button" disabled={disabled || action !== null || !active}
        onClick={(event) => open({ kind: 'create' }, event.currentTarget)}>Record a wearing</button></div>
    <div className="item-notice" role="status">{notice}</div>
    <form ref={filters} className="journal-filters" aria-label="Filter wearing history" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const next = { from: String(data.get('from') ?? ''), to: String(data.get('to') ?? '') };
      try { periodBounds(next); setRange(next); setFilterError(null); }
      catch (failure) { setFilterError(failure instanceof ApiError ? failure : new ApiError(422, 'Check the period.')); }
    }}>
      <fieldset disabled={disabled || action !== null}>
        <div className="period-fields">
          <div className="form-field"><label htmlFor="journal-from">From date</label>
            <input id="journal-from" name="from" type="date" max="9999-12-31" aria-invalid={Boolean(filterError)}
              aria-describedby={filterError ? 'journal-period-error' : undefined} /></div>
          <div className="form-field"><label htmlFor="journal-to">Through date</label>
            <input id="journal-to" name="to" type="date" max="9999-12-31" aria-invalid={Boolean(filterError)}
              aria-describedby={filterError ? 'journal-period-error' : undefined} /></div>
          <button className="button" type="submit">Apply period</button>
          <button className="button" type="button" onClick={() => {
            filters.current?.reset(); setRange(allDates); setFilterError(null);
          }}>All dates</button>
        </div>
        <div id="journal-period-error"><FormFeedback error={filterError} /></div>
      </fieldset>
      <p className="form-note">Local calendar dates, including the whole last day. Average rating uses all rated entries.</p>
    </form>
    {action?.kind === 'create' && <WearingForm items={items} onDirtyChange={onDirtyChange} onSavingChange={onSavingChange}
      onSaved={() => saved('Wearing recorded.')} onCancel={() => finish()} />}
    {!history.length && <p className="unknown">{filtered ? 'No entries in this period.' : 'The first entry is still to come.'}</p>}
    <WearingHistory history={history} renderControls={({ wearing }) =>
      action?.kind === 'edit' && action.wearing.id === wearing.id ? <WearingForm items={items} wearing={wearing}
        onDirtyChange={onDirtyChange} onSavingChange={onSavingChange} onCancel={() => finish()}
        onSaved={() => saved('Journal entry updated.')} />
        : <div className="item-actions">
          <button className="text-action" type="button" disabled={disabled || action !== null}
            onClick={(event) => open({ kind: 'edit', wearing }, event.currentTarget)}>Edit entry</button>
          <button className="text-action" type="button" disabled={disabled || action !== null}
            onClick={(event) => open({ kind: 'delete', wearing }, event.currentTarget)}>Delete entry</button>
        </div>} />
    {action?.kind === 'delete' && <DeleteConfirmation title={`Delete journal entry no. ${action.wearing.id}?`}
      description="This cannot be undone. The bottle or sample remains in your collection. The average rating will use the remaining entries."
      keepLabel="Keep entry" deleteLabel="Delete entry" saving={saving} error={error} onCancel={() => finish()}
      onConfirm={() => { void submit(() => deleteWearing(action.wearing.id), () => saved('Journal entry deleted.')); }} />}
  </section>;
}
