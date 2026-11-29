import type { ReactNode } from 'react';
import type { PerfumePersonal, PerfumeSource } from '../../api/types';
import { Unknown } from '../../components/RequestState';
import { longevityLabels, seasonLabels, sillageLabels, sourceUrl, timeLabels } from './format';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="field-row"><dt>{label}</dt><dd>{children ?? <Unknown />}</dd></div>;
}

function Values<T extends string>({ values, labels }: { values: T[] | null; labels: Record<T, string> }) {
  return values?.length ? <div className="value-list">{values.map((value) =>
    <span key={value}>{labels[value]}</span>)}</div> : <Unknown />;
}

function CommonFields({ data }: { data: PerfumeSource | PerfumePersonal }) {
  return <>
    <Field label="Sillage">{data.sillage === null ? null : sillageLabels[data.sillage]}</Field>
    <Field label="Longevity">{data.longevity === null ? null : longevityLabels[data.longevity]}</Field>
    <Field label="Seasons"><Values values={data.seasons} labels={seasonLabels} /></Field>
    <Field label="Time of day"><Values values={data.times_of_day} labels={timeLabels} /></Field>
  </>;
}

export function Characteristics({ source, personal, sourceForm, personalForm, onEdit, editDisabled }: {
  source: PerfumeSource; personal: PerfumePersonal;
  sourceForm?: ReactNode; personalForm?: ReactNode;
  onEdit?: (kind: 'source' | 'personal') => void; editDisabled?: boolean;
}) {
  const url = sourceUrl(source.url);
  return <div className="chapter-row">
    <section className="chapter" aria-labelledby="source-title">
      <div className="chapter-title"><span className="chapter-number" aria-hidden="true">I.</span>
        <div><h2 id="source-title">From the source</h2><p className="chapter-kicker">The collected description</p></div>
        {onEdit && !sourceForm && <button className="text-action" type="button" data-edit="source"
          disabled={editDisabled} onClick={() => onEdit('source')} aria-label="Edit source characteristics">Edit</button>}
      </div>
      {sourceForm ?? <dl className="source-fields"><CommonFields data={source} />
        <Field label="Reference">{url ? <a href={url} target="_blank" rel="noopener noreferrer">
          Visit source <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
        </a> : null}</Field>
      </dl>}
    </section>
    <section className="chapter" aria-labelledby="personal-title">
      <div className="chapter-title"><span className="chapter-number" aria-hidden="true">II.</span>
        <div><h2 id="personal-title">My impressions</h2><p className="chapter-kicker">A personal account</p></div>
        {onEdit && !personalForm && <button className="text-action" type="button" data-edit="personal"
          disabled={editDisabled} onClick={() => onEdit('personal')} aria-label="Edit personal impressions">Edit</button>}
      </div>
      {personalForm ?? <><div className="observation"><p className="whitespace-pre-wrap">{personal.comment || 'Your impressions will find their place here.'}</p>
        <span className="observation-label">Personal observation</span></div>
      <dl className="personal-fields"><CommonFields data={personal} />
        <Field label="Observed duration">{personal.longevity_hours === null ? null : `${personal.longevity_hours} hours`}</Field>
      </dl></>}
    </section>
  </div>;
}
