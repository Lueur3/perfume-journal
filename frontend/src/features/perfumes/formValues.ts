import type { Longevity, PerfumeInput, PerfumePersonal, PerfumeSource, Season, Sillage, TimeOfDay } from '../../api/types';

function text(data: FormData, name: string) {
  return String(data.get(name) ?? '').trim();
}

export function basicValues(data: FormData): PerfumeInput {
  return { brand: text(data, 'brand'), name: text(data, 'name'), concentration: text(data, 'concentration') || null };
}

function commonValues(data: FormData) {
  const seasons = data.getAll('seasons') as Season[];
  const times = data.getAll('times_of_day') as TimeOfDay[];
  return {
    sillage: (text(data, 'sillage') || null) as Sillage | null,
    longevity: (text(data, 'longevity') || null) as Longevity | null,
    seasons: seasons.length ? seasons : null,
    times_of_day: times.length ? times : null,
  };
}

export function sourceValues(data: FormData): PerfumeSource {
  return { ...commonValues(data), url: text(data, 'url') || null };
}

export function personalValues(data: FormData): PerfumePersonal {
  const hours = text(data, 'longevity_hours');
  return { ...commonValues(data), longevity_hours: hours ? Number(hours) : null,
    comment: text(data, 'comment') || null };
}
