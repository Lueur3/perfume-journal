import { requestJson } from './client';
import type { Perfume, PerfumeInput, PerfumePersonal, PerfumeSource } from './types';

export function savePerfume(data: PerfumeInput, id?: number) {
  return requestJson<Perfume>(id === undefined ? '/perfumes' : `/perfumes/${id}`, {
    method: id === undefined ? 'POST' : 'PUT', data,
  });
}

export function saveSource(id: number, data: Partial<PerfumeSource>) {
  return requestJson<PerfumeSource>(`/perfumes/${id}/source`, { method: 'PATCH', data });
}

export function savePersonal(id: number, data: Partial<PerfumePersonal>) {
  return requestJson<PerfumePersonal>(`/perfumes/${id}/personal`, { method: 'PATCH', data });
}
