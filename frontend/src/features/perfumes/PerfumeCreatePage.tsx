import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { FormNavigation, useFormNavigation } from '../../components/FormNavigation';
import { PerfumeForm } from './PerfumeForm';

export function PerfumeCreatePage() {
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigation = useFormNavigation(dirty, saving);
  const navigate = useNavigate();
  useEffect(() => { document.title = 'Add a fragrance — Perfume Journal'; }, []);

  return <>
    <Link className="breadcrumb" to="/perfumes"><span aria-hidden="true">←</span> The collection</Link>
    <div className="create-page"><p className="eyebrow">A new catalogue entry</p><h1>Add a fragrance</h1>
      <PerfumeForm onDirtyChange={setDirty} onSavingChange={setSaving} onSaved={(perfume) => {
        navigation.allowNextNavigation();
        navigate(`/perfumes/${perfume.id}`, { replace: true });
      }} onCancel={() => { navigation.allowNextNavigation(); navigate('/perfumes'); }} />
    </div>
    <FormNavigation blocker={navigation.blocker} saving={saving} />
  </>;
}
