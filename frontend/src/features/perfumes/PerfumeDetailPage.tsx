import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { deletePerfume } from '../../api/perfumes';
import type { PerfumeDetails } from '../../api/types';
import { useResource } from '../../api/useResource';
import { Loading, RequestError } from '../../components/RequestState';
import woodStudy from '../../assets/wood-study.svg';
import foliageStudy from '../../assets/foliage-study.svg';
import { Characteristics } from './Characteristics';
import { WearingJournal } from '../wearings/WearingJournal';
import { CharacteristicsForm } from './CharacteristicsForm';
import { PerfumeForm } from './PerfumeForm';
import { FormNavigation, useFormNavigation } from '../../components/FormNavigation';
import { CollectionItems } from '../collection-items/CollectionItems';
import { DeleteConfirmation } from '../../components/DeleteConfirmation';
import { useSave } from '../../components/useSave';

export function PerfumeDetailPage() {
  const { perfumeId = '' } = useParams();
  return <Detail key={perfumeId} id={perfumeId} />;
}

function Detail({ id }: { id: string }) {
  const { resource, retry, updateData, refreshing, refreshError } = useResource<PerfumeDetails>(`/perfumes/${encodeURIComponent(id)}`);
  const [editing, setEditing] = useState<'basic' | 'source' | 'personal' | 'items' | 'wearings' | 'delete' | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const navigation = useFormNavigation(dirty, saving);
  const navigate = useNavigate();
  const deletion = useSave(setSaving);
  const previousEditor = useRef(editing);
  const editDisabled = editing !== null || refreshing || Boolean(refreshError);

  useEffect(() => {
    if (editing === null && previousEditor.current !== null && previousEditor.current !== 'items'
      && previousEditor.current !== 'wearings') {
      document.querySelector<HTMLButtonElement>(`[data-edit="${previousEditor.current}"]`)?.focus();
    }
    previousEditor.current = editing;
  }, [editing]);

  function finishEditing(message = '') {
    setDirty(false);
    setEditing(null);
    setNotice(message);
  }

  function openEditor(kind: 'basic' | 'source' | 'personal' | 'items' | 'wearings' | 'delete') {
    setNotice('');
    setDirty(false);
    setEditing(kind);
  }

  useEffect(() => {
    document.title = resource.status === 'ready'
      ? `${resource.data.brand} · ${resource.data.name} — Perfume Journal`
      : 'Fragrance — Perfume Journal';
  }, [resource]);

  return <>
    <Link className="breadcrumb" to="/perfumes"><span aria-hidden="true">←</span> The collection</Link>
    {resource.status !== 'ready' && <h1 className="sr-only">Fragrance</h1>}
    {resource.status === 'loading' && <Loading>Opening the fragrance…</Loading>}
    {resource.status === 'error' && <RequestError error={resource.error} retry={retry} />}
    {resource.status === 'ready' && <>
      <div className="detail-hero">
        <div><p className="eyebrow">Fragrance no. {String(resource.data.id).padStart(3, '0')}</p>
          <p className="hero-brand">{resource.data.brand}</p><h1>{resource.data.name}</h1>
          <div className="hero-sub"><span>{resource.data.concentration ?? 'Concentration not recorded'}</span>
            <span className="dot" aria-hidden="true" /><span>{resource.data.average_rating === null
              ? 'No ratings yet' : `Average rating ${Number(resource.data.average_rating.toFixed(1))} / 10`}</span></div>
          {!editing && <div className="hero-actions"><button className="text-action" type="button" data-edit="basic" disabled={editDisabled}
            onClick={() => openEditor('basic')}>Edit fragrance</button>
            <button className="text-action delete-fragrance-action" type="button" data-edit="delete" disabled={editDisabled}
              onClick={() => { deletion.setError(null); openEditor('delete'); }}>Delete fragrance</button></div>}
        </div>
        <figure className="engraving" aria-hidden="true">
          <img className="book-plate" src={woodStudy} alt="" width="260" height="290" />
          <img className="herbarium-plate" src={foliageStudy} alt="" width="420" height="430" />
          <figcaption><span className="day-caption">A study in wood</span><span className="night-caption">Studies in foliage</span></figcaption>
        </figure>
      </div>
      {notice && <p className="notice" role="status">{notice}</p>}
      {refreshing && <p className="notice" role="status">Updating history and average rating…</p>}
      {refreshError && <div className="refresh-error" role="alert">
        <p>The latest history and average rating could not be loaded. This view may be out of date.</p>
        <button className="button" type="button" onClick={retry}>Reload details</button>
      </div>}
      {editing === 'basic' && <section className="basic-editor" aria-labelledby="basic-edit-title">
        <h2 id="basic-edit-title">Edit catalogue entry</h2>
        <PerfumeForm initial={resource.data} id={resource.data.id} onDirtyChange={setDirty} onSavingChange={setSaving}
          onCancel={() => finishEditing()} onSaved={(value) => {
            updateData((current) => ({ ...current, ...value }));
            finishEditing('Fragrance updated.');
          }} />
      </section>}
      <div className="flourish" aria-hidden="true">❧</div>
      <Characteristics source={resource.data.source} personal={resource.data.personal} onEdit={openEditor}
        editDisabled={editDisabled}
        sourceForm={editing === 'source' ? <CharacteristicsForm kind="source" perfumeId={resource.data.id}
          initial={resource.data.source} onDirtyChange={setDirty} onSavingChange={setSaving}
          onCancel={() => finishEditing()} onSaved={(source) => {
            updateData((current) => ({ ...current, source }));
            finishEditing('Source characteristics saved.');
          }} /> : undefined}
        personalForm={editing === 'personal' ? <CharacteristicsForm kind="personal" perfumeId={resource.data.id}
          initial={resource.data.personal} onDirtyChange={setDirty} onSavingChange={setSaving}
          onCancel={() => finishEditing()} onSaved={(personal) => {
            updateData((current) => ({ ...current, personal }));
            finishEditing('Personal impressions saved.');
          }} /> : undefined} />
      <CollectionItems perfumeId={resource.data.id} items={resource.data.collection_items}
        disabled={editDisabled} onEditingChange={(active) => active ? openEditor('items') : finishEditing()}
        onDirtyChange={setDirty} onSavingChange={setSaving}
        onCreated={(item) => updateData((current) => ({ ...current,
          collection_items: [...current.collection_items, { ...item, wearings: [] }] }))}
        onUpdated={(item) => updateData((current) => ({ ...current,
          collection_items: current.collection_items.map((entry) => entry.id === item.id ? { ...entry, ...item } : entry) }))}
        onDeleted={(itemId) => updateData((current) => ({ ...current,
          collection_items: current.collection_items.filter((item) => item.id !== itemId) }))} />
      <WearingJournal items={resource.data.collection_items} disabled={editDisabled}
        onEditingChange={(active) => active ? openEditor('wearings') : finishEditing()}
        onDirtyChange={setDirty} onSavingChange={setSaving} onChanged={retry} />
      {editing === 'delete' && <DeleteConfirmation title="Delete fragrance?"
        description={`Delete ${resource.data.brand} — ${resource.data.name}, including its source characteristics and personal impressions? This cannot be undone. The fragrance must have no bottles or samples, including archived items.`}
        keepLabel="Keep fragrance" deleteLabel="Delete fragrance" saving={deletion.saving} error={deletion.error}
        onCancel={() => finishEditing()} onConfirm={() => {
          void deletion.submit(() => deletePerfume(resource.data.id), () => {
            navigation.allowNextNavigation();
            navigate('/perfumes', { replace: true, state: { notice: 'fragrance-deleted' } });
          });
        }} />}
    </>}
    <FormNavigation blocker={navigation.blocker} saving={saving} />
  </>;
}
