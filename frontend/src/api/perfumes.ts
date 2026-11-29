import { requestJson } from './client';
import type { Perfume, PerfumeInput, PerfumePersonal, PerfumeSource } from './types';

export function savePerfume(data: PerfumeInput, id?: number) {
  return requestJson<Perfume>(id === undefined ? '/perfumes' : `/perfumes/${id}`, {
    method: id === undefined ? 'POST' : 'PUT', data,
  });
}

export function deletePerfume(id: number) {
  return requestJson<void>(`/perfumes/${id}`, { method: 'DELETE', messages: {
    conflict: 'This fragrance still has bottles or samples. Archived items also prevent deletion. Keep the card to preserve their history.',
    uncertain: 'Deletion could not be confirmed. Check the collection before trying again.',
  } });
}

export function saveSource(id: number, data: Partial<PerfumeSource>) {
  return requestJson<PerfumeSource>(`/perfumes/${id}/source`, { method: 'PATCH', data });
}

export function savePersonal(id: number, data: Partial<PerfumePersonal>) {
  return requestJson<PerfumePersonal>(`/perfumes/${id}/personal`, { method: 'PATCH', data });
}
