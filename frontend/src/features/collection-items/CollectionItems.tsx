import { useEffect, useRef, useState } from 'react';
import type { CollectionItem, CollectionItemDetails } from '../../api/types';
import { deleteCollectionItem, updateCollectionItem } from '../../api/collectionItems';
import { FormFeedback } from '../../components/FormFeedback';
import { useSave } from '../../components/useSave';
import { acquisitionDate } from '../perfumes/format';
import { CollectionItemForm } from './CollectionItemForm';
import { DeleteConfirmation } from '../../components/DeleteConfirmation';

type Action = { kind: 'create' } | { kind: 'edit' | 'delete' | 'status'; item: CollectionItemDetails };

export function CollectionItems({ perfumeId, items, disabled, onEditingChange, onDirtyChange, onSavingChange,
  onCreated, onUpdated, onDeleted }: {
  perfumeId: number; items: CollectionItemDetails[]; disabled: boolean;
  onEditingChange: (editing: boolean) => void; onDirtyChange: (dirty: boolean) => void;
  onSavingChange: (saving: boolean) => void; onCreated: (item: CollectionItem) => void;
  onUpdated: (item: CollectionItem) => void; onDeleted: (id: number) => void;
}) {
  const [action, setAction] = useState<Action | null>(null);
  const [notice, setNotice] = useState('');
  const addButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const previousAction = useRef(action);
  const { saving, error, setError, submit } = useSave(onSavingChange);
  useEffect(() => {
    if (action === null && previousAction.current !== null) {
      (trigger.current?.isConnected ? trigger.current : addButton.current)?.focus();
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

  function changeStatus(item: CollectionItemDetails, button: HTMLButtonElement) {
    const status = item.status === 'active' ? 'archived' : 'active';
    open({ kind: 'status', item }, button);
    void submit(() => updateCollectionItem(item.id, { status }), (updated) => {
      onUpdated(updated);
      finish(status === 'archived' ? 'Item archived. Its wearing history is kept.' : 'Item restored. New wearings can be recorded.');
    });
  }

  return <section aria-labelledby="collection-items-title">
    <div className="section-head"><span className="chapter-number" aria-hidden="true">III.</span>
      <h2 id="collection-items-title">Bottles &amp; samples</h2>
      <span className="section-meta">{items.length} {items.length === 1 ? 'item' : 'items'}</span>
    </div>
    <div className="item-toolbar"><p className="form-note">Archive finished items to keep their story.</p>
      <button ref={addButton} className="text-action" type="button" disabled={disabled || action !== null}
        onClick={(event) => open({ kind: 'create' }, event.currentTarget)}>Add bottle or sample</button></div>
    <div className="item-notice" role="status">{notice}</div>
    {action?.kind === 'create' && <CollectionItemForm perfumeId={perfumeId} onDirtyChange={onDirtyChange}
      onSavingChange={onSavingChange} onCancel={() => finish()} onSaved={(item) => {
        onCreated(item); finish('Item added.');
      }} />}
    <div className="item-list">{items.length ? items.map((item) =>
      <article className="collection-item" key={item.id} aria-label={`${item.kind === 'sample' ? 'Sample' : 'Bottle'} no. ${item.id}`}>
        <div className="item-row">
          <div><span className="item-kind">{item.kind} · no. {item.id}</span>
            <span className="item-name">{item.initial_volume_ml === null ? 'Volume not recorded' : `${item.initial_volume_ml} ml`}</span></div>
          <span className="item-date">{item.acquired_on ? `Acquired ${acquisitionDate(item.acquired_on)}` : 'Acquisition date not recorded'}</span>
          <span className={`item-status ${item.status === 'archived' ? 'archived' : ''}`}>
            {item.status === 'active' ? 'Active' : 'Archived'}</span>
        </div>
        {action?.kind === 'edit' && action.item.id === item.id ? <CollectionItemForm perfumeId={perfumeId} item={item}
          onDirtyChange={onDirtyChange} onSavingChange={onSavingChange} onCancel={() => finish()}
          onSaved={(updated) => { onUpdated(updated); finish('Item updated.'); }} />
          : <div className="item-actions">
            <button className="text-action" type="button" disabled={disabled || action !== null}
              onClick={(event) => open({ kind: 'edit', item }, event.currentTarget)}>Edit</button>
            <button className="text-action" type="button" disabled={disabled || action !== null}
              onClick={(event) => changeStatus(item, event.currentTarget)}>{item.status === 'active' ? 'Archive' : 'Restore'}</button>
            <button className="text-action" type="button" disabled={disabled || action !== null}
              onClick={(event) => open({ kind: 'delete', item }, event.currentTarget)}>Delete</button>
          </div>}
        {action?.kind === 'status' && action.item.id === item.id && <div className="item-status-feedback">
          {saving && <p role="status">Saving item status…</p>}
          <FormFeedback error={error} />
          {!saving && error && <button className="button" type="button" onClick={() => finish()}>Dismiss</button>}
        </div>}
      </article>) : <p className="unknown">No bottles or samples recorded.</p>}</div>
    {action?.kind === 'delete' && <DeleteConfirmation title={`Delete ${action.item.kind} no. ${action.item.id}?`}
      description="This cannot be undone. Only items without wearing history can be deleted. To keep an item and its history, archive it instead."
      keepLabel="Keep item" deleteLabel="Delete item" saving={saving} error={error}
      onCancel={() => finish()} onConfirm={() => {
        const id = action.item.id;
        void submit(() => deleteCollectionItem(id), () => { onDeleted(id); finish('Item deleted.'); });
      }} />}
  </section>;
}
