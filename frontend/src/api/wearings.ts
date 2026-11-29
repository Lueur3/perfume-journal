import { requestJson } from './client';
import type { Wearing, WearingInput } from './types';

const messages = {
  notFound: 'This journal entry could not be found. Reload the fragrance to see its current history.',
  uncertain: 'The change could not be confirmed. Your input is kept. Reload the fragrance to check its history before trying again.',
};

export function createWearing(itemId: number, data: WearingInput) {
  return requestJson<Wearing>(`/collection-items/${itemId}/wearings`, { method: 'POST', data,
    messages: { ...messages,
      notFound: 'This bottle or sample could not be found. Reload the fragrance before adding an entry.',
      conflict: 'This item is archived. Restore it before recording a new wearing.',
    } });
}

export function updateWearing(id: number, data: Partial<WearingInput>) {
  return requestJson<Wearing>(`/wearings/${id}`, { method: 'PATCH', data, messages });
}

export function deleteWearing(id: number) {
  return requestJson<void>(`/wearings/${id}`, { method: 'DELETE', messages });
}
