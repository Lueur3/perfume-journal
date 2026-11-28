import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import type { PerfumeDetails } from '../../api/types';
import { useResource } from '../../api/useResource';
import { Loading, RequestError } from '../../components/RequestState';
import woodStudy from '../../assets/wood-study.svg';
import foliageStudy from '../../assets/foliage-study.svg';
import { Characteristics } from './Characteristics';
import { CollectionHistory } from './CollectionHistory';

export function PerfumeDetailPage() {
  const { perfumeId = '' } = useParams();
  return <Detail key={perfumeId} id={perfumeId} />;
}

function Detail({ id }: { id: string }) {
  const { resource, retry } = useResource<PerfumeDetails>(`/perfumes/${encodeURIComponent(id)}`);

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
        </div>
        <figure className="engraving" aria-hidden="true">
          <img className="book-plate" src={woodStudy} alt="" width="260" height="290" />
          <img className="herbarium-plate" src={foliageStudy} alt="" width="420" height="430" />
          <figcaption><span className="day-caption">A study in wood</span><span className="night-caption">Studies in foliage</span></figcaption>
        </figure>
      </div>
      <div className="flourish" aria-hidden="true">❧</div>
      <Characteristics source={resource.data.source} personal={resource.data.personal} />
      <CollectionHistory items={resource.data.collection_items} />
    </>}
  </>;
}
