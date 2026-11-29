import { requestJson } from './client';
import type { CollectionItem, CollectionItemInput, CollectionItemUpdate } from './types';

const messages = {
  notFound: 'This bottle or sample could not be found. Reload the fragrance to see its current collection.',
  conflict: 'This item has wearing history and cannot be deleted. Archive it to keep its history.',
  uncertain: 'The change could not be confirmed. Your input is kept. Reload the fragrance to check the item before trying again.',
};

export function createCollectionItem(perfumeId: number, data: CollectionItemInput) {
  return requestJson<CollectionItem>(`/perfumes/${perfumeId}/collection-items`, {
    method: 'POST', data, messages: { ...messages, notFound: 'This fragrance could not be found. The item was not added.' },
  });
}

export function updateCollectionItem(id: number, data: CollectionItemUpdate) {
  return requestJson<CollectionItem>(`/collection-items/${id}`, { method: 'PATCH', data, messages });
}

export function deleteCollectionItem(id: number) {
  return requestJson<void>(`/collection-items/${id}`, { method: 'DELETE', messages });
}
