import type { CollectionItem, CollectionItemInput } from '../../api/types';

export function itemValues(data: FormData): CollectionItemInput {
  const volume = String(data.get('initial_volume_ml') ?? '').trim();
  return {
    kind: data.get('kind') as CollectionItem['kind'],
    initial_volume_ml: volume ? Number(volume) : null,
    acquired_on: String(data.get('acquired_on') ?? '') || null,
  };
}

export function editableItem(item: CollectionItem): CollectionItemInput & Pick<CollectionItem, 'status'> {
  return { kind: item.kind, initial_volume_ml: item.initial_volume_ml,
    acquired_on: item.acquired_on, status: item.status };
}
